import type { Queryable } from "@/db/client";
import { cantons, isCantonCode, municipalRules } from "@/cantons";
import type { PlotZone, ZoneRule, ZoneUse } from "@/cantons/types";
import { judgeDevelopment, judgeZone, looksLikeStreet, MIN_USABLE_WIDTH } from "./match";
import type { Filters, PlotResult, ZoneInfo, ZoneOption } from "./types";

interface ZoneRow {
  id: number; kind: "national" | "exact"; code: string; name: string; use: ZoneUse; floors: number | null;
  az_min: number | null; az_max: number | null; az_housing_max: number | null; bmz_max: number | null; uez_max: number | null; height_max: number | null; document_url: string | null;
}
interface PlotRow {
  id: string; bfs: number; municipality: string; canton: string; egrid: string | null; number: string; address: string | null;
  area: number; buildable_area: number; usable_width: number; lon: number; lat: number;
  national_zones: { zoneId: number; share: number }[]; exact_zones: { zoneId: number; share: number }[];
  buildings: number; planned_buildings: number; footprint: number; floor_area: number | null;
  floor_area_source: "register" | "estimate" | null; confirmed_code: string | null; looked_up: PlotZone | null;
}

const PLOT_COLUMNS = `p.id, p.bfs, m.name municipality, p.canton, p.egrid, p.number, p.address, p.area, p.buildable_area, p.usable_width,
  st_x(st_transform(p.center, 4326)) lon, st_y(st_transform(p.center, 4326)) lat, p.national_zones, p.exact_zones,
  p.buildings, p.planned_buildings, p.footprint, p.floor_area, p.floor_area_source, c.code confirmed_code, l.zone looked_up`;
const PLOT_TABLES = `plots p join municipalities m on m.bfs = p.bfs left join confirmed_zones c on c.plot_id = p.id left join looked_up_zones l on l.plot_id = p.id`;

const fromRule = (rule: ZoneRule): ZoneOption => ({
  code: rule.code, name: rule.name, use: rule.use, floors: rule.floors, azMin: rule.azMin, azMax: rule.azMax,
  azHousingMax: rule.azHousingMax ?? null, bmzMax: rule.bmzMax ?? null, uezMax: rule.uezMax ?? null, heightMax: rule.heightMax ?? null,
});
const round2 = (value: number | null) => (value === null ? null : Math.round(value * 100) / 100);

export function describeZone(plot: PlotRow, zones: Map<number, ZoneRow>): ZoneInfo | null {
  const nationalMain = plot.national_zones[0] && zones.get(plot.national_zones[0].zoneId);
  const nationalName = nationalMain?.name ?? null;
  const rules = municipalRules(plot.canton, plot.bfs);

  if (plot.confirmed_code) {
    const rule = rules?.zones.find((zone) => zone.code === plot.confirmed_code);
    if (rule)
      return { certainty: "confirmed", options: [fromRule(rule)], nationalName, share: 1, documentUrl: rules!.source.url };
  }
  const exactMain = plot.exact_zones[0];
  const exact = exactMain && zones.get(exactMain.zoneId);
  if (exact)
    return {
      certainty: "exact", nationalName, share: exactMain.share, documentUrl: exact.document_url,
      options: [{
        code: exact.code, name: exact.name, use: exact.use, floors: exact.floors, azMin: round2(exact.az_min),
        azMax: round2(exact.az_max), azHousingMax: round2(exact.az_housing_max), bmzMax: round2(exact.bmz_max), uezMax: round2(exact.uez_max), heightMax: round2(exact.height_max),
      }],
    };
  if (plot.looked_up)
    return {
      certainty: "exact", options: [fromRule(plot.looked_up)], nationalName, share: plot.looked_up.share, documentUrl: plot.looked_up.documentUrl,
    };
  if (!nationalMain) return null;
  const candidates = rules?.zones.filter((zone) => zone.use === nationalMain.use) ?? [];
  return {
    certainty: candidates.length ? "candidates" : "national", nationalName, share: plot.national_zones[0]!.share,
    documentUrl: candidates.length ? rules!.source.url : null,
    options: candidates.length
      ? candidates.map(fromRule)
      : [{ code: "", name: nationalMain.name, use: nationalMain.use, floors: null, azMin: null, azMax: null, azHousingMax: null, bmzMax: null, uezMax: null, heightMax: null }],
  };
}

function toResult(row: PlotRow, zones: Map<number, ZoneRow>, filters: Filters): PlotResult | null {
  const zone = describeZone(row, zones);
  if (!zone) return null;
  const judged = judgeZone(zone, filters);
  if (!judged) return null;
  const plot = {
    buildings: row.buildings, footprint: row.footprint, buildableArea: row.buildable_area, floorArea: row.floor_area,
  };
  return {
    id: row.id, bfs: row.bfs, municipality: row.municipality, canton: row.canton, number: row.number, egrid: row.egrid,
    address: row.address, area: Math.round(row.area), buildableArea: Math.round(row.buildable_area),
    usableWidth: Math.round(row.usable_width), center: [row.lon, row.lat], verdict: judged.verdict,
    unverified: judged.unverified, zone: { ...zone, options: judged.options },
    ...judgeDevelopment(plot, judged.options, filters), buildings: row.buildings, plannedBuildings: row.planned_buildings,
    footprint: Math.round(row.footprint), floorArea: row.floor_area === null ? null : Math.round(row.floor_area),
    floorAreaSource: row.floor_area_source,
  };
}

