import type { Geometry, MultiPolygon } from "geojson";
import polylabel from "polylabel";
import type { Database, Queryable } from "@/db/client";
import { cantons, isCantonCode } from "@/cantons";
import type { ExactZone, ZoneUse } from "@/cantons/types";
import { fetchFootprints, type Footprint } from "./footprints";
import {
  fetchBoundary, grid, identifyAll, LAYERS,
  type Box, type BuildingProperties, type Feature, type NationalZoneProperties, type PlotProperties,
} from "./geoadmin";

/** Harmonised zone types of the federal office for spatial development (ARE). */
const NATIONAL_USE: Record<string, ZoneUse> = {
  "11": "residential", "12": "work", "13": "mixed", "14": "centre", "15": "public",
  "16": "restricted", "17": "other", "18": "other", "19": "other",
};
const TILE = 300;
/** Plots below this size are left out. No request will ever ask for them. */
const MIN_AREA = 100;
/** Zone slivers below this share come from inaccurate borders and are ignored. */
const MIN_SHARE = 0.02;
export const REGISTER_EXISTING = [1004, 1005];
export const REGISTER_PLANNED = [1001, 1002, 1003];

export interface MunicipalityData {
  bfs: number;
  name: string;
  canton: string;
  boundary: MultiPolygon;
  exactZones: ExactZone[] | null;
  nationalZones: Feature<NationalZoneProperties>[];
  plots: Feature<PlotProperties>[];
  buildings: Feature<BuildingProperties>[];
  footprints: Footprint[];
}

type Report = (progress: number) => Promise<void> | void;

/** Reads one municipality from the official services and stores it. Safe to run again. */
export async function importMunicipality(db: Database, bfs: number, report: Report = () => {}): Promise<void> {
  try {
    await storeMunicipality(db, await readMunicipality(db, bfs, report));
  } catch (error) {
    await db.query("update municipalities set status = 'error', error = $2 where bfs = $1", [
      bfs, error instanceof Error ? error.message : String(error),
    ]);
    throw error;
  }
}

/** Only reads. The database is used for the municipality's row and for geometry, not for plots. */
export async function readMunicipality(db: Database, bfs: number, report: Report = () => {}): Promise<MunicipalityData> {
  const { name, canton, geometry: boundary } = await fetchBoundary(bfs);
  await registerMunicipality(db, { bfs, name, canton, boundary });
  const [extent] = await db.query<{ box: Box; wgs: Box }>(
    `with m as (select geom, st_transform(geom, 4326) g4 from municipalities where bfs = $1)
     select json_build_array(st_xmin(geom), st_ymin(geom), st_xmax(geom), st_ymax(geom)) box,
            json_build_array(st_xmin(g4), st_ymin(g4), st_xmax(g4), st_ymax(g4)) wgs from m`,
    [bfs],
  );
  const { box, wgs } = extent!;
  const adapter = isCantonCode(canton) ? cantons[canton] : undefined;

  const [allZones, exactZones, footprints] = await Promise.all([
    identifyAll<NationalZoneProperties>(LAYERS.zones, grid(box, 1000)),
    adapter?.fetchExactZones ? exactZonesOrNone(db, bfs, () => adapter.fetchExactZones!({ bfs, name, bbox: box })) : null,
    fetchFootprints(wgs),
  ]);
  const nationalZones = allZones.filter((zone) => Number(zone.properties.bfs_no) === bfs);

  // Only tiles that touch a building zone are read. That skips forest and farmland.
  const tiles = await tilesInZones(db, grid(box, TILE), [
    ...nationalZones.map((zone) => zone.geometry),
    ...(exactZones ?? []).map((zone) => zone.geometry),
  ]);
  let done = 0;
  const onTile = () => {
    done++;
    if (done % 10 === 0) void report(0.1 + (0.75 * done) / (tiles.length * 2));
  };
  const [plots, buildings] = await Promise.all([
    identifyAll<PlotProperties>(LAYERS.plots, tiles, onTile),
    identifyAll<BuildingProperties>(LAYERS.buildings, tiles, onTile),
  ]);
  await report(0.88);
  return { bfs, name, canton, boundary, exactZones, nationalZones, plots, buildings, footprints };
}

