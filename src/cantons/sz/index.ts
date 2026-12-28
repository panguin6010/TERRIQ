import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "SZ",
  rules: {},
  restrictionsUrl: "https://map.geo.sz.ch/oereb/extract/pdf/",
  owner: { url: () => "https://map.geo.sz.ch/", dailyLimit: null },
};
export default canton;
