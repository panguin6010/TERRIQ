import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal server rejects our requests. GeoGR's terms (2025-11-07) allow free use of the zoning plans
// with a credit and a notice, but they must be ordered by a person with a login (geoshop.geogr.ch). Until then the app
// shows the zones a plot can be in. Figures come from the canton's public list of building codes, oereblex.gr.ch/app.
const canton: CantonAdapter = {
  code: "GR",
  rules,
  restrictionsUrl: "https://oereb.geo.gr.ch/oereb/extract/pdf/",
  // The limit was 5 a day. In 2021 the government proposed to lift it, and no current figure was found (2026-12-29).
  owner: { url: () => "https://map.geo.gr.ch/", dailyLimit: null, check: "captcha" },
};
export default canton;
