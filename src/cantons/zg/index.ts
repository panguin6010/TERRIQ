import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from municipal building codes on oereblex.zg.ch. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "ZG",
  rules,
  restrictionsUrl: "https://oereb.zg.ch/ors/extract/pdf/",
  owner: { url: () => "https://zugmap.ch/bmcl/", dailyLimit: null, check: "unknown" },
};
export default canton;
