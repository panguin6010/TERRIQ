import type { MunicipalRules } from "../types";

export const innerthal: MunicipalRules = {
  bfs: 1343,
  name: "Innerthal",
  source: {
    title: "Baureglement Innerthal, Art. 25",
    url: "https://oereblex.sz.ch/api/attachments/3819",
    inForceSince: "2021-06-22",
    checkedOn: "2026-12-28",
  },
  // Uses a Geschossflächenziffer, which counts more area than an AZ, and limits the ridge height (Firsthöhe) instead of storeys.
  zones: [
    { code: "WA", name: "Wohnzone A (Geschossflächenziffer 0.55)", use: "residential", floors: null, azMin: null, azMax: null, heightMax: 13 },
    { code: "WB", name: "Wohnzone B (Geschossflächenziffer 0.35)", use: "residential", floors: null, azMin: null, azMax: null, heightMax: 11 },
    { code: "WG", name: "Wohn- und Gewerbezone (Geschossflächenziffer 0.65)", use: "mixed", floors: null, azMin: null, azMax: null, heightMax: 13 },
    { code: "G", name: "Gewerbezone (Geschossflächenziffer 0.65)", use: "work", floors: null, azMin: null, azMax: null, heightMax: 13 },
  ],
};
