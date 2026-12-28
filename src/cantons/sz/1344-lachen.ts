import type { MunicipalRules } from "../types";

export const lachen: MunicipalRules = {
  bfs: 1344,
  name: "Lachen",
  source: {
    title: "Baureglement Lachen, Art. 16–22",
    url: "https://oereblex.sz.ch/api/attachments/4196",
    inForceSince: "2026-01-27",
    checkedOn: "2026-12-28",
  },
  // Has no AZ. The Flächennutzungsziffer is Lachen's own measure of covered ground and differs from an Überbauungsziffer.
  zones: [
    { code: "W1", name: "Wohnzone 1 (Flächennutzungsziffer 0.30)", use: "residential", floors: 1, azMin: null, azMax: null },
    { code: "W2", name: "Wohnzone 2 (Flächennutzungsziffer 0.30)", use: "residential", floors: 2, azMin: null, azMax: null },
    { code: "W3", name: "Wohnzone 3 (Flächennutzungsziffer 0.30)", use: "residential", floors: 3, azMin: null, azMax: null },
    { code: "WG2", name: "Wohngewerbezone 2 (Flächennutzungsziffer 0.40)", use: "mixed", floors: 2, azMin: null, azMax: null },
    { code: "WG3", name: "Wohngewerbezone 3 (Flächennutzungsziffer 0.40)", use: "mixed", floors: 3, azMin: null, azMax: null },
    { code: "G I", name: "Gewerbezone I (Flächennutzungsziffer 0.50)", use: "work", floors: 4, azMin: null, azMax: null },
    { code: "I", name: "Industriezone", use: "work", floors: 4, azMin: null, azMax: null },
    { code: "K1", name: "Kernzone 1", use: "centre", floors: 4, azMin: null, azMax: null },
    { code: "K2", name: "Kernzone 2 (Flächennutzungsziffer 0.50)", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "KR", name: "Kernrandzone (Flächennutzungsziffer 0.70)", use: "centre", floors: 4, azMin: null, azMax: null },
  ],
};
