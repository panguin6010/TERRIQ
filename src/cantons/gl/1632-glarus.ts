import type { MunicipalRules } from "../types";

export const glarus: MunicipalRules = {
  bfs: 1632,
  name: "Glarus",
  source: {
    title: "Bauordnung der Gemeinde Glarus, Art. 12",
    url: "https://oereblex.gl.ch/api/attachments/205",
    inForceSince: "2018-01-08",
    checkedOn: "2026-12-28",
  },
  // The code limits storeys and sets a minimum green area, but no ratio. KWG allows four storeys where
  // the building line plan says so.
  zones: [
    { code: "KWG", name: "Kernzone Wiederaufbaugebiet Glarus", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "KAG", name: "Kernzone Altquartierzone Glarus", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "KE", name: "Kernzone Ennenda", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "KR", name: "Kernzone Riedern", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "KN", name: "Kernzone Netstal", use: "centre", floors: 3, azMin: null, azMax: null },
    { code: "W2", name: "Wohnzone 2", use: "residential", floors: 2, azMin: null, azMax: null },
    { code: "W3", name: "Wohnzone 3", use: "residential", floors: 3, azMin: null, azMax: null },
    { code: "W4", name: "Wohnzone 4", use: "residential", floors: 4, azMin: null, azMax: null },
    { code: "WBV", name: "Wohnzone mit Bestandesvolumen", use: "residential", floors: null, azMin: null, azMax: null },
    { code: "WA2", name: "Wohn- und Arbeitszone 2", use: "mixed", floors: 2, azMin: null, azMax: null },
    { code: "WA3", name: "Wohn- und Arbeitszone 3", use: "mixed", floors: 3, azMin: null, azMax: null },
    { code: "WA4", name: "Wohn- und Arbeitszone 4", use: "mixed", floors: 4, azMin: null, azMax: null },
    { code: "A1", name: "Arbeitszone 1", use: "work", floors: null, azMin: null, azMax: null },
    { code: "A2", name: "Arbeitszone 2", use: "work", floors: null, azMin: null, azMax: null },
    { code: "A3", name: "Arbeitszone 3", use: "work", floors: null, azMin: null, azMax: null },
    { code: "AE", name: "Einkaufszone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
