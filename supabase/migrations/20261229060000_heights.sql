-- A drive on the plot can be moved, a railway, a stream or a forest cannot. And tall buildings that the register calls single-storey.

-- The part of covered_area that stays: railways, water and forest.
alter table terriq.plots add column fixed_area real not null default 0;
alter table terriq.next_plots add column fixed_area real not null default 0;
alter table terriq.next_covers add column fixed boolean not null default false;

create or replace view terriq.plot_rows as
  select p.id, p.bfs, m.name municipality, p.canton, p.egrid, p.number, p.address, p.area, p.buildable_area, p.usable_width,
    extensions.st_x(extensions.st_transform(p.center, 4326)) lon, extensions.st_y(extensions.st_transform(p.center, 4326)) lat,
    extensions.st_x(p.center) e, extensions.st_y(p.center) n, p.national_zones, p.exact_zones,
    p.buildings, p.planned_buildings, p.footprint, p.floor_area, p.floor_area_source, c.code confirmed_code, l.zone looked_up,
    p.covered_area, p.enclosed_footprint, p.enclosed_floor_area, p.fixed_area
  from terriq.plots p join terriq.municipalities m on m.bfs = p.bfs
    left join terriq.confirmed_zones c on c.plot_id = p.id left join terriq.looked_up_zones l on l.plot_id = p.id;

-- {bfs, rows: [{geometry, fixed}]}. Large street networks are cut into small pieces, which makes them quick to compare with plots.
create or replace function public.terriq_import_covers(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
  insert into next_covers (bfs, fixed, geom)
  select (args->>'bfs')::int, coalesce(fixed, false), st_subdivide(geom, 48)
  from (select fixed, st_collectionextract(st_makevalid(st_setsrid(st_geomfromgeojson(geometry), 2056)), 3) geom
        from jsonb_to_recordset(args->'rows') as r(geometry jsonb, fixed boolean)) c
  where not st_isempty(geom)
$$;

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
    select id, sum(part) area, sum(part) filter (where fixed) fixed_area from (
      select p.id, c.fixed, case when st_covers(p.geom, c.geom) then st_area(c.geom) else st_area(st_intersection(p.geom, c.geom)) end part
      from picked p join next_covers c on c.bfs = town and st_intersects(p.geom, c.geom)) x
    group by id
  ), holes as materialized (
    select p.id, st_buildarea(st_interiorringn(part.geom, n)) geom
    from picked p, st_dump(p.geom) part, generate_series(1, st_numinteriorrings(part.geom)) n
  ), enclosed as (
    select h.id, sum(st_area(f.geom)) footprint, sum(st_area(f.geom) * greatest(1, round(f.height / 3))) floor_area
    from holes h join next_footprints f on f.bfs = town and st_contains(h.geom, st_pointonsurface(f.geom)) group by h.id
  )
  update next_plots p set usable_width = q.width,
    buildings = coalesce(r.buildings, 0), planned_buildings = coalesce(r.planned, 0), footprint = coalesce(d.footprint, 0),
    -- The register often counts one storey for large commercial buildings. An outline of 12 metres or more on average, with
    -- well over the registered floor area, is no hall: there the height is the better witness.
    floor_area = case when r.complete and not coalesce(d.floor_area >= 4 * d.footprint and d.floor_area > 1.5 * r.floor_area, false) then r.floor_area
                      when d.floor_area is not null then d.floor_area when coalesce(r.buildings, 0) = 0 then 0 end,
    floor_area_source = case when r.complete and not coalesce(d.floor_area >= 4 * d.footprint and d.floor_area > 1.5 * r.floor_area, false) then 'register'
                      when d.floor_area is not null then 'estimate' end,
    newest_year = r.newest, oldest_year = r.oldest, address = r.address,
    covered_area = coalesce(c.area, 0), fixed_area = coalesce(c.fixed_area, 0), enclosed_footprint = coalesce(h.footprint, 0), enclosed_floor_area = coalesce(h.floor_area, 0)
  from picked q left join registered r using (id) left join drawn d using (id) left join covered c using (id) left join enclosed h using (id)
  where p.bfs = town and p.id = q.id;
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
