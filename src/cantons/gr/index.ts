import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal server rejects our requests. The app shows the zones a plot can be in;
// figures come from municipal building codes on oereblex.gr.ch. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "GR",
  rules,
  restrictionsUrl: "https://oereb.geo.gr.ch/oereb/extract/pdf/",
  owner: { url: () => "https://geogr.mapplus.ch/viewer/geogr/?lang=de&basemap=av", dailyLimit: null },
};
export default canton;
