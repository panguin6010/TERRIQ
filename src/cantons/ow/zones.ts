import type { ReadZone } from "../shared/oereb";
import type { MunicipalRules, ZoneRule, ZoneUse } from "../types";

// Obwalden and Nidwalden share one service and write their zones the same way, so Nidwalden uses this file too.
export const SERVICE = "https://www.gis-daten.ch/oereb";

const USES: [RegExp, ZoneUse][] = [
  [/^(\S+ )?(Wohn- ?und Gewerbezone|Gewerbe- und Wohnzone)/, "mixed"],
  [/^(\S+ )?(Wohnzone|Landhauszone)/, "residential"],
  [/^(Kern|Dorf|Dorfkern|Zentrums)zone/, "centre"],
  [/^(Arbeitszone|Gewerbezone|Industriezone|Industrie- und Gewerbezone)/, "work"],
  [/^Zone (für )?öff/, "public"],
  [/^(Grün|Freihalte)zone/, "restricted"],
];
/** Holiday-home, hotel, spa, camping and special zones and everything outside the building zones are "other". */
export const zoneUse = (name: string): ZoneUse => USES.find(([start]) => start.test(name))?.[1] ?? "other";

/**
 * `text` names the plan and the municipality ("Grundnutzung (Sarnen)", "Grundnutzung Buochs"). The legend names the
 * zone and its abbreviation: "Zweigeschossige Wohnzone B, W2B". Some append a figure's label: "Wohnzone 11, W11, Max.
 * Überbauungsziffer". Hazard areas, building lines and special provisions have the same theme but another plan name.
 */
export const readZone: ReadZone = ({ theme, text, legend }) => {
  if (theme !== "ch.Nutzungsplanung" || !text.startsWith("Grundnutzung") || !legend) return null;
  const label = legend.replace(/, [^,]*ziffer.*$/, "");
  const [, name = label, code = label] = /^(.+), ([^,]{1,8})$/.exec(label) ?? [];
  return { code, name, use: zoneUse(name) };
};

export const zone = (code: string, name: string, figures: Partial<ZoneRule> = {}): ZoneRule =>
  ({ code, name, use: zoneUse(name), floors: null, azMin: null, azMax: null, ...figures });

/** `since`: in force, or approved by the canton (marked "approved") where the document gives no other date. */
export const municipality = (bfs: number, name: string, file: string, article: string, since: string, zones: ZoneRule[]): MunicipalRules => ({
  bfs, name, zones,
  source: { title: `Bau- und Zonenreglement ${name}, ${article}`, url: `https://www.gis-daten.ch/rd/BZR/${file}.pdf`, inForceSince: since, checkedOn: "2026-12-28" },
});
