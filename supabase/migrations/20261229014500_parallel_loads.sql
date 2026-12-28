-- Two municipalities loading at once waited for each other's "analyze", which was held until the join was done. It is now
-- a step of its own that gives way when another load is at it.

-- {}. The planner has no statistics on fresh rows until they are analysed.
create function public.terriq_import_analyze(args jsonb) returns void
language plpgsql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
begin
  analyze (skip_locked) next_plots, next_buildings, next_footprints;
end $$;

-- {bfs, existing, planned}: register states that count as existing and as planned buildings. Joins the buildings to the
-- plots and estimates the existing floor area.
create or replace function public.terriq_import_join(args jsonb) returns void
language plpgsql security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '55s' as $$
declare
  town integer := (args->>'bfs')::int;
  existing integer[] := array(select jsonb_array_elements_text(args->'existing')::int);
  planned integer[] := array(select jsonb_array_elements_text(args->'planned')::int);
begin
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

-- {id, egrid, number}. For unbuilt areas, whose plot is looked up when a person opens one.
create function public.terriq_name_plot(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp as $$
  update plots set egrid = args->>'egrid', number = args->>'number' where id = args->>'id'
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
