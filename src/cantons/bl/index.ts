import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "BL",
  rules: {},
  restrictionsUrl: "https://oereb.geo.bl.ch/extract/pdf/",
  owner: { url: () => "https://geoview.bl.ch/", dailyLimit: null },
};
export default canton;
