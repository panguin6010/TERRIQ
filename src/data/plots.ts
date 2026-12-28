import type { MultiPolygon } from "geojson";
import type { CadastralPlot, CantonCode } from "@/cantons/types";
import { cantons, isCantonCode } from "@/cantons";
import { UpstreamError } from "./http";
import { readDbf, readPolygons, type Attributes } from "./shapefile";
import { readRemoteZip } from "./zip";

/**
 * Official cadastral survey as open data, one archive per municipality. Free to use with the credit
 * "Amtliche Vermessung Schweiz". The list of archives: https://data.geo.admin.ch/ch.swisstopo-vd.amtliche-vermessung/meta.txt
 */
const ARCHIVES = "https://api3.geo.admin.ch/featureattachments/ch.swisstopo-vd.amtliche-vermessung/DM01AVCH24D/SHP";
const LAYER = "de/Li_Liegenschaft_A";
/** These cantons do not take part in the open data yet (list checked on 2026-12-28). */
export const WITHOUT_PLOTS: ReadonlySet<string> = new Set<CantonCode>(["JU", "LU", "NE", "NW", "OW", "VD"]);

/** Whether plots exist for a canton at all, from the national download or from its own source. */
export const hasPlots = (canton: string) => !WITHOUT_PLOTS.has(canton) || (isCantonCode(canton) && Boolean(cantons[canton].fetchPlots));

export type Plot = CadastralPlot;

export async function fetchPlots(canton: string, bfs: number): Promise<Plot[]> {
  const url = `${ARCHIVES}/${canton}/${bfs}.zip`;
  const files = await readRemoteZip(url, [`${LAYER}.dbf`, `${LAYER}.shp`]);
  const plots = toPlots(canton, readDbf(files.get(`${LAYER}.dbf`)!), readPolygons(files.get(`${LAYER}.shp`)!));
  if (plots.length === 0) throw new UpstreamError(new URL(url).host, null, `no plots in ${url}`);
  return plots;
}

/** A plot cut in two by a road has one row per part. */
export function toPlots(canton: string, rows: Attributes[], shapes: (MultiPolygon | null)[]): Plot[] {
  const plots = new Map<string, Plot>();
  rows.forEach((row, index) => {
    const geometry = shapes[index];
    const number = row.R1_NUMMER ?? "";
    if (!geometry || !number) return;
    const egrid = /^CH\d{12}$/.test(row.R1_EGRIS_E ?? "") ? row.R1_EGRIS_E! : null;
    const id = `${canton}-${egrid ?? `${row.R1_NBIDENT}-${number}`}`;
    const known = plots.get(id);
    if (known) known.geometry.coordinates.push(...geometry.coordinates);
    else plots.set(id, { id, egrid, number, geometry });
  });
  return [...plots.values()];
}
