import type { CantonAdapter } from "../types";
import { codes } from "./codes";
import { readPlan } from "./plans";
import { zofingen } from "./4289-zofingen";

const canton: CantonAdapter = {
  code: "AG",
  // The canton's zoning data and its plot extracts (ag.ch, api.geo.ag.ch) refuse requests from cloud servers.
  // The zones of some towns were read from their published plans (plans.ts). Elsewhere, plots carry the national zone type plus municipal rules.
  fetchExactZones: ({ bfs }) => readPlan(bfs),
  zonesReadFromPlans: true,
  rules: { ...codes, [zofingen.bfs]: zofingen },
  restrictionsUrl: "https://api.geo.ag.ch/v2/oereb/extract/pdf/",
  owner: {
    url: ({ e, n }) =>
      `https://www.ag.ch/geoportal/apps/onlinekarten/?layers=va_avdaten::topicmaps.geo.ag.ch;1;true&basemap=base_landeskarten_sw::topicmaps.geo.ag.ch,1,true&center=${e.toFixed(2)},${n.toFixed(2)}&z=11`,
    // 10 per day and verified mobile number, with an account: https://www.ag.ch/media/kanton-aargau/dfr/dokumente/geoportal/agisviewer-handbuch.pdf
    dailyLimit: 10,
    check: "account",
  },
};
export default canton;
