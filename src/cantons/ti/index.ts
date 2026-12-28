import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { lookupZone, SERVICE } from "./zones";

// Exact zones come plot by plot from the ÖREB service. It has no zones yet for a few municipalities (Agno, Biasca, Losone,
// Paradiso, Stabio), where the broad national ones stay. The canton's map service asks for a formal request before use.
// Terms (read 2026-12-28): free and without registration for moderate use, with the source named. Bots that send many requests
// are not allowed, so never look up plots in bulk ("Condizioni generali di utilizzo IGD-AC", 24.05.2022, 2.1 to 2.3 and 3).
const canton: CantonAdapter = {
  code: "TI",
  rules,
  lookupZone,
  attribution: "Fonte: Amministrazione cantonale – Canton Ticino",
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  // No public online lookup found (checked 2026-12-29). The page lists the land registry offices.
  owner: { url: () => "https://www4.ti.ch/di/dg/rf/home", dailyLimit: null, check: "offline" },
};
export default canton;
