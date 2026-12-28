import type { CantonAdapter } from "../types";
import { zofingen } from "./4289-zofingen";

const canton: CantonAdapter = {
  code: "AG",
  // The canton's zoning plan is on ag.ch, which refuses requests from cloud servers. Until there is
  // an agreed way to receive that file, plots here carry the national zone type plus municipal rules.
  rules: { [zofingen.bfs]: zofingen },
  restrictionsUrl: "https://api.geo.ag.ch/v2/oereb/extract/pdf/",
  owner: {
    url: ({ e, n }) =>
      `https://www.ag.ch/geoportal/apps/onlinekarten/?layers=va_avdaten::topicmaps.geo.ag.ch;1;true&basemap=base_landeskarten_sw::topicmaps.geo.ag.ch,1,true&center=${e.toFixed(2)},${n.toFixed(2)}&z=11`,
    dailyLimit: 10,
  },
};
export default canton;
