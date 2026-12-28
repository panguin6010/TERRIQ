import { municipalityStatus } from "@/data/municipalities";
import { hasPlots } from "@/data/plots";
import { getDb } from "@/db/client";
import { handler } from "@/lib/api";
import { getOutlines, searchPlots } from "@/search/search";
import { filtersSchema } from "@/search/types";

export type SearchResponse = Awaited<ReturnType<typeof search>>;

async function search(request: Request) {
  const filters = filtersSchema.parse(await request.json());
  const db = await getDb();
  const municipalities = filters.places.flatMap((place) => (place.kind === "municipality" ? [place] : []));
  const [answer, states] = await Promise.all([
    searchPlots(db, filters),
    Promise.all(municipalities.map((place) => municipalityStatus(db, place.bfs))),
  ]);
  return {
    ...answer,
    outlines: await getOutlines(db, answer.results.map((plot) => plot.id)),
    /** Requested municipalities that the answer does not cover yet. */
    missing: municipalities.flatMap((place) => {
      const state = states.find(({ bfs }) => bfs === place.bfs)!;
      return state.searchable ? [] : [{ ...state, name: place.name, canton: place.canton, unavailable: !hasPlots(place.canton) }];
    }),
  };
}

export const POST = handler(search);
