import type { MunicipalRules } from "../types";

export const kuessnacht: MunicipalRules = {
  bfs: 1331,
  name: "Küssnacht (SZ)",
  source: {
    title: "Baureglement Küssnacht (SZ), Art. 65–83",
    url: "https://oereblex.sz.ch/api/attachments/1800",
    inForceSince: "2006-08-22",
    checkedOn: "2026-12-28",
  },
  // The code sets a commercial share: housing may take 80 % of the ratio in WG3 and WG4, and three quarters in the Zentrumszonen.
  zones: [
    { code: "WLB", name: "Landhauszone B", use: "residential", floors: null, azMin: null, azMax: 0.2 },
    { code: "WL", name: "Landhauszone", use: "residential", floors: null, azMin: null, azMax: 0.3 },
    { code: "W2A", name: "Wohnzone mit niedriger Ausnützung", use: "residential", floors: 2, azMin: null, azMax: 0.4 },
    { code: "W2B", name: "Wohnzone mit mittlerer Ausnützung", use: "residential", floors: 2, azMin: null, azMax: 0.55 },
    { code: "W3", name: "Wohnzone mit 3 Geschossen", use: "residential", floors: 3, azMin: null, azMax: 0.7 },
    { code: "W4", name: "Wohnzone mit 4 Geschossen", use: "residential", floors: 4, azMin: null, azMax: 0.9 },
    { code: "WE1", name: "Wohnzone mit Etappierungspflicht (Richtwert Ausnützung 0.65)", use: "residential", floors: 3, azMin: null, azMax: null },
    { code: "WG3", name: "Wohn- und Gewerbezone 3", use: "mixed", floors: 3, azMin: null, azMax: 0.7, azHousingMax: 0.56 },
    { code: "WG4", name: "Wohn- und Gewerbezone 4", use: "mixed", floors: 4, azMin: null, azMax: 0.9, azHousingMax: 0.72 },
    { code: "K I", name: "Kernzone I", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "K II", name: "Kernzone II", use: "centre", floors: 4, azMin: null, azMax: 1.2 },
    { code: "Z I", name: "Zentrumszone", use: "centre", floors: 5, azMin: null, azMax: 1.2, azHousingMax: 0.9 },
    { code: "Z II", name: "Zentrumszone II", use: "centre", floors: 4, azMin: null, azMax: 0.7, azHousingMax: 0.53 },
    { code: "G", name: "Gewerbezone (Überbauungsziffer 0.50, ausser Teufrüti/Galgenried)", use: "work", floors: null, azMin: null, azMax: null },
    { code: "G BAER", name: "Gewerbezone BAER-LGK", use: "work", floors: null, azMin: null, azMax: null },
    { code: "I I", name: "Industriezone I", use: "work", floors: null, azMin: null, azMax: null },
    { code: "MB", name: "Zone Missionshaus Bethlehem", use: "mixed", floors: null, azMin: null, azMax: null },
  ],
};
