import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal server refuses automated requests, and so do most municipal sites. The app shows the zones a plot
// can be in; figures come from municipal building codes. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "NE",
  rules,
  restrictionsUrl: "https://sitn.ne.ch/crdppf/extract/pdf/",
  owner: { url: ({ e, n }) => `https://sitn.ne.ch/theme/cadastre?map_x=${Math.round(e)}&map_y=${Math.round(n)}&map_zoom=10`, dailyLimit: null, check: "unknown" },
};
export default canton;
