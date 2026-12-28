import { oerebLookup } from "../shared/oereb";
import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { readZone } from "./zones";

const SERVICE = "https://oereb.ar.ch/ktar/wsgi/oereb";

const canton: CantonAdapter = {
  code: "AR",
  /** The kGeoIV (bGS 723.101) counts consent as given for public data, zoning included (Art. 21a), but may block excessive use. */
  attribution: "Quelle: ÖREB-Kataster Kanton Appenzell Ausserrhoden",
  lookupZone: oerebLookup(SERVICE, readZone),
  rules,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: ({ e, n }) => `https://www.geoportal.ch/ktar/map/40?y=${Math.round(e)}&x=${Math.round(n)}&scale=1000&rotation=0`, dailyLimit: null, check: "unknown" },
};
export default canton;
