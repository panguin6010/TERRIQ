import { municipality, zone } from "../ow/zones";
import type { MunicipalRules, ZoneRule } from "../types";

const FAMILY: Record<string, string> = {
  W: "Wohnzone", WG: "Wohn- und Gewerbezone", K: "Kernzone", Z: "Zentrumszone", G: "Gewerbezone", I: "Industriezone",
};
/**
 * Under the cantonal planning and building law of 2014, a zone sets the highest Überbauungsziffer and total height,
 * and its number is that height in metres: "W11a" is "Wohnzone 11a". There is no AZ and no storey count.
 */
const byHeight = (code: string, uezMax: number | null, heightMax: number | null): ZoneRule => {
  const [, family = "", number] = /^([A-Z]+)(.+)$/.exec(code) ?? [];
  return zone(code, `${FAMILY[family]} ${number}`, { uezMax, heightMax });
};

/** Figures from the municipal building codes ("Grundmasse"), without bonuses. Zones left to a special plan are listed without figures. */
const all: MunicipalRules[] = [
  // The older law, with storeys and AZ. Figures for the core zone KI are 4 storeys in the village and 3 elsewhere.
  municipality(1501, "Beckenried", "BD_Bau-_und_Zonenreglement", "Art. 7", "2017-06-09", [
    zone("W2", "Wohnzone zweigeschossig", { floors: 2, azMax: 0.4, uezMax: 0.3 }),
    zone("W3", "Wohnzone dreigeschossig", { floors: 3, azMax: 0.55, uezMax: 0.25 }),
    zone("KI", "Kernzone innere", { floors: 4 }),
    zone("KA", "Kernzone äussere", { floors: 3, azMax: 0.55, uezMax: 0.25 }),
    zone("ZK", "Zentrumszone Klewenalp", { floors: 3 }),
    zone("G", "Gewerbezone"),
    zone("I", "Industriezone"),
  ]),
  municipality(1502, "Buochs", "BU_Bau-_und_Zonenreglement", "Grundmasse", "2025-12-01", [
    byHeight("W6.5a", 0.2, 6.5), byHeight("W6.5b", 0.3, 6.5), byHeight("W8.5", 0.3, 8.5), byHeight("W10", 0.33, 10), byHeight("W11", 0.33, 11),
    byHeight("W14", 0.4, 14), byHeight("W16", 0.45, 16), byHeight("K12", 0.35, 12), byHeight("K14a", 0.4, 14), byHeight("K14b", 0.4, 14),
    byHeight("WG10", 0.8, 10), byHeight("WG14", 0.4, 14), byHeight("WG16", 0.45, 16), byHeight("G14a", 0.65, 14),
    byHeight("I18", 0.65, 18), byHeight("I24", null, 24),
  ]),
  // The older law. Approved.
  municipality(1503, "Dallenwil", "DA_Bau-_und_Zonenreglement", "Art. 5", "2003-08-26", [
    zone("W4", "Viergeschossige Wohnzone", { floors: 4, azMax: 0.6 }),
    zone("W3", "Dreigeschossige Wohnzone", { floors: 3, azMax: 0.5 }),
    zone("W2A", "Zweigeschossige Wohnzone A", { floors: 2, azMax: 0.3 }),
    zone("W2B", "Zweigeschossige Wohnzone B", { floors: 2, azMax: 0.3 }),
    zone("D", "Dorfzone", { floors: 3 }),
    zone("WG", "Wohn- und Gewerbezone", { floors: 3, azMax: 0.7, azHousingMax: 0.5 }),
    zone("GZ A", "Gewerbezone A"),
    zone("GZ B", "Gewerbezone B", { floors: 2 }),
    zone("GZ C", "Gewerbezone C"),
  ]),
  // The older law. Approved. D3A allows 0.6 for housing alone and 0.8 together with business.
  municipality(1504, "Emmetten", "EM_Bau-_und_Zonenreglement", "Art. 6 bis 11", "2019-12-17", [
    zone("W3", "Wohnzone W3", { floors: 3, azMax: 0.45 }),
    zone("W2A1", "Wohnzone W2A1", { floors: 2, azMax: 0.3 }),
    zone("W2A2", "Wohnzone W2A2", { floors: 2, azMax: 0.2 }),
    zone("W2B", "Wohnzone W2B", { floors: 2, azMax: 0.3 }),
    zone("W2C", "Wohnzone W2C", { floors: 2, azMax: 0.3 }),
    zone("D3A", "Dorfzone D3A", { floors: 3, azMax: 0.8, azHousingMax: 0.6 }),
    zone("D3B", "Dorfzone D3B", { floors: 3, azMax: 0.45 }),
    zone("D2C", "Dorfzone D2C", { floors: 2, azMax: 0.3 }),
    zone("K4", "Kernzone", { floors: 4, azMin: 0.45, azMax: 0.6 }),
    zone("G3", "Gewerbezone G3", { floors: 3, uezMax: 0.4 }),
  ]),
  // Approved.
  municipality(1505, "Ennetbürgen", "EB_Bau-_und_Zonenreglement", "Grundmasse", "2026-01-06", [
    byHeight("W12a", 0.37, 12), byHeight("W12b", 0.53, 12), byHeight("W12c", 0.21, 12), byHeight("W14", 0.42, 14), byHeight("W14.5", 0.44, 14.5),
    byHeight("W17", 0.53, 17), byHeight("K19", 0.6, 19), byHeight("WG10", 0.8, 10), byHeight("WG15", 0.58, 15), byHeight("WG17", 0.53, 17),
    byHeight("G19", 0.9, 19), byHeight("I19", 0.9, 19),
  ]),
  // Approved. W7b allows 11 m despite its name.
  municipality(1506, "Ennetmoos", "ES_Bau-_und_Zonenreglement", "Grundmasse", "2024-02-27", [
    byHeight("W7a", 0.4, 7), byHeight("W7b", 0.45, 11), byHeight("W9", 0.2, 9), byHeight("W11a", 0.3, 11), byHeight("W11b", 0.35, 11),
    byHeight("W11c", 0.3, 11), byHeight("W14", 0.35, 14), byHeight("Z11a", 0.35, 11), byHeight("Z11b", 0.5, 11), byHeight("Z14", 0.5, 14),
    byHeight("WG12", 0.35, 12), byHeight("WG14a", 0.3, 14), byHeight("WG14b", 0.35, 14), byHeight("G15", 0.5, 15),
  ]),
  municipality(1507, "Hergiswil", "HE_Bau-_und_Zonenreglement", "Grundmasse", "2025-02-01", [
    byHeight("W11a", 0.25, 11), byHeight("W11b", 0.3, 11), byHeight("W12", 0.35, 12), byHeight("W14a", 0.35, 14), byHeight("W14b", 0.35, 14),
    byHeight("W17", 0.4, 17), byHeight("W30", 0.3, 30), byHeight("W40", 0.35, 40), byHeight("K15", 0.45, 15), byHeight("Z18", 0.45, 18),
    byHeight("WG15", 0.45, 15), byHeight("WG18a", 0.45, 18), byHeight("WG18b", 0.45, 18), byHeight("WG18c", 0.45, 18), byHeight("WG18d", 0.45, 18),
    byHeight("WG30", null, 30), byHeight("G15", 0.7, 15), byHeight("G20", 0.7, 20),
  ]),
  // Approved.
  municipality(1508, "Oberdorf", "OB_Zonenreglement", "Grundmasse", "2025-06-10", [
    byHeight("W12", 0.4, 12), byHeight("W14a", 0.45, 14), byHeight("W14b", 0.45, 14), byHeight("W17", 0.45, 17), byHeight("Wh", null, null),
    byHeight("K17", 0.6, 17), byHeight("G12", 0.6, 12), byHeight("G18", 0.65, 18), byHeight("G20", 0.65, 20), byHeight("I20", 0.6, 20),
  ]),
  municipality(1509, "Stans", "ST_Bau-_und_Zonenreglement", "Grundmasse", "2025-01-01", [
    byHeight("W10", 0.35, 10), byHeight("W11a", 0.35, 11), byHeight("W11b", 0.5, 11), byHeight("W14a", 0.4, 14), byHeight("W14b", 0.5, 14),
    byHeight("W17a", 0.5, 17), byHeight("W17b", 0.55, 17), byHeight("K14a", 0.9, 14), byHeight("K14b", 0.8, 14), byHeight("Z17", 0.8, 17),
    byHeight("WG11a", 0.2, 11), byHeight("WG11b", 0.4, 11), byHeight("WG15", 0.45, 15), byHeight("WG18", 0.5, 18), byHeight("G15", 0.6, 15),
    byHeight("G18", 0.7, 18), byHeight("I18", 0.7, 18), byHeight("I25", 0.55, 25), byHeight("I32", 0.8, 32), byHeight("I36", 0.5, 36),
    byHeight("I56", 0.75, 56),
  ]),
  // The document leaves its approval open. This is the date of its latest change, and the canton's extract links to it as in force.
  municipality(1510, "Stansstad", "SD_Bau-_und_Zonenreglement", "Grundmasse", "2025-11-27", [
    byHeight("W11.5", 0.38, 11.5), byHeight("W12.5a", 0.22, 12.5), byHeight("W12.5b", 0.44, 12.5), byHeight("W14.5", 0.44, 14.5),
    byHeight("W17.5", 0.44, 17.5), zone("K", "Kernzone"), byHeight("K12.5", 0.65, 12.5), byHeight("WG15", 0.4, 15),
    byHeight("G15", 0.9, 15), byHeight("G18", 0.9, 18), byHeight("I25", 0.9, 25),
  ]),
  municipality(1511, "Wolfenschiessen", "WO_Bau-_und_Zonenreglement", "Grundmasse", "2025-01-01", [
    byHeight("W11", 0.3, 11), byHeight("W14", 0.35, 14), byHeight("K11a", 0.6, 11), byHeight("K11b", 0.6, 11), byHeight("K14", 0.6, 14),
    byHeight("K16", 0.6, 16), byHeight("WG15a", 0.6, 15), byHeight("WG15b", 0.6, 15), byHeight("G18", 0.9, 18), byHeight("I20", 0.9, 20),
  ]),
];
export const rules = Object.fromEntries(all.map((entry) => [entry.bfs, entry]));
