import { oerebLookup } from "../shared/oereb";
import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { readZone } from "./zones";

const SERVICE = "https://prozessor-oereb.ur.ch/oereb";

const canton: CantonAdapter = {
  code: "UR",
  lookupZone: oerebLookup(SERVICE, readZone),
  rules,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: () => "https://geo.ur.ch/?basemap=AVGRAU", dailyLimit: null },
};
export default canton;
