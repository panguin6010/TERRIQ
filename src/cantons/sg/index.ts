import { oerebLookup } from "../shared/oereb";
import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { readZone } from "./zones";

const SERVICE = "https://oereb.geo.sg.ch/ktsg/wsgi/oereb";

const canton: CantonAdapter = {
  code: "SG",
  lookupZone: oerebLookup(SERVICE, readZone),
  rules,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: () => "https://www.geoportal.ch/ktsg/map/40", dailyLimit: null },
};
export default canton;
