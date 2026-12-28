import type { MunicipalRules } from "../types";

export const galgenen: MunicipalRules = {
  bfs: 1342,
  name: "Galgenen",
  source: {
    title: "Baureglement Galgenen, Art. 41",
    url: "https://oereblex.sz.ch/api/attachments/4233",
    inForceSince: "2026-12-01",
    checkedOn: "2026-12-28",
  },
  // Housing may take up to two thirds of the ratio in WG3 and WG4. Tischmacherhof follows its own design plan.
  zones: [
    { code: "LH", name: "Landhauszone", use: "residential", floors: 1, azMin: null, azMax: 0.3 },
    { code: "W2", name: "Wohnzone 2 Geschosse", use: "residential", floors: 2, azMin: null, azMax: 0.45 },
    { code: "W3", name: "Wohnzone 3 Geschosse", use: "residential", floors: 3, azMin: null, azMax: 0.65 },
    { code: "W4", name: "Wohnzone 4 Geschosse", use: "residential", floors: 4, azMin: null, azMax: 0.8 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3 Geschosse", use: "mixed", floors: 3, azMin: null, azMax: 0.8, azHousingMax: 0.53 },
    { code: "WG4", name: "Wohn- und Gewerbezone 4 Geschosse", use: "mixed", floors: 4, azMin: null, azMax: 1.0, azHousingMax: 0.67 },
    { code: "K", name: "Kernzone", use: "centre", floors: 4, azMin: null, azMax: null },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I", name: "Industriezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "WT", name: "Wohnzone Tischmacherhof", use: "mixed", floors: null, azMin: null, azMax: null },
    { code: "GT", name: "Gemischte Zone Tischmacherhof", use: "mixed", floors: null, azMin: null, azMax: null },
  ],
};
