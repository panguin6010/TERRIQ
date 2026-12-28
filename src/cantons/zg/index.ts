import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal servers refuse automated requests. The canton's terms allow this use with the credit
// "Quelle: GIS Kanton Zug", so a zoning plan downloaded by hand (services.geo.zg.ch/datarepo/Nutzungsplanung) may be
// built in. Until then the app shows the zones a plot can be in. Figures come from the towns' building codes.
const canton: CantonAdapter = {
  code: "ZG",
  rules,
  restrictionsUrl: "https://oereb.zg.ch/ors/extract/pdf/",
  owner: { url: () => "https://zugmap.ch/bmcl/", dailyLimit: null, check: "unknown" },
};
export default canton;
