import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the canton's servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from the municipalities' own building codes. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "SO",
  rules,
  restrictionsUrl: "https://geo.so.ch/api/oereb/extract/pdf/",
  owner: { url: ({ e, n }) => `https://geo.so.ch/map?c=${Math.round(e)},${Math.round(n)}&s=1000`, dailyLimit: null, check: "unknown" },
};
export default canton;
