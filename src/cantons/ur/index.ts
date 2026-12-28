import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "UR",
  rules: {},
  restrictionsUrl: "https://prozessor-oereb.ur.ch/oereb/extract/pdf/",
  owner: { url: () => "https://geo.ur.ch/?basemap=AVGRAU", dailyLimit: null },
};
export default canton;
