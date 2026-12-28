import type { MunicipalRules } from "../types";

export const muotathal: MunicipalRules = {
  bfs: 1367,
  name: "Muotathal",
  source: {
    title: "Baureglement Muotathal, Art. 83",
    url: "https://oereblex.sz.ch/api/attachments/3016",
    inForceSince: "2013-07-02",
    checkedOn: "2026-12-28",
  },
  // The higher ratio applies when part of the floor area is commercial. `azHousingMax` is the ratio for housing alone. The code's table has no storey count. `floors` follows the zone's own name.
  zones: [
    { code: "D", name: "Dorfzone (Erhaltung)", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "K", name: "Kernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "W3", name: "Wohnzone 3 (dreigeschossig)", use: "residential", floors: 3, azMin: null, azMax: 0.65 },
    { code: "W2", name: "Wohnzone 2 (zweigeschossig)", use: "residential", floors: 2, azMin: null, azMax: 0.5 },
    { code: "WG2", name: "Wohn- Gewerbezone 2 (zweigeschossig)", use: "mixed", floors: 2, azMin: null, azMax: 0.55, azHousingMax: 0.5 },
    { code: "WG3", name: "Wohn- Gewerbezone 3 (dreigeschossig)", use: "mixed", floors: 3, azMin: null, azMax: 0.7, azHousingMax: 0.65 },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
