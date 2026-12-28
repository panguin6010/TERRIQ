import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "FR",
  rules: {},
  restrictionsUrl: "https://maps.fr.ch/RDPPF_ws/RdppfSVC.svc/extract/pdf",
  owner: { url: () => "https://map.geo.fr.ch/?dataTheme=Mensuration%20officielle", dailyLimit: null },
};
export default canton;
