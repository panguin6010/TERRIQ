import type { MunicipalRules } from "../types";

export const steinen: MunicipalRules = {
  bfs: 1373,
  name: "Steinen",
  source: {
    title: "Baureglement Steinen, Art. 29",
    url: "https://oereblex.sz.ch/api/attachments/3817",
    inForceSince: "2021-08-24",
    checkedOn: "2026-12-28",
  },
  zones: [
    { code: "K", name: "Kernzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "W2", name: "Wohnzone 2", use: "residential", floors: 2, azMin: null, azMax: 0.4 },
    { code: "W3", name: "Wohnzone 3", use: "residential", floors: 3, azMin: null, azMax: 0.6 },
    { code: "WG2", name: "Wohn- und Gewerbezone 2", use: "mixed", floors: 2, azMin: null, azMax: 0.4 },
    { code: "WG3", name: "Wohn- und Gewerbezone 3", use: "mixed", floors: 3, azMin: null, azMax: 0.6 },
    { code: "G1", name: "Gewerbezone 1", use: "work", floors: null, azMin: null, azMax: null },
    { code: "G2", name: "Gewerbezone 2", use: "work", floors: null, azMin: null, azMax: null },
    { code: "G3", name: "Gewerbezone 3", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
