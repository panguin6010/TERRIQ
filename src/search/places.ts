import municipalities from "../../data/municipalities.json";
import { CANTON_CODES, type CantonCode } from "@/cantons/types";

import { applyCutover, formerMunicipalities, isAfterCutover, CUTOVER, type Municipality } from "./municipality-cutover";
export type { Municipality } from "./municipality-cutover";

const DECEMBER_MUNICIPALITIES: Municipality[] = CANTON_CODES.flatMap((canton) =>
  (municipalities as unknown as Record<CantonCode, [number, string][]>)[canton].map(([bfs, name]) => ({ bfs, name, canton })));

/** Spelling that people use, reduced to what the official name and the typed one have in common. */
function key(name: string): string {
  return name.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/(?<!\p{L})(?:sankt|saint)(?!\p{L})/gu, "st")
    .normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]/g, "");
}
/** "Zuerich" and "Zürich" are the same place. */
const loose = (name: string) => key(name).replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");

/** Names in another language, and short forms that no official name starts with. */
const ALIASES: Record<string, string> = {
  genf: "Genève", geneva: "Genève", ginevra: "Genève", freiburg: "Fribourg", neuenburg: "Neuchâtel", sitten: "Sion", siders: "Sierre", basle: "Basel", bale: "Basel",
  berne: "Bern", lucerne: "Luzern", soleure: "Solothurn", schaffhouse: "Schaffhausen", bellenz: "Bellinzona", coire: "Chur", delsberg: "Delémont", pruntrut: "Porrentruy",
  martinach: "Martigny", murten: "Murten", morat: "Murten", chauxdefonds: "La Chaux-de-Fonds", winterthour: "Winterthur", thoune: "Thun", losanna: "Lausanne", viege: "Visp", zurigo: "Zürich", lucerna: "Luzern", berna: "Bern",
};
/** Of several municipalities with one name, the one most people mean: the largest. The app offers the others. */
const LARGEST = new Set([3427, 3271, 2773, 4082, 356, 3443, 3392, 135, 4063, 118, 120, 2761, 2771, 4260, 4746, 3342, 225, 231, 387, 4005, 2096, 1507, 1349, 3426, 337, 3312]);
/** Municipalities whose names are also ordinary words in a request. Only read as a place after "in" and the like. */
const WORDS = new Set(["alle", "arch", "berg", "court", "dorf", "egg", "eich", "horn", "inden", "ins", "land", "lens", "port", "rain", "root", "rue", "stein", "wald", "thal", "au", "trey", "lax", "bure", "rolle", "grens"]);

export const municipalitiesAt = (now = Date.now()) => applyCutover(DECEMBER_MUNICIPALITIES, now);

function buildIndex(now: number) {
  const places = [...municipalitiesAt(now), ...formerMunicipalities(now)];
  const byKey = new Map<string, Municipality[]>();
  const add = (name: string, place: Municipality) => {
    for (const spelling of new Set([key(name), loose(name)])) {
      const known = byKey.get(spelling) ?? [];
      if (!known.includes(place)) byKey.set(spelling, [...known, place]);
    }
  };
  for (const place of places) {
    add(place.name, place);
    // "Buchs (AG)" is also "Buchs" and "Buchs AG", "Muri bei Bern" is "Muri", "Biel/Bienne" is both.
    const short = place.name.replace(/\s*\(.*\)$/, "").replace(/\s+bei\s.*$/, "");
    add(short, place);
    add(`${short} ${place.canton}`, place);
    for (const half of place.name.split("/")) add(half, place);
  }
  for (const [alias, name] of Object.entries(ALIASES)) for (const place of byKey.get(key(name)) ?? []) add(alias, place);

  return { byKey, places };
}
const beforeIndex = buildIndex(0);
const afterIndex = buildIndex(CUTOVER);
const indexAt = (now: number) => isAfterCutover(now) ? afterIndex : beforeIndex;
const LONGEST_NAME = 6;

/** All municipalities that a typed name can mean, the likeliest first. */
export function findMunicipalities(name: string, now = Date.now()): Municipality[] {
  const { byKey, places } = indexAt(now);
  const exact = byKey.get(key(name)) ?? byKey.get(loose(name));
  // "Uzwil" is spelled like Uzwil (SG), and only sounds like Uezwil (AG).
  const spelled = (place: Municipality) => Number(key(place.name).startsWith(key(name)));
  if (exact) return [...exact].sort((a, b) => spelled(b) - spelled(a) || Number(LARGEST.has(b.bfs)) - Number(LARGEST.has(a.bfs)));
  // "Brig" for Brig-Glis, "Effretikon" for Illnau-Effretikon.
  const typed = key(name);
  return typed.length < 4 ? [] : places.filter((place) => place.name.split(/[-\s/]/).some((_, i, words) => key(words.slice(i).join(" ")).startsWith(typed) && (i === 0 || key(words[i]!) === typed)))
    .sort((a, b) => Number(key(b.name).startsWith(typed)) - Number(key(a.name).startsWith(typed)) || a.name.length - b.name.length).slice(0, 1);
}

/** Municipalities named anywhere in a text, for requests that never say "in". */
export function spotMunicipalities(text: string, now = Date.now()): string[] {
  const { byKey } = indexAt(now);
  const words = text.split(/[^\p{L}\d'’\-/.]+/u).map((word) => word.replace(/\.$/, "")).filter(Boolean);
  const found: string[] = [];
  for (let at = 0; at < words.length; at++)
    for (let length = Math.min(LONGEST_NAME, words.length - at); length > 0; length--) {
      const name = words.slice(at, at + length).join(" ");
      if (key(name).length < 3 || WORDS.has(key(name)) || !(byKey.has(key(name)) || byKey.has(loose(name)))) continue;
      found.push(name);
      at += length - 1;
      break;
    }
  return [...new Set(found)];
}
