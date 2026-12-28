import { fetchRetry } from "@/data/http";
import { federalUse } from "../shared/oereb";
import { readGml, type GmlFeature } from "../shared/gml";
import type { ExactZone, MunicipalRules, MunicipalityContext, ZoneUse } from "../types";
import { glarusNord } from "./1630-glarus-nord";
import { glarus } from "./1632-glarus";

/** Canton Glarus publishes one layer per municipality as open data. The service only answers in GML. */
const WFS = "https://wfs.geo.gl.ch/";

/**
 * Glarus Süd (1631) has no entry: the building codes of its 13 former municipalities still apply, and
 * the municipality's website, where they are published, refuses automated requests (HTTP 403, checked
 * 2026-12-28). Its zones have exact names and borders, but no figures.
 */
export const rules: Record<number, MunicipalRules> = { 1630: glarusNord, 1632: glarus };

/** Railway, airfield and motorway service areas count as work zones in the plan, but are not for sale. */
const SPECIAL = /^(Bahnhofzone|Flugplatzzone|Raststättenzone)/;

export function glarusUse(type: string, name: string): ZoneUse {
  return SPECIAL.test(name) ? "restricted" : (federalUse(type) ?? "other");
}

export function toExactZones(feature: GmlFeature, municipalRules?: MunicipalRules): ExactZone[] {
  const p = feature.properties;
  const type = p.hauptnutzung_code ?? "";
  // Types from 2 up, and the few features without a type, lie outside the building zones.
  if (!type.startsWith("1") || p.rechtsstatus !== "inKraft") return [];
  const name = p.zonentyp ?? p.grundnutzung_typ ?? type;
  const code = p.zonentyp_abkuerzung ?? name;
  const rule = municipalRules?.zones.find((zone) => zone.code === code);
  const id = p.t_ili_tid ?? feature.id;
  return feature.polygons.map((geometry, index) => ({
    ...(rule ?? { code, name, use: glarusUse(type, name), floors: null, azMin: null, azMax: null }),
    sourceId: index ? `${id}-${index}` : id,
    geometry,
    documentUrl: municipalRules?.source.url ?? null,
    inForce: true,
  }));
}

export async function fetchGlarusZones({ bfs }: Pick<MunicipalityContext, "bfs">): Promise<ExactZone[]> {
  const url = new URL(WFS);
  url.search = new URLSearchParams({
    SERVICE: "WFS", VERSION: "1.1.0", REQUEST: "GetFeature", SRSNAME: "EPSG:2056",
    TYPENAME: `ch.gl.planning.np-${bfs}_grundnutzung-zonenflaeche`,
  }).toString();
  // Up to 33 MB, which takes the service more than half a minute.
  const answer = await fetchRetry(url, 120_000, 2);
  return readGml(await answer.text()).flatMap((feature) => toExactZones(feature, rules[bfs]));
}
