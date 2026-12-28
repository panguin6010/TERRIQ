import type { MunicipalRules } from "../types";

export const einsiedeln: MunicipalRules = {
  bfs: 1301,
  name: "Einsiedeln",
  source: {
    title: "Baureglement Einsiedeln, Art. 49",
    url: "https://oereblex.sz.ch/api/attachments/4197",
    inForceSince: "2025-10-14",
    checkedOn: "2026-12-28",
  },
  // Uses an Überbauungsziffer, not an AZ. The code's table has no storey count. `floors` follows the zone's own name.
  zones: [
    { code: "W1", name: "Wohnzone 1", use: "residential", floors: 1, azMin: null, azMax: null, uezMax: 0.2 },
    { code: "W2", name: "Wohnzone 2", use: "residential", floors: 2, azMin: null, azMax: null, uezMax: 0.28 },
    { code: "W3", name: "Wohnzone 3", use: "residential", floors: 3, azMin: null, azMax: null, uezMax: 0.24 },
    { code: "W4", name: "Wohnzone 4", use: "residential", floors: 4, azMin: null, azMax: null, uezMax: 0.2 },
    { code: "WG", name: "Wohn- und Gewerbezone", use: "mixed", floors: null, azMin: null, azMax: null, uezMax: 0.24 },
    { code: "DK", name: "Dorfkernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "GI", name: "Gewerbe- und Industriezone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
