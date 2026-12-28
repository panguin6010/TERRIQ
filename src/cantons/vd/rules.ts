import type { MunicipalRules, ZoneRule, ZoneUse } from "../types";

/**
 * The "coefficient (or indice) d'utilisation du sol", CUS or IUS, is the AZ. The "coefficient d'occupation du sol",
 * COS, is the ÜZ. `heightMax` is the height at the ridge ("au faîte"). Vaud has no abbreviations, so the names are the codes.
 */
const zone = (name: string, use: ZoneUse, figures: Partial<ZoneRule>): ZoneRule =>
  ({ code: name, name, use, floors: null, azMin: null, azMax: null, ...figures });

const source = (title: string, file: string, inForceSince: string) => ({
  title, url: `https://www.rdppf.vd.ch/ws/utilities/GetDocuments.ashx?rep=AMENAGEMENT&nom=${file}.pdf`, inForceSince, checkedOn: "2026-12-28",
});

const all: MunicipalRules[] = [
  {
    bfs: 5518, name: "Echallens",
    source: source("Règlement sur l'aménagement du territoire et les constructions, chap. 4", "5518_63723_R01", "1991-03-01"),
    zones: [
      zone("Zone de villas", "residential", { azMax: 0.3, heightMax: 9 }),
      zone("Zone mixte", "mixed", { azMax: 0.4, heightMax: 12 }),
      zone("Zone industrielle", "work", { heightMax: 12 }),
    ],
  },
  {
    // The revision of 2018 keeps these figures and drops the COS that the code of 1999 also set.
    bfs: 5635, name: "Ecublens (VD)",
    source: source("Règlement sur le plan général d'affectation, art. 28, 40 et 63", "5635_66036_R01", "1999-05-28"),
    zones: [
      zone("Zone d'habitation moyenne densité", "residential", { azMax: 0.64, floors: 4 }),
      zone("Zone d'habitation faible densité", "residential", { azMax: 0.42, heightMax: 9 }),
      zone("Zone mixte", "mixed", { bmzMax: 2 }),
    ],
  },
  {
    bfs: 5584, name: "Epalinges",
    source: source("Règlement du plan général d'affectation, art. 5-41", "5584_67406_R01", "2005-11-16"),
    zones: [
      zone("Zone urbaine", "centre", { floors: 4 }),
      zone("Zone du village", "centre", { floors: 3 }),
      zone("Zone de bâtiments locatifs I", "residential", { uezMax: 0.2, floors: 3 }),
      zone("Zone de bâtiments locatifs II", "residential", { uezMax: 0.2, floors: 4 }),
      // Ground floor, one storey and attic. Without the middle storey where the building covers less than 80 m2.
      zone("Zone de villas I", "residential", { uezMax: 0.125, floors: 3 }),
      zone("Zone de villas II", "residential", { uezMax: 0.1, floors: 3 }),
      zone("Zone mixte", "mixed", { uezMax: 0.2, floors: 3 }),
      zone("Zone industrielle", "work", { uezMax: 0.4 }),
    ],
  },
  {
    bfs: 5606, name: "Lutry",
    source: source("Règlement sur les constructions et l'aménagement du territoire", "5606_67476_R01", "2005-07-12"),
    zones: [
      zone("Zone forte densité", "residential", { azMax: 0.7 }),
      zone("Zone moyenne densité", "residential", { azMax: 0.525 }),
      zone("Zone faible densité", "residential", { azMax: 0.35 }),
      zone("Zone mixte", "mixed", { azMax: 0.5 }),
      zone("Zone d'habitation I", "residential", { azMax: 0.525, floors: 3 }),
      zone("Zone d'habitation II", "residential", { azMax: 0.35, floors: 2 }),
      zone("Zone d'habitation III", "residential", { azMax: 0.35 }),
      zone("Zone d'activités A", "work", { uezMax: 0.35 }),
      zone("Zone d'activités B", "work", { uezMax: 0.35, heightMax: 11.5 }),
    ],
  },
  {
    bfs: 5822, name: "Payerne",
    source: source("Règlement du plan général d'affectation, art. 28-50", "5822_62480_R01", "1996-03-13"),
    zones: [
      // The AZ rises to 0.9 with a habitable attic.
      zone("Zone urbaine de l'ordre non contigu 2", "residential", { azMax: 0.8, uezMax: 0.4, floors: 3 }),
      zone("Zone urbaine de l'ordre non contigu 3", "residential", { azMax: 0.8, uezMax: 0.4, floors: 4 }),
      // An AZ of 0.45 is set for terraced villas only.
      zone("Zone de villas", "residential", { uezMax: 0.2, floors: 2, heightMax: 8.5 }),
      zone("Zone de Vuary", "mixed", { azMax: 0.8 }),
    ],
  },
  {
    bfs: 5590, name: "Pully",
    source: source("Règlement communal sur l'aménagement du territoire et les constructions, art. 11, 37 et 39", "5590_154282_R01", "2017-11-03"),
    zones: [
      zone("Zone de forte densité", "residential", { uezMax: 0.2, floors: 5, heightMax: 18 }),
      zone("Zone de moyenne densité", "residential", { uezMax: 0.2, floors: 4, heightMax: 15 }),
      zone("Zone de faible densité", "residential", { uezMax: 0.2, floors: 3, heightMax: 12 }),
      zone("Zone de villas", "residential", { uezMax: 0.2, floors: 3, heightMax: 10 }),
    ],
  },
];
export const rules = Object.fromEntries(all.map((entry) => [entry.bfs, entry]));
