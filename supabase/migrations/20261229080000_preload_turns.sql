-- {towns: [bfs, ...], versions: {canton: version}, maxPlots, missingFirst} -> the municipality to load next without anybody asking, or null.
-- What is there but outdated, or what is missing of the given towns, in their order: `missingFirst` says which one goes first. Nothing while another load runs,
-- nothing new once the given number of plots is stored, and what failed rests for half an hour.
create or replace function public.terriq_next_load(args jsonb) returns jsonb
language sql stable security definer set search_path = terriq, extensions, pg_temp as $$
  with resting as (
    select bfs from municipalities where status = 'error' and started_at > now() - interval '30 minutes'),
  outdated as (
    select bfs from municipalities
    where loaded_at is not null and bfs not in (select bfs from resting)
      and (loaded_at < now() - interval '90 days' or data_version <> coalesce(args->'versions'->>canton, data_version))
    order by last_used_at desc limit 1),
  missing as (
    select town::int as bfs from jsonb_array_elements_text(args->'towns') with ordinality as t(town, place)
    where not exists (select from municipalities m where m.bfs = town::int and m.loaded_at is not null)
      and town::int not in (select bfs from resting)
      and (select count(*) from plots) < (args->>'maxPlots')::int
    order by place limit 1)
  select case when exists (select from municipalities where status = 'loading' and started_at > now() - interval '6 minutes') then null
    else to_jsonb(case when (args->>'missingFirst')::boolean then coalesce((select bfs from missing), (select bfs from outdated))
      else coalesce((select bfs from outdated), (select bfs from missing)) end) end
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
