import type { MunicipalRules } from "../types";

export const sattel: MunicipalRules = {
  bfs: 1371,
  name: "Sattel",
  source: {
    title: "Baureglement Sattel, Art. 27",
    url: "https://oereblex.sz.ch/api/attachments/3620",
    inForceSince: "2019-08-20",
    checkedOn: "2026-12-28",
  },
  // The higher ratio applies when part of the floor area is commercial. `azHousingMax` is the ratio for housing alone. The ratio of W2 depends on the part of the village, which the plan does not name, so it is only in the name.
  zones: [
    { code: "KA", name: "Kernzone A", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "KB", name: "Kernzone B", use: "centre", floors: 2, azMin: null, azMax: null },
    { code: "KZ", name: "Kernzone Z", use: "centre", floors: 3, azMin: null, azMax: 0.9 },
    { code: "WL", name: "Landhauszone", use: "residential", floors: 1, azMin: null, azMax: 0.35 },
    { code: "W2", name: "Wohnzone 2 (Ausnützung 0.45 im Tal, 0.40 in Mostelberg und Egg)", use: "residential", floors: 2, azMin: null, azMax: null },
    { code: "W3", name: "Wohnzone 3", use: "residential", floors: 3, azMin: null, azMax: 0.65 },
    { code: "WG3", name: "Wohngewerbezone 3", use: "mixed", floors: 3, azMin: null, azMax: 0.8, azHousingMax: 0.65 },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
