import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from municipal building codes. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "VS",
  rules,
  restrictionsUrl: "https://rdppf.apps.vs.ch/extract/pdf/",
  owner: { url: () => "https://sitonline.vs.ch/urbanisation/mo/#/?lang=fr", dailyLimit: null },
};
export default canton;
