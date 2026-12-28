-- Everything the app stores lives in the schema "terriq", which Supabase's web API does not show. The server reaches
-- it only through the functions public.terriq_*, and only the secret key (role service_role) may run them.
-- Each function takes and returns one JSON value. All geometry is stored in EPSG:2056 (LV95, metres), so areas and
-- distances are true to scale.

do $$
declare
  foreign_tables text;
begin
  select string_agg(c.relname, ', ') into foreign_tables
  from pg_class c
  where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
    and not exists (select 1 from pg_depend d where d.classid = 'pg_class'::regclass and d.objid = c.oid and d.deptype = 'e');
  if foreign_tables is not null then
    raise exception 'This database already holds other tables (%). Terriq needs a database of its own.', foreign_tables;
  end if;
end $$;

create schema if not exists extensions;
create extension if not exists postgis with schema extensions;
create schema terriq;
revoke all on schema terriq from public;

create table terriq.municipalities (
  bfs integer primary key,
  name text not null,
  canton text not null,
  -- Empty only between the moment a load is claimed and the first answer from the federal service.
  geom extensions.geometry(MultiPolygon, 2056),
  status text not null default 'loading' check (status in ('loading', 'ready', 'error')),
  progress real not null default 0,
  error text,
  has_exact_zones boolean not null default false,
  started_at timestamptz not null default now(),
  loaded_at timestamptz
);

-- kind 'national' = harmonised federal zone type; 'exact' = the municipality's own zone.
create table terriq.zones (
  id bigint primary key,
  bfs integer not null references terriq.municipalities on delete cascade,
  kind text not null check (kind in ('national', 'exact')),
  source_id text not null,
  code text not null,
  name text not null,
  use text not null,
  floors integer,
  az_min real,
  az_max real,
  az_housing_max real,
  bmz_max real,
  uez_max real,
  height_max real,
  document_url text
);
create index zones_bfs on terriq.zones (bfs);

create table terriq.plots (
  id text primary key,
  bfs integer not null references terriq.municipalities on delete cascade,
  canton text not null,
  egrid text,
  number text not null,
  geom extensions.geometry(Geometry, 2056) not null,
  center extensions.geometry(Point, 2056) not null,
  area real not null,
  -- The part inside building zones, and the diameter of the widest circle that fits there.
  buildable_area real not null,
  usable_width real not null default 0,
  -- Zones by share of the plot, largest first: [{"zoneId": 1, "share": 0.93}, ...]
  national_zones jsonb not null default '[]',
  exact_zones jsonb not null default '[]',
  buildings integer not null default 0,
  planned_buildings integer not null default 0,
  footprint real not null default 0,
  floor_area real,
  floor_area_source text check (floor_area_source in ('register', 'estimate')),
  newest_year integer,
  oldest_year integer,
  address text
);
create index plots_search on terriq.plots (bfs, buildable_area);

-- A municipality is prepared in the next_* tables and then replaces the old one in a single step, so a search never
-- sees half of it. Buildings and outlines are only needed while preparing.
create sequence terriq.zone_ids;
create table terriq.next_zones (like terriq.zones including defaults including constraints);
alter table terriq.next_zones alter column id set default nextval('terriq.zone_ids');
alter table terriq.next_zones add primary key (id), add column geom extensions.geometry(Geometry, 2056) not null, add unique (bfs, kind, source_id);
create index next_zones_geom on terriq.next_zones using gist (geom);
create table terriq.next_plots (like terriq.plots including defaults including constraints);
alter table terriq.next_plots add primary key (bfs, id);
create index next_plots_geom on terriq.next_plots using gist (geom);
create table terriq.next_buildings (
  bfs integer not null,
  egid text not null,
  status integer not null,
  footprint real,
  floors integer,
  year integer,
  address text,
  geom extensions.geometry(Point, 2056) not null,
  primary key (bfs, egid)
);
create index next_buildings_geom on terriq.next_buildings using gist (geom);
create table terriq.next_footprints (
  bfs integer not null,
  height real not null,
  geom extensions.geometry(Geometry, 2056) not null
);
create index next_footprints_geom on terriq.next_footprints using gist (geom);

