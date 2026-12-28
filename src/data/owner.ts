import type { Database } from "@/db/client";
import { saveShortlistEntry } from "@/db/shortlist";
import { cantons, isCantonCode } from "@/cantons";
import type { CantonCode, PlotRef } from "@/cantons/types";
import { NotFound } from "@/lib/not-found";
import { combineOwners, OwnerRefused } from "@/lib/owner";
import type { ShortlistEntry } from "@/lib/shortlist";

/** `used`: plots looked up today in this canton, null when the count could not be read. `started`: this plot is one of them, and asking again is free. */
export interface OwnerCount { used: number | null; started: boolean }
export interface OwnerStart extends OwnerCount { url: string }
/** `entry` is null when the canton shows nobody for the plot. */
export interface OwnerFound extends OwnerCount { entry: ShortlistEntry | null }

/** Plot ids start with the canton's code. */
const cantonOf = (id: string) => id.slice(0, 2);

/** Only for display, so a plot still opens when the count cannot be read. A lookup itself never goes uncounted. */
export async function ownerLookups(db: Database, id: string): Promise<OwnerCount> {
  try {
    return await db.call<OwnerCount>("owner_lookups", { id, canton: cantonOf(id) });
  } catch (error) {
    console.error("Owner lookups could not be counted", error);
    return { used: null, started: false };
  }
}

async function findPlot(db: Database, id: string): Promise<{ canton: CantonCode; plot: PlotRef }> {
  const found = await db.call<{ plot: PlotRef & { canton: string } } | null>("plot", { id });
  if (!found || !isCantonCode(found.plot.canton)) throw new NotFound();
  const { canton, bfs, egrid, number, e, n } = found.plot;
  return { canton, plot: { bfs, egrid, number, e, n } };
}

/** Counts one lookup, or refuses it when the canton's limit for today is reached. */
async function claim(db: Database, id: string, canton: CantonCode): Promise<{ used: number; fresh: boolean }> {
  const { allowed, ...count } = await db.call<{ allowed: boolean; fresh: boolean; used: number }>("owner_claim", { id, canton, limit: cantons[canton].owner.dailyLimit });
  if (!allowed) throw new OwnerRefused("limit");
  return count;
}

/** The person looks the owner up on the canton's page. Counts it and answers with the best address for this plot. */
export async function startOwner(db: Database, id: string): Promise<OwnerStart> {
  const { canton, plot } = await findPlot(db, id);
  const { owner } = cantons[canton];
  const { used } = await claim(db, id, canton);
  const closer = await owner.findUrl?.(plot).catch((error: unknown) => {
    console.warn(`No direct owner page for ${id}`, error);
    return null;
  });
  return { used, started: true, url: closer ?? owner.url(plot) };
}

export async function sendOwnerCode(db: Database, id: string, phone: string): Promise<void> {
  const { inApp } = cantons[(await findPlot(db, id)).canton].owner;
  if (!inApp) throw new NotFound();
  await inApp.sendCode(phone);
}

/** Asks the canton for one plot in the person's name and saves the answer. */
export async function askOwner(db: Database, id: string, phone: string, code: string): Promise<OwnerFound> {
  const { canton, plot } = await findPlot(db, id);
  const { inApp, dailyLimit } = cantons[canton].owner;
  if (!inApp) throw new NotFound();
  const count = await claim(db, id, canton);
  try {
    const { owners, left } = await inApp.ask(plot, phone, code);
    const owner = combineOwners(owners);
    return {
      // The person may also have used the canton's page directly, so the canton's own count wins.
      used: left !== null && dailyLimit !== null ? Math.max(count.used, dailyLimit - left) : count.used, started: true,
      entry: owner && (await saveShortlistEntry(db, id, { ownerName: owner.name.slice(0, 500), ownerAddress: owner.address.slice(0, 500) })),
    };
  } catch (error) {
    // A wrong code costs nothing. After an outage nobody knows whether the canton counted, so it stays counted.
    if (error instanceof OwnerRefused && count.fresh) await db.call("owner_release", { id, canton });
    throw error;
  }
}
