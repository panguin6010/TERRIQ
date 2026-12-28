import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "BE",
  rules: {},
  restrictionsUrl: "https://www.oereb2.apps.be.ch/extract/pdf/",
  // GRUDIS public, with a BE-Login account.
  owner: { url: () => "https://www.gba.dij.be.ch/de/start/dienstleistungen/online-abfragen/grudis-public.html", dailyLimit: null, check: "account" },
};
export default canton;
