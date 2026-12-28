import type { MunicipalRules } from "../types";

export const oberiberg: MunicipalRules = {
  bfs: 1368,
  name: "Oberiberg",
  source: {
    title: "Baureglement Oberiberg, Art. 63",
    url: "https://oereblex.sz.ch/api/attachments/3936",
    inForceSince: "2022-08-23",
    checkedOn: "2026-12-28",
  },
  // The code sets no ratio. Its table leaves the storeys of W3 empty, so they follow the zone's own name.
  zones: [
    { code: "D", name: "Dorfkernzone", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "W1", name: "Wohnzone mit einem Geschoss", use: "residential", floors: 1, azMin: null, azMax: null },
    { code: "W2", name: "Wohnzone mit zwei Geschossen", use: "residential", floors: 2, azMin: null, azMax: null },
    { code: "W3", name: "Wohnzone mit drei Geschossen", use: "residential", floors: 3, azMin: null, azMax: null },
    { code: "W4", name: "Wohnzone mit vier Geschossen", use: "residential", floors: 4, azMin: null, azMax: null },
    { code: "WG3", name: "Wohn- und Gewerbezone mit drei Geschossen", use: "mixed", floors: 3, azMin: null, azMax: null },
    { code: "G", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "BR", name: "Zone „Brächen“", use: "residential", floors: 10, azMin: null, azMax: null },
    { code: "SP", name: "Zone „Spätzeren“", use: "residential", floors: null, azMin: null, azMax: null },
  ],
};
