import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from municipal building codes. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "VS",
  rules,
  restrictionsUrl: "https://rdppf.apps.vs.ch/extract/pdf/",
  // 10 lookups per person and day, after registering. The page links the lookup and lists the municipalities it covers.
  owner: { url: () => "https://www.vs.ch/fr/web/srf/consultation-en-ligne-du-registre-foncier", dailyLimit: 10, check: "account" },
};
export default canton;
