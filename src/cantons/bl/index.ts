import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from municipal building codes on oereblex.bl.ch. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "BL",
  rules,
  restrictionsUrl: "https://oereb.geo.bl.ch/extract/pdf/",
  owner: { url: () => "https://geoview.bl.ch/", dailyLimit: null, check: "unknown" },
};
export default canton;
