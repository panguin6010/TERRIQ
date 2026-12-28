import type { MunicipalRules, ZoneRule, ZoneUse } from "../types";

/**
 * The "indice di sfruttamento" is the AZ, the "indice di occupazione" the ÜZ and the "indice di edificabilità" the
 * BMZ. `heightMax` is the height at the ridge ("al colmo"). Heights measured elsewhere are left out.
 *
 * Bellinzona, Lugano, Locarno, Mendrisio, Capriasca and Riviera are missing on purpose: since their mergers they
 * have one building code per former municipality, with different figures under the same zone names.
 */
const zone = (code: string, name: string, use: ZoneUse, azMax: number | null, more: Partial<ZoneRule> = {}): ZoneRule =>
  ({ code, name, use, floors: null, azMin: null, azMax, ...more });

/** The canton publishes the codes and gives the date of the plan's latest change with each extract. */
const source = (articles: string, file: string, inForceSince: string) => ({
  title: `Piano regolatore, regolamento edilizio, ${articles}`,
  url: `https://www4.ti.ch/fileadmin/GENERALE/IGDAC/ti_028b_1_version1_0_mn95/RE_${file}.pdf`,
  inForceSince,
  checkedOn: "2026-12-28",
});

const all: MunicipalRules[] = [
  {
    bfs: 5091, name: "Ascona", source: source("art. 33-40", "ch08g0dk_ch08g0dk133100000", "2026-07-13"),
    zones: [
      zone("RU2", "Zona residenziale unifamiliare a 2 piani", "residential", 0.3, { floors: 2, uezMax: 0.3, heightMax: 8.6 }),
      zone("R2", "Zona residenziale a 2 piani di pianura", "residential", 0.5, { floors: 2, uezMax: 0.3, heightMax: 8.6 }),
      zone("R2c", "Zona residenziale a 2 piani collinare", "residential", 0.5, { floors: 2, uezMax: 0.3, heightMax: 8.6 }),
      zone("R3", "Zona residenziale a 3 piani di pianura", "residential", 0.7, { floors: 3, uezMax: 0.3, heightMax: 11.6 }),
      zone("R3c", "Zona residenziale a 3 piani collinare", "residential", 0.5, { floors: 3, uezMax: 0.25, heightMax: 11.6 }),
      zone("R4", "Zona residenziale a 4 piani", "residential", 0.8, { floors: 4, uezMax: 0.25, heightMax: 14.6 }),
      zone("RC", "Zona residenziale-commerciale", "mixed", 1.0, { uezMax: 0.25, heightMax: 17.6 }),
      zone("Ar", "Zona artigianale", "work", null, { bmzMax: 4, uezMax: 0.5, heightMax: 11.6 }),
    ],
  },
  {
    bfs: 5167, name: "Canobbio", source: source("art. 35-38", "ch088ugz_ch088ugz066100000", "2026-12-03"),
    zones: [
      zone("R4", "Zona residenziale intensiva", "residential", 0.8, { heightMax: 15 }),
      zone("R3", "Zona residenziale media", "residential", 0.65, { heightMax: 12.2 }),
      zone("R2", "Zona residenziale estensiva", "residential", 0.5, { heightMax: 9.5 }),
      zone("R2P", "Zona residenziale estensiva R2P Pecèv", "residential", 0.5, { heightMax: 11 }),
    ],
  },
  {
    bfs: 5250, name: "Chiasso", source: source("art. 36-42", "ch17zd71_ch17zd71028100000", "2025-11-27"),
    zones: [
      zone("RI7", "Zona residenziale intensiva a 7 piani", "residential", 1.6, { floors: 7, uezMax: 0.3 }),
      zone("RI6", "Zona residenziale intensiva a 6 piani", "residential", 1.5, { floors: 6, uezMax: 0.3 }),
      zone("RSi5", "Zona residenziale semi-intensiva a 5 piani", "residential", 1.0, { floors: 5, uezMax: 0.25 }),
      zone("RSe3", "Zona residenziale semi-estensiva a 3 piani", "residential", 0.7, { floors: 3, uezMax: 0.3 }),
      zone("RE3", "Zona residenziale estensiva a 3 piani", "residential", 0.7, { floors: 3, uezMax: 0.3 }),
      zone("RE2", "Zona residenziale estensiva a 2 piani", "residential", 0.4, { floors: 2, uezMax: 0.3 }),
      zone("RU2", "Zona residenziale unifamiliare a 2 piani", "residential", 0.3, { floors: 2, uezMax: 0.3 }),
      zone("MIs", "Zona mista intensiva speciale", "mixed", 1.8, { azMin: 1.5 }),
    ],
  },
  {
    bfs: 5108, name: "Gordola", source: source("art. 23-27", "ch08ay4y_ch08ay4y086100000", "2026-05-27"),
    zones: [
      // Only a minimum is set for the RI zone.
      zone("RI", "Zona residenziale intensiva", "residential", null, { azMin: 1.0, uezMax: 0.35, heightMax: 20 }),
      zone("RC", "Zona residenziale commerciale", "mixed", 1.6, { azMin: 0.8, uezMax: 0.5, heightMax: 17 }),
      zone("RSE", "Zona residenziale semi-estensiva", "residential", 0.9, { uezMax: 0.35, heightMax: 11 }),
      zone("RE", "Zona residenziale estensiva", "residential", 0.6, { uezMax: 0.35, heightMax: 11 }),
      zone("AI", "Zona artigianale industriale", "work", null, { bmzMax: 10, heightMax: 20 }),
    ],
  },
  {
    bfs: 5196, name: "Massagno", source: source("art. 8-19", "ch08wtge_ch08wtge054100000", "2019-06-12"),
    zones: [
      zone("R8.5", "Zona residenziale estensiva", "residential", 0.6, { uezMax: 0.35, heightMax: 10.5 }),
      zone("R10", "Zona residenziale semi-estensiva", "residential", 0.9, { uezMax: 0.35, heightMax: 12 }),
      zone("R13", "Zona residenziale media", "residential", 1.1, { uezMax: 0.35, heightMax: 15 }),
      zone("R16", "Zona residenziale semi-intensiva", "residential", 1.5, { uezMax: 0.35, heightMax: 18 }),
      zone("R19", "Zona residenziale intensiva", "residential", 1.8, { uezMax: 0.35, heightMax: 21 }),
      // AC1 and AC2 share this name. Their index (2.2 or 2.5) holds only for the part of a plot away from the street.
      zone("AC", "Zona amministrativa commerciale", "mixed", null),
      zone("CAr", "Zona mista commerciale-artigianale", "work", null, { bmzMax: 10, uezMax: 0.7, heightMax: 21 }),
    ],
  },
  {
    // The plan of 1989 still holds in places. Its zones end in "(PR89)" and stay without figures.
    bfs: 5118, name: "Minusio", source: source("art. 30-36", "ch082bkn_ch082bkn103100000", "2024-12-10"),
    zones: [
      zone("R5", "Zona residenziale intensiva (R5)", "residential", 1.0),
      zone("R4", "Zona residenziale semi - intensiva (R4)", "residential", 0.8),
      zone("R3", "Zona residenziale semi - estensiva (R3)", "residential", 0.7),
      // A special area by the lake allows only 0.2.
      zone("R2", "Zona residenziale estensiva (R2)", "residential", 0.5),
      zone("RAr", "Zona mista residenziale - artigianale (RAr)", "mixed", 0.8, { bmzMax: 4 }),
    ],
  },
  {
    bfs: 5221, name: "Savosa", source: source("art. 47-55", "ch087m6c_ch087m6c038100000", "2026-07-08"),
    zones: [
      zone("R2", "Zona residenziale estensiva - R2", "residential", 0.5, { heightMax: 9.5 }),
      zone("R2s", "Zona residenziale estensiva - R2s", "residential", 0.4, { heightMax: 9.5 }),
      zone("R3", "Zona residenziale - semi intensiva - R3", "residential", 0.7, { heightMax: 12.5 }),
      zone("R4", "Zona residenziale semi - intensiva - R4", "residential", 0.9, { heightMax: 15.5 }),
      zone("R5", "Zona residenziale intensiva - R5", "residential", 1.2, { heightMax: 18.3 }),
      zone("R6", "Zona residenziale intensiva - R6", "residential", 1.4, { heightMax: 21 }),
      zone("RAr", "Zona mista residenziale artigianale - RAr", "mixed", 0.8, { heightMax: 13 }),
    ],
  },
  {
    bfs: 5131, name: "Tenero-Contra", source: source("art. 41-47 bis", "ch08ukr5_ch08ukr5088100000", "2025-12-17"),
    zones: [
      zone("R5", "Zona residenziale intensiva", "residential", 1.1),
      zone("RC5", "Zona residenziale-commerciale intensiva", "mixed", 1.1),
      zone("R4", "Zona residenziale semi-intensiva", "residential", 0.8),
      zone("R3", "Zona residenziale semi-estensiva", "residential", 0.7),
      zone("R2", "Zona residenziale estensiva", "residential", 0.5),
      zone("R2P", "Zona residenziale estensiva particolare", "residential", 0.4),
      zone("RAr", "Zona mista residenziale-artigianale", "mixed", 0.8, { bmzMax: 4, uezMax: 0.5 }),
      zone("Ar3", "Zona artigianale", "work", null, { bmzMax: 3, uezMax: 0.5 }),
    ],
  },
];
export const rules = Object.fromEntries(all.map((entry) => [entry.bfs, entry]));
