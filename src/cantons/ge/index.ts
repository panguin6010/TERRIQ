import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "GE",
  rules: {},
  restrictionsUrl: "https://rdppf.app.ge.ch/oereb/extract/pdf/",
  owner: { url: () => "https://map.sitg.ge.ch/app/?mapresources=CADASTRE", dailyLimit: null },
};
export default canton;
