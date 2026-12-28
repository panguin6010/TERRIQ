import type { Database } from "./client";
import type { Sender, ShortlistEntry, ShortlistPatch, Status } from "@/lib/shortlist";

interface EntryRow {
  plot_id: string; bfs: number; municipality: string | null; number: string; egrid: string | null; area: number | null;
  lon: number | null; lat: number | null; status: Status; owner_name: string; owner_address: string;
  owner_looked_up_at: string | null; letter: string | null; notes: string;
}

const toEntry = (row: EntryRow): ShortlistEntry => ({
  plotId: row.plot_id, bfs: row.bfs, municipality: row.municipality, number: row.number, egrid: row.egrid,
  area: row.area === null ? null : Math.round(row.area), center: row.lon === null || row.lat === null ? null : [row.lon, row.lat],
  status: row.status, ownerName: row.owner_name, ownerAddress: row.owner_address,
  ownerLookedUpAt: row.owner_looked_up_at && new Date(row.owner_looked_up_at).toISOString(), letter: row.letter, notes: row.notes,
});

export async function listShortlist(db: Database): Promise<ShortlistEntry[]> {
  return (await db.call<EntryRow[]>("shortlist")).map(toEntry);
}

export async function getShortlistEntry(db: Database, id: string): Promise<ShortlistEntry | null> {
  const [row] = await db.call<EntryRow[]>("shortlist", { id });
  return row ? toEntry(row) : null;
}

/** Adds the plot when it is new, then changes only the given fields. Null when the plot does not exist. */
export async function saveShortlistEntry(db: Database, id: string, patch: ShortlistPatch): Promise<ShortlistEntry | null> {
  await db.call("shortlist_save", { id, patch });
  return getShortlistEntry(db, id);
}

export const removeShortlistEntry = (db: Database, id: string) => db.call("shortlist_remove", { id });

export const getSender = async (db: Database) => (await db.call<Sender | null>("sender")) ?? { name: "", address: "", contact: "" };

export const saveSender = (db: Database, sender: Sender) => db.call("sender_save", { sender });
