-- Every report shows that the load is alive. The largest cities take longer than the six minutes after which a silent load
-- counts as broken off, so those six minutes now run from the last report.
-- {bfs, progress} or {bfs, error}
create or replace function public.terriq_import_report(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp as $$
  update municipalities set
    started_at = now(),
    progress = coalesce((args->>'progress')::real, progress),
    error = args->>'error',
    status = case when args->>'error' is null then status else 'error' end
  where bfs = (args->>'bfs')::int and (status = 'loading' or args->>'error' is not null)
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
