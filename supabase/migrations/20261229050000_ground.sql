-- What the survey says about the ground, shared yards, and smaller steps while loading, so that searches stay quick meanwhile.

-- Which data release a municipality was loaded with.
alter table terriq.municipalities add column data_version text not null default '';
-- covered_area: streets, railways, water and forest on the plot. enclosed_*: buildings on plots of their own inside this one.
alter table terriq.plots add column covered_area real not null default 0, add column enclosed_footprint real not null default 0, add column enclosed_floor_area real not null default 0;
alter table terriq.next_plots add column covered_area real not null default 0, add column enclosed_footprint real not null default 0, add column enclosed_floor_area real not null default 0;
create table terriq.next_covers (bfs integer not null, geom extensions.geometry(Geometry, 2056) not null);
create index next_covers_geom on terriq.next_covers using gist (geom);
create index next_covers_bfs on terriq.next_covers (bfs);
create index next_footprints_bfs on terriq.next_footprints (bfs);
alter table terriq.next_covers enable row level security;

create or replace view terriq.plot_rows as
  select p.id, p.bfs, m.name municipality, p.canton, p.egrid, p.number, p.address, p.area, p.buildable_area, p.usable_width,
    extensions.st_x(extensions.st_transform(p.center, 4326)) lon, extensions.st_y(extensions.st_transform(p.center, 4326)) lat,
    extensions.st_x(p.center) e, extensions.st_y(p.center) n, p.national_zones, p.exact_zones,
    p.buildings, p.planned_buildings, p.footprint, p.floor_area, p.floor_area_source, c.code confirmed_code, l.zone looked_up,
    p.covered_area, p.enclosed_footprint, p.enclosed_floor_area
  from terriq.plots p join terriq.municipalities m on m.bfs = p.bfs
    left join terriq.confirmed_zones c on c.plot_id = p.id left join terriq.looked_up_zones l on l.plot_id = p.id;

-- {bfs} -> [{bfs, name, canton, loaded_at, data_version}]. Notes that somebody searched these municipalities.
create or replace function public.terriq_used(args jsonb) returns jsonb
language sql security definer set search_path = terriq, extensions, pg_temp as $$
  with used as (
    update municipalities set last_used_at = now()
    where loaded_at is not null and bfs in (select jsonb_array_elements_text(args->'bfs')::int)
    returning bfs, name, canton, loaded_at, data_version)
  select coalesce(jsonb_agg(to_jsonb(used)), '[]') from used
$$;

-- {} -> how many municipalities are being loaded right now.
create function public.terriq_loading(args jsonb) returns jsonb
language sql stable security definer set search_path = terriq, extensions, pg_temp as $$
  select to_jsonb(count(*)) from municipalities where status = 'loading' and started_at > now() - interval '6 minutes'
$$;

-- {bfs, name, canton, boundary} -> {box, wgs, hasExactZones}. Starts over: what an earlier attempt prepared is dropped.
create or replace function public.terriq_import_start(args jsonb) returns jsonb
language plpgsql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
declare
  town integer := (args->>'bfs')::int;
  answer jsonb;
begin
  delete from next_plots where bfs = town;
  delete from next_zones where bfs = town;
  delete from next_buildings where bfs = town;
  delete from next_footprints where bfs = town;
  delete from next_covers where bfs = town;
  insert into municipalities (bfs, name, canton, geom, status, progress, started_at)
  values (town, args->>'name', args->>'canton', st_setsrid(st_multi(st_geomfromgeojson(args->'boundary')), 2056), 'loading', 0.02, now())
  on conflict (bfs) do update set name = excluded.name, canton = excluded.canton, geom = excluded.geom,
    status = 'loading', progress = 0.02, error = null, started_at = now();
  select jsonb_build_object(
    'box', jsonb_build_array(st_xmin(geom), st_ymin(geom), st_xmax(geom), st_ymax(geom)),
    'wgs', jsonb_build_array(st_xmin(g4), st_ymin(g4), st_xmax(g4), st_ymax(g4)),
    'hasExactZones', has_exact_zones and loaded_at is not null) into answer
  from (select geom, st_transform(geom, 4326) g4, has_exact_zones, loaded_at from municipalities where bfs = town) m;
  return answer;
end $$;

