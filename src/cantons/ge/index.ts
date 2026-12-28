import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from the cantonal building law. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "GE",
  rules,
  restrictionsUrl: "https://rdppf.app.ge.ch/oereb/extract/pdf/",
  owner: { url: () => "https://www.ge.ch/consulter-registre-foncier/consulter-certaines-donnees-depourvues-foi-publique", dailyLimit: null, check: "unknown" },
};
export default canton;
