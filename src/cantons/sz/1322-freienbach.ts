import type { MunicipalRules } from "../types";

export const freienbach: MunicipalRules = {
  bfs: 1322,
  name: "Freienbach",
  source: {
    title: "Baureglement Freienbach, Art. 36–46 und Anhang A",
    url: "https://oereblex.sz.ch/api/attachments/3896",
    inForceSince: "2022-06-08",
    checkedOn: "2026-12-28",
  },
  // WG3 and WG4 may exceed the ratio by 15 % with 25 % commerce or 15 % affordable housing. The base value is listed.
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "Z", name: "Zentrumszone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "WG4", name: "Wohn- und Gewerbezone WG4", use: "mixed", floors: 4, azMin: null, azMax: 0.65 },
    { code: "WG3", name: "Wohn- und Gewerbezone WG3", use: "mixed", floors: 3, azMin: null, azMax: 0.6 },
    { code: "W4", name: "Wohnzone W4", use: "residential", floors: 4, azMin: null, azMax: 0.65 },
    { code: "W3", name: "Wohnzone W3", use: "residential", floors: 3, azMin: null, azMax: 0.6 },
    { code: "W2", name: "Wohnzone W2", use: "residential", floors: 2, azMin: null, azMax: 0.45 },
    { code: "L2", name: "Landhauszone 2", use: "residential", floors: 2, azMin: null, azMax: 0.3 },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I1", name: "Industriezone 1", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I2", name: "Industriezone 2", use: "work", floors: null, azMin: null, azMax: null },
    { code: "OB", name: "Offene Bauzone", use: "mixed", floors: null, azMin: null, azMax: null },
  ],
};
