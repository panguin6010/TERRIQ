import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "TI",
  rules: {},
  restrictionsUrl: "https://crdpp.geo.ti.ch/oereb2/extract/pdf/",
  owner: { url: () => "https://www.ti.ch/mu", dailyLimit: null },
};
export default canton;
