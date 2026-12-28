import type { MunicipalRules } from "../types";

export const alpthal: MunicipalRules = {
  bfs: 1361,
  name: "Alpthal",
  source: {
    title: "Baureglement Alpthal, Art. 28",
    url: "https://oereblex.sz.ch/api/attachments/2997",
    inForceSince: "1999-04-20",
    checkedOn: "2026-12-28",
  },
  // The higher ratio applies when part of the floor area is commercial. `azHousingMax` is the ratio for housing alone.
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.5 },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.4 },
    { code: "W1", name: "Wohnzone 1 Geschoss", use: "residential", floors: 1, azMin: null, azMax: 0.35 },
    { code: "WG3", name: "Wohngewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: 0.6, azHousingMax: 0.5 },
    { code: "WG2", name: "Wohngewerbezone 2 Geschosse", use: "mixed", floors: 2, azMin: null, azMax: 0.5, azHousingMax: 0.4 },
  ],
};
