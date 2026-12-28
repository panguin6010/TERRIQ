import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "AI",
  rules: {},
  restrictionsUrl: "https://oereb.ai.ch/ktai/wsgi/oereb/extract/pdf/",
  owner: { url: () => "https://www.geoportal.ch/ktai/map/40", dailyLimit: null },
};
export default canton;
