import { z } from "zod";
import { cantons, isCantonCode, municipalRules } from "@/cantons";
import { getDb } from "@/db/client";
import { getShortlistEntry } from "@/db/shortlist";
import { lookUpZone } from "@/data/lookup";
import { handler, NotFound } from "@/lib/api";
import { getOutlines, getPlot } from "@/search/search";

export const maxDuration = 60;
type Context = { params: Promise<{ id: string }> };

async function details(id: string) {
  const db = await getDb();
  const [plot, outline, entry, [point]] = await Promise.all([
    getPlot(db, id), getOutlines(db, [id]), getShortlistEntry(db, id),
    db.query<{ e: number; n: number }>("select st_x(center) e, st_y(center) n from plots where id = $1", [id]),
  ]);
  if (!plot || !point || !isCantonCode(plot.canton)) throw new NotFound();
  const canton = cantons[plot.canton];
  const rules = municipalRules(plot.canton, plot.bfs);
  return {
    plot, outline, entry,
    ownerUrl: canton.owner.url({ egrid: plot.egrid, number: plot.number, bfs: plot.bfs, ...point }),
    ownerDailyLimit: canton.owner.dailyLimit,
    restrictionsUrl: plot.egrid ? `${canton.restrictionsUrl}?EGRID=${encodeURIComponent(plot.egrid)}` : null,
    /** Zones a person can pick after reading the official extract. */
    zoneChoices: plot.zone.certainty === "exact" ? [] : (rules?.zones ?? []).map(({ code, name }) => ({ code, name })),
    /** The canton can name the exact zone of this one plot, and nobody has asked yet. */
    canLookUpZone: Boolean(canton.lookupZone) && (plot.zone.certainty === "candidates" || plot.zone.certainty === "national"),
    attribution: canton.attribution ?? null,
    rulesSource: rules?.source ?? null,
  };
}
export type PlotDetails = Awaited<ReturnType<typeof details>>;

export const GET = handler<Context>(async (_request, { params }) => details((await params).id));

/** Asks the canton for the exact zone of this plot. */
export const POST = handler<Context>(async (_request, { params }) => {
  const { id } = await params;
  if (!(await lookUpZone(await getDb(), id))) throw new NotFound();
  return details(id);
});

/** Records the zone a person read in the official extract, or takes it back with null. */
export const PATCH = handler<Context>(async (request, { params }) => {
  const { id } = await params;
  const { confirmedZone } = z.object({ confirmedZone: z.string().max(40).nullable() }).parse(await request.json());
  const db = await getDb();
  const [plot] = await db.query<{ canton: string; bfs: number }>("select canton, bfs from plots where id = $1", [id]);
  if (!plot) throw new NotFound();
  if (confirmedZone === null) await db.query("delete from confirmed_zones where plot_id = $1", [id]);
  else {
    const known = municipalRules(plot.canton, plot.bfs)?.zones.map((zone) => zone.code) ?? [];
    z.enum(known as [string, ...string[]]).parse(confirmedZone);
    await db.query(
      "insert into confirmed_zones (plot_id, code) values ($1, $2) on conflict (plot_id) do update set code = excluded.code, confirmed_at = now()",
      [id, confirmedZone],
    );
  }
  return details(id);
});
