/**
 * Municipalities that ended on 1 January 2027, under the municipality they are part of now. BFS mutations 4004 to 4011,
 * https://www.agvchapp.bfs.admin.ch/de/mutations/4004. swisstopo has drawn the new boundaries since the end of December 2026.
 */
export const MERGED: Readonly<Record<number, { name: string; former: readonly (readonly [bfs: number, name: string])[] }>> = {
  718: { name: "Clairval", former: [[703, "Reconvilier"], [707, "Saules (BE)"]] },
  1069: { name: "Weggis", former: [[1056, "Greppen"]] },
  5428: { name: "Gimel", former: [[5436, "Saint-Oyens"], [5437, "Saubraz"]] },
  5675: { name: "Lucens", former: [[5669, "Curtilles"]] },
  5940: { name: "La Vallée de Joux", former: [[5871, "L'Abbaye"], [5872, "Le Chenit"], [5873, "Le Lieu"]] },
  5941: { name: "Mathod-Suscévaz", former: [[5919, "Mathod"], [5930, "Suscévaz"]] },
  6078: { name: "Unnergoms", former: [[6052, "Bellwald"], [6057, "Fiesch"], [6061, "Lax"]] },
  6297: { name: "Visp", former: [[6281, "Baltschieder"], [6004, "Eggerberg"]] },
};
/** These got a new number. The others kept theirs, and took in their neighbours. */
export const NEW_NUMBERS: ReadonlySet<number> = new Set([718, 5940, 5941, 6078]);

const successors = new Map(Object.entries(MERGED).flatMap(([bfs, { former }]) => former.map(([old]) => [old, Number(bfs)] as const)));

/** Today's number of a municipality, for links and data from before it merged. */
export const currentBfs = (bfs: number) => successors.get(bfs) ?? bfs;

/** The numbers that made up a municipality before it merged. Just its own for all others. */
export const numbersBefore = (bfs: number) => [...(NEW_NUMBERS.has(bfs) ? [] : [bfs]), ...(MERGED[bfs]?.former ?? []).map(([old]) => old)];
