import type { MunicipalRules } from "../types";

/** § 5 of the building code (Bau- und Nutzungsordnung, "Massvorschriften"). */
export const zofingen: MunicipalRules = {
  bfs: 4289,
  name: "Zofingen",
  source: {
    title: "Bau- und Nutzungsordnung der Stadt Zofingen, § 5",
    url: "https://www.zofingen.ch/public/upload/assets/8971/Bau-%20und%20Nutzungsordnung%20Zofingen.pdf?fp=1636042899616",
    inForceSince: "2021-04-16",
    checkedOn: "2026-12-28",
  },
  // The code gives no storey count for the building zones. `floors` follows the zone's own number.
  zones: [
    { code: "W2", name: "Wohnzone 2", use: "residential", floors: 2, azMin: 0.3, azMax: 0.45 },
    { code: "W3", name: "Wohnzone 3", use: "residential", floors: 3, azMin: 0.45, azMax: 0.6 },
    { code: "W4", name: "Wohnzone 4", use: "residential", floors: 4, azMin: 0.6, azMax: 0.8 },
    { code: "WA2", name: "Wohn- und Arbeitszone 2", use: "mixed", floors: 2, azMin: 0.4, azMax: 0.55, azHousingMax: 0.45 },
    { code: "WA3", name: "Wohn- und Arbeitszone 3", use: "mixed", floors: 3, azMin: 0.5, azMax: 0.8, azHousingMax: 0.6 },
    { code: "WA4", name: "Wohn- und Arbeitszone 4", use: "mixed", floors: 4, azMin: 0.7, azMax: 1.0, azHousingMax: 0.8 },
    { code: "N", name: "Neuquartierzone", use: "mixed", floors: null, azMin: 0.5, azMax: 0.7 },
    // No Ausnützungsziffer in the building code.
    { code: "A", name: "Altstadtzone", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "SB", name: "Spezialzone Bahnhof", use: "centre", floors: null, azMin: null, azMax: null },
    { code: "AR", name: "Arbeitszone", use: "work", floors: null, azMin: null, azMax: null },
  ],
};
