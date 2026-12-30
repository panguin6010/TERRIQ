import type { Database } from "@/db/client";
import { CANTON_CODES } from "@/cantons/types";
import { findMunicipalities, MUNICIPALITIES } from "@/search/places";
import { dataVersion } from "./import";
import { claimLoad } from "./municipalities";

/**
 * Load the Zofingen region and priority towns first, before the plot budget can fill up.
 * Then cover every canton, larger towns and the Aargau towns with zoning plans.
 * The municipalities that merged on 1 January 2027 come last, so that what people saved in them stays complete.
 * Every other municipality loads on its first search.
 */
const TOWNS = `
Zofingen, Oftringen, Rothrist, Aarburg, Strengelbach, Brittnau, Safenwil, Kölliken, Murgenthal, Vordemwald, Reiden, Olten,
Luzern, Baden, Winterthur, Dübendorf, Schlieren, Spreitenbach, Rupperswil, Buchs (AG), Aarau, Dietikon, Emmen, Wollerau, Oberkirch, Zug, Baar, Freienbach, Meggen,
Bern, Altdorf (UR), Schwyz, Sarnen, Stans, Glarus, Fribourg, Solothurn, Basel, Liestal, Schaffhausen, Herisau, Appenzell,
St. Gallen, Chur, Frauenfeld, Bellinzona, Lausanne, Sion, Neuchâtel, Genève, Delémont, Uster, Zürich,
Lenzburg, Wohlen (AG), Wettingen, Suhr, Brugg, Rheinfelden, Möhlin, Oberentfelden, Reinach (AG),
Langenthal, Sursee, Kriens, Horw, Ebikon, Grenchen, Wangen bei Olten, Trimbach, Wädenswil, Horgen, Wetzikon (ZH),
Kloten, Bülach, Opfikon, Regensdorf, Volketswil, Illnau-Effretikon, Adliswil, Thalwil, Hinwil, Rüti (ZH), Pfäffikon, Affoltern am Albis,
Thun, Köniz, Biel/Bienne, Burgdorf, Steffisburg, Ostermundigen, Lyss, Münsingen, Spiez, Allschwil, Reinach (BL), Muttenz, Pratteln, Binningen, Münchenstein, Riehen,
Cham, Risch, Einsiedeln, Küssnacht (SZ), Arth, Lachen, Rapperswil-Jona, Wil (SG), Gossau (SG), Uzwil, Buchs (SG), Altstätten, Flawil,
Kreuzlingen, Arbon, Amriswil, Weinfelden, Romanshorn, Neuhausen am Rheinfall, Davos, Landquart, Domat/Ems, Glarus Nord,
Lugano, Locarno, Mendrisio, Chiasso, Bulle, Villars-sur-Glâne, Düdingen, Murten, Yverdon-les-Bains, Montreux, Renens (VD), Nyon, Vevey, Pully, Morges, Gland, Ecublens (VD), Prilly,
Vernier, Lancy, Meyrin, Carouge (GE), Onex, Thônex, Versoix, Martigny, Monthey, Sierre, Brig-Glis, Visp, Naters, La Chaux-de-Fonds, Le Locle, Val-de-Travers, Porrentruy,
Neuenhof, Obersiggenthal, Muri (AG), Untersiggenthal, Bremgarten (AG), Gränichen, Villmergen, Gebenstorf, Unterkulm, Fislisbach, Menziken, Windisch, Küttigen, Mellingen, Kaiseraugst, Würenlingen, Merenschwand,
Unterentfelden, Möriken-Wildegg, Schöftland, Klingnau, Ennetbaden, Berikon, Oberrohrdorf, Niederrohrdorf, Birr, Zufikon, Widen, Birmenstorf (AG), Seengen, Frick, Würenlos, Rudolfstetten-Friedlisberg, Hunzenschwil,
Döttingen, Magden, Staufen, Dürrenäsch, Seon,
Weggis, Clairval, Lucens, La Vallée de Joux, Gimel, Mathod-Suscévaz, Unnergoms`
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
    const bfs = await db.call<number | null>("next_load", { towns: PRELOADED, versions, maxPlots: ROOM, missingFirst });
    const place = MUNICIPALITIES.find((candidate) => candidate.bfs === bfs);
    if (!place) break;
    const load = await claimLoad(db, place.bfs, place.name, place.canton);
    if (!load) break;
    await load();
    loaded.push(place.bfs);
  }
  return loaded;
}
