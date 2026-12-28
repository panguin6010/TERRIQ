import type { Geometry, Position } from "geojson";
import { fetchJson } from "@/data/http";
import type { ExactZone, MunicipalityContext, ZoneRule, ZoneUse } from "../types";
import { districts, rules } from "./rules";

/** Canton Schaffhausen publishes its zoning plan as open data (fees and access constraints: none). */
const WFS = "https://wfs.geo.sh.ch/wfs";
const LAYER = "sh.nutzungsplanung.rechtsgueltig.grundnutzung";

export interface SchaffhausenZoneProperties {
  uuid: string;
  gemeinde: string;
  /** The former municipality, where its own building code still applies. Otherwise the same as `gemeinde`. */
  ortsteil: string;
  zonentyp_abkuerzung: string | null;
  zonentyp_gemeinde: string;
  /** Federal numbering, e.g. "112.0" for "Wohnzone 2". The canton's own type, not the number of storeys. */
  zonentyp_kanton_code: string;
  zonentyp_nutzungsziffer: string | null;
  zonentyp_nutzungsziffer_art: string | null;
  /** JSON: { dokumente: { titel, url }[] } */
  rechtsdokumente: string | null;
}

const USES: Record<string, ZoneUse> = { 11: "residential", 12: "work", 13: "mixed", 14: "centre", 15: "public", 16: "restricted" };

/** Links the building code itself rather than the laws and plans listed with it. */
function buildingCode(json: string | null): string | null {
  try {
    const { dokumente } = JSON.parse(json ?? "") as { dokumente: { titel: string; url: string }[] };
    return dokumente.find(({ titel }) => titel.startsWith("Bauordnung "))?.url ?? null;
  } catch {
    return null;
  }
}

/** The plan has a third coordinate that is always 0. */
const flat = (rings: Position[][]) => rings.map((ring) => ring.map(([e, n]) => [e!, n!]));
const flatten = (geometry: Geometry): Geometry =>
  geometry.type === "Polygon" ? { type: "Polygon", coordinates: flat(geometry.coordinates) }
  : geometry.type === "MultiPolygon" ? { type: "MultiPolygon", coordinates: geometry.coordinates.map(flat) }
  : geometry;

/** The building code decides where we have read it. For other zones, the figure in the plan is used. */
export function toExactZone(properties: SchaffhausenZoneProperties, geometry: Geometry, bfs: number): ExactZone {
  const name = properties.zonentyp_gemeinde;
  const code = properties.zonentyp_abkuerzung || name;
  const known = (districts[properties.ortsteil] ?? rules[bfs]?.zones ?? []).find((zone) => zone.code === code);
  const kind = properties.zonentyp_nutzungsziffer_art ?? "";
  const figure = Math.round(Number(properties.zonentyp_nutzungsziffer) * 1000) / 1000 || null;
  const rule: Omit<ZoneRule, "code" | "name"> = known ?? {
    use: USES[properties.zonentyp_kanton_code.slice(0, 2)] ?? "other",
    floors: null, azMin: null,
    azMax: kind.startsWith("Ausnützung") ? figure : null,
    bmzMax: kind.startsWith("Baumasse") ? figure : null,
    uezMax: kind.startsWith("Überbauung") ? figure : null,
  };
  return {
    ...rule,
    code, name, geometry: flatten(geometry),
    sourceId: properties.uuid, documentUrl: buildingCode(properties.rechtsdokumente), inForce: true,
  };
}

export async function fetchSchaffhausenZones({ bfs, name }: MunicipalityContext): Promise<ExactZone[]> {
  const url = new URL(WFS);
  url.search = new URLSearchParams({
    SERVICE: "WFS", VERSION: "1.1.0", REQUEST: "GetFeature", TYPENAME: LAYER, SRSNAME: "EPSG:2056",
    OUTPUTFORMAT: "application/vnd.geo+json",
    // Codes from 1 are building zones. From 2 on: farmland, protected land and forest.
    EXP_FILTER: `"gemeinde" = '${name.replaceAll("'", "''")}' AND "zonentyp_kanton_code" LIKE '1%'`,
  }).toString();
  const { features } = await fetchJson<{ features: { properties: SchaffhausenZoneProperties; geometry: Geometry }[] }>(url, 60_000);
  return features.map(({ properties, geometry }) => toExactZone(properties, geometry, bfs));
}
