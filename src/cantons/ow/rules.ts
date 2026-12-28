import type { MunicipalRules } from "../types";
import { municipality, zone } from "./zones";

/**
 * Figures from the municipal building codes, without bonuses. They limit the ridge (Firsthöhe) and not the total
 * height, so `heightMax` stays empty. Zones that have no figures are listed too. Holiday-home and special zones are not.
 */
const all: MunicipalRules[] = [
  // Approved.
  municipality(1401, "Alpnach", "AL_Bau-_und_Zonenreglement", "Art. 15 bis 25", "2017-04-11", [
    zone("W4", "Wohnzone 4-Geschosse", { floors: 4, uezMax: 0.2 }),
    zone("W3", "Wohnzone 3-Geschosse", { floors: 3, uezMax: 0.22 }),
    zone("W2", "Wohnzone 2-Geschosse", { floors: 2, uezMax: 0.26 }),
    zone("WG4", "Wohn- und Gewerbezone 4-Geschosse", { floors: 4, uezMax: 0.2 }),
    zone("WG3", "Wohn- und Gewerbezone 3-Geschosse", { floors: 3, uezMax: 0.22 }),
    zone("WG2", "Wohn- und Gewerbezone 2-Geschosse", { floors: 2, uezMax: 0.26 }),
    zone("WGZ-G", "Wohn- und Gewerbezone Grund"),
    zone("K1", "Kernzone 1"),
    zone("K2", "Kernzone 2", { floors: 3, uezMax: 0.22 }),
    zone("K3", "Kernzone 3", { floors: 4 }),
    zone("GZ", "Gewerbezone"),
  ]),
  // Approved. It limits the ground area of each house in m², which is no ratio.
  municipality(1402, "Engelberg", "EN_Baureglement", "Art. 8 und 10", "2004-07-06", [
    zone("W4", "Viergeschossige Wohnzone", { floors: 4 }),
    zone("W3", "Dreigeschossige Wohnzone", { floors: 3 }),
    zone("W2A", "Zweigeschossige Wohnzone A", { floors: 2 }),
    zone("W2B", "Zweigeschossige Wohnzone B", { floors: 2 }),
    zone("GW3", "Dreigeschossige Gewerbe- und Wohnzone", { floors: 3 }),
    zone("D", "Dorfzone"),
    zone("G", "Gewerbezone"),
  ]),
  // In the zones for housing and business, the Ausnützungsziffer only limits the housing.
  municipality(1403, "Giswil", "GI_Bau-_und_Zonenreglement", "Art. 8 bis 15b", "2019-05-02", [
    zone("W3", "Dreigeschossige Wohnzone", { floors: 3, azMax: 0.6 }),
    zone("W2A", "Zweigeschossige Wohnzone A", { floors: 2, azMax: 0.4 }),
    zone("W2B", "Zweigeschossige Wohnzone B", { floors: 2, azMax: 0.3 }),
    zone("WG3", "Dreigeschossige Wohn- und Gewerbezone", { floors: 3, azHousingMax: 0.4 }),
    zone("WG2", "Zweigeschossige Wohn- und Gewerbezone", { floors: 2, azHousingMax: 0.3 }),
    zone("WG-G", "Wohn- und Gewerbezone Gorgen"),
    zone("DA", "Dorfzone A", { floors: 3 }),
    zone("DB", "Dorfzone B", { floors: 2, azMax: 0.45 }),
    zone("G", "Gewerbezone"),
    zone("G-G A", "Gewerbezone Gorgen A"),
    zone("G-G B", "Gewerbezone Gorgen B"),
  ]),
  municipality(1404, "Kerns", "KE_Baureglement", "Art. 5", "2023-09-21", [
    zone("W4", "Viergeschossige Wohnzone", { floors: 4 }),
    zone("W3", "Dreigeschossige Wohnzone", { floors: 3 }),
    zone("W2A", "Zweigeschossige Wohnzone A", { floors: 2 }),
    zone("W2B", "Zweigeschossige Wohnzone B", { floors: 2 }),
    zone("WG3", "Dreigeschossige Wohn- und Gewerbezone", { floors: 3 }),
    zone("DK", "Dorfkernzone", { floors: 4 }),
    zone("GZ", "Gewerbezone"),
    zone("IZ", "Industriezone"),
  ]),
  // Approved. Dorfzone: 2 storeys in Bürglen. Zentrumszone: 4 in the first row along Brünigstrasse.
  municipality(1405, "Lungern", "LU_Bau-_und_Zonenreglement", "Art. 12 bis 15", "2016-08-29", [
    zone("WA", "Wohnzone A", { floors: 2 }),
    zone("WB", "Wohnzone B", { floors: 3 }),
    zone("Z", "Zentrumszone", { floors: 3 }),
    zone("D", "Dorfzone", { floors: 3 }),
    zone("A", "Arbeitszone"),
  ]),
  // Zone L allows a second storey on slopes only.
  municipality(1406, "Sachseln", "SC_Baureglement", "Art. 24 bis 27", "2023-03-09", [
    zone("W 3-4", "Wohnzone 3-4 Geschosse", { floors: 4, azMax: 0.85 }),
    zone("W 2-3", "Wohnzone 2-3 Geschosse", { floors: 3, azMax: 0.65 }),
    zone("W 2", "Wohnzone 2 Geschosse", { floors: 2, azMax: 0.45 }),
    zone("L", "Landhauszone", { floors: 2, azMax: 0.3 }),
    zone("WG 3-4", "Wohn- und Gewerbezone 3-4 Geschosse", { floors: 4, azMax: 0.85 }),
    zone("WG 2-3", "Wohn- und Gewerbezone 2-3 Geschosse", { floors: 3, azMax: 0.65 }),
    zone("D I", "Dorfkernzone I", { floors: 4 }),
    zone("D II", "Dorfkernzone II", { floors: 4 }),
    zone("D III", "Dorfkernzone III", { floors: 3 }),
    zone("IG", "Industrie- und Gewerbezone"),
  ]),
  // Sarnen uses the Geschossflächenziffer (GFZ), which counts more area than an AZ. It is named and not compared.
  municipality(1407, "Sarnen", "SA_Bau-_und_Zonenreglement", "Art. 9", "2024-05-28", [
    zone("W3A", "Dreigeschossige Wohnzone A (GFZ 0.75)", { floors: 3 }),
    zone("W3B", "Dreigeschossige Wohnzone B (GFZ 0.65)", { floors: 3 }),
    zone("W2A", "Zweigeschossige Wohnzone A (GFZ 0.50)", { floors: 2 }),
    zone("W2B", "Zweigeschossige Wohnzone B (GFZ 0.45)", { floors: 2 }),
    zone("W2C", "Zweigeschossige Wohnzone C (GFZ 0.30)"),
    zone("GW3", "Dreigeschossige Gewerbe- und Wohnzone (GFZ 0.90 im Dorf, 0.75 in Kägiswil)", { floors: 3 }),
    zone("GW2", "Zweigeschossige Gewerbe- und Wohnzone (GFZ 0.80 im Dorf, sonst 0.65)", { floors: 2 }),
    zone("KD", "Kernzone Dorf Sarnen", { floors: 4 }),
    zone("KK", "Kernzone Kirchhofen", { floors: 3 }),
    zone("K I", "Kernzone I Kägiswil", { floors: 2 }),
    zone("K II", "Kernzone II Kägiswil (GFZ 0.65)", { floors: 3 }),
    zone("DoZ", "Dorfzone (GFZ 0.75)", { floors: 3 }),
    zone("GZ I", "Gewerbezone I"),
    zone("GZ II", "Gewerbezone II"),
    zone("GZ-F", "Gewerbezone Feld"),
    zone("IZ", "Industriezone"),
  ]),
];
export const rules = Object.fromEntries(all.map((entry) => [entry.bfs, entry]));
