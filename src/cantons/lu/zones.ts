import type { Geometry, MultiPolygon, Position } from "geojson";
import polylabel from "polylabel";
import { fetchBoundary } from "@/data/geoadmin";
import { fetchJson } from "@/data/http";
import type { ExactZone, MunicipalityContext, ZoneUse } from "../types";

/**
 * The zoning plans of all municipalities in canton Luzern. The layer's metadata marks them "Open-By", which allows
 * commercial and other use with the credit "© <year>, rawi Kanton Luzern": https://geoportal.lu.ch/nutzungsbedingungen
 * Excessive use can be blocked (https://geoportal.lu.ch/Disclaimer), so a municipality is read once, page by page.
 */
const QUERY = "https://public.geo.lu.ch/ogd/rest/services/managed/ZONPLANX_COL_V3_MP/MapServer/19/query";
/** The building code of each municipality, as linked in the canton's own ÖREB extracts. */
const BUILDING_CODES = "https://www.geo.lu.ch/doc/ZONPLANX_COL/ZONPLANX_COL_V3";
const PAGE = 1000;
const ATTEMPTS = 3;
/** Zone types from here on (farmland, forest, reserve and hamlet zones) are not building zones. */
const FIRST_NON_BUILDING_TYPE = 6000;
const IN_FORCE = 4;

/**
 * Figures are ratios (0.24), not percent. Plans under the old law have `AZ` and `GESCHOSSZAHL`, plans
 * under the law of 2014 have `UEZ1_MAX` and heights. The layer also has UEZ1_AN, GESHOE_AN and WOHANT_AN:
 * those are assumptions the canton makes for its statistics, not rules, so they are not read. BAUWEISE is
 * not read either: four municipalities set it to "no building" on every zone they have.
 */
export interface LuzernZoneProperties {
  OBJECTID: number;
  ZONTYP_PBG: number;
  ZONTYP_BEZ: string;
  ZONTYP_ABK: string | null;
  RECHTSTAT: number;
  AZ: number | null;
  UEZ1_MAX: number | null;
  GESCHOSSZAHL: number | null;
  GESHOE_MAX: number | null;
  FAHOE_MAX: number | null;
  /** The plan's delivery, e.g. "a_horw_zopla.xtf". Merged municipalities can still have several. */
  FILENAME_ORIGINAL: string | null;
}
const FIELDS: (keyof LuzernZoneProperties)[] = [
  "OBJECTID", "ZONTYP_PBG", "ZONTYP_BEZ", "ZONTYP_ABK", "RECHTSTAT", "AZ", "UEZ1_MAX", "GESCHOSSZAHL", "GESHOE_MAX", "FAHOE_MAX",
  "FILENAME_ORIGINAL",
];

/** Zone types of the cantonal planning and building act (PBG). */
const USE: Record<number, ZoneUse> = {
  1000: "residential", 2000: "centre", 3000: "mixed", 4000: "work",
  5100: "public", 5200: "public", 5300: "restricted",
};

const STOREY_WORDS: Record<string, number> = { ein: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6 };

/**
 * Storeys named by the zone itself: "Dreigeschossige Wohnzone", "Wohnzone 3b". Only housing zones count
 * their storeys in a bare number. "Arbeitszone 2" is just the second one, "Wohnzone 14" and "Wohnzone 9.50"
 * are heights in metres, and "Wohnzone 1" often allows 9 to 11 m, which is more than one storey.
 */
export function storeysInName(name: string, use: ZoneUse): number | null {
  const word = /^(?:(\d)|(ein|zwei|drei|vier|fünf|sechs))-?geschossig/i.exec(name);
  if (word) return word[1] ? Number(word[1]) : STOREY_WORDS[word[2]!.toLowerCase()]!;
  const number = use === "residential" ? /^Wohnzone ([2-6])(?![\d.])/.exec(name) : null;
  return number ? Number(number[1]) : null;
}

const positive = (value: number | null) => (value !== null && value > 0 ? value : null);

