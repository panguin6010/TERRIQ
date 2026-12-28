import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from the cantonal building law. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "GE",
  rules,
  restrictionsUrl: "https://rdppf.app.ge.ch/oereb/extract/pdf/",
  owner: { url: () => "https://map.sitg.ge.ch/app/?mapresources=CADASTRE", dailyLimit: null },
};
export default canton;
