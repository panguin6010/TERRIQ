import type { ReadZone } from "../shared/oereb";
import type { ZoneUse } from "../types";

const USES: [RegExp, ZoneUse][] = [
  [/^Wohnzone/, "residential"],
  [/^(Wohn- und Gewerbezone|Bahnhofzone)/, "mixed"],
  [/^Kernzone/, "centre"],
  [/^(Gewerbezone|Gewerbesonderzone|Industriezone)/, "work"],
  [/^Zone für öff/, "public"],
  [/^Freihaltezone/, "restricted"],
];
/** Hotel, tourism, sports, reserve and traffic areas and everything outside the building zones are "other". */
export const zoneUse = (name: string): ZoneUse => USES.find(([start]) => start.test(name))?.[1] ?? "other";

const SHORT: Record<string, string> = {
  Wohnzone: "W", "Wohn- und Gewerbezone": "WG", Kernzone: "K", Gewerbezone: "GE", Industriezone: "I",
};
/** The canton's plan has no abbreviations. "Wohnzone 2a" becomes W2a as in the building codes. "Wohnzone Eggberge" stays as it is. */
export function codeOf(name: string): string {
  const [, words, number = ""] = /^(\D+?)(?: (\d[A-Za-z]?|[A-C]))?(?: (?:Silenen|Amsteg|Bristen).*)?$/.exec(name) ?? [];
  const short = words && SHORT[words];
  return short ? short + number : name;
}

/** The former municipality of Bauen belongs to Seedorf since 2021 but keeps its own building code. */
const BAUEN = "/1204_BZO_Bauen";
export const inBauen = (name: string) => (name.endsWith("Bauen") ? name : `${name} (Bauen)`);

/**
 * `text` names the plan and the municipality ("… Nutzungsplanung Grundnutzung Altdorf"), the legend names the zone.
 * Hazard areas, building lines and special provisions have the same theme but another plan name.
 */
export const readZone: ReadZone = ({ theme, text, legend, documents }) => {
  if (theme !== "ch.Nutzungsplanung" || !text.includes("Grundnutzung") || !legend) return null;
  const bauen = documents.find(({ url }) => url.includes(BAUEN));
  if (!bauen) return { code: codeOf(legend), name: legend, use: zoneUse(legend) };
  return { code: inBauen(codeOf(legend)), name: inBauen(legend), use: zoneUse(legend), documentUrl: bauen.url };
};
