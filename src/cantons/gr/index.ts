import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "GR",
  rules: {},
  restrictionsUrl: "https://oereb.geo.gr.ch/oereb/extract/pdf/",
  owner: { url: () => "https://geogr.mapplus.ch/viewer/geogr/?lang=de&basemap=av", dailyLimit: null },
};
export default canton;
