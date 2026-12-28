import type { MunicipalRules } from "../types";

export const wollerau: MunicipalRules = {
  bfs: 1323,
  name: "Wollerau",
  source: {
    title: "Baureglement Wollerau, Art. 62, 65 und 71",
    url: "https://oereblex.sz.ch/api/attachments/4086",
    inForceSince: "2024-05-20",
    checkedOn: "2026-12-28",
  },
  // Marked buildings in the Kernzone are limited to two storeys. Altenbach and Fritschweg have a fixed total floor area instead of a ratio.
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "Z", name: "Zentrumszone", use: "centre", floors: 4, azMin: null, azMax: 0.8, azHousingMax: 0.4 },
    { code: "W1", name: "Wohnzone 1 Geschoss", use: "residential", floors: 1, azMin: null, azMax: 0.35 },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.4 },
    { code: "W2a", name: "Wohnzone 2 Geschosse a", use: "residential", floors: 2, azMin: null, azMax: 0.4 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.55 },
    { code: "W4", name: "Wohnzone 4 Geschosse", use: "residential", floors: 4, azMin: null, azMax: 0.65 },
    { code: "WG2", name: "Wohn- und Gewerbezone 2 Geschosse", use: "mixed", floors: 2, azMin: null, azMax: 0.472, azHousingMax: 0.425 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: 0.65, azHousingMax: 0.55 },
    { code: "WG4", name: "Wohn- und Gewerbezone 4 Geschosse", use: "mixed", floors: 4, azMin: null, azMax: 0.75, azHousingMax: 0.65 },
    { code: "WF", name: "Wohnzone Färberstrasse", use: "residential", floors: 2, azMin: null, azMax: null, uezMax: 0.3 },
    { code: "G1", name: "Gewerbezone 1", use: "work", floors: null, azMin: null, azMax: null, uezMax: 0.45 },
    { code: "G2", name: "Gewerbezone 2", use: "work", floors: null, azMin: null, azMax: null, uezMax: 0.45 },
    { code: "WA", name: "Wohnzone Altenbach", use: "residential", floors: null, azMin: null, azMax: null },
    { code: "WPF", name: "Wohnzone preiswerter Wohnraum Fritschweg", use: "residential", floors: 3, azMin: null, azMax: null },
  ],
};
