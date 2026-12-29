import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { readZugPlan } from "./zones";

const canton: CantonAdapter = {
  code: "ZG",
  // Built in from a download by hand, because the cantonal servers refuse automated requests. The canton's terms allow
  // this use with the credit below.
  fetchExactZones: readZugPlan,
  attribution: "Quelle: GIS Kanton Zug",
  rules,
  restrictionsUrl: "https://oereb.zg.ch/ors/extract/pdf/",
  owner: { url: () => "https://zugmap.ch/bmcl/", dailyLimit: null, check: "unknown" },
};
export default canton;
