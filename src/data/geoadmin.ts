import type { Geometry, MultiPolygon, Polygon } from "geojson";
import { fetchJson, mapLimit, UpstreamError } from "./http";

/** Federal geoportal, free under fair use: https://docs.geo.admin.ch */
const API = "https://api3.geo.admin.ch/rest/services";
const PAGE = 200;
const PARALLEL = 5;
const MIN_TILE = 25;

export type Box = [number, number, number, number];
export interface Feature<P> {
  id: number | string;
  properties: P;
  geometry: Geometry;
}

export interface MunicipalityHit {
  bfs: number;
  name: string;
  canton: string;
}

export interface NationalZoneProperties {
  ch_code_hn: string;
  ch_bez_d: string;
  bfs_no: string;
}
export interface PlotProperties {
  ak: string;
  number: string;
  egris_egrid: string | null;
}
export interface BuildingProperties {
  egid: string;
  egrid: string | null;
  gstat: number;
  garea: number | null;
  gastw: number | null;
  gbauj: number | null;
  gkode: number;
  gkodn: number;
  strname_deinr: string | null;
  plz_plz6: string | null;
  dplzname: string | null;
}

async function identify<P>(layer: string, box: Box): Promise<Feature<P>[]> {
  const url = new URL(`${API}/api/MapServer/identify`);
  url.search = new URLSearchParams({
    geometryType: "esriGeometryEnvelope", geometry: box.join(","), sr: "2056", imageDisplay: "0,0,0",
    mapExtent: "0,0,0,0", tolerance: "0", layers: `all:${layer}`, returnGeometry: "true",
    geometryFormat: "geojson", lang: "de", limit: String(PAGE),
  }).toString();
  return (await fetchJson<{ results: Feature<P>[] }>(url)).results;
}

/** The service returns at most 200 results per request, so a full tile is split into four. */
export async function identifyAll<P>(
  layer: string,
  boxes: Box[],
  onTile: () => void = () => {},
  fetchTile: (layer: string, box: Box) => Promise<Feature<P>[]> = identify,
): Promise<Feature<P>[]> {
  const found = new Map<string, Feature<P>>();
  const visit = async (box: Box): Promise<void> => {
    const results = await fetchTile(layer, box);
    if (results.length >= PAGE) {
      if (box[2] - box[0] <= MIN_TILE) {
        throw new UpstreamError("api3.geo.admin.ch", null, `more than ${PAGE} results in a ${MIN_TILE} m tile of ${layer}`);
      }
      for (const quarter of split(box)) await visit(quarter);
      return;
    }
    for (const feature of results) found.set(String(feature.id), feature);
  };
  await mapLimit(boxes, PARALLEL, async (box) => {
    await visit(box);
    onTile();
  });
  return [...found.values()];
}

export function split([minE, minN, maxE, maxN]: Box): Box[] {
  const e = (minE + maxE) / 2;
  const n = (minN + maxN) / 2;
  return [[minE, minN, e, n], [e, minN, maxE, n], [minE, n, e, maxN], [e, n, maxE, maxN]];
}

export function grid([minE, minN, maxE, maxN]: Box, size: number): Box[] {
  const boxes: Box[] = [];
  for (let e = Math.floor(minE / size) * size; e < maxE; e += size)
    for (let n = Math.floor(minN / size) * size; n < maxN; n += size) boxes.push([e, n, e + size, n + size]);
  return boxes;
}

const stripTags = (value: string) => value.replace(/<[^>]*>/g, "").trim();

export async function searchMunicipalities(text: string): Promise<MunicipalityHit[]> {
  const url = new URL(`${API}/api/SearchServer`);
  url.search = new URLSearchParams({ searchText: text, type: "locations", origins: "gg25", limit: "8" }).toString();
  const { results } = await fetchJson<{ results: { attrs: { featureId: string; label: string } }[] }>(url, 8_000);
  return results.flatMap(({ attrs }) => {
    const match = /^(.*) \(([A-Z]{2})\)$/.exec(stripTags(attrs.label));
    return match ? [{ bfs: Number(attrs.featureId), name: match[1]!, canton: match[2]! }] : [];
  });
}

export async function fetchBoundary(bfs: number): Promise<{ name: string; canton: string; geometry: MultiPolygon }> {
  const url = new URL(`${API}/api/MapServer/find`);
  url.search = new URLSearchParams({
    layer: "ch.swisstopo.swissboundaries3d-gemeinde-flaeche.fill", searchField: "gde_nr", searchText: String(bfs),
    contains: "false", returnGeometry: "true", geometryFormat: "geojson", sr: "2056",
  }).toString();
  type Props = { gemname: string; kanton: string; is_current_jahr: boolean };
  const { results } = await fetchJson<{ results: { properties: Props; geometry: Polygon | MultiPolygon }[] }>(url, 60_000);
  // The layer holds one shape per year since 1850. A municipality with exclaves can have several current ones.
  const current = results.filter((result) => result.properties.is_current_jahr);
  const first = current[0];
  if (!first) throw new UpstreamError("api3.geo.admin.ch", null, `no current municipality with BFS number ${bfs}`);
  return {
    name: first.properties.gemname,
    canton: first.properties.kanton,
    geometry: {
      type: "MultiPolygon",
      coordinates: current.flatMap(({ geometry }) =>
        geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates,
      ),
    },
  };
}

export const LAYERS = {
  zones: "ch.are.bauzonen",
  plots: "ch.kantone.cadastralwebmap-farbe",
  buildings: "ch.bfs.gebaeude_wohnungs_register",
} as const;
