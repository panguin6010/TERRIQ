import type { MunicipalRules } from "../types";

export const arth: MunicipalRules = {
  bfs: 1362,
  name: "Arth",
  source: {
    title: "Baureglement Arth, Art. 30",
    url: "https://oereblex.sz.ch/api/attachments/4035",
    inForceSince: "2024-07-02",
    checkedOn: "2026-12-28",
  },
  // The higher ratio applies when part of the floor area is commercial. `azHousingMax` is the ratio for housing alone.
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "K1", name: "Kernzone 1", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "K2", name: "Kernzone 2", use: "centre", floors: 4, azMin: null, azMax: null },
    { code: "W1", name: "Wohnzone mit 1 Geschoss", use: "residential", floors: 1, azMin: null, azMax: 0.3 },
    { code: "W2", name: "Wohnzone mit 2 Geschossen", use: "residential", floors: 2, azMin: null, azMax: 0.45 },
    { code: "W2a", name: "Wohnzone mit 2 Geschossen niedriger Ausnützung", use: "residential", floors: 2, azMin: null, azMax: 0.3 },
    { code: "W3", name: "Wohnzone mit 3 Geschossen", use: "residential", floors: 3, azMin: null, azMax: 0.65 },
    { code: "W4", name: "Wohnzone mit 4 Geschossen", use: "residential", floors: 4, azMin: null, azMax: 0.75 },
    { code: "WG2", name: "Wohn- und Gewerbezone mit 2 Geschossen", use: "mixed", floors: 2, azMin: null, azMax: 0.55, azHousingMax: 0.45 },
    { code: "WG3", name: "Wohn- und Gewerbezone mit 3 Geschossen", use: "mixed", floors: 3, azMin: null, azMax: 0.75, azHousingMax: 0.65 },
    { code: "WG4", name: "Wohn- und Gewerbezone mit 4 Geschossen", use: "mixed", floors: 4, azMin: null, azMax: 0.85, azHousingMax: 0.75 },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I", name: "Industriezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
