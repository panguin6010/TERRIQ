import type { Geometry } from "geojson";
import { fetchJson } from "@/data/http";
import type { ExactZone, MunicipalityContext, ZoneUse } from "../types";

/** Canton Zurich publishes its zoning plan as open data: https://maps.zh.ch/wfs/OGDZHWFS */
const WFS = "https://maps.zh.ch/wfs/OGDZHWFS";
const LAYER = "ms:ogd-0156_arv_basis_np_gn_zonenflaeche_f";

export interface ZurichZoneProperties {
  objid: string;
  rechtsstatus: string;
  typ_bfsnr: number;
  typ_gde_abkuerzung: string;
  typ_gde_bezeichnung: string;
  typ_zh_code: string;
  ausnuetzungsziffer_max?: number | string | null;
  baumassenziffer_max?: number | string | null;
  vollgeschosse_max?: number | string | null;
  dokument?: string | null;
}

/** C11xx housing, C12xx work, C13xx housing with trade and core zones, C1401 centre, C15xx public. */
export function zurichUse(code: string): ZoneUse {
  if (code.startsWith("C11")) return "residential";
  if (code.startsWith("C12")) return "work";
  if (code.startsWith("C1307") || code.startsWith("C14")) return "centre";
  if (code.startsWith("C13")) return "mixed";
  if (code.startsWith("C15")) return "public";
  return "other";
}

function positive(value: unknown): number | null {
  const number = typeof value === "string" ? Number.parseFloat(value) : value;
  return typeof number === "number" && Number.isFinite(number) && number > 0 ? number : null;
}

export function toExactZone(properties: ZurichZoneProperties, geometry: Geometry): ExactZone {
  const percent = positive(properties.ausnuetzungsziffer_max);
  return {
    sourceId: properties.objid,
    code: properties.typ_gde_abkuerzung || properties.typ_gde_bezeichnung,
    name: properties.typ_gde_bezeichnung,
    use: zurichUse(properties.typ_zh_code),
    floors: positive(properties.vollgeschosse_max),
    azMin: null,
    azMax: percent === null ? null : percent / 100,
    bmzMax: positive(properties.baumassenziffer_max),
    documentUrl: properties.dokument || null,
    inForce: properties.rechtsstatus === "inKraft",
    geometry,
  };
}

export async function fetchZurichZones({ bfs, bbox }: MunicipalityContext): Promise<ExactZone[]> {
  const url = new URL(WFS);
  url.search = new URLSearchParams({
    SERVICE: "WFS", VERSION: "2.0.0", REQUEST: "GetFeature", TYPENAMES: LAYER,
    OUTPUTFORMAT: "application/json; subtype=geojson", SRSNAME: "EPSG:2056",
    BBOX: `${bbox.join(",")},urn:ogc:def:crs:EPSG::2056`,
  }).toString();
  const data = await fetchJson<{ features: { properties: ZurichZoneProperties; geometry: Geometry }[] }>(url, 60_000);
  return data.features
    .filter((feature) => feature.properties.typ_bfsnr === bfs && feature.properties.typ_zh_code.startsWith("C1"))
    .map((feature) => toExactZone(feature.properties, feature.geometry))
    .filter((zone) => zone.inForce);
}
