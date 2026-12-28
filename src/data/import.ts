import type { Geometry, MultiPolygon, Position } from "geojson";
import polylabel from "polylabel";
import type { Database } from "@/db/client";
import { cantons, isCantonCode } from "@/cantons";
import type { ExactZone } from "@/cantons/types";
import { MIN_USABLE_WIDTH } from "@/search/match";
import { fetchBuildings, type Building } from "./buildings";
import { fetchFootprints, type Footprint } from "./footprints";
import { fetchBoundary } from "./geoadmin";
import { mapLimit } from "./http";
import { readNationalZones, type NationalZone } from "./national-zones";
import { fetchPlots, WITHOUT_PLOTS, type Plot } from "./plots";
import { readUnbuilt } from "./unbuilt";

/** Plots below this size are left out. No request will ever ask for them. */
const MIN_AREA = 100;
/** Zone slivers below this share come from inaccurate borders and are ignored. */
const MIN_SHARE = 0.02;
const REGISTER_EXISTING = [1004, 1005];
const REGISTER_PLANNED = [1001, 1002, 1003];
/** One call to the database carries at most this much, so that it stays well within its time limit. */
const CHUNK_ROWS = 500;
const CHUNK_BYTES = 1_500_000;
const PARALLEL = 3;
/** About 350 MB, so that a free database of 500 MB never fills up. */
const MAX_PLOTS = 400_000;

type Box = [number, number, number, number];
export interface Extent { box: Box; wgs: Box; hasExactZones: boolean }

export interface MunicipalityData {
  exactZones: ExactZone[] | null;
  nationalZones: NationalZone[];
  plots: Plot[];
  buildings: Building[];
  footprints: Footprint[];
}

type Report = (progress: number) => Promise<void> | void;
export interface ImportSummary { plots: number; empty: number }

/** Reads one municipality from the official downloads and stores it. Safe to run again. */
export async function importMunicipality(db: Database, bfs: number, report: Report = () => {}): Promise<ImportSummary> {
  try {
    const { name, canton, geometry: boundary } = await fetchBoundary(bfs);
    const extent = await db.call<Extent>("import_start", { bfs, name, canton, boundary });
    const data = await readMunicipality(bfs, name, canton, extent);
    await report(0.4);
    return await storeMunicipality(db, bfs, canton, data, report);
  } catch (error) {
    await db.call("import_report", { bfs, error: error instanceof Error ? error.message : String(error) });
    throw error;
  }
}

async function readMunicipality(bfs: number, name: string, canton: string, { box, wgs, hasExactZones }: Extent): Promise<MunicipalityData> {
  const adapter = isCantonCode(canton) ? cantons[canton] : undefined;
  const [nationalZones, exactZones, footprints, plots, buildings] = await Promise.all([
    readNationalZones(canton, box),
    adapter?.fetchExactZones ? exactZonesOrNone(bfs, hasExactZones, () => adapter.fetchExactZones!({ bfs, name, bbox: box })) : null,
    fetchFootprints(wgs),
    adapter?.fetchPlots ? adapter.fetchPlots({ bfs, name, bbox: box }) : WITHOUT_PLOTS.has(canton) ? readUnbuilt(canton, box) : fetchPlots(canton, bfs),
    fetchBuildings(bfs),
  ]);
  return { nationalZones, exactZones, footprints, plots, buildings };
}

/** A canton's outage only costs the exact zones, unless that would replace good data with worse. */
async function exactZonesOrNone(bfs: number, known: boolean, fetchZones: () => Promise<ExactZone[]>): Promise<ExactZone[] | null> {
  try {
    return await fetchZones();
  } catch (error) {
    if (known) throw error;
    console.warn(`Exact zones for municipality ${bfs} are not available`, error);
    return null;
  }
}

/** Expects that `import_start` has run. */
export async function storeMunicipality(
  db: Database, bfs: number, canton: string, data: MunicipalityData, report: Report = () => {},
): Promise<ImportSummary> {
  const send = <T = void>(name: string, rows: object[], more: object = {}) =>
    mapLimit(chunks(rows), PARALLEL, (chunk) => db.call<T>(name, { bfs, ...more, rows: chunk }));

  await send("import_zones", [
    ...data.nationalZones.map((zone) => ({ kind: "national", source_id: String(zone.id), code: zone.code, name: zone.name, use: zone.use, geometry: zone.geometry })),
    ...(data.exactZones ?? []).map((zone) => ({
      kind: "exact", source_id: zone.sourceId, code: zone.code, name: zone.name, use: zone.use, floors: zone.floors,
      az_min: zone.azMin, az_max: zone.azMax, az_housing_max: zone.azHousingMax, bmz_max: zone.bmzMax, uez_max: zone.uezMax,
      height_max: zone.heightMax, document_url: zone.documentUrl, geometry: zone.geometry,
    })),
  ]);
  await report(0.5);
  const zones = [...data.nationalZones, ...(data.exactZones ?? [])].map((zone) => boundsOf(zone.geometry));
  await Promise.all([
    send("import_buildings", data.buildings),
    send("import_footprints", data.footprints),
  ]);
  await report(0.65);
  const stored = await send<{ id: string; buildable: Geometry }[]>(
    "import_plots",
    data.plots.filter((plot) => {
      const box = boundsOf(plot.geometry);
      return zones.some((zone) => zone[0] <= box[2] && zone[2] >= box[0] && zone[1] <= box[3] && zone[3] >= box[1]);
    }),
    { canton, minArea: MIN_AREA, minShare: MIN_SHARE },
  );
  await report(0.85);
  // Measured here, because the PostGIS equivalent can run for minutes on long, thin roads.
  await send("import_widths", stored.flat().map(({ id, buildable }) => ({ id, width: usableWidth(buildable) })));
  await db.call("import_analyze");
  await db.call("import_join", { bfs, existing: REGISTER_EXISTING, planned: REGISTER_PLANNED });
  await report(0.95);
  return db.call<ImportSummary>("import_finish", { bfs, minWidth: MIN_USABLE_WIDTH, maxPlots: MAX_PLOTS });
}

export function chunks<T extends object>(rows: T[], maxRows = CHUNK_ROWS, maxBytes = CHUNK_BYTES): T[][] {
  const result: T[][] = [];
  let size = Infinity;
  for (const row of rows) {
    const bytes = JSON.stringify(row).length;
    if (size + bytes > maxBytes || result.at(-1)!.length >= maxRows) {
      result.push([]);
      size = 0;
    }
    result.at(-1)!.push(row);
    size += bytes;
  }
  return result;
}

function boundsOf(shape: Geometry): Box {
  const box: Box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const polygon of polygonsOf(shape))
    for (const [e, n] of (polygon[0] ?? []) as [number, number][]) {
      box[0] = Math.min(box[0], e);
      box[1] = Math.min(box[1], n);
      box[2] = Math.max(box[2], e);
      box[3] = Math.max(box[3], n);
    }
  return box;
}

const polygonsOf = (shape: Geometry): Position[][][] =>
  shape.type === "Polygon" ? [shape.coordinates] : shape.type === "MultiPolygon" ? (shape as MultiPolygon).coordinates : [];

/** Diameter of the widest circle inside the shape, to half a metre. Tells a building plot from a road. */
export function usableWidth(shape: Geometry): number {
  return Math.max(0, ...polygonsOf(shape).map((polygon) => 2 * polylabel(polygon as number[][][], 0.25).distance));
}
