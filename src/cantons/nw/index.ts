import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "NW",
  rules: {},
  restrictionsUrl: "https://www.gis-daten.ch/oereb/extract/pdf/",
  owner: { url: () => "https://www.gis-daten.ch/map/plan_fuer_grundbuch_bund_nw", dailyLimit: null },
};
export default canton;
