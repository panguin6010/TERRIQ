import { after } from "next/server";
import { municipalityStatus, refresh } from "@/data/municipalities";
import { getDb } from "@/db/client";
import { handler } from "@/lib/api";
import { getOutlines, searchPlots } from "@/search/search";
import { filtersSchema } from "@/search/types";

export const maxDuration = 300;
export type SearchResponse = Awaited<ReturnType<typeof search>>;

async function search(request: Request) {
  const filters = filtersSchema.parse(await request.json());
  const db = await getDb();
  const municipalities = filters.places.flatMap((place) => (place.kind === "municipality" ? [place] : []));
  const [answer, states] = await Promise.all([
    searchPlots(db, filters),
    Promise.all(municipalities.map((place) => municipalityStatus(db, place.bfs))),
  ]);
  after(() => refresh(db, municipalities.map((place) => place.bfs)).catch(console.error));
  return {
    ...answer,
    outlines: await getOutlines(db, answer.results.map((plot) => plot.id)),
    /** Requested municipalities that the answer does not cover yet. */
    missing: municipalities.flatMap((place) => {
      const state = states.find(({ bfs }) => bfs === place.bfs)!;
      return state.searchable ? [] : [{ ...state, name: place.name, canton: place.canton }];
    }),
  };
}

export const POST = handler(search);
