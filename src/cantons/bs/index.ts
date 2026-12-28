import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "BS",
  rules: {},
  restrictionsUrl: "https://api.oereb.bs.ch/extract/pdf/",
  owner: { url: () => "https://map.geo.bs.ch/theme/Amtliche%20Vermessung", dailyLimit: 10 },
};
export default canton;
