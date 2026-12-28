import type { MunicipalRules } from "../types";

export const schuebelbach: MunicipalRules = {
  bfs: 1346,
  name: "Schübelbach",
  source: {
    title: "Baureglement Schübelbach, Art. 37",
    url: "https://oereblex.sz.ch/api/attachments/4198",
    inForceSince: "2025-05-20",
    checkedOn: "2026-12-28",
  },
  zones: [
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.5 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.7 },
    { code: "W4", name: "Wohnzone 4 Geschosse", use: "residential", floors: 4, azMin: null, azMax: 0.9 },
    { code: "WG", name: "Wohn- und Gewerbezone 4 Geschosse", use: "mixed", floors: 4, azMin: null, azMax: 1.1 },
    { code: "K", name: "Kernzone", use: "centre", floors: 5, azMin: null, azMax: null },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I", name: "Industriezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
