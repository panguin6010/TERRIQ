import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal server answers with errors. The app shows the zones a plot can be in;
// figures come from municipal building codes on oereblex.sh.ch. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "SH",
  rules,
  restrictionsUrl: "https://oereb.geo.sh.ch/extract/pdf/",
  owner: { url: () => "https://map.geo.sh.ch", dailyLimit: null },
};
export default canton;
