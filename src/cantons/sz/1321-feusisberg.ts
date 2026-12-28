import type { MunicipalRules } from "../types";

export const feusisberg: MunicipalRules = {
  bfs: 1321,
  name: "Feusisberg",
  source: {
    title: "Baureglement Feusisberg, Anhang 1",
    url: "https://oereblex.sz.ch/api/attachments/3915",
    inForceSince: "2022-09-06",
    checkedOn: "2026-12-28",
  },
  // Kernzone B allows three to four storeys, depending on the building.
  zones: [
    { code: "KA", name: "Kernzone A", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "KB", name: "Kernzone B", use: "centre", floors: 4, azMin: null, azMax: null },
    { code: "WG3", name: "Wohn- und Gewerbezone WG3", use: "mixed", floors: 3, azMin: null, azMax: 0.8 },
    { code: "WG2", name: "Wohn- und Gewerbezone WG2", use: "mixed", floors: 2, azMin: null, azMax: 0.6 },
    { code: "W3", name: "Wohnzone W3", use: "residential", floors: 3, azMin: null, azMax: 0.6 },
    { code: "W2", name: "Wohnzone W2", use: "residential", floors: 2, azMin: null, azMax: 0.45 },
    { code: "E2", name: "Ein- und Zweifamilienhauszone", use: "residential", floors: 2, azMin: null, azMax: 0.35 },
    { code: "Gw", name: "Gewerbezone", use: "work", floors: null, azMin: null, azMax: null },
    { code: "Id", name: "Industriezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
