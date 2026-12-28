-- All geometry is stored in EPSG:2056 (LV95, metres), so areas and distances are true to scale.
create extension if not exists postgis;

create table if not exists municipalities (
  bfs integer primary key,
  name text not null,
  canton text not null,
  -- Empty only between the moment a load is claimed and the first answer from the federal service.
  geom geometry(MultiPolygon, 2056),
  status text not null default 'loading' check (status in ('loading', 'ready', 'error')),
  progress real not null default 0,
  error text,
  has_exact_zones boolean not null default false,
  started_at timestamptz not null default now(),
  loaded_at timestamptz
);

-- kind 'national' = harmonised federal zone type; 'exact' = the municipality's own zone.
create table if not exists zones (
  id bigint generated always as identity primary key,
  bfs integer not null references municipalities on delete cascade,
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
  document_url text,
  geom geometry(Geometry, 2056) not null,
  unique (bfs, kind, source_id)
);
-- Added later. Databases that already exist get the column here.
alter table zones add column if not exists height_max real;
create index if not exists zones_geom on zones using gist (geom);

create table if not exists plots (
  id text primary key,
  bfs integer not null references municipalities on delete cascade,
  canton text not null,
  egrid text,
  number text not null,
  geom geometry(Geometry, 2056) not null,
  center geometry(Point, 2056) not null,
  area real not null,
  -- The part inside building zones, and the diameter of the widest circle that fits there.
  buildable_area real not null,
  usable_width real not null,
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
create index if not exists plots_geom on plots using gist (geom);
create index if not exists plots_search on plots (bfs, buildable_area);

create table if not exists buildings (
  egid text primary key,
  bfs integer not null references municipalities on delete cascade,
  egrid text,
  status integer not null,
  footprint real,
  floors integer,
  year integer,
  address text,
  geom geometry(Point, 2056) not null
);
create index if not exists buildings_geom on buildings using gist (geom);

create table if not exists footprints (
  id bigint generated always as identity primary key,
  bfs integer not null references municipalities on delete cascade,
  height real not null,
  geom geometry(Geometry, 2056) not null
);
create index if not exists footprints_geom on footprints using gist (geom);

-- User data. No foreign key to plots: a re-import must never delete what somebody typed.
create table if not exists shortlist (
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

create table if not exists confirmed_zones (
  plot_id text primary key,
  code text not null,
  confirmed_at timestamptz not null default now()
);

-- Zones read plot by plot from an official extract. Kept when the municipality is loaded again.
create table if not exists looked_up_zones (
  plot_id text primary key,
  zone jsonb not null,
  looked_up_at timestamptz not null default now()
);

create table if not exists settings (
  key text primary key,
  value jsonb not null
);

-- Supabase offers every table of this schema through a public web API. Without a policy, row level security
-- closes the tables to it. The app connects as their owner and is not affected.
alter table municipalities enable row level security;
alter table zones enable row level security;
alter table plots enable row level security;
alter table buildings enable row level security;
alter table footprints enable row level security;
alter table shortlist enable row level security;
alter table confirmed_zones enable row level security;
alter table looked_up_zones enable row level security;
alter table settings enable row level security;
