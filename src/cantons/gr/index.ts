import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal server rejects our requests. The app shows the zones a plot can be in;
// figures come from municipal building codes on oereblex.gr.ch. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "GR",
  rules,
  restrictionsUrl: "https://oereb.geo.gr.ch/oereb/extract/pdf/",
  // The limit was 5 a day. In 2021 the government proposed to lift it, and no current figure was found (2026-12-29).
  owner: { url: () => "https://map.geo.gr.ch/", dailyLimit: null, check: "captcha" },
};
export default canton;
