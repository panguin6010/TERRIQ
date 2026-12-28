import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { lookupZone, SERVICE } from "./zones";

// Exact zones come plot by plot from the ÖREB service. The canton's own map service (WFS) asks for a token, so there is no
// zone import for whole municipalities.
const canton: CantonAdapter = {
  code: "VD",
  rules,
  lookupZone,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: () => "https://www.geo.vd.ch/?&mapresources=GEOVD_MENSURATION", dailyLimit: null },
};
export default canton;
