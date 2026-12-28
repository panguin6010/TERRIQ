#!/bin/sh
# Starts a local Postgres with PostGIS on Debian or Ubuntu, and creates the databases for the app and its tests.
set -eu
command -v pg_ctlcluster >/dev/null && ls /usr/share/postgresql/*/extension/postgis.control >/dev/null 2>&1 || {
  apt-get update -qq
  apt-get install -y -qq postgresql postgresql-16-postgis-3
}
pg_ctlcluster 16 main start 2>/dev/null || true
until pg_isready -q; do sleep 0.3; done
run() { su postgres -c "psql -qtAc \"$1\""; }
[ "$(run "select 1 from pg_roles where rolname = 'terriq'")" = 1 ] || run "create role terriq superuser login password 'terriq'"
for name in terriq terriq_test; do
  [ "$(run "select 1 from pg_database where datname = '$name'")" = 1 ] || run "create database $name owner terriq"
done
for role in anon authenticated service_role; do
  [ "$(run "select 1 from pg_roles where rolname = '$role'")" = 1 ] || run "create role $role"
done
# Applies the migrations that the development database does not have yet. The tests do that on their own.
cd "$(dirname "$0")/.."
sql() { PGPASSWORD=terriq psql -h 127.0.0.1 -U terriq -d terriq -qtA -v ON_ERROR_STOP=1 "$@"; }
sql -c "create schema if not exists local; create table if not exists local.migrations (name text primary key)" 2>/dev/null
for file in supabase/migrations/*.sql; do
  name=$(basename "$file")
  [ "$(sql -c "select 1 from local.migrations where name = '$name'")" = 1 ] || sql -1 -f "$file" -c "insert into local.migrations values ('$name')"
done
echo "DATABASE_URL=postgres://terriq:terriq@127.0.0.1:5432/terriq"
