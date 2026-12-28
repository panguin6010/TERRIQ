import { isCantonCode } from "@/cantons";
import { searchMunicipalities } from "@/data/geoadmin";
import { cantonFromName } from "./parse";
import type { Place } from "./types";

const plain = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");

/** Turns typed names into official municipalities and cantons. */
export async function resolvePlaces(names: string[]): Promise<{ places: Place[]; notFound: string[] }> {
  const places: Place[] = [];
  const notFound: string[] = [];
  for (const name of names) {
    const canton = cantonFromName(name);
    if (canton) {
      places.push({ kind: "canton", canton });
      continue;
    }
    const hits = await searchMunicipalities(name);
    // The service also returns near misses, so only a name that starts with what was typed counts.
    const wanted = plain(name);
    const hit = hits.find((h) => plain(h.name) === wanted) ?? hits.find((h) => plain(h.name).startsWith(wanted));
    if (hit && isCantonCode(hit.canton)) places.push({ kind: "municipality", bfs: hit.bfs, name: hit.name, canton: hit.canton });
    else notFound.push(name);
  }
  return { places, notFound };
}
