-- Counts the owner lookups of each day, because every canton limits them. Holds which plot was looked up, never by whom
-- or what came out.
create table if not exists terriq.owner_lookups (
  day date not null,
  canton text not null,
  plot_id text not null,
  primary key (day, canton, plot_id)
);
alter table terriq.owner_lookups enable row level security;

-- {id, canton} -> {used, started}. `used` counts today's plots in the canton, `started` says that this one is among them.
create or replace function public.terriq_owner_lookups(args jsonb) returns jsonb
language sql stable security definer set search_path = terriq, extensions, pg_temp as $$
  select jsonb_build_object('used', count(*), 'started', coalesce(bool_or(plot_id = args->>'id'), false))
  from owner_lookups where day = (now() at time zone 'Europe/Zurich')::date and canton = args->>'canton'
$$;

-- {id, canton, limit} -> {allowed, fresh, used}. A plot counts once a day. A null limit counts without refusing.
create or replace function public.terriq_owner_claim(args jsonb) returns jsonb
language plpgsql security definer set search_path = terriq, extensions, pg_temp as $$
declare
  today date := (now() at time zone 'Europe/Zurich')::date;
  before integer;
  started boolean;
begin
  -- Two clicks at the same moment must not both take the last lookup.
  perform pg_advisory_xact_lock(hashtext('terriq_owner_' || (args->>'canton')));
  delete from owner_lookups where day < today - 31;
  select count(*), coalesce(bool_or(plot_id = args->>'id'), false) into before, started
    from owner_lookups where day = today and canton = args->>'canton';
  if started then
    return jsonb_build_object('allowed', true, 'fresh', false, 'used', before);
  elsif before >= (args->>'limit')::int then
    return jsonb_build_object('allowed', false, 'fresh', false, 'used', before);
  end if;
  insert into owner_lookups (day, canton, plot_id) values (today, args->>'canton', args->>'id');
  return jsonb_build_object('allowed', true, 'fresh', true, 'used', before + 1);
end $$;

-- {id, canton}. Takes today's lookup back when the canton refused it.
create or replace function public.terriq_owner_release(args jsonb) returns void
language sql security definer set search_path = terriq, extensions, pg_temp as $$
  delete from owner_lookups where day = (now() at time zone 'Europe/Zurich')::date and canton = args->>'canton' and plot_id = args->>'id'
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
