import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal servers refuse automated requests. The app shows the zones a plot can be in;
// figures come from municipal building codes on oereblex.tg.ch. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "TG",
  rules,
  restrictionsUrl: "https://map.geo.tg.ch/services/oereb/extract/pdf/",
  owner: { url: () => "https://map.geo.tg.ch?topic=grundbuchvermessung", dailyLimit: null },
};
export default canton;
