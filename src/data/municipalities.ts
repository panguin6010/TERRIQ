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
