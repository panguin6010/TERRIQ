import { fetchRegister } from "@/data/geoadmin";
import type { CantonAdapter } from "../types";
import { ownerPage } from "./owner";
import { rules } from "./rules";

// No exact zones: the cantonal servers offer no zoning plan we may read by script. The app shows the zones a plot can be in;
// figures come from the cantonal building law. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "BS",
  rules,
  restrictionsUrl: "https://api.oereb.bs.ch/extract/pdf/",
  owner: {
    url: () => "https://map.geo.bs.ch/theme/Amtliche%20Vermessung",
    findUrl: async ({ e, n }) => ownerPage(await fetchRegister(e, n)),
    dailyLimit: 10, // per IP address: https://www.bs.ch/themen/umwelt-und-bauen/grundstueck-und-gebaeude/grundstueckinformation-inkl-eigentumsauskunft
    check: "none",
  },
};
export default canton;