export function toExactZone(properties: LuzernZoneProperties, geometry: Geometry): ExactZone {
  const use = USE[properties.ZONTYP_PBG] ?? "other";
  // Some municipalities write the abbreviation into the name: "Wohnzone 2a (W2a)".
  const [, plainName, inBrackets] = /^(.*?)\s*\(([A-Z][\w ]{0,5})\)$/.exec(properties.ZONTYP_BEZ) ?? [];
  const name = plainName ?? properties.ZONTYP_BEZ;
  const facade = positive(properties.FAHOE_MAX);
  const plan = /^[a-z]_([a-z]{4})_zopla\./.exec(properties.FILENAME_ORIGINAL ?? "")?.[1];
  return {
    sourceId: String(properties.OBJECTID),
    code: properties.ZONTYP_ABK || inBrackets || name,
    // The types have a field for the total height only, so the name carries the facade height.
    name: facade ? `${name} (Fassadenhöhe max. ${facade} m)` : name,
    use,
    floors: positive(properties.GESCHOSSZAHL) ?? storeysInName(name, use),
    azMin: null,
    azMax: positive(properties.AZ),
    uezMax: positive(properties.UEZ1_MAX),
    heightMax: positive(properties.GESHOE_MAX),
    documentUrl: plan ? `${BUILDING_CODES}/${plan}_BZR.pdf` : null,
    inForce: properties.RECHTSTAT === IN_FORCE,
    geometry,
  };
}

interface Page {
  features?: { properties: LuzernZoneProperties; geometry: Geometry | null }[];
  error?: { message: string };
}

/** The service now and then answers with an error page or half an answer, both marked as a success. */
async function fetchPage(url: URL): Promise<NonNullable<Page["features"]>> {
  for (let attempt = 1; ; attempt++) {
    try {
      const page = await fetchJson<Page>(url, 60_000);
      if (!page.features) throw new SyntaxError(`public.geo.lu.ch: ${page.error?.message ?? "no features in the answer"}`);
      return page.features;
    } catch (error) {
      if (!(error instanceof SyntaxError) || attempt >= ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
}

function inRing(e: number, n: number, ring: Position[]): boolean {
  let inside = false;
  for (let i = 0, before = ring.length - 1; i < ring.length; before = i++) {
    const [e1, n1] = ring[i] as [number, number];
    const [e2, n2] = ring[before] as [number, number];
    if (n1 > n !== n2 > n && e < ((e2 - e1) * (n - n1)) / (n2 - n1) + e1) inside = !inside;
  }
  return inside;
}

/** The layer has no municipality number. A zone belongs where the middle of its largest part lies. */
export function liesIn(zone: Geometry, boundary: MultiPolygon): boolean {
  const parts = zone.type === "Polygon" ? [zone.coordinates] : zone.type === "MultiPolygon" ? zone.coordinates : [];
  const [middle] = parts.map((part) => polylabel(part, 1)).sort((a, b) => b.distance - a.distance);
  if (!middle) return false;
  const [e, n] = middle as unknown as [number, number];
  // Holes count as outside: they are enclaves of other municipalities.
  return boundary.coordinates.some(([outer, ...holes]) => inRing(e, n, outer!) && !holes.some((hole) => inRing(e, n, hole)));
}

export async function fetchLuzernZones({ bfs, bbox }: MunicipalityContext): Promise<ExactZone[]> {
  const { geometry: boundary } = await fetchBoundary(bfs);
  const zones: ExactZone[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const url = new URL(QUERY);
    url.search = new URLSearchParams({
      where: `ZONTYP_PBG < ${FIRST_NON_BUILDING_TYPE} AND RECHTSTAT = ${IN_FORCE}`, outFields: FIELDS.join(","),
      geometry: bbox.join(","), geometryType: "esriGeometryEnvelope", spatialRel: "esriSpatialRelIntersects",
      inSR: "2056", outSR: "2056", geometryPrecision: "2", orderByFields: "OBJECTID",
      resultOffset: String(offset), resultRecordCount: String(PAGE), f: "geojson",
    }).toString();
    const features = await fetchPage(url);
    for (const { properties, geometry } of features)
      if (geometry && liesIn(geometry, boundary)) zones.push(toExactZone(properties, geometry));
    if (features.length < PAGE) return zones;
  }
}
