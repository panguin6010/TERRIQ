-- {bfs, cantons, everywhere, areaMin, areaMax, minWidth, limit} -> {covered, plots, zones, capped}. A whole canton can hold
-- more plots than one answer should carry, so only the largest ones are looked at, and only their zones are sent.
create or replace function public.terriq_search(args jsonb) returns jsonb
language sql stable security definer set search_path = terriq, extensions, pg_temp set statement_timeout = '30s' as $$
  with covered as materialized (
    select bfs, name, canton, has_exact_zones exact from municipalities
    where loaded_at is not null and (bfs in (select jsonb_array_elements_text(args->'bfs')::int)
      or canton in (select jsonb_array_elements_text(args->'cantons')) or (args->>'everywhere')::boolean)
  ), largest as materialized (
    select id, national_zones, exact_zones from plots
    where bfs in (select bfs from covered) and usable_width >= (args->>'minWidth')::real
      and buildable_area >= coalesce((args->>'areaMin')::real, 0)
      and (args->>'areaMax' is null or buildable_area <= (args->>'areaMax')::real)
    order by buildable_area desc limit coalesce((args->>'limit')::int, 12000)
  ), used as (
    select distinct (zone->>'zoneId')::bigint id from largest, jsonb_array_elements(national_zones || exact_zones) zone
  )
  select jsonb_build_object(
    'covered', (select coalesce(jsonb_agg(to_jsonb(c) order by c.name), '[]') from covered c),
    'plots', (select coalesce(jsonb_agg(to_jsonb(p)), '[]') from plot_rows p join largest using (id)),
    'zones', (select coalesce(jsonb_agg(to_jsonb(z)), '[]') from zones z join used using (id)),
    'capped', (select count(*) from largest) >= coalesce((args->>'limit')::int, 12000))
$$;
