import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "SH",
  rules: {},
  restrictionsUrl: "https://oereb.geo.sh.ch/extract/pdf/",
  owner: { url: () => "https://map.geo.sh.ch", dailyLimit: null },
};
export default canton;
