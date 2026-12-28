import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { lookupZone, SERVICE } from "./zones";

// Exact zones come plot by plot from the ÖREB service. For some municipalities, or parts of them (Gibloux, Plaffeien,
// Val-de-Charmey, parts of Düdingen and Kerzers), it has no zones yet and the broad national ones stay.
// Terms (read 2026-12-28): the zoning plans have access level A, "accessibles sans condition", and the source must be named
// (RSF 214.7.11, art. 12 and annex, no. 73).
const canton: CantonAdapter = {
  code: "FR",
  rules,
  lookupZone,
  attribution: "Source: Etat de Fribourg",
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  // RFpublic, linked from https://www.fr.ch/territoire-amenagement-et-constructions/registre-foncier/consultation-en-ligne-du-registre-foncier
  owner: { url: () => "https://keycloak.fr.ch/rfpublic/", dailyLimit: null, check: "unknown" },
};
export default canton;
