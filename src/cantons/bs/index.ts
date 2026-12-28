import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal servers offer no zoning plan we may read by script. The app shows the zones a plot can be in;
// figures come from the cantonal building law. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "BS",
  rules,
  restrictionsUrl: "https://api.oereb.bs.ch/extract/pdf/",
  owner: { url: () => "https://map.geo.bs.ch/theme/Amtliche%20Vermessung", dailyLimit: 10 },
};
export default canton;