async function loadZones(db: Queryable, bfs: number[]): Promise<Map<number, ZoneRow>> {
  const rows = await db.query<ZoneRow>(
    `select id::int, kind, code, name, use, floors, az_min, az_max, az_housing_max, bmz_max, uez_max, height_max, document_url from zones where bfs = any($1::int[])`,
    [bfs],
  );
  return new Map(rows.map((row) => [row.id, row]));
}

export const RESULT_LIMIT = 300;
export interface SearchAnswer {
  results: PlotResult[];
  total: number;
  counts: { match: number; possible: number; empty: number; underused: number };
  /** Plots that fit by zone and size but are left out because of what stands on them. */
  leftOut: { built: number; unknown: number };
  /** Municipalities the answer covers. `lookup`: the canton can name the exact zone plot by plot. */
  covered: { bfs: number; name: string; canton: string; exact: boolean; lookup: boolean }[];
  /** Credits that cantons ask for. */
  attributions: string[];
}

export async function searchPlots(db: Queryable, filters: Filters): Promise<SearchAnswer> {
  const bfsWanted = filters.places.flatMap((place) => (place.kind === "municipality" ? [place.bfs] : []));
  const cantonsWanted = filters.places.flatMap((place) => (place.kind === "canton" ? [place.canton] : []));
  const loaded = await db.query<Omit<SearchAnswer["covered"][number], "lookup">>(
    `select bfs, name, canton, has_exact_zones exact from municipalities
     where loaded_at is not null and (bfs = any($1::int[]) or canton = any($2::text[]) or $3) order by name`,
    [bfsWanted, cantonsWanted, filters.places.length === 0],
  );
  const covered = loaded.map((row) => ({ ...row, lookup: isCantonCode(row.canton) && Boolean(cantons[row.canton].lookupZone) }));
  const bfs = covered.map((row) => row.bfs);
  const [rows, zones] = await Promise.all([
    db.query<PlotRow>(
      `select ${PLOT_COLUMNS} from ${PLOT_TABLES}
       where p.bfs = any($1::int[]) and p.buildable_area >= $2 and ($3::real is null or p.buildable_area <= $3::real) and p.usable_width >= $4`,
      [bfs, filters.areaMin ?? 0, filters.areaMax, MIN_USABLE_WIDTH],
    ),
    loadZones(db, bfs),
  ]);

  const fitting = rows
    .filter((row) => !looksLikeStreet(row.usable_width, row.buildable_area))
    .flatMap((row) => toResult(row, zones, filters) ?? []);
  const wanted = (plot: PlotResult) =>
    filters.development === "all" ? plot.development === "empty" || plot.development === "underused" : plot.development === filters.development;
  const results = fitting.filter(wanted).sort(byPromise);
  const count = (test: (plot: PlotResult) => boolean, list = results) => list.filter(test).length;
  const attributions = [...new Set(covered.flatMap(({ canton }) => (isCantonCode(canton) && cantons[canton].attribution) || []))];
  return {
    attributions,
    results: results.slice(0, RESULT_LIMIT), total: results.length, covered,
    counts: {
      match: count((p) => p.verdict === "match"), possible: count((p) => p.verdict === "possible"),
      empty: count((p) => p.development === "empty"), underused: count((p) => p.development === "underused"),
    },
    leftOut: { built: count((p) => p.development === "built", fitting), unknown: count((p) => p.development === "unknown", fitting) },
  };
}

/** Confirmed matches first, then empty plots, then the largest. */
function byPromise(a: PlotResult, b: PlotResult): number {
  return (
    Number(b.verdict === "match") - Number(a.verdict === "match") ||
    Number(b.development === "empty") - Number(a.development === "empty") ||
    b.buildableArea - a.buildableArea
  );
}

/** One plot on its own, judged without any criteria, plus every zone it could be in. */
export async function getPlot(db: Queryable, id: string): Promise<PlotResult | null> {
  const [row] = await db.query<PlotRow>(`select ${PLOT_COLUMNS} from ${PLOT_TABLES} where p.id = $1`, [id]);
  if (!row) return null;
  const zones = await loadZones(db, [row.bfs]);
  const filters: Filters = { places: [], areaMin: null, areaMax: null, azMin: null, floorsMin: null, use: "any", development: "all" };
  const result = toResult(row, zones, filters);
  const zone = describeZone(row, zones);
  return result && zone ? { ...result, zone } : null;
}

export async function getOutlines(db: Queryable, ids: string[]): Promise<GeoJSON.FeatureCollection> {
  const rows = await db.query<{ id: string; geometry: string }>(
    `select id, st_asgeojson(st_transform(geom, 4326), 7) geometry from plots where id = any($1::text[])`, [ids],
  );
  return {
    type: "FeatureCollection",
    features: rows.map(({ id, geometry }) => ({ type: "Feature", id, properties: { id }, geometry: JSON.parse(geometry) as GeoJSON.Geometry })),
  };
}
