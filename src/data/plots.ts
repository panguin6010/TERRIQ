import type { MultiPolygon } from "geojson";
import type { CadastralPlot, CantonCode, GroundCover } from "@/cantons/types";
import { readArchives } from "./archives";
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
const WITHOUT_PLOTS: ReadonlySet<string> = new Set<CantonCode>(["JU", "LU", "NE", "NW", "OW", "VD"]);

/** Moutier belongs to Jura since 2026. The survey still files it under Bern, with its old number. */
const FILED_ELSEWHERE: Record<number, string> = { 6831: "BE/700" };
export const hasSurvey = (canton: string, bfs: number) => !WITHOUT_PLOTS.has(canton) || bfs in FILED_ELSEWHERE;

export type Plot = CadastralPlot;

export interface Survey { plots: Plot[]; covers: GroundCover[] }

export async function fetchPlots(canton: string, bfs: number): Promise<Survey> {
  const surveys: Survey[] = [];
  const plots = await readArchives(bfs, async (number) => {
    const survey = await fetchArchive(canton, number);
    surveys.push(survey);
    return survey.plots;
  }, ({ id }) => id);
  // Not the ground of an archive that added no plot: counted twice, it would seem to cover whole plots.
  const used = new Set(plots);
  return { plots, covers: surveys.filter((survey) => survey.plots.some((plot) => used.has(plot))).flatMap(({ covers }) => covers) };
}

async function fetchArchive(canton: string, bfs: number): Promise<Survey> {
  const url = `${ARCHIVES}/${FILED_ELSEWHERE[bfs] ?? `${canton}/${bfs}`}.zip`;
  // One after the other, and only the shapes that count, so that the city of Zürich (280 MB) fits a server's memory.
  // Most ground is gardens, fields and buildings.
  const covers = await readLayer(url, GROUND, ["ART_TXT"], (row) => isCover(row.ART_TXT), toCovers);
  const plots = await readLayer(url, LAYER, ["R1_NUMMER", "R1_EGRIS_E", "R1_NBIDENT"], () => true, (rows, shapes) => toPlots(canton, rows, shapes));
  if (plots.length === 0) throw new UpstreamError(new URL(url).host, null, `no plots in ${url}`);
  return { plots, covers };
}

async function readLayer<T>(url: string, layer: string, fields: string[], wanted: (row: Attributes) => boolean, read: (rows: Attributes[], shapes: (MultiPolygon | null)[]) => T): Promise<T> {
  const files = await readRemoteZip(url, [`${layer}.dbf`, `${layer}.shp`]);
  const rows = readDbf(files.get(`${layer}.dbf`)!, fields);
  return read(rows, readPolygons(files.get(`${layer}.shp`)!, (row) => rows[row] !== undefined && wanted(rows[row])));
}

const isCover = (kind = "") => FIXED.test(kind) || STREET.test(kind);

export function toCovers(rows: Attributes[], shapes: (MultiPolygon | null)[]): GroundCover[] {
  return rows.flatMap(({ ART_TXT: kind = "" }, index) => {
    const geometry = shapes[index];
    return geometry && isCover(kind) ? [{ geometry, fixed: FIXED.test(kind) }] : [];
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
