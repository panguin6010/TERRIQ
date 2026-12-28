import type { MunicipalRules } from "../types";

export const schwyz: MunicipalRules = {
  bfs: 1372,
  name: "Schwyz",
  source: {
    title: "Baureglement Schwyz, Art. 26 und 31",
    url: "https://oereblex.sz.ch/api/attachments/4215",
    inForceSince: "2026-09-01",
    checkedOn: "2026-12-28",
  },
  // The higher ratio applies when part of the floor area is commercial. `azHousingMax` is the ratio for housing alone.
  zones: [
    { code: "KA", name: "Kernzone A", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "KB", name: "Kernzone B", use: "centre", floors: null, azMin: null, azMax: 0.75 },
    { code: "Z", name: "Zentrumszone", use: "centre", floors: 4, azMin: null, azMax: 0.85 },
    { code: "W4", name: "4-geschossige Wohnzone", use: "residential", floors: 4, azMin: null, azMax: 0.7 },
    { code: "W3", name: "3-geschossige Wohnzone", use: "residential", floors: 3, azMin: null, azMax: 0.55 },
    { code: "W2D", name: "2-geschossige Wohnzone - dicht", use: "residential", floors: 2, azMin: null, azMax: 0.45 },
    { code: "W2L", name: "2-geschossige Wohnzone - leicht", use: "residential", floors: 2, azMin: null, azMax: 0.35 },
    { code: "WG4", name: "4-geschossige Wohnzone mit Gewerbeerleichterung", use: "mixed", floors: 4, azMin: null, azMax: 0.84, azHousingMax: 0.7 },
    { code: "WG3", name: "3-geschossige Wohnzone mit Gewerbeerleichterung", use: "mixed", floors: 3, azMin: null, azMax: 0.66, azHousingMax: 0.55 },
    { code: "WG2D", name: "2-geschossige Wohnzone mit Gewerbeerleichterung - dicht", use: "mixed", floors: 2, azMin: null, azMax: 0.54, azHousingMax: 0.45 },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I", name: "Industriezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "GW", name: "Weilerzone Gewerbe", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
