import type { MunicipalRules } from "../types";

export const unteriberg: MunicipalRules = {
  bfs: 1375,
  name: "Unteriberg",
  source: {
    title: "Baureglement Unteriberg, Art. 35",
    url: "https://oereblex.sz.ch/api/attachments/3938",
    inForceSince: "2022-08-23",
    checkedOn: "2026-12-28",
  },
  // Uses an Überbauungsziffer, not an AZ, and limits the ridge height (Firsthöhe) instead of storeys. `floors` follows the zone's own name.
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: null, azMin: null, azMax: null, uezMax: 0.3, heightMax: 17 },
    { code: "W2", name: "Wohnzone 2 geschossig", use: "residential", floors: 2, azMin: null, azMax: null, uezMax: 0.25 },
    { code: "W1", name: "Wohnzone 1 geschossig", use: "residential", floors: 1, azMin: null, azMax: null, uezMax: 0.2 },
    { code: "WG", name: "Wohn- und Gewerbezone", use: "mixed", floors: null, azMin: null, azMax: null, uezMax: 0.28, heightMax: 16 },
    { code: "IG", name: "Industrie- und Gewerbezone", use: "work", floors: null, azMin: null, azMax: null, heightMax: 15 },
  ],
};
