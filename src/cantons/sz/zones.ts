import { fetchRetry } from "@/data/http";
import { federalUse } from "../shared/oereb";
import { readGml, type GmlFeature } from "../shared/gml";
import type { ExactZone, MunicipalRules, MunicipalityContext, ZoneUse } from "../types";
import { municipalities } from "./rules";

/**
 * Canton Schwyz publishes one layer per municipality. This is the ÖREB version of the zoning plan,
 * which is the legally binding one. The service only answers in GML.
 */
const WFS = "https://map.geo.sz.ch/mapserv_proxy";
const layer = (slug: string) => `ch.sz.a094b.oereb.raumplanung.nutzungsplanung_kommunal.${slug}.grundnutzung`;

/** Spelling mistakes in the canton's legend. */
const TYPOS: [RegExp, string][] = [
  [/Geschose\b/, "Geschosse"], [/Aunützung/, "Ausnützung"], [/Toruistikzone/, "Touristikzone"], [/Getaltungsplan/, "Gestaltungsplan"],
];

/** Zones that the plan counts as work or core zones, although nobody can put up an ordinary building there. */
const SPECIAL = /Gartenbau|Fischzucht|Schutzzone/;

/** `typ` starts with the federal type: 11 housing, 12 work, 13 mixed, 14 centre, 15 public, 16 green. */
export function schwyzUse(typ: string, legend: string): ZoneUse {
  return SPECIAL.test(legend) ? "restricted" : (federalUse(typ) ?? "other");
}

export function toExactZones(feature: GmlFeature, rules: MunicipalRules): ExactZone[] {
  const { typ = "", legend_text = "", geolink = "" } = feature.properties;
  // Types from 2 up lie outside the building zones.
  if (!typ.startsWith("1")) return [];
  const legend = TYPOS.reduce((text, [wrong, right]) => text.replace(wrong, right), legend_text);
  // A rule carries the legend's name. Where the code uses a measure of its own, that follows in brackets.
  const rule = rules.zones.find(({ name }) => name === legend || name.startsWith(`${legend} (`));
  const id = feature.id.split(".").at(-1)!;
  return feature.polygons.map((geometry, index) => ({
    ...(rule ?? { code: legend, name: legend, use: schwyzUse(typ, legend), floors: null, azMin: null, azMax: null }),
    sourceId: index ? `${id}-${index}` : id,
    geometry,
    documentUrl: geolink.match(/https:\/\/oereblex\.sz\.ch\/api\/geolinks\/\d+/)?.[0] ?? null,
    inForce: true,
  }));
}

export async function fetchSchwyzZones({ bfs, name }: Pick<MunicipalityContext, "bfs" | "name">): Promise<ExactZone[]> {
  const entry = Object.entries(municipalities).find(([, rules]) => rules.bfs === bfs);
  if (!entry) throw new Error(`Canton Schwyz: no zoning plan known for ${name} (${bfs})`);
  const [slug, rules] = entry;
  const url = new URL(WFS);
  url.search = new URLSearchParams({
    ogcserver: "source for image/png", SERVICE: "WFS", VERSION: "1.1.0", REQUEST: "GetFeature",
    SRSNAME: "EPSG:2056", TYPENAME: layer(slug),
  }).toString();
  const answer = await fetchRetry(url, 60_000);
  return readGml(await answer.text()).flatMap((feature) => toExactZones(feature, rules));
}
