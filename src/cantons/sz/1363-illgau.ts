import type { MunicipalRules } from "../types";

export const illgau: MunicipalRules = {
  bfs: 1363,
  name: "Illgau",
  source: {
    title: "Baureglement Illgau, Art. 50",
    url: "https://oereblex.sz.ch/api/attachments/3040",
    inForceSince: "2002-03-20",
    checkedOn: "2026-12-28",
  },
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.4 },
    { code: "W2", name: "Wohnzone 2 Geschosse 2. Etappe", use: "residential", floors: 2, azMin: null, azMax: 0.4 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.6 },
    { code: "WG2", name: "Wohn- und Gewerbezone 2 Geschosse", use: "mixed", floors: 2, azMin: null, azMax: 0.4 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: 0.6 },
    { code: "G", name: "Gewerbezone", use: "work", floors: 2, azMin: null, azMax: null },
  ],
};
