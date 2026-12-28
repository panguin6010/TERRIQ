import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "TG",
  rules: {},
  restrictionsUrl: "https://map.geo.tg.ch/services/oereb/extract/pdf/",
  owner: { url: () => "https://map.geo.tg.ch?topic=grundbuchvermessung", dailyLimit: null },
};
export default canton;
