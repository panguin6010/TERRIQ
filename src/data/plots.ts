import type { MultiPolygon } from "geojson";
import type { CadastralPlot, CantonCode, GroundCover } from "@/cantons/types";
import { UpstreamError } from "./http";
import { readDbf, readPolygons, type Attributes } from "./shapefile";
import { readRemoteZip } from "./zip";

/**
 * Official cadastral survey as open data, one archive per municipality. Free to use with the credit
 * "Amtliche Vermessung Schweiz". The list of archives: https://data.geo.admin.ch/ch.swisstopo-vd.amtliche-vermessung/meta.txt
 */
const ARCHIVES = "https://api3.geo.admin.ch/featureattachments/ch.swisstopo-vd.amtliche-vermessung/DM01AVCH24D/SHP";
const LAYER = "de/Li_Liegenschaft_A";
const GROUND = "de/Bo_BoFlaeche_A";
/** Survey classes on which nobody builds. The names are the same in every canton. */
const STREET = /Strasse_Weg|Trottoir|Verkehrsinsel/;
const FIXED = /Bahn|Flugplatz|^Gewaesser|geschlossener_Wald/;
/** These cantons do not take part in the open data yet (list checked on 2026-12-28). Unbuilt areas stand in for their plots. */
export const WITHOUT_PLOTS: ReadonlySet<string> = new Set<CantonCode>(["JU", "LU", "NE", "NW", "OW", "VD"]);

export type Plot = CadastralPlot;

export interface Survey { plots: Plot[]; covers: GroundCover[] }

export async function fetchPlots(canton: string, bfs: number): Promise<Survey> {
  const url = `${ARCHIVES}/${canton}/${bfs}.zip`;
  const files = await readRemoteZip(url, [`${LAYER}.dbf`, `${LAYER}.shp`, `${GROUND}.dbf`, `${GROUND}.shp`]);
  const plots = toPlots(canton, readDbf(files.get(`${LAYER}.dbf`)!), readPolygons(files.get(`${LAYER}.shp`)!));
  if (plots.length === 0) throw new UpstreamError(new URL(url).host, null, `no plots in ${url}`);
  return { plots, covers: toCovers(readDbf(files.get(`${GROUND}.dbf`)!), readPolygons(files.get(`${GROUND}.shp`)!)) };
}

export function toCovers(rows: Attributes[], shapes: (MultiPolygon | null)[]): GroundCover[] {
  return rows.flatMap(({ ART_TXT: kind = "" }, index) => {
    const geometry = shapes[index];
    const fixed = FIXED.test(kind);
    return geometry && (fixed || STREET.test(kind)) ? [{ geometry, fixed }] : [];
  });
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
