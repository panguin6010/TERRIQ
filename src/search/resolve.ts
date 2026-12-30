import { cantonFromName } from "./parse";
import { findMunicipalities, formerNamed, spotMunicipalities, type Municipality } from "./places";
import { MAX_PLACES, type Place } from "./types";

/** Several municipalities share the name that was typed. `bfs` was taken, `others` is what it could mean as well. */
export interface Namesake { bfs: number; others: Municipality[] }

/** A former municipality that was typed, and the one that it is part of now. */
export interface Merged { former: string; name: string }

/** Turns typed names into official municipalities and cantons. `text` is the whole request, for names that were not seen as such. */
export function resolvePlaces(names: string[], text = ""): { places: Place[]; notFound: string[]; namesakes: Namesake[]; merged: Merged[] } {
  const cantons = new Set(names.flatMap((name) => cantonFromName(name) ?? []));
  const towns: Municipality[][] = [];
  const notFound: string[] = [];
  const merged = new Map<string, Merged>();
  const read = (name: string): boolean => {
    const hits = findMunicipalities(name);
    if (hits.length) towns.push(hits);
    const was = formerNamed(name);
    if (was) merged.set(was.name, { former: was.name, name: was.place.name });
    return hits.length > 0;
  };
  for (const name of names) {
    // "à bâtir à Lausanne" still holds the town.
    if (cantonFromName(name) || read(name) || spotMunicipalities(name).filter(read).length) continue;
    notFound.push(name);
  }
  if (towns.length === 0 && cantons.size === 0 && spotMunicipalities(text).filter(read).length) notFound.length = 0;

  const places = new Map<string, Place>();
  const namesakes: Namesake[] = [];
  for (const hits of towns) {
    // "Wil im Kanton St. Gallen" is one town, not a town and a canton.
    const inCanton = hits.find(({ canton }) => cantons.has(canton));
    const town = inCanton ?? hits[0]!;
    if (inCanton) cantons.delete(inCanton.canton);
    else if (hits.length > 1) namesakes.push({ bfs: town.bfs, others: hits.slice(1) });
    places.set(String(town.bfs), { kind: "municipality", ...town });
  }
  for (const canton of cantons) places.set(canton, { kind: "canton", canton });
  return { places: [...places.values()].slice(0, MAX_PLACES), notFound, namesakes, merged: [...merged.values()] };
}
