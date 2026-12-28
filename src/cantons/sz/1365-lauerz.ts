import type { MunicipalRules } from "../types";

export const lauerz: MunicipalRules = {
  bfs: 1365,
  name: "Lauerz",
  source: {
    title: "Baureglement Lauerz, Art. 49",
    url: "https://oereblex.sz.ch/api/attachments/3935",
    inForceSince: "2022-10-18",
    checkedOn: "2026-12-28",
  },
  // Uses an Überbauungsziffer, not an AZ.
  zones: [
    { code: "K3", name: "Kernzone 3 Geschosse", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "W1", name: "Wohnzone 1 Geschoss", use: "residential", floors: 1, azMin: null, azMax: null, uezMax: 0.22 },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: null, uezMax: 0.22 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: null, uezMax: 0.22 },
    { code: "WG2", name: "Wohn- und Gewerbezone 2 Geschosse", use: "mixed", floors: 2, azMin: null, azMax: null, uezMax: 0.22 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: null, uezMax: 0.22 },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
