import type { MunicipalRules, ZoneRule, ZoneUse } from "../types";

/**
 * Codes under today's planning act set an "indice brut d'utilisation du sol" (IBUS, in German GFZ). It counts all floor
 * area and is not an AZ, so only the ÜZ ("indice d'occupation du sol", IOS) and the total height are given for them.
 *
 * Estavayer is missing on purpose: since the merger it has several codes with different figures under the same names.
 */
const zone = (code: string, name: string, use: ZoneUse, uezMax: number, heightMax: number | null, more: Partial<ZoneRule> = {}): ZoneRule =>
  ({ code, name, use, floors: null, azMin: null, azMax: null, uezMax, heightMax, ...more });

const all: MunicipalRules[] = [
  {
    // From before that act, so its "indice d'utilisation" is an AZ. Figures are for detached houses and blocks of flats.
    // Terraced houses may reach an AZ of 0.55 (low density) and an ÜZ of 0.35.
    bfs: 2196, name: "Fribourg",
    source: {
      title: "Règlement communal relatif au plan d'affectation des zones et à la police des constructions, art. 88-115",
      url: "https://oereblex.fr.ch/api/attachments/1222", inForceSince: "2004-08-17", checkedOn: "2026-12-28",
    },
    zones: [
      zone("ZRU I", "Zone résidentielle urbaine à faible densité (ZRFD)", "residential", 0.25, 10, { azMax: 0.45, floors: 3 }),
      zone("ZRU II", "Zone résidentielle urbaine à moyenne densité (ZRMD)", "residential", 0.25, 13, { azMax: 0.65, floors: 4 }),
      zone("ZRU III", "Zone résidentielle urbaine à forte densité (ZRHD)", "residential", 0.25, 21.1, { azMax: 0.85, floors: 6 }),
    ],
  },
  {
    bfs: 2293, name: "Düdingen",
    source: {
      title: "Planungs- und Baureglement, Art. 23-35",
      url: "https://oereblex.fr.ch/api/attachments/973", inForceSince: "2020-11-18", checkedOn: "2026-12-28",
    },
    zones: [
      zone("K1", "Kernzone 1 (ZV)", "centre", 0.55, 14),
      zone("K2", "Kernzone 2 (ZV)", "centre", 0.55, 15),
      zone("K3", "Kernzone 3 (ZV)", "centre", 0.55, 16),
      zone("K4", "Kernzone 4 (ZV)", "centre", 0.4, 14),
      // 0.6 in sector A, where the height is set in metres above sea level.
      zone("Bacht", "Kernzone Bachtelmatte (ZV)", "centre", 0.55, null),
      zone("WhD", "Wohnzone hoher Dichte (ZRHD)", "residential", 0.3, 17),
      zone("WmD", "Wohnzone mittlerer Dichte (ZRMD)", "residential", 0.3, 13),
      // 0.4 for terraced houses.
      zone("WnD", "Wohnzone niederer Dichte (ZRFD)", "residential", 0.3, 10),
      zone("M", "Mischzone (ZM)", "mixed", 0.4, 14),
      zone("MBN", "Mischzone Bahnhof Nord (ZM)", "mixed", 0.4, 20),
      zone("G", "Gewerbezone (ZACT)", "work", 0.55, 17),
      zone("IG", "Industrie- und Gewerbezone (ZACT)", "work", 0.7, 20, { bmzMax: 8 }),
    ],
  },
];
export const rules = Object.fromEntries(all.map((entry) => [entry.bfs, entry]));
