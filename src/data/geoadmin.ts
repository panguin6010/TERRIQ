import type { MultiPolygon, Polygon } from "geojson";
import { findFormer, MUNICIPALITIES } from "@/search/places";
import { fetchJson, UpstreamError } from "./http";

/**
 * Federal geoportal, free under fair use: https://docs.geo.admin.ch. Only for single questions. Reading an area piece by
 * piece through `identify` is forbidden there, which is why plots, buildings and zones come from the official downloads.
 */
const API = "https://api3.geo.admin.ch/rest/services";

export interface MunicipalityHit {
  bfs: number;
  name: string;
  canton: string;
}

const stripTags = (value: string) => value.replace(/<[^>]*>/g, "").trim();

export async function searchMunicipalities(text: string): Promise<MunicipalityHit[]> {
  const url = new URL(`${API}/api/SearchServer`);
  url.search = new URLSearchParams({ searchText: text, type: "locations", origins: "gg25", limit: "8" }).toString();
  const { results } = await fetchJson<{ results: { attrs: { featureId: string; label: string } }[] }>(url, 8_000);
  const hits = results.flatMap<MunicipalityHit>(({ attrs }) => {
    // The picker and text search should use the same official name, including the canton in "Buchs (AG)".
    const bfs = Number(attrs.featureId);
    const known = MUNICIPALITIES.find((place) => place.bfs === bfs);
    if (known) return [known];
    const match = /^(.*) \(([A-Z]{2})\)$/.exec(stripTags(attrs.label));
    return match ? [{ bfs, name: match[1]!, canton: match[2]! }] : [];
  });
  // The geoportal forgets a municipality once it has merged. People do not.
  return [...new Map([...hits, ...findFormer(text).map(({ place }) => place)].map((hit) => [hit.bfs, hit])).values()];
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

interface CadastralHit {
  number: string;
  egris_egrid: string | null;
  /** The land register district, such as "LU04GBPER112". */
  identnd: string | null;
}

async function identifyPlot(e: number, n: number): Promise<CadastralHit | null> {
  const url = new URL(`${API}/api/MapServer/identify`);
  url.search = new URLSearchParams({
    geometryType: "esriGeometryPoint", geometry: `${e},${n}`, sr: "2056", imageDisplay: "0,0,0", mapExtent: "0,0,0,0", tolerance: "0",
    layers: "all:ch.kantone.cadastralwebmap-farbe", returnGeometry: "false", geometryFormat: "geojson", lang: "de",
  }).toString();
  const { results } = await fetchJson<{ results: { properties: CadastralHit }[] }>(url, 8_000);
  return results[0]?.properties ?? null;
}

/** The plot at one point. Only for a single plot that a person opened. */
export async function fetchPlotAt(e: number, n: number): Promise<{ egrid: string | null; number: string } | null> {
  const plot = await identifyPlot(e, n);
  return plot ? { egrid: plot.egris_egrid || null, number: plot.number } : null;
}

/** Number and land register district of the plot at one point. Some owner pages need both. */
export async function fetchRegister(e: number, n: number): Promise<{ number: string; district: string } | null> {
  const plot = await identifyPlot(e, n);
  return plot?.identnd ? { number: plot.number, district: plot.identnd } : null;
}
