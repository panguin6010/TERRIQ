import type { CantonAdapter } from "../types";
import { rules } from "./rules";
import { lookupZone, SERVICE } from "./zones";

// Exact zones come plot by plot from the ÖREB service. For some municipalities, or parts of them (Gibloux, Plaffeien,
// Val-de-Charmey, parts of Düdingen and Kerzers), it has no zones yet and the broad national ones stay.
const canton: CantonAdapter = {
  code: "FR",
  rules,
  lookupZone,
  restrictionsUrl: `${SERVICE}/extract/pdf/`,
  owner: { url: () => "https://map.geo.fr.ch/?dataTheme=Mensuration%20officielle", dailyLimit: null },
};
export default canton;
