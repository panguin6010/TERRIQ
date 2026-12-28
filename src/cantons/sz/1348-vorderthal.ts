import type { MunicipalRules } from "../types";

export const vorderthal: MunicipalRules = {
  bfs: 1348,
  name: "Vorderthal",
  source: {
    title: "Baureglement Vorderthal, Art. 63",
    url: "https://oereblex.sz.ch/api/attachments/3483",
    inForceSince: "2007-09-11",
    checkedOn: "2026-12-28",
  },
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "WG3", name: "Wohn- und Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: 0.6 },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.35 },
    { code: "W2R", name: "Wohnzone 2 Rempen", use: "residential", floors: 2, azMin: null, azMax: 0.28 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.6 },
    { code: "WF", name: "Wohn- und Ferienhauszone", use: "residential", floors: 2, azMin: null, azMax: 0.25 },
    { code: "G", name: "Gewerbezone", use: "work", floors: 3, azMin: null, azMax: null, uezMax: 0.4 },
  ],
};
