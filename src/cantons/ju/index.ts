import type { CantonAdapter } from "../types";
import { rules } from "./rules";

// No exact zones: the cantonal server refuses automated requests. The app shows the zones a plot can be in;
// figures come from municipal building codes. See docs/adding-a-canton.md.
const canton: CantonAdapter = {
  code: "JU",
  rules,
  restrictionsUrl: "https://geo.jura.ch/crdppf_server/extract/pdf",
  owner: { url: () => "https://geo.jura.ch/theme/Cadastre", dailyLimit: null, check: "unknown" },
};
export default canton;
