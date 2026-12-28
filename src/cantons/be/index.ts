import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the canton's servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from the municipalities' own building codes. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "BE",
  rules,
  restrictionsUrl: "https://www.oereb2.apps.be.ch/extract/pdf/",
  // GRUDIS public, with a BE-Login account.
  owner: { url: () => "https://www.gba.dij.be.ch/de/start/dienstleistungen/online-abfragen/grudis-public.html", dailyLimit: null, check: "account" },
};
export default canton;
