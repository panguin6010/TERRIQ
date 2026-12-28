alter table terriq.municipalities add column last_used_at timestamptz not null default now();

-- {bfs} -> [{bfs, name, canton, loaded_at}]. Notes that somebody searched these municipalities.
create function public.terriq_used(args jsonb) returns jsonb
language sql security definer set search_path = terriq, extensions, pg_temp as $$
  with used as (
    update municipalities set last_used_at = now()
    where loaded_at is not null and bfs in (select jsonb_array_elements_text(args->'bfs')::int)
    returning bfs, name, canton, loaded_at)
  select coalesce(jsonb_agg(to_jsonb(used)), '[]') from used
$$;

-- {bfs, minWidth, maxPlots} -> {plots, empty}. Swaps the prepared municipality in, without the plots too narrow to build
-- on. Then makes room: the municipality nobody has searched for the longest time goes first, and is loaded again when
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
  update municipalities set status = 'ready', progress = 1, error = null, loaded_at = now(),
    has_exact_zones = exists (select from zones where bfs = town and kind = 'exact') where bfs = town;
  delete from next_plots where bfs = town;
  delete from next_zones where bfs = town;
  delete from next_buildings where bfs = town;
  delete from next_footprints where bfs = town;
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
