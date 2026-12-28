import type { MunicipalRules } from "../types";

export const steinerberg: MunicipalRules = {
  bfs: 1374,
  name: "Steinerberg",
  source: {
    title: "Baureglement Steinerberg, Art. 23",
    url: "https://oereblex.sz.ch/api/attachments/4163",
    inForceSince: "2025-08-19",
    checkedOn: "2026-12-28",
  },
  // The higher ratio applies when part of the floor area is commercial. `azHousingMax` is the ratio for housing alone.
  zones: [
    { code: "DK", name: "Dorfkernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.5 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.65 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: 0.75, azHousingMax: 0.65 },
  ],
};
