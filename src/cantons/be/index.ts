import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the canton's servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from the municipalities' own building codes. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "BE",
  rules,
  restrictionsUrl: "https://www.oereb2.apps.be.ch/extract/pdf/",
  owner: { url: () => "https://www.topo.apps.be.ch/pub/map/?lang=de&gpk=MOPUBE_GPK", dailyLimit: null },
};
export default canton;