/** A canton's outage only costs the exact zones, unless that would replace good data with worse. */
async function exactZonesOrNone(db: Queryable, bfs: number, fetchZones: () => Promise<ExactZone[]>): Promise<ExactZone[] | null> {
  try {
    return await fetchZones();
  } catch (error) {
    const [known] = await db.query<{ exact: boolean }>("select has_exact_zones exact from municipalities where bfs = $1", [bfs]);
    if (known?.exact) throw error;
    console.warn(`Exact zones for municipality ${bfs} are not available`, error);
    return null;
  }
}

export async function registerMunicipality(
  db: Queryable,
  { bfs, name, canton, boundary }: Pick<MunicipalityData, "bfs" | "name" | "canton" | "boundary">,
): Promise<void> {
  await db.query(
    `insert into municipalities (bfs, name, canton, geom, status, progress, started_at)
     values ($1, $2, $3, st_setsrid(st_multi(st_geomfromgeojson($4)), 2056), 'loading', 0.02, now())
     on conflict (bfs) do update set name = excluded.name, canton = excluded.canton, geom = excluded.geom,
       status = 'loading', progress = 0.02, error = null, started_at = now()`,
    [bfs, name, canton, JSON.stringify(boundary)],
  );
}

async function tilesInZones(db: Queryable, boxes: Box[], geometries: object[]): Promise<Box[]> {
  const rows = await db.query<{ i: number }>(
    `with z as materialized (
       select st_setsrid(st_geomfromgeojson(value::text), 2056) geom from json_array_elements($1::json)),
     b as (select (ord - 1)::int i, st_makeenvelope((v->>0)::float8, (v->>1)::float8, (v->>2)::float8, (v->>3)::float8, 2056) geom
           from json_array_elements($2::json) with ordinality t(v, ord))
     select i from b where exists (select 1 from z where st_intersects(z.geom, b.geom)) order by i`,
    [JSON.stringify(geometries), JSON.stringify(boxes)],
  );
  return rows.map(({ i }) => boxes[i]!);
}

