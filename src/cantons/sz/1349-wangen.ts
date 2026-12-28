import type { MunicipalRules } from "../types";

export const wangen: MunicipalRules = {
  bfs: 1349,
  name: "Wangen (SZ)",
  source: {
    title: "Baureglement Wangen (SZ), Art. 54",
    url: "https://oereblex.sz.ch/api/attachments/2544",
    inForceSince: "2014-04-15",
    checkedOn: "2026-12-28",
  },
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: 5, azMin: null, azMax: null },
    { code: "W1", name: "Wohnzone 1 Geschoss", use: "residential", floors: 1, azMin: null, azMax: 0.25 },
    { code: "W2NS", name: "Wohnzone 2 Geschosse Nuolen See", use: "residential", floors: 2, azMin: null, azMax: 0.4 },
    { code: "W2O", name: "Wohnzone 2 Geschosse Ochsenboden", use: "residential", floors: 2, azMin: null, azMax: 0.25 },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.45 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.55 },
    { code: "W4", name: "Wohnzone 4 Geschosse", use: "residential", floors: 4, azMin: null, azMax: 0.7 },
    { code: "WG2", name: "Wohn- und Gewerbezone 2", use: "mixed", floors: 2, azMin: null, azMax: 0.6, azHousingMax: 0.45 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3", use: "mixed", floors: 3, azMin: null, azMax: 0.75, azHousingMax: 0.55 },
    { code: "G2", name: "Gewerbezone 2", use: "work", floors: null, azMin: null, azMax: null },
    { code: "G3", name: "Gewerbezone 3", use: "work", floors: null, azMin: null, azMax: null },
    { code: "GNS", name: "Gewerbezone Nuolen See", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I", name: "Industriezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
