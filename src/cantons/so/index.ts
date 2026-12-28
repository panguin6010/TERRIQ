import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "SO",
  rules: {},
  restrictionsUrl: "https://geo.so.ch/api/oereb/extract/pdf/",
  owner: { url: () => "https://geo.so.ch/map", dailyLimit: null },
};
export default canton;
