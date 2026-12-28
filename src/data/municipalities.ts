import { cantons, isCantonCode } from "@/cantons";
import type { Database } from "@/db/client";
import { importMunicipality } from "./import";

export interface MunicipalityStatus {
  bfs: number;
  /** none = never loaded. A municipality that is loaded again stays searchable meanwhile. */
  status: "none" | "loading" | "ready" | "error";
  progress: number;
  searchable: boolean;
}

export async function municipalityStatus(db: Database, bfs: number): Promise<MunicipalityStatus> {
  const row = await db.call<{ status: "loading" | "ready" | "error"; progress: number; searchable: boolean; stale: boolean } | null>("municipality", { bfs });
  if (!row) return { bfs, status: "none", progress: 0, searchable: false };
  return { bfs, status: row.status === "loading" && row.stale ? "error" : row.status, progress: row.progress, searchable: row.searchable };
}

/** Returns the work to run when this caller won the claim, or null when somebody else is already loading it. */
export async function claimLoad(db: Database, bfs: number, name: string, canton: string): Promise<(() => Promise<void>) | null> {
  if (!(await db.call<boolean>("claim", { bfs, name, canton }))) return null;
  return async () => {
    try {
      await importMunicipality(db, bfs, (progress) => db.call("import_report", { bfs, progress }));
    } catch (error) {
      console.error(`Loading municipality ${bfs} failed`, error); // The row already carries the error.
    }
  };
}

const MAX_AGE = 90 * 86_400_000;

/** Old data, or data from before a release that may read this canton's zoning plan better. */
export function isOutdated(row: { canton: string; loaded_at: string }, released = process.env.RELEASED_AT ?? "", now = Date.now()): boolean {
  const loaded = Date.parse(row.loaded_at);
  const readsPlan = isCantonCode(row.canton) && Boolean(cantons[row.canton].fetchExactZones);
  return now - loaded > MAX_AGE || (readsPlan && loaded < Date.parse(released));
}

/** Loads outdated municipalities again behind a search. Until that is done, the search keeps using what is there. */
export async function refresh(db: Database, bfs: number[]): Promise<void> {
  const rows = await db.call<{ bfs: number; name: string; canton: string; loaded_at: string }[]>("used", { bfs });
  for (const row of rows.filter((candidate) => isOutdated(candidate)).slice(0, 3)) await (await claimLoad(db, row.bfs, row.name, row.canton))?.();
}
