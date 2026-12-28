import type { MunicipalRules } from "../types";

export const ingenbohl: MunicipalRules = {
  bfs: 1364,
  name: "Ingenbohl",
  source: {
    title: "Baureglement Ingenbohl, Art. 51",
    url: "https://oereblex.sz.ch/api/attachments/3882",
    inForceSince: "2021-05-18",
    checkedOn: "2026-12-28",
  },
  // K1 and K2 allow five storeys with a design plan. In WG zones commercial floor area counts for two thirds only.
  zones: [
    { code: "K1", name: "Kernzone 1", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "K2", name: "Kernzone 2", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "K3", name: "Kernzone 3", use: "centre", floors: 4, azMin: null, azMax: 1.0 },
    { code: "Z", name: "Zentrumszone (Seeklinik)", use: "centre", floors: 4, azMin: null, azMax: 1.0 },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.5 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.75 },
    { code: "W4a", name: "Wohnzone 4 Geschosse a", use: "residential", floors: 4, azMin: null, azMax: 0.9 },
    { code: "W4b", name: "Wohnzone 4 Geschosse b", use: "residential", floors: 4, azMin: null, azMax: 0.9 },
    { code: "W5", name: "Wohnzone 5 Geschosse", use: "residential", floors: 5, azMin: null, azMax: 1.0 },
    { code: "WG2", name: "Wohn- und Gewerbezone 2 Geschosse", use: "mixed", floors: 2, azMin: null, azMax: 0.5 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: 0.75 },
    { code: "WG4", name: "Wohn- und Gewerbezone 4 Geschosse", use: "mixed", floors: 4, azMin: null, azMax: 0.9 },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null, uezMax: 0.5 },
    { code: "I", name: "Industriezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "ZS", name: "Zone Schiller", use: "residential", floors: 2, azMin: null, azMax: 0.3 },
    { code: "SR", name: "Zone Schiller-Residenz", use: "residential", floors: null, azMin: null, azMax: null },
  ],
};
