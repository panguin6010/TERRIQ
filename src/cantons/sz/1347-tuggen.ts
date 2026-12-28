import type { MunicipalRules } from "../types";

export const tuggen: MunicipalRules = {
  bfs: 1347,
  name: "Tuggen",
  source: {
    title: "Baureglement Tuggen, Art. 45",
    url: "https://oereblex.sz.ch/api/attachments/2519",
    inForceSince: "2000-06-27",
    checkedOn: "2026-12-28",
  },
  // Uses an Überbauungsziffer, not an AZ.
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "W3", name: "Wohnzone 3", use: "residential", floors: 3, azMin: null, azMax: null, uezMax: 0.2 },
    { code: "W2", name: "Wohnzone 2", use: "residential", floors: 2, azMin: null, azMax: null, uezMax: 0.23 },
    { code: "W1", name: "Wohnzone 1", use: "residential", floors: 1, azMin: null, azMax: null, uezMax: 0.24 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3", use: "mixed", floors: 3, azMin: null, azMax: null, uezMax: 0.2 },
    { code: "WG2", name: "Wohn- und Gewerbezone 2", use: "mixed", floors: 2, azMin: null, azMax: null, uezMax: 0.23 },
    { code: "G2", name: "Gewerbezone 2", use: "work", floors: null, azMin: null, azMax: null },
    { code: "G3", name: "Gewerbezone 3", use: "work", floors: null, azMin: null, azMax: null },
    { code: "G4", name: "Gewerbezone 4", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I", name: "Industriezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "SIG", name: "Sonderindustriezone Girendorf", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