export async function storeMunicipality(db: Database, data: MunicipalityData): Promise<void> {
  const { bfs, canton } = data;
  await db.transaction(async (tx) => {
    for (const table of ["plots", "zones", "buildings", "footprints"])
      await tx.query(`delete from ${table} where bfs = $1`, [bfs]);

    const zones = [
      ...data.nationalZones.map((zone) => ({
        kind: "national", source_id: String(zone.id), code: zone.properties.ch_code_hn, name: zone.properties.ch_bez_d,
        use: NATIONAL_USE[zone.properties.ch_code_hn] ?? "other", geometry: zone.geometry,
      })),
      ...(data.exactZones ?? []).map((zone) => ({
        kind: "exact", source_id: zone.sourceId, code: zone.code, name: zone.name, use: zone.use, floors: zone.floors,
        az_min: zone.azMin, az_max: zone.azMax, az_housing_max: zone.azHousingMax ?? null, bmz_max: zone.bmzMax ?? null, uez_max: zone.uezMax ?? null, height_max: zone.heightMax ?? null,
        document_url: zone.documentUrl, geometry: zone.geometry,
      })),
    ];
    await insertAll(tx, zones, (json) => [
      `insert into zones (bfs, kind, source_id, code, name, use, floors, az_min, az_max, az_housing_max, bmz_max, uez_max, height_max, document_url, geom)
       select $1, kind, source_id, code, name, use, floors, az_min, az_max, az_housing_max, bmz_max, uez_max, height_max, document_url,
              st_collectionextract(st_makevalid(st_setsrid(st_geomfromgeojson(geometry::text), 2056)), 3)
       from json_to_recordset($2::json) as r(kind text, source_id text, code text, name text, use text, floors int,
         az_min real, az_max real, az_housing_max real, bmz_max real, uez_max real, height_max real, document_url text, geometry json)
       on conflict do nothing`,
      [bfs, json],
    ]);

    // Buildings appear once per entrance in the register.
    const buildings = new Map(data.buildings.map(({ properties: p }) => [p.egid, {
      egid: String(p.egid), egrid: p.egrid, status: p.gstat, footprint: p.garea, floors: p.gastw, year: p.gbauj,
      e: p.gkode, n: p.gkodn,
      address: [p.strname_deinr, [p.plz_plz6?.split("/")[0], p.dplzname].filter(Boolean).join(" ")].filter(Boolean).join(", "),
    }]));
    await insertAll(tx, [...buildings.values()], (json) => [
      `insert into buildings (egid, bfs, egrid, status, footprint, floors, year, address, geom)
       select egid, $1, egrid, status, footprint, floors, year, address, st_setsrid(st_point(e, n), 2056)
       from json_to_recordset($2::json) as r(egid text, egrid text, status int, footprint real, floors int, year int,
         address text, e float8, n float8)
       on conflict (egid) do nothing`,
      [bfs, json],
    ]);

    await insertAll(tx, data.footprints, (json) => [
      `insert into footprints (bfs, height, geom)
       select $1, height, geom from (
         select height, st_collectionextract(st_makevalid(st_transform(st_setsrid(st_geomfromgeojson(geometry::text), 4326), 2056)), 3) geom
         from json_to_recordset($2::json) as r(height real, geometry json)) f
       where not st_isempty(geom)`,
      [bfs, json],
    ]);

    const plots = data.plots.map((plot) => ({
      id: `${plot.properties.ak}-${plot.properties.egris_egrid || plot.id}`, egrid: plot.properties.egris_egrid || null,
      number: plot.properties.number, geometry: plot.geometry,
    }));
    // The planner has no statistics on rows written in this transaction until they are analysed.
    await tx.query("analyze zones, buildings, footprints");
    const stored = await insertAll<{ id: string; buildable: string }>(tx, plots, (json) => [PLOT_SQL, [bfs, json, canton, MIN_AREA, MIN_SHARE]]);
    // Measured here, because the PostGIS equivalent can run for minutes on long, thin roads.
    const widths = stored.map(({ id, buildable }) => ({ id, width: usableWidth(JSON.parse(buildable) as Geometry) }));
    await insertAll(tx, widths, (json) => [
      "update plots p set usable_width = r.width from json_to_recordset($1::json) as r(id text, width real) where p.id = r.id",
      [json],
    ]);
    await tx.query("analyze plots");
    await tx.query(BUILDING_SQL, [bfs, REGISTER_EXISTING, REGISTER_PLANNED]);
    await tx.query(
      `update municipalities set status = 'ready', progress = 1, error = null, loaded_at = now(), has_exact_zones = $2 where bfs = $1`,
      [bfs, (data.exactZones?.length ?? 0) > 0],
    );
  });
}

async function insertAll<T = never>(tx: Queryable, rows: object[], statement: (json: string) => [string, unknown[]]): Promise<T[]> {
  const returned: T[] = [];
  for (let start = 0; start < rows.length; start += 500) {
    const [sql, params] = statement(JSON.stringify(rows.slice(start, start + 500)));
    returned.push(...(await tx.query<T>(sql, params)));
  }
  return returned;
}

