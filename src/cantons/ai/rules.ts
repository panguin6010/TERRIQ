import type { MunicipalRules, ZoneRule } from "../types";

/**
 * Art. 58 and 72 of the cantonal building ordinance. The figures hold wherever a district has not set its own.
 * A builder may meet the Geschossflächenziffer (0.7 to 1.4) instead. It counts more area and is not shown.
 */
const ORDINANCE = {
  title: "Verordnung zum Baugesetz (GS 700.010), Art. 58 und 72",
  url: "https://ai.clex.ch/api/de/versions/2439/pdf_file_with_annexes",
  inForceSince: "2026-04-01",
  checkedOn: "2026-12-28",
};
const w2: ZoneRule = { code: "W2", name: "Wohnzone W2", use: "residential", floors: 2, azMin: null, azMax: 0.5 };
const w3: ZoneRule = { code: "W3", name: "Wohnzone W3", use: "residential", floors: 3, azMin: null, azMax: 0.65 };
const wg2: ZoneRule = { code: "WG2", name: "Wohn- und Gewerbezone WG2", use: "mixed", floors: 2, azMin: null, azMax: 0.8, azHousingMax: 0.5 };
const wg3: ZoneRule = { code: "WG3", name: "Wohn- und Gewerbezone WG3", use: "mixed", floors: 3, azMin: null, azMax: 1.0, azHousingMax: 0.65 };
const k: ZoneRule = { code: "K", name: "Kernzone", use: "centre", floors: 4, azMin: null, azMax: null };

/**
 * The village of Appenzell plans for itself (Feuerschaugemeinde) and reaches into two districts. Its figures for
 * W2, W3, WG2 and WG3 equal those of the canton, so one list serves both parts. Housing in WG2 may reach 65 % of
 * the floor area there, and an AZ of 0.5 elsewhere, so that cap is left open. It sets no storeys for the K zone.
 */
const village: ZoneRule[] = [
  w2, w3, { ...wg2, azHousingMax: null }, wg3, { ...k, floors: null },
  { code: "W4", name: "Wohnzone W4", use: "residential", floors: 4, azMin: null, azMax: 0.8 },
  { code: "WG2a", name: "Wohn- und Gewerbezone WG2a", use: "mixed", floors: 2, azMin: null, azMax: 0.8, azHousingMax: 0.32 },
  { code: "WG3a", name: "Wohn- und Gewerbezone WG3a", use: "mixed", floors: 3, azMin: null, azMax: 1.0, azHousingMax: 0.3 },
  { code: "WG3b", name: "Wohn- und Gewerbezone WG3b", use: "mixed", floors: 3, azMin: null, azMax: 1.0, azHousingMax: 0.3 },
  { code: "WG4b", name: "Wohn- und Gewerbezone WG4b", use: "mixed", floors: 4, azMin: null, azMax: 1.15, azHousingMax: 0.29 },
];
const VILLAGE_CODE = {
  title: "Baureglement der Feuerschaugemeinde Appenzell, Regelbaumasse",
  url: "https://oereblex.ai.ch/api/attachments/2412",
  inForceSince: "2026-02-17",
  checkedOn: "2026-12-28",
};

const all: MunicipalRules[] = [
  { bfs: 3101, name: "Appenzell", zones: village, source: VILLAGE_CODE },
  { bfs: 3112, name: "Schwende-Rüte", zones: village, source: VILLAGE_CODE },
  { bfs: 3102, name: "Gonten", zones: [w2, w3, wg2, wg3, k], source: ORDINANCE },
  { bfs: 3104, name: "Schlatt-Haslen", zones: [w2, w3, wg2, wg3, k], source: ORDINANCE },
  // Art. 3 of Oberegg's own building code: "In der Wohnzone W2 gilt keine Ausnützungsziffer."
  { bfs: 3111, name: "Oberegg", zones: [{ ...w2, azMax: null }, w3, wg2, wg3, k], source: ORDINANCE },
];
export const rules = Object.fromEntries(all.map((entry) => [entry.bfs, entry]));
