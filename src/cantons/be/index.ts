import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "BE",
  rules: {},
  restrictionsUrl: "https://www.oereb2.apps.be.ch/extract/pdf/",
  owner: { url: () => "https://www.topo.apps.be.ch/pub/map/?lang=de&gpk=MOPUBE_GPK", dailyLimit: null },
};
export default canton;
