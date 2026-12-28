import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "VS",
  rules: {},
  restrictionsUrl: "https://rdppf.apps.vs.ch/extract/pdf/",
  owner: { url: () => "https://sitonline.vs.ch/urbanisation/mo/#/?lang=fr", dailyLimit: null },
};
export default canton;
