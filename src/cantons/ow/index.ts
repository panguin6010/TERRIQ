import type { ReadZone } from "../shared/oereb";
import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { readZone, SERVICE } from "./zones";

/** An extract does not mention Sarnen's Geschossflächenziffer. Our names for its zones do. */
export const readZoneOw: ReadZone = (restriction) => {
  const zone = readZone(restriction);
  const known = zone && restriction.text === "Grundnutzung (Sarnen)" && rules[1407]?.zones.find(({ code }) => code === zone.code);
  return known ? { ...zone, name: known.name } : zone;
};

/**
 * `lookupZone` is off: GIS Daten AG requires permission to use its web services beyond one's own use or commercially
 * (terms of 2025-01-06, https://www.gis-daten.ch/geodaten/nutzungsbedingungen-fuer-geodaten-und-geodienste/).
 * `readZoneOw` is ready and tested. With permission, add: lookupZone: oerebLookup(SERVICE, readZoneOw),
 * and the credit the terms ask for: "Quelle: GIS Daten AG [Datum Datenbezug]".
 */
const canton: CantonAdapter = {
  code: "OW",
  rules,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  // Single lookups only: https://www.gis-daten.ch/info_nutzungsbestimmungen_grundeigentumerabfrage/
  owner: { url: () => "https://www.gis-daten.ch/map/plan_fuer_grundbuch_bund_ow", dailyLimit: null, check: "unknown" },
};
export default canton;
