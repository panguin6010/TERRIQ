import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "GL",
  rules: {},
  restrictionsUrl: "https://map.geo.gl.ch/oereb/extract/pdf/",
  owner: { url: () => "https://map.geo.gl.ch", dailyLimit: null },
};
export default canton;