-- User data. No foreign key to plots: a re-import must never delete what somebody typed.
create table terriq.shortlist (
  plot_id text primary key,
  bfs integer not null,
  egrid text,
  number text not null,
  status text not null default 'saved'
    check (status in ('saved', 'owner_found', 'contacted', 'replied', 'declined')),
  owner_name text not null default '',
  owner_address text not null default '',
  owner_looked_up_at timestamptz,
  letter text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table terriq.confirmed_zones (
  plot_id text primary key,
  code text not null,
  confirmed_at timestamptz not null default now()
);
-- Zones read plot by plot from an official extract. Kept when the municipality is loaded again.
create table terriq.looked_up_zones (
  plot_id text primary key,
  zone jsonb not null,
  looked_up_at timestamptz not null default now()
);
create table terriq.settings (
  key text primary key,
  value jsonb not null
);

-- A second lock on the door, in case the schema is ever opened to the web API.
do $$
declare
  name text;
begin
  for name in select c.relname from pg_class c where c.relnamespace = 'terriq'::regnamespace and c.relkind = 'r' loop
    execute format('alter table terriq.%I enable row level security', name);
  end loop;
end $$;

-- ---------------------------------------------------------------- Loading a municipality

-- {bfs} -> {status, progress, searchable, stale} or null. A load that takes longer than six minutes was cut off.
create function public.terriq_municipality(args jsonb) returns jsonb
language sql stable security definer set search_path = terriq, extensions, pg_temp as $$
  select jsonb_build_object('status', status, 'progress', progress, 'searchable', loaded_at is not null,
    'stale', started_at < now() - interval '6 minutes')
  from municipalities where bfs = (args->>'bfs')::int
$$;

-- {bfs, name, canton} -> true when the caller may load it, false when somebody else is doing that already.
create function public.terriq_claim(args jsonb) returns jsonb
language sql security definer set search_path = terriq, extensions, pg_temp as $$
  with claimed as (
    insert into municipalities (bfs, name, canton) values ((args->>'bfs')::int, args->>'name', args->>'canton')
    on conflict (bfs) do update set status = 'loading', progress = 0, error = null, started_at = now()
      where municipalities.status <> 'loading' or municipalities.started_at < now() - interval '6 minutes'
    returning bfs)
  select to_jsonb(exists (select from claimed))
$$;

-- {bfs, progress} or {bfs, error}
create function public.terriq_import_report(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp as $$
  update municipalities set
    progress = coalesce((args->>'progress')::real, progress),
    error = args->>'error',
    status = case when args->>'error' is null then status else 'error' end
  where bfs = (args->>'bfs')::int and (status = 'loading' or args->>'error' is not null)
$$;

-- {bfs, name, canton, boundary} -> {box, wgs, hasExactZones}. Starts over: what an earlier attempt prepared is dropped.
create function public.terriq_import_start(args jsonb) returns jsonb
language plpgsql security definer set search_path = terriq, extensions, pg_temp as $$
declare
  town integer := (args->>'bfs')::int;
  answer jsonb;
begin
  delete from next_plots where bfs = town;
  delete from next_zones where bfs = town;
  delete from next_buildings where bfs = town;
  delete from next_footprints where bfs = town;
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

-- {bfs, rows}. Zones that lie outside the municipality are ignored.
create function public.terriq_import_zones(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
  insert into next_zones (bfs, kind, source_id, code, name, use, floors, az_min, az_max, az_housing_max, bmz_max, uez_max, height_max, document_url, geom)
  select m.bfs, kind, source_id, code, r.name, use, floors, az_min, az_max, az_housing_max, bmz_max, uez_max, height_max, document_url, r.geom
  from (select *, st_collectionextract(st_makevalid(st_setsrid(st_geomfromgeojson(geometry), 2056)), 3) geom
        from jsonb_to_recordset(args->'rows') as x(kind text, source_id text, code text, name text, use text, floors int,
          az_min real, az_max real, az_housing_max real, bmz_max real, uez_max real, height_max real, document_url text, geometry jsonb)) r
  join municipalities m on m.bfs = (args->>'bfs')::int and st_intersects(m.geom, r.geom)
  on conflict do nothing
$$;

-- {bfs, rows}
create function public.terriq_import_buildings(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
  insert into next_buildings (bfs, egid, status, footprint, floors, year, address, geom)
  select (args->>'bfs')::int, egid, status, footprint, floors, year, address, st_setsrid(st_point(e, n), 2056)
  from jsonb_to_recordset(args->'rows') as r(egid text, status int, footprint real, floors int, year int, address text, e float8, n float8)
  on conflict do nothing
$$;

-- {bfs, rows}. Building outlines in WGS84. Those outside the zones are ignored.
create function public.terriq_import_footprints(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
  insert into next_footprints (bfs, height, geom)
  select (args->>'bfs')::int, height, geom from (
    select height, st_collectionextract(st_makevalid(st_transform(st_setsrid(st_geomfromgeojson(geometry), 4326), 2056)), 3) geom
    from jsonb_to_recordset(args->'rows') as r(height real, geometry jsonb)) f
  where not st_isempty(geom)
    and exists (select 1 from next_zones z where z.bfs = (args->>'bfs')::int and st_intersects(z.geom, f.geom))
$$;

-- {bfs, canton, minArea, minShare, rows} -> [{id, buildable}]. Needs the zones. Keeps the plots with enough building land.
create function public.terriq_import_plots(args jsonb) returns jsonb
language sql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
  with incoming as materialized (
    select id, egrid, number, st_collectionextract(st_makevalid(st_setsrid(st_geomfromgeojson(geometry), 2056)), 3) geom
    from jsonb_to_recordset(args->'rows') as r(id text, egrid text, number text, geometry jsonb)
  ), here as materialized (
    select i.* from incoming i join municipalities m on m.bfs = (args->>'bfs')::int
    where st_area(i.geom) >= (args->>'minArea')::real and st_intersects(m.geom, st_pointonsurface(i.geom))
  ), parts as materialized (
    select h.id, z.id zone_id, z.kind, st_collectionextract(st_intersection(h.geom, z.geom), 3) part
    from here h join next_zones z on z.bfs = (args->>'bfs')::int and st_intersects(h.geom, z.geom)
  ), shares as (
    select p.id, p.kind, p.zone_id, st_area(p.part) / st_area(h.geom) share from parts p join here h using (id)
  ), lists as (
    select id,
      coalesce(jsonb_agg(jsonb_build_object('zoneId', zone_id, 'share', round(share::numeric, 3)) order by share desc)
        filter (where kind = 'national'), '[]') national_zones,
      coalesce(jsonb_agg(jsonb_build_object('zoneId', zone_id, 'share', round(share::numeric, 3)) order by share desc)
        filter (where kind = 'exact'), '[]') exact_zones,
      bool_or(kind = 'exact') has_exact
    from shares where share >= (args->>'minShare')::real group by id
  ), buildable as (
    -- The exact plan wins over the national one, which is updated less often.
    select l.id, st_collectionextract(st_collect(p.part), 3) geom from lists l
    join parts p on p.id = l.id and p.kind = case when l.has_exact then 'exact' else 'national' end group by l.id
  ), stored as (
    insert into next_plots (id, bfs, canton, egrid, number, geom, center, area, buildable_area, national_zones, exact_zones)
    select h.id, (args->>'bfs')::int, args->>'canton', h.egrid, h.number, h.geom, st_pointonsurface(h.geom), st_area(h.geom), st_area(b.geom),
           l.national_zones, l.exact_zones
    from here h join lists l using (id) join buildable b using (id)
    where not st_isempty(b.geom) and st_area(b.geom) >= (args->>'minArea')::real
    on conflict do nothing
    returning id
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'buildable', st_asgeojson(b.geom, 2)::jsonb)), '[]') from stored join buildable b using (id)
$$;

-- {bfs, rows: [{id, width}]}
create function public.terriq_import_widths(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
  update next_plots p set usable_width = r.width
  from jsonb_to_recordset(args->'rows') as r(id text, width real) where p.bfs = (args->>'bfs')::int and p.id = r.id
$$;

-- {bfs, existing, planned}: register states that count as existing and as planned buildings. Joins the buildings to the
-- plots and estimates the existing floor area.
create function public.terriq_import_join(args jsonb) returns void
language plpgsql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
declare
  town integer := (args->>'bfs')::int;
  existing integer[] := array(select jsonb_array_elements_text(args->'existing')::int);
  planned integer[] := array(select jsonb_array_elements_text(args->'planned')::int);
begin
  -- The planner has no statistics on fresh rows until they are analysed.
  analyze next_plots, next_buildings, next_footprints;
  with registered as (
    select p.id, count(*) filter (where b.status = any(existing)) buildings,
      count(*) filter (where b.status = any(planned)) planned,
      sum(b.footprint * b.floors) filter (where b.status = any(existing)) floor_area,
      bool_and(b.footprint is not null and b.floors is not null) filter (where b.status = any(existing)) complete,
      max(b.year) filter (where b.status = any(existing)) newest, min(b.year) filter (where b.status = any(existing)) oldest,
      (array_agg(b.address order by b.egid) filter (where b.address <> ''))[1] address
    from next_plots p join next_buildings b on b.bfs = town and st_contains(p.geom, b.geom) where p.bfs = town group by p.id
  ), drawn as (
    select id, sum(part) footprint, sum(part * greatest(1, round(height / 3))) floor_area from (
      select p.id, f.height, st_area(st_intersection(p.geom, f.geom)) part
      from next_plots p join next_footprints f on f.bfs = town and st_intersects(p.geom, f.geom) where p.bfs = town) x
    where part >= 5 group by id
  )
  update next_plots p set
    buildings = coalesce(r.buildings, 0), planned_buildings = coalesce(r.planned, 0), footprint = coalesce(d.footprint, 0),
    floor_area = case when r.complete then r.floor_area when d.floor_area is not null then d.floor_area
                      when coalesce(r.buildings, 0) = 0 then 0 end,
    floor_area_source = case when r.complete then 'register' when d.floor_area is not null then 'estimate' end,
    newest_year = r.newest, oldest_year = r.oldest, address = r.address
  from next_plots q left join registered r on r.id = q.id left join drawn d on d.id = q.id
  where q.bfs = town and p.bfs = town and q.id = p.id;
end $$;

-- {bfs} -> {plots, empty}. Swaps the prepared municipality in.
create function public.terriq_import_finish(args jsonb) returns jsonb
language plpgsql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
declare
  town integer := (args->>'bfs')::int;
begin
  delete from plots where bfs = town;
  delete from zones where bfs = town;
  insert into zones select id, bfs, kind, source_id, code, name, use, floors, az_min, az_max, az_housing_max, bmz_max, uez_max, height_max, document_url
    from next_zones where bfs = town;
  insert into plots select * from next_plots where bfs = town on conflict (id) do nothing;
  update municipalities set status = 'ready', progress = 1, error = null, loaded_at = now(),
    has_exact_zones = exists (select from zones where bfs = town and kind = 'exact') where bfs = town;
  delete from next_plots where bfs = town;
  delete from next_zones where bfs = town;
  delete from next_buildings where bfs = town;
  delete from next_footprints where bfs = town;
  return (select jsonb_build_object('plots', count(*), 'empty', count(*) filter (where buildings = 0 and footprint < 25)) from plots where bfs = town);
end $$;

-- ---------------------------------------------------------------- Searching

create view terriq.plot_rows as
  select p.id, p.bfs, m.name municipality, p.canton, p.egrid, p.number, p.address, p.area, p.buildable_area, p.usable_width,
    extensions.st_x(extensions.st_transform(p.center, 4326)) lon, extensions.st_y(extensions.st_transform(p.center, 4326)) lat,
    extensions.st_x(p.center) e, extensions.st_y(p.center) n, p.national_zones, p.exact_zones,
    p.buildings, p.planned_buildings, p.footprint, p.floor_area, p.floor_area_source, c.code confirmed_code, l.zone looked_up
  from terriq.plots p join terriq.municipalities m on m.bfs = p.bfs
    left join terriq.confirmed_zones c on c.plot_id = p.id left join terriq.looked_up_zones l on l.plot_id = p.id;

-- {bfs, cantons, everywhere, areaMin, areaMax, minWidth} -> {covered, plots, zones}
create function public.terriq_search(args jsonb) returns jsonb
language sql stable security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '30s' as $$
  with covered as materialized (
    select bfs, name, canton, has_exact_zones exact from municipalities
    where loaded_at is not null and (bfs in (select jsonb_array_elements_text(args->'bfs')::int)
      or canton in (select jsonb_array_elements_text(args->'cantons')) or (args->>'everywhere')::boolean)
  )
  select jsonb_build_object(
    'covered', (select coalesce(jsonb_agg(to_jsonb(c) order by c.name), '[]') from covered c),
    'plots', (select coalesce(jsonb_agg(to_jsonb(p)), '[]') from plot_rows p
      where p.bfs in (select bfs from covered) and p.usable_width >= (args->>'minWidth')::real
        and p.buildable_area >= coalesce((args->>'areaMin')::real, 0)
        and (args->>'areaMax' is null or p.buildable_area <= (args->>'areaMax')::real)),
    'zones', (select coalesce(jsonb_agg(to_jsonb(z)), '[]') from zones z where z.bfs in (select bfs from covered)))
$$;

-- {id} -> {plot, zones} or null
create function public.terriq_plot(args jsonb) returns jsonb
language sql stable security definer set search_path = terriq, extensions, pg_temp as $$
  select jsonb_build_object('plot', to_jsonb(p),
    'zones', (select coalesce(jsonb_agg(to_jsonb(z)), '[]') from zones z where z.bfs = p.bfs))
  from plot_rows p where p.id = args->>'id'
$$;

-- {ids} -> [{id, geometry}] in WGS84
create function public.terriq_outlines(args jsonb) returns jsonb
language sql stable security definer set search_path = terriq, extensions, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'geometry', st_asgeojson(st_transform(geom, 4326), 7)::jsonb)), '[]')
  from plots where id in (select jsonb_array_elements_text(args->'ids'))
$$;

-- ---------------------------------------------------------------- What people add

-- {id, code}. A null code takes the confirmation back.
create function public.terriq_confirm_zone(args jsonb) returns void
language plpgsql security definer set search_path = terriq, extensions, pg_temp as $$
begin
  if args->>'code' is null then
    delete from confirmed_zones where plot_id = args->>'id';
  else
    insert into confirmed_zones (plot_id, code) values (args->>'id', args->>'code')
    on conflict (plot_id) do update set code = excluded.code, confirmed_at = now();
  end if;
end $$;

-- {id, zone}
create function public.terriq_save_zone(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp as $$
  insert into looked_up_zones (plot_id, zone) values (args->>'id', args->'zone')
  on conflict (plot_id) do update set zone = excluded.zone, looked_up_at = now()
$$;

-- {id} for one entry, {} for all -> [entry]
create function public.terriq_shortlist(args jsonb) returns jsonb
language sql stable security definer set search_path = terriq, extensions, pg_temp as $$
  select coalesce(jsonb_agg(to_jsonb(s) || jsonb_build_object('municipality', m.name, 'area', p.buildable_area,
    'lon', st_x(st_transform(p.center, 4326)), 'lat', st_y(st_transform(p.center, 4326))) order by s.created_at desc), '[]')
  from shortlist s left join plots p on p.id = s.plot_id left join municipalities m on m.bfs = s.bfs
  where args->>'id' is null or s.plot_id = args->>'id'
$$;

-- {id, patch}. Adds the plot when it is new, then changes only the given fields.
create function public.terriq_shortlist_save(args jsonb) returns void
language plpgsql security definer set search_path = terriq, extensions, pg_temp as $$
declare
  patch jsonb := args->'patch';
  owner text := patch->>'ownerName';
begin
  insert into shortlist (plot_id, bfs, egrid, number) select id, bfs, egrid, number from plots where id = args->>'id' on conflict do nothing;
  update shortlist set
    status = coalesce(patch->>'status', case when status = 'saved' and coalesce(owner, owner_name) <> '' then 'owner_found' else status end),
    owner_looked_up_at = case when owner <> owner_name then case when owner = '' then null else now() end else owner_looked_up_at end,
    owner_name = coalesce(owner, owner_name), owner_address = coalesce(patch->>'ownerAddress', owner_address),
    letter = case when patch ? 'letter' then patch->>'letter' else letter end,
    notes = coalesce(patch->>'notes', notes), updated_at = now()
  where plot_id = args->>'id';
end $$;

-- {id}
create function public.terriq_shortlist_remove(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp as $$
  delete from shortlist where plot_id = args->>'id'
$$;

-- {} -> the sender's details or null
create function public.terriq_sender(args jsonb) returns jsonb
language sql stable security definer set search_path = terriq, extensions, pg_temp as $$
  select value from settings where key = 'sender'
$$;

-- {sender}
create function public.terriq_sender_save(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp as $$
  insert into settings (key, value) values ('sender', args->'sender') on conflict (key) do update set value = excluded.value
$$;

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
