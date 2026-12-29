import type { Database } from "@/db/client";
import { CANTON_CODES } from "@/cantons/types";
import { findMunicipalities, municipalitiesAt } from "@/search/places";
import { isCutoverBlocked } from "@/search/municipality-cutover";
import { dataVersion } from "./import";
import { claimLoad } from "./municipalities";

/**
 * Towns that are ready before anybody asks: the region of Zofingen, one or more in every canton, then the larger towns,
 * and the Aargau towns whose exact zones we read from their plans.
 * Every other municipality loads on its first search.
 */
const TOWNS = `
Zofingen, Oftringen, Rothrist, Aarburg, Strengelbach, Brittnau, Safenwil, Kölliken, Murgenthal, Vordemwald, Reiden, Olten,
Aarau, Bern, Luzern, Altdorf (UR), Schwyz, Sarnen, Stans, Glarus, Zug, Fribourg, Solothurn, Basel, Liestal, Schaffhausen, Herisau, Appenzell,
St. Gallen, Chur, Frauenfeld, Bellinzona, Lausanne, Sion, Neuchâtel, Genève, Delémont, Winterthur, Uster, Zürich,
Lenzburg, Wohlen (AG), Baden, Wettingen, Suhr, Buchs (AG), Brugg, Rheinfelden, Spreitenbach, Möhlin, Oberentfelden, Reinach (AG),
Langenthal, Sursee, Emmen, Kriens, Horw, Ebikon, Grenchen, Wangen bei Olten, Trimbach, Dübendorf, Dietikon, Wädenswil, Horgen, Wetzikon (ZH),
Kloten, Bülach, Opfikon, Regensdorf, Volketswil, Illnau-Effretikon, Schlieren, Adliswil, Thalwil, Hinwil, Rüti (ZH), Pfäffikon, Affoltern am Albis,
Thun, Köniz, Biel/Bienne, Burgdorf, Steffisburg, Ostermundigen, Lyss, Münsingen, Spiez, Allschwil, Reinach (BL), Muttenz, Pratteln, Binningen, Münchenstein, Riehen,
Baar, Cham, Risch, Freienbach, Einsiedeln, Küssnacht (SZ), Arth, Lachen, Rapperswil-Jona, Wil (SG), Gossau (SG), Uzwil, Buchs (SG), Altstätten, Flawil,
Kreuzlingen, Arbon, Amriswil, Weinfelden, Romanshorn, Neuhausen am Rheinfall, Davos, Landquart, Domat/Ems, Glarus Nord,
Lugano, Locarno, Mendrisio, Chiasso, Bulle, Villars-sur-Glâne, Düdingen, Murten, Yverdon-les-Bains, Montreux, Renens (VD), Nyon, Vevey, Pully, Morges, Gland, Ecublens (VD), Prilly,
Vernier, Lancy, Meyrin, Carouge (GE), Onex, Thônex, Versoix, Martigny, Monthey, Sierre, Brig-Glis, Visp, Naters, La Chaux-de-Fonds, Le Locle, Val-de-Travers, Porrentruy,
Neuenhof, Obersiggenthal, Muri (AG), Untersiggenthal, Bremgarten (AG), Gränichen, Villmergen, Gebenstorf, Unterkulm, Fislisbach, Menziken, Windisch, Küttigen, Mellingen, Kaiseraugst, Rupperswil, Würenlingen, Merenschwand,
Unterentfelden, Möriken-Wildegg, Schöftland, Klingnau, Ennetbaden, Berikon, Oberrohrdorf, Niederrohrdorf, Birr, Zufikon, Widen, Birmenstorf (AG), Seengen, Frick, Würenlos, Rudolfstetten-Friedlisberg, Hunzenschwil,
Döttingen, Magden, Staufen, Dürrenäsch, Seon`
  .split(",").map((name) => name.trim());

export const PRELOADED = TOWNS.map((name) => findMunicipalities(name)[0]?.bfs ?? 0);

/** Leaves a quarter of the space that `import.ts` allows, so that loading ahead never pushes out what somebody searched for. */
const ROOM = 300_000;
/** No new load starts after this long. Most take 10 to 110 seconds, Zürich several minutes, and a function may run for 800. */
const WORK_MS = 150_000;

/** Loads what is outdated or missing, one municipality after another. Gives way when anybody else is loading. */
export async function preload(db: Database, now: () => number = Date.now): Promise<number[]> {
  const versions = Object.fromEntries(CANTON_CODES.map((canton) => [canton, dataVersion(canton)]));
  const loaded: number[] = [];
  const end = now() + WORK_MS;
  // In turns, so that a release that makes many towns outdated does not hold up the missing ones.
  for (let missingFirst = false; now() < end; missingFirst = !missingFirst) {
    const bfs = await db.call<number | null>("next_load", { towns: PRELOADED.filter((id) => !isCutoverBlocked(id, now())), versions, maxPlots: ROOM, missingFirst });
    const place = municipalitiesAt(now()).find((candidate) => candidate.bfs === bfs);
    if (!place) break;
    const load = await claimLoad(db, place.bfs, place.name, place.canton);
    if (!load) break;
    await load();
    loaded.push(place.bfs);
  }
  return loaded;
}
