import { federalUse, type ReadZone } from "../shared/oereb";
import type { ZoneUse } from "../types";

/** Canton St. Gallen's own numbers that differ from the federal ones: 1901 is the "Schwerpunktzone" for dense mixed use. */
const MIXED = /^1901/;

/**
 * Zones exist under two laws. Plans under the old building law (BauG) count storeys: "BauG Wohnzone W3".
 * Plans under the planning and building law (PBG) of 2017 give the total height in metres, and repeat it in the
 * type code: "Wohnzone W 13 5A W 13.5A" with 11021W13.5A.
 */
export const readZone: ReadZone = ({ theme, text, typeCode }) => {
  const use: ZoneUse | null = theme !== "ch.Nutzungsplanung" ? null : MIXED.test(typeCode) ? "mixed" : federalUse(typeCode);
  if (!use) return null;
  const byHeight = /^\d{5}([A-Za-z]+[\d.]*[A-Za-z]*)$/.exec(typeCode)?.[1];
  const plain = text.replace(/^(BauG|Hinweis) /, "").replace(/^Zone f oeff Bauten u /, "Zone für öffentliche Bauten und ")
    .replace(/^Oeffentliche/, "Öffentliche").replace("Verkehrsflaeche", "Verkehrsfläche").replace("Gewaesser", "Gewässer");
  if (byHeight) {
    const code = byHeight.replace(/\.0$/, "");
    // The height appears up to three times in the text, spelled differently. Keep the words and add the code once.
    const spelled = new RegExp(`\\s*${[...byHeight].map((letter) => (letter === "." ? "\\." : letter)).join("\\s*")}$`);
    const words = plain.replace(spelled, "").replace(spelled, "").replace(/(\s[A-Z]{1,3})?\s*\d.*$/, "");
    return { code, name: `${words} ${code}`, use };
  }
  // Only short endings are codes: "Wohnzone W2a" but not "Kernzone Altstadt".
  const code = /\s(WE|[A-Z]{1,3}\d[a-z]?|GI [A-Z]|I[A-Z]|GI|I)$/.exec(plain)?.[1] ?? plain;
  return { code, name: plain, use };
};
