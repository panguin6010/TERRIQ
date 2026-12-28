import { oerebLookup } from "../shared/oereb";
import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { readZone } from "./zones";

const SERVICE = "https://oereb.ar.ch/ktar/wsgi/oereb";

const canton: CantonAdapter = {
  code: "AR",
  lookupZone: oerebLookup(SERVICE, readZone),
  rules,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: () => "https://www.geoportal.ch/ktar/map/40", dailyLimit: null },
};
export default canton;
