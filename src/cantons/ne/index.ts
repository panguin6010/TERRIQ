import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "NE",
  rules: {},
  restrictionsUrl: "https://sitn.ne.ch/crdppf/extract/pdf/",
  owner: { url: () => "https://sitn.ne.ch/theme/cadastre", dailyLimit: null },
};
export default canton;
