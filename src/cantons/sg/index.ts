import { oerebLookup } from "../shared/oereb";
import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { readZone } from "./zones";

const SERVICE = "https://oereb.geo.sg.ch/ktsg/wsgi/oereb";

const canton: CantonAdapter = {
  code: "SG",
  /**
   * The Geoinformationsverordnung (sGS 760.11) allows free automated access without registration to public data (Art. 28 and 29)
   * and asks for the source and how current the data is (Art. 26). Its terms cover internal and free public apps only.
   */
  attribution: "Quelle: ÖREB-Kataster Kanton St.Gallen, Stand am Tag der Abfrage",
  lookupZone: oerebLookup(SERVICE, readZone),
  rules,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: ({ e, n }) => `https://www.geoportal.ch/ktsg/map/40?y=${Math.round(e)}&x=${Math.round(n)}&scale=1000&rotation=0`, dailyLimit: null, check: "unknown" },
};
export default canton;
