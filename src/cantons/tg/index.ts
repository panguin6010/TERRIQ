import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal servers refuse automated requests, and the terms forbid passing the zoning plan on without
// the consent of the Amt für Geoinformation. The app shows the zones a plot can be in; figures come from the towns'
// building codes on oereblex.tg.ch. Most newer codes set a GFZ, which is only named, never used as an AZ.
const canton: CantonAdapter = {
  code: "TG",
  rules,
  restrictionsUrl: "https://map.geo.tg.ch/services/oereb/extract/pdf/",
  // Captcha, renewed after ten lookups: https://www.gr.ch/DE/institutionen/parlament/PV/Seiten/20190830Derungs10.aspx
  owner: { url: () => "https://map.geo.tg.ch?topic=grundbuchvermessung", dailyLimit: null, check: "captcha" },
};
export default canton;
