import type { MunicipalRules } from "../types";

export const gersau: MunicipalRules = {
  bfs: 1311,
  name: "Gersau",
  source: {
    title: "Baureglement Gersau, Art. 49",
    url: "https://oereblex.sz.ch/api/attachments/3942",
    inForceSince: "2023-01-31",
    checkedOn: "2026-12-28",
  },
  zones: [
    { code: "DK", name: "Dorfkernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "W2R", name: "Rigi-Scheidegg / Burggeist", use: "residential", floors: 2, azMin: null, azMax: null },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.5 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.7 },
    { code: "W4", name: "Wohnzone 4 Geschosse", use: "residential", floors: 4, azMin: null, azMax: 0.8 },
    { code: "WG3", name: "Wohn-Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: 0.7 },
    { code: "WG4", name: "Wohn-Gewerbezone 4 Geschosse", use: "mixed", floors: 4, azMin: null, azMax: 0.8 },
    { code: "G I", name: "Gewerbezone I", use: "work", floors: 5, azMin: null, azMax: null },
    { code: "G II", name: "Gewerbezone II", use: "work", floors: 5, azMin: null, azMax: null },
    { code: "SG", name: "Spezialzone Gschwend", use: "mixed", floors: null, azMin: null, azMax: null },
  ],
};