-- {bfs, rows: [{geometry}]}. Large street networks are cut into small pieces, which makes them quick to compare with plots.
create function public.terriq_import_covers(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
  insert into next_covers (bfs, geom)
  select (args->>'bfs')::int, st_subdivide(geom, 48)
  from (select st_collectionextract(st_makevalid(st_setsrid(st_geomfromgeojson(geometry), 2056)), 3) geom
        from jsonb_to_recordset(args->'rows') as r(geometry jsonb)) c
  where not st_isempty(geom)
$$;

drop function public.terriq_import_widths(jsonb);
-- {bfs, existing, planned, rows: [{id, width}]}: register states that count as existing and as planned buildings. Compares
-- these plots with the buildings and the ground, and estimates the existing floor area.
create or replace function public.terriq_import_join(args jsonb) returns void
language plpgsql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
declare
  town integer := (args->>'bfs')::int;
  existing integer[] := array(select jsonb_array_elements_text(args->'existing')::int);
  planned integer[] := array(select jsonb_array_elements_text(args->'planned')::int);
begin
  with picked as materialized (
    select p.id, p.geom, r.width from jsonb_to_recordset(args->'rows') as r(id text, width real) join next_plots p on p.bfs = town and p.id = r.id
  ), registered as (
    select p.id, count(*) filter (where b.status = any(existing)) buildings,
      count(*) filter (where b.status = any(planned)) planned,
      sum(b.footprint * b.floors) filter (where b.status = any(existing)) floor_area,
      bool_and(b.footprint is not null and b.floors is not null) filter (where b.status = any(existing)) complete,
      max(b.year) filter (where b.status = any(existing)) newest, min(b.year) filter (where b.status = any(existing)) oldest,
      (array_agg(b.address order by b.footprint desc nulls last, b.egid) filter (where b.address <> ''))[1] address
    from picked p join next_buildings b on b.bfs = town and st_contains(p.geom, b.geom) group by p.id
  ), drawn as (
    select id, sum(part) footprint, sum(part * greatest(1, round(height / 3))) floor_area from (
      select p.id, f.height, case when st_covers(p.geom, f.geom) then st_area(f.geom) else st_area(st_intersection(p.geom, f.geom)) end part
      from picked p join next_footprints f on f.bfs = town and st_intersects(p.geom, f.geom)) x
    where part >= 5 group by id
  ), covered as (
    select p.id, sum(case when st_covers(p.geom, c.geom) then st_area(c.geom) else st_area(st_intersection(p.geom, c.geom)) end) area
    from picked p join next_covers c on c.bfs = town and st_intersects(p.geom, c.geom) group by p.id
  ), holes as materialized (
    select p.id, st_buildarea(st_interiorringn(part.geom, n)) geom
    from picked p, st_dump(p.geom) part, generate_series(1, st_numinteriorrings(part.geom)) n
  ), enclosed as (
    select h.id, sum(st_area(f.geom)) footprint, sum(st_area(f.geom) * greatest(1, round(f.height / 3))) floor_area
    from holes h join next_footprints f on f.bfs = town and st_contains(h.geom, st_pointonsurface(f.geom)) group by h.id
  )
  update next_plots p set usable_width = q.width,
    buildings = coalesce(r.buildings, 0), planned_buildings = coalesce(r.planned, 0), footprint = coalesce(d.footprint, 0),
    floor_area = case when r.complete then r.floor_area when d.floor_area is not null then d.floor_area
                      when coalesce(r.buildings, 0) = 0 then 0 end,
    floor_area_source = case when r.complete then 'register' when d.floor_area is not null then 'estimate' end,
    newest_year = r.newest, oldest_year = r.oldest, address = r.address,
    covered_area = coalesce(c.area, 0), enclosed_footprint = coalesce(h.footprint, 0), enclosed_floor_area = coalesce(h.floor_area, 0)
  from picked q left join registered r using (id) left join drawn d using (id) left join covered c using (id) left join enclosed h using (id)
  where p.bfs = town and p.id = q.id;
end $$;

-- {bfs, minWidth, maxPlots, version} -> {plots, empty}. Swaps the prepared municipality in, without the plots too narrow to
-- build on. Then makes room: the municipality nobody has searched for the longest time goes first, and is loaded again when
-- somebody asks for it. Municipalities with work of a person in them stay.
create or replace function public.terriq_import_finish(args jsonb) returns jsonb
language plpgsql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
declare
  town integer := (args->>'bfs')::int;
  oldest integer;
begin
  delete from plots where bfs = town;
  delete from zones where bfs = town;
  insert into zones select id, bfs, kind, source_id, code, name, use, floors, az_min, az_max, az_housing_max, bmz_max, uez_max, height_max, document_url
    from next_zones where bfs = town;
  insert into plots select * from next_plots where bfs = town and usable_width >= coalesce((args->>'minWidth')::real, 0) on conflict (id) do nothing;
  update municipalities set status = 'ready', progress = 1, error = null, loaded_at = now(), data_version = coalesce(args->>'version', ''),
    has_exact_zones = exists (select from zones where bfs = town and kind = 'exact') where bfs = town;
  delete from next_plots where bfs = town;
  delete from next_zones where bfs = town;
  delete from next_buildings where bfs = town;
  delete from next_footprints where bfs = town;
  delete from next_covers where bfs = town;
  while (select count(*) from plots) > coalesce((args->>'maxPlots')::int, 400000) loop
    select bfs into oldest from municipalities m
    where bfs <> town and loaded_at is not null and status <> 'loading'
      and not exists (select from shortlist s where s.bfs = m.bfs)
      and not exists (select from plots p join confirmed_zones c on c.plot_id = p.id where p.bfs = m.bfs)
    order by last_used_at limit 1;
    exit when oldest is null;
    delete from municipalities where bfs = oldest;
  end loop;
  return (select jsonb_build_object('plots', count(*), 'empty', count(*) filter (where buildings = 0 and footprint < 25)) from plots where bfs = town);
end $$;

-- Postgres lets everybody run a new function, and Supabase grants it to the public key as well. Take both back.
do $$
declare
  signature text;
begin
  for signature in select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'terriq\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', signature);
    execute format('grant execute on function %s to service_role', signature);
  end loop;
end $$;
