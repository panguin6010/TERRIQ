import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "SG",
  rules: {},
  restrictionsUrl: "https://oereb.geo.sg.ch/ktsg/wsgi/oereb/extract/pdf/",
  owner: { url: () => "https://www.geoportal.ch/ktsg/map/40", dailyLimit: null },
};
export default canton;
