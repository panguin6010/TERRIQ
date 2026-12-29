import { z } from "zod";
import { cantons, isCantonCode, municipalRules } from "@/cantons";
import { getDb } from "@/db/client";
import { getShortlistEntry } from "@/db/shortlist";
import { lookUpZone, namePlot } from "@/data/lookup";
import { ownerLookups } from "@/data/owner";
import { handler, NotFound } from "@/lib/api";
import { getOutlines, getPlot, NATIONAL_CREDITS } from "@/search/search";
import { filtersSchema, type Filters } from "@/search/types";

export const maxDuration = 60;
type Context = { params: Promise<{ id: string }> };

/** The search that the plot was opened from. */
function filtersOf(request: Request): Filters | undefined {
  const text = new URL(request.url).searchParams.get("f");
  try {
    return text ? filtersSchema.parse(JSON.parse(text)) : undefined;
  } catch {
    return undefined;
  }
}

async function details(id: string, filters?: Filters) {
  const db = await getDb();
  const [found, outline, entry, lookups] = await Promise.all([getPlot(db, id, filters), getOutlines(db, [id]), getShortlistEntry(db, id), ownerLookups(db, id)]);
  if (!found) throw new NotFound();
  const { point } = found;
  const plot = found.plot.number ? found.plot : { ...found.plot, ...(await namePlot(db, id, point)) };
  if (!isCantonCode(plot.canton)) throw new NotFound();
  const canton = cantons[plot.canton];
  const rules = municipalRules(plot.canton, plot.bfs);
  return {
    plot, outline, entry,
    owner: {
      ...lookups, limit: canton.owner.dailyLimit, check: canton.owner.check,
      url: canton.owner.url({ egrid: plot.egrid, number: plot.number, bfs: plot.bfs, ...point }),
      /** Set when the lookup runs inside the app: the terms that the person accepts before the first code. */
      termsUrl: canton.owner.inApp?.termsUrl ?? null,
    },
    restrictionsUrl: plot.egrid ? `${canton.restrictionsUrl}?EGRID=${encodeURIComponent(plot.egrid)}` : null,
    /** Zones a person can pick after reading the official extract. */
    zoneChoices: plot.zone.certainty === "exact" ? [] : (rules?.zones ?? []).map(({ code, name }) => ({ code, name })),
    /** The canton can name the exact zone of this one plot, and nobody has asked yet. */
    canLookUpZone: Boolean(canton.lookupZone) && (plot.zone.certainty === "candidates" || plot.zone.certainty === "national"),
    zonesRead: canton.zonesReadFromPlans === true,
    attribution: [...NATIONAL_CREDITS, ...(canton.attribution ? [canton.attribution] : [])].join(" · "),
    rulesSource: rules?.source ?? null,
  };
}
export type PlotDetails = Awaited<ReturnType<typeof details>>;

export const GET = handler<Context>(async (request, { params }) => details((await params).id, filtersOf(request)));

/** Asks the canton for the exact zone of this plot. */
export const POST = handler<Context>(async (request, { params }) => {
  const { id } = await params;
  if (!(await lookUpZone(await getDb(), id))) throw new NotFound();
  return details(id, filtersOf(request));
});

/** Records the zone a person read in the official extract, or takes it back with null. */
export const PATCH = handler<Context>(async (request, { params }) => {
  const { id } = await params;
  const { confirmedZone } = z.object({ confirmedZone: z.string().max(40).nullable() }).parse(await request.json());
  const db = await getDb();
  const found = await getPlot(db, id);
  if (!found) throw new NotFound();
  if (confirmedZone !== null) {
    const known = municipalRules(found.plot.canton, found.plot.bfs)?.zones.map((zone) => zone.code) ?? [];
    z.enum(known as [string, ...string[]]).parse(confirmedZone);
  }
  await db.call("confirm_zone", { id, code: confirmedZone });
  return details(id, filtersOf(request));
});
