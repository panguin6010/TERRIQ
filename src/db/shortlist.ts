import type { Queryable } from "./client";
import type { Sender, ShortlistEntry, ShortlistPatch, Status } from "@/lib/shortlist";

interface EntryRow {
  plot_id: string; bfs: number; municipality: string | null; number: string; egrid: string | null; area: number | null;
  lon: number | null; lat: number | null; status: Status; owner_name: string; owner_address: string;
  owner_looked_up_at: Date | null; letter: string | null; notes: string;
}

const SELECT = `select s.*, m.name municipality, p.buildable_area area, st_x(st_transform(p.center, 4326)) lon, st_y(st_transform(p.center, 4326)) lat
  from shortlist s left join plots p on p.id = s.plot_id left join municipalities m on m.bfs = s.bfs`;

const toEntry = (row: EntryRow): ShortlistEntry => ({
  plotId: row.plot_id, bfs: row.bfs, municipality: row.municipality, number: row.number, egrid: row.egrid,
  area: row.area === null ? null : Math.round(row.area), center: row.lon === null || row.lat === null ? null : [row.lon, row.lat],
  status: row.status, ownerName: row.owner_name, ownerAddress: row.owner_address,
  ownerLookedUpAt: row.owner_looked_up_at?.toISOString() ?? null, letter: row.letter, notes: row.notes,
});

export async function listShortlist(db: Queryable): Promise<ShortlistEntry[]> {
  return (await db.query<EntryRow>(`${SELECT} order by s.created_at desc`)).map(toEntry);
}

export async function getShortlistEntry(db: Queryable, plotId: string): Promise<ShortlistEntry | null> {
  const [row] = await db.query<EntryRow>(`${SELECT} where s.plot_id = $1`, [plotId]);
  return row ? toEntry(row) : null;
}

/** Adds the plot when it is new, then changes only the given fields. Null when the plot does not exist. */
export async function saveShortlistEntry(db: Queryable, plotId: string, patch: ShortlistPatch): Promise<ShortlistEntry | null> {
  await db.query(
    `insert into shortlist (plot_id, bfs, egrid, number) select id, bfs, egrid, number from plots where id = $1 on conflict do nothing`,
    [plotId],
  );
  await db.query(
    `update shortlist set
       status = coalesce($2, case when status = 'saved' and coalesce($3, owner_name) <> '' then 'owner_found' else status end),
       owner_looked_up_at = case when $3::text is not null and $3 <> owner_name then case when $3 = '' then null else now() end else owner_looked_up_at end,
       owner_name = coalesce($3, owner_name), owner_address = coalesce($4, owner_address),
       letter = case when $5 then $6 else letter end, notes = coalesce($7, notes), updated_at = now()
     where plot_id = $1`,
    [plotId, patch.status ?? null, patch.ownerName ?? null, patch.ownerAddress ?? null, patch.letter !== undefined, patch.letter ?? null, patch.notes ?? null],
  );
  return getShortlistEntry(db, plotId);
}

export async function removeShortlistEntry(db: Queryable, plotId: string): Promise<void> {
  await db.query("delete from shortlist where plot_id = $1", [plotId]);
}

export async function getSender(db: Queryable): Promise<Sender> {
  const [row] = await db.query<{ value: Sender }>("select value from settings where key = 'sender'");
  return row?.value ?? { name: "", address: "", contact: "" };
}

export async function saveSender(db: Queryable, sender: Sender): Promise<void> {
  await db.query(
    "insert into settings (key, value) values ('sender', $1::jsonb) on conflict (key) do update set value = excluded.value",
    [JSON.stringify(sender)],
  );
}
