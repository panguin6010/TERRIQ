import { municipalitiesAt } from "@/search/places";
import { pendingMerger, pendingPlaces } from "@/search/municipality-cutover";
import { after } from "next/server";
import { municipalityStatus, refresh } from "@/data/municipalities";
import { getDb } from "@/db/client";
import { handler } from "@/lib/api";
import { getOutlines, searchPlots } from "@/search/search";
import { filtersSchema } from "@/search/types";

/** The most that Vercel allows. Zürich takes four minutes or more to load. */
export const maxDuration = 800;
export type SearchResponse = Awaited<ReturnType<typeof search>>;

async function search(request: Request) {
  const filters = filtersSchema.parse(await request.json());
  const db = await getDb();
  const municipalities = filters.places.flatMap((place) => (place.kind === "municipality" ? [place] : []));
  const [answer, states] = await Promise.all([
    searchPlots(db, filters),
    Promise.all(municipalities.map((place) => municipalityStatus(db, place.bfs))),
  ]);
  const blocked = new Map<number, { bfs: number; name: string; successor: string }>();
  for (const place of municipalities) {
    const merger = pendingMerger(place.bfs);
    if (merger) blocked.set(place.bfs, { bfs: place.bfs, name: place.name, successor: merger.successor.name });
  }
  for (const place of pendingPlaces()) {
    if (filters.places.some((wanted) => wanted.kind === "canton" && wanted.canton === place.canton))
      blocked.set(place.bfs, { bfs: place.bfs, name: place.name, successor: place.name });
  }
  after(() => refresh(db, municipalities.map((place) => place.bfs)).catch(console.error));
  return {
    ...answer,
    pendingCutover: [...blocked.values()],
    outlines: await getOutlines(db, answer.results.map((plot) => plot.id)),
    /** Municipalities of the requested cantons that nobody has loaded yet. */
    cantons: filters.places.flatMap((place) => {
      if (place.kind !== "canton") return [];
      const all = municipalitiesAt().filter((town) => town.canton === place.canton);
      const loaded = new Set(answer.covered.map(({ bfs }) => bfs));
      return [{ canton: place.canton, total: all.length, missing: all.filter(({ bfs }) => !loaded.has(bfs)).map(({ bfs }) => bfs) }];
    }),
    /** Requested municipalities that the answer does not cover yet. */
    missing: municipalities.flatMap((place) => {
      const state = states.find(({ bfs }) => bfs === place.bfs)!;
      return state.searchable || blocked.has(place.bfs) ? [] : [{ ...state, name: place.name, canton: place.canton }];
    }),
  };
}

export const POST = handler(search);
