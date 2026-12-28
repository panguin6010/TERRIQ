import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { lookupZone, SERVICE } from "./zones";

// Exact zones come plot by plot from the ÖREB service. It has no zones yet for a few municipalities (Agno, Biasca, Losone,
// Paradiso, Stabio), where the broad national ones stay. The canton's map service asks for a formal request before use.
const canton: CantonAdapter = {
  code: "TI",
  rules,
  lookupZone,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: () => "https://www.ti.ch/mu", dailyLimit: null },
};
export default canton;
