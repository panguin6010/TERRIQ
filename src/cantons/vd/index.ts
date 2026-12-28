import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { lookupZone, SERVICE } from "./zones";

// Exact zones come plot by plot from the ÖREB service. The canton's own map service (WFS) asks for a token, so there is no
// zone import for whole municipalities.
// Terms (read 2026-12-28): the canton offers this service for "l'échange d'information entre machines" and calls the register
// "accessible librement" (vd.ch, page "Cadastre RDPPF"). It asks for its copyright note. Reuse for a commercial product is not addressed.
const canton: CantonAdapter = {
  code: "VD",
  rules,
  lookupZone,
  attribution: "© Etat de Vaud",
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: () => "https://www.geo.vd.ch/?&mapresources=GEOVD_MENSURATION", dailyLimit: null },
};
export default canton;
