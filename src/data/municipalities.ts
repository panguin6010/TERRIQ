import type { Database } from "@/db/client";
import { importMunicipality } from "./import";

export interface MunicipalityStatus {
  bfs: number;
  /** none = never loaded. A municipality that is loaded again stays searchable meanwhile. */
  status: "none" | "loading" | "ready" | "error";
  progress: number;
  searchable: boolean;
}

/** A load that has not finished by then was cut off, and may be started again. */
const STALE = "6 minutes";

export async function municipalityStatus(db: Database, bfs: number): Promise<MunicipalityStatus> {
  const [row] = await db.query<{ status: "loading" | "ready" | "error"; progress: number; searchable: boolean; stale: boolean }>(
    `select status, progress, loaded_at is not null searchable, started_at < now() - interval '${STALE}' stale from municipalities where bfs = $1`,
    [bfs],
  );
  if (!row) return { bfs, status: "none", progress: 0, searchable: false };
  return { bfs, status: row.status === "loading" && row.stale ? "error" : row.status, progress: row.progress, searchable: row.searchable };
}

/** Returns the work to run when this caller won the claim, or null when somebody else is already loading it. */
export async function claimLoad(db: Database, bfs: number, name: string, canton: string): Promise<(() => Promise<void>) | null> {
  const claimed = await db.query(
    `insert into municipalities (bfs, name, canton) values ($1, $2, $3)
     on conflict (bfs) do update set status = 'loading', progress = 0, error = null, started_at = now()
       where municipalities.status <> 'loading' or municipalities.started_at < now() - interval '${STALE}'
     returning bfs`,
    [bfs, name, canton],
  );
  if (claimed.length === 0) return null;
  return async () => {
    try {
      await importMunicipality(db, bfs, async (progress) => {
        await db.query("update municipalities set progress = $2 where bfs = $1 and status = 'loading'", [bfs, progress]);
      });
    } catch (error) {
      console.error(`Loading municipality ${bfs} failed`, error); // The row already carries the error.
    }
  };
}
