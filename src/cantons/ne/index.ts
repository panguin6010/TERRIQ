import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "NE",
  rules: {},
  restrictionsUrl: "https://sitn.ne.ch/crdppf/extract/pdf/",
  owner: { url: ({ e, n }) => `https://sitn.ne.ch/theme/cadastre?map_x=${Math.round(e)}&map_y=${Math.round(n)}&map_zoom=10`, dailyLimit: null, check: "unknown" },
};
export default canton;
