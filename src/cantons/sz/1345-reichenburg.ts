import type { MunicipalRules } from "../types";

export const reichenburg: MunicipalRules = {
  bfs: 1345,
  name: "Reichenburg",
  source: {
    title: "Baureglement Reichenburg, Art. 44",
    url: "https://oereblex.sz.ch/api/attachments/4227",
    inForceSince: "2026-09-01",
    checkedOn: "2026-12-28",
  },
  zones: [
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.45 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.65 },
    { code: "W4", name: "Wohnzone 4 Geschosse", use: "residential", floors: 4, azMin: null, azMax: 0.8 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: 0.8 },
    { code: "WG4", name: "Wohn- und Gewerbezone 4 Geschosse", use: "mixed", floors: 4, azMin: null, azMax: 1.0 },
    { code: "KA", name: "Kernzone A", use: "centre", floors: 4, azMin: null, azMax: null },
    { code: "KB", name: "Kernzone B", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I", name: "Industriezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
