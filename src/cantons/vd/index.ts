import type { CantonAdapter } from "../types";

// National data only so far. See docs/adding-a-canton.md for how to add exact zones and rules.
const canton: CantonAdapter = {
  code: "VD",
  rules: {},
  restrictionsUrl: "https://www.rdppf.vd.ch/ws/RdppfSVC.svc/extract/pdf/",
  owner: { url: () => "https://www.geo.vd.ch/?&mapresources=GEOVD_MENSURATION", dailyLimit: null },
};
export default canton;
