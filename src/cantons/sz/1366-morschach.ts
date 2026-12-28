import type { MunicipalRules } from "../types";

export const morschach: MunicipalRules = {
  bfs: 1366,
  name: "Morschach",
  source: {
    title: "Baureglement Morschach, Art. 75",
    url: "https://oereblex.sz.ch/api/attachments/2841",
    inForceSince: "2011-12-21",
    checkedOn: "2026-12-28",
  },
  zones: [
    { code: "DK", name: "Dorfkernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.45 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.6 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: null },
  ],
};
