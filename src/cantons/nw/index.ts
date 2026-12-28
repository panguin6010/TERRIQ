import { SERVICE } from "../ow/zones";
import type { CantonAdapter } from "../types";
import { rules } from "./rules";

/**
 * `lookupZone` is off: GIS Daten AG requires permission to use its web services beyond one's own use or commercially
 * (terms of 2025-01-06, https://www.gis-daten.ch/geodaten/nutzungsbedingungen-fuer-geodaten-und-geodienste/).
 * `readZone` in ../ow/zones.ts is ready and tested. With permission, add: lookupZone: oerebLookup(SERVICE, readZone),
 * and the credit the terms ask for: "Quelle: GIS Daten AG [Datum Datenbezug]".
 */
const canton: CantonAdapter = {
  code: "NW",
  rules,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  // Single lookups only: https://www.gis-daten.ch/info_nutzungsbestimmungen_grundeigentumerabfrage/
  owner: { url: () => "https://www.gis-daten.ch/map/plan_fuer_grundbuch_bund_nw", dailyLimit: null, check: "unknown" },
};
export default canton;
