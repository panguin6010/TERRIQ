import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "JU",
  rules: {},
  restrictionsUrl: "https://geo.jura.ch/crdppf_server/extract/pdf",
  owner: { url: () => "https://geo.jura.ch/theme/Cadastre", dailyLimit: null },
};
export default canton;
