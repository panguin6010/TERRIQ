import type { ReadZone } from "../shared/oereb";
import type { ZoneUse } from "../types";

/** The type codes here are the zones' own abbreviations, so the name decides. Hazard, protection and special-plan areas are overlays. */
const USES: [RegExp, ZoneUse][] = [
  [/^Wohnzone/, "residential"],
  [/^Wohn- und Gewerbezone/, "mixed"],
  [/^Kernzone/, "centre"],
  [/^(Gewerbe|Industrie)/, "work"],
  [/^Zone für öff/, "public"],
  [/^(Freihaltezone|Grünzone)/, "restricted"],
  [/^(Weilerzone|Sportzone|Kurzone|Verkehrsfläche|Landwirtschaftszone|Naturschutzzone|Gewässer|Wald|Übriges)/i, "other"],
];

export const readZone: ReadZone = ({ theme, text, typeCode }) => {
  const use = theme === "ch.Nutzungsplanung" && USES.find(([name]) => name.test(text))?.[1];
  return use ? { code: typeCode, name: text, use } : null;
};
