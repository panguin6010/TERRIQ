import { readZone, SERVICE } from "../ow/zones";
import { oerebLookup } from "../shared/oereb";
import type { CantonAdapter } from "../types";
import { rules } from "./rules";

const canton: CantonAdapter = {
  code: "NW",
  lookupZone: oerebLookup(SERVICE, readZone),
  rules,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: () => "https://www.gis-daten.ch/map/plan_fuer_grundbuch_bund_nw", dailyLimit: null },
};
export default canton;
