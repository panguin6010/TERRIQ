import type { MunicipalRules } from "../types";

export const altendorf: MunicipalRules = {
  bfs: 1341,
  name: "Altendorf",
  source: {
    title: "Baureglement Altendorf, Art. 38 und 48",
    url: "https://oereblex.sz.ch/api/attachments/3997",
    inForceSince: "2019-08-20",
    checkedOn: "2026-12-28",
  },
  // Housing may take up to 70 % of the ratio in WG3 and WG4 (Art. 38, as amended on 2022-02-22).
  zones: [
    { code: "L1", name: "Landhauszone 1", use: "residential", floors: 1, azMin: null, azMax: 0.23 },
    { code: "L2", name: "Landhauszone 2", use: "residential", floors: 2, azMin: null, azMax: 0.36 },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.43 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.6 },
    { code: "W4", name: "Wohnzone 4 Geschosse", use: "residential", floors: 4, azMin: null, azMax: 0.7 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: 0.8, azHousingMax: 0.56 },
    { code: "WG4", name: "Wohn- und Gewerbezone 4 Geschosse", use: "mixed", floors: 4, azMin: null, azMax: 0.9, azHousingMax: 0.63 },
    { code: "S", name: "Seestattzone", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "K", name: "Kernzone", use: "centre", floors: 5, azMin: null, azMax: null },
    { code: "G1", name: "Gewerbezone 1", use: "work", floors: null, azMin: null, azMax: null },
    { code: "G2", name: "Gewerbezone 2", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I", name: "Industriezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
