import type { MunicipalRules } from "../types";

export const rothenthurm: MunicipalRules = {
  bfs: 1370,
  name: "Rothenthurm",
  source: {
    title: "Baureglement Rothenthurm, Art. 51",
    url: "https://oereblex.sz.ch/api/attachments/2802",
    inForceSince: "2014-04-23",
    checkedOn: "2026-12-28",
  },
  // The higher ratio applies when part of the floor area is commercial. `azHousingMax` is the ratio for housing alone. The code's table has no storey count. `floors` follows the zone's own name.
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "W1", name: "Wohnzone 1", use: "residential", floors: 1, azMin: null, azMax: 0.5 },
    { code: "W2", name: "Wohnzone 2", use: "residential", floors: 2, azMin: null, azMax: 0.6 },
    { code: "WG2", name: "Wohngewerbezone 2", use: "mixed", floors: 2, azMin: null, azMax: 0.7, azHousingMax: 0.65 },
    { code: "WG3", name: "Wohngewerbezone 3", use: "mixed", floors: 3, azMin: null, azMax: 0.75, azHousingMax: 0.7 },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
