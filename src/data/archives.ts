import { MERGED, numbersBefore } from "@/search/mergers";
import { UpstreamError } from "./http";

/** The federal services answer 403 or 404 for a municipality that they have no file of. */
const isMissing = (error: unknown) => error instanceof UpstreamError && (error.status === 403 || error.status === 404);

/**
 * Reads the archives that make up a municipality. After a merger each service moves to the new number at its own pace, so
 * until then the files of the former municipalities are put together. Rows that are in two files count once.
 */
export async function readArchives<T>(bfs: number, read: (bfs: number) => Promise<T[]>, idOf: (row: T) => string): Promise<T[]> {
  if (!MERGED[bfs]) return read(bfs);
  const orNull = async (number: number) => {
    try {
      return await read(number);
    } catch (error) {
      if (isMissing(error)) return null;
      throw error;
    }
  };
  const before = numbersBefore(bfs);
  const own = await orNull(bfs);
  // A file under a new number can only have been made after the merger, so it is complete.
  if (own && !before.includes(bfs)) return own;
  const rows = new Map((own ?? []).map((row) => [idOf(row), row]));
  let missing = own || !before.includes(bfs) ? 0 : 1;
  // One after the other, to stay within a server's memory.
  for (const number of before.filter((old) => old !== bfs)) {
    const former = await orNull(number);
    if (!former) {
      missing++;
      continue;
    }
    // Once the town's own file covers the former municipality, an old file that is still around has nothing to add.
    if (former.filter((row) => rows.has(idOf(row))).length * 2 > former.length) continue;
    for (const row of former) if (!rows.has(idOf(row))) rows.set(idOf(row), row);
  }
  // Without its own file, a part of the municipality would be missing without anybody noticing.
  if (!own && missing > 0) throw new UpstreamError("archives", null, `no complete data for municipality ${bfs} after its merger`);
  return [...rows.values()];
}
