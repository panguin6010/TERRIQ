import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "LU",
  rules: {},
  restrictionsUrl: "https://svc.geo.lu.ch/oereb/extract/pdf/",
  owner: { url: () => "https://map.geo.lu.ch/objekte/grundbuchplan", dailyLimit: null },
};
export default canton;
