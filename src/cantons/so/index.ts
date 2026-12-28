import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the canton's servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from the municipalities' own building codes. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "SO",
  rules,
  restrictionsUrl: "https://geo.so.ch/api/oereb/extract/pdf/",
  owner: { url: () => "https://geo.so.ch/map", dailyLimit: null },
};
export default canton;