const PLOT_SQL = `
with incoming as materialized (
  select id, egrid, number, st_collectionextract(st_makevalid(st_setsrid(st_geomfromgeojson(geometry::text), 2056)), 3) geom
  from json_to_recordset($2::json) as r(id text, egrid text, number text, geometry json)
), here as materialized (
  select i.* from incoming i join municipalities m on m.bfs = $1
  where st_area(i.geom) >= $4 and st_intersects(m.geom, st_pointonsurface(i.geom))
), parts as materialized (
  select h.id, z.id zone_id, z.kind, st_collectionextract(st_intersection(h.geom, z.geom), 3) part
  from here h join zones z on z.bfs = $1 and st_intersects(h.geom, z.geom)
), shares as (
  select p.id, p.kind, p.zone_id, st_area(p.part) / st_area(h.geom) share from parts p join here h using (id)
), lists as (
  select id,
    coalesce(jsonb_agg(jsonb_build_object('zoneId', zone_id, 'share', round(share::numeric, 3)) order by share desc)
      filter (where kind = 'national'), '[]') national_zones,
    coalesce(jsonb_agg(jsonb_build_object('zoneId', zone_id, 'share', round(share::numeric, 3)) order by share desc)
      filter (where kind = 'exact'), '[]') exact_zones,
    bool_or(kind = 'exact') has_exact
  from shares where share >= $5 group by id
), buildable as (
  -- The exact plan wins over the national one, which is updated less often.
  select l.id, st_collectionextract(st_collect(p.part), 3) geom from lists l
  join parts p on p.id = l.id and p.kind = case when l.has_exact then 'exact' else 'national' end group by l.id
)
insert into plots (id, bfs, canton, egrid, number, geom, center, area, buildable_area, usable_width, national_zones, exact_zones)
select h.id, $1, $3, h.egrid, h.number, h.geom, st_pointonsurface(h.geom), st_area(h.geom), st_area(b.geom),
       0, l.national_zones, l.exact_zones
from here h join lists l using (id) join buildable b using (id)
where not st_isempty(b.geom) and st_area(b.geom) >= $4
on conflict (id) do nothing
returning id, (select st_asgeojson(b.geom, 2) from buildable b where b.id = plots.id) buildable`;

/** Diameter of the widest circle inside the shape, to half a metre. Tells a building plot from a road. */
export function usableWidth(shape: Geometry): number {
  const polygons = shape.type === "Polygon" ? [shape.coordinates] : shape.type === "MultiPolygon" ? shape.coordinates : [];
  return Math.max(0, ...polygons.map((polygon) => 2 * polylabel(polygon as number[][][], 0.25).distance));
}

/** Joins buildings to plots, and estimates the existing floor area. */
const BUILDING_SQL = `
with registered as (
  select p.id, count(*) filter (where b.status = any($2::int[])) buildings,
    count(*) filter (where b.status = any($3::int[])) planned,
    sum(b.footprint * b.floors) filter (where b.status = any($2::int[])) floor_area,
    bool_and(b.footprint is not null and b.floors is not null) filter (where b.status = any($2::int[])) complete,
    max(b.year) filter (where b.status = any($2::int[])) newest, min(b.year) filter (where b.status = any($2::int[])) oldest,
    (array_agg(b.address order by b.egid) filter (where b.address <> ''))[1] address
  from plots p join buildings b on b.bfs = $1 and st_contains(p.geom, b.geom) where p.bfs = $1 group by p.id
), drawn as (
  select id, sum(part) footprint, sum(part * greatest(1, round(height / 3))) floor_area from (
    select p.id, f.height, st_area(st_intersection(p.geom, f.geom)) part
    from plots p join footprints f on f.bfs = $1 and st_intersects(p.geom, f.geom) where p.bfs = $1) x
  where part >= 5 group by id
)
update plots p set
  buildings = coalesce(r.buildings, 0), planned_buildings = coalesce(r.planned, 0), footprint = coalesce(d.footprint, 0),
  floor_area = case when r.complete then r.floor_area when d.floor_area is not null then d.floor_area
                    when coalesce(r.buildings, 0) = 0 then 0 end,
  floor_area_source = case when r.complete then 'register' when d.floor_area is not null then 'estimate' end,
  newest_year = r.newest, oldest_year = r.oldest, address = r.address
from plots q left join registered r on r.id = q.id left join drawn d on d.id = q.id
where q.id = p.id and p.bfs = $1`;
