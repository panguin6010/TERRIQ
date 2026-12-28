import type { MunicipalRules } from "../types";

export const riemenstalden: MunicipalRules = {
  bfs: 1369,
  name: "Riemenstalden",
  source: {
    title: "Baureglement Riemenstalden, Art. 31",
    url: "https://oereblex.sz.ch/api/attachments/4177",
    inForceSince: "2024-04-23",
    checkedOn: "2026-12-28",
  },
  // The code sets no ratio. W2K follows its own concept plan.
  zones: [
    { code: "W2D", name: "Wohnzone 2D", use: "residential", floors: 2, azMin: null, azMax: null },
    { code: "W2K", name: "Wohnzone 2K", use: "residential", floors: null, azMin: null, azMax: null },
    { code: "K1", name: "Kernzone 1", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "K2", name: "Kernzone 2", use: "centre", floors: 3, azMin: null, azMax: null },
  ],
};
