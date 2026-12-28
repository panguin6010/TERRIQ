import { after } from "next/server";
import { z } from "zod";
import { claimLoad, municipalityStatus } from "@/data/municipalities";
import { fetchBoundary } from "@/data/geoadmin";
import { hasPlots } from "@/data/plots";
import { getDb } from "@/db/client";
import { handler, NotFound } from "@/lib/api";

export const maxDuration = 300;
type Context = { params: Promise<{ bfs: string }> };
const readBfs = async ({ params }: Context) => z.coerce.number().int().positive().max(9999).parse((await params).bfs);

export const GET = handler<Context>(async (_request, context) => municipalityStatus(await getDb(), await readBfs(context)));

/** Starts loading and answers at once. The page then asks GET for the progress. */
export const POST = handler<Context>(async (_request, context) => {
  const bfs = await readBfs(context);
  const { name, canton } = await fetchBoundary(bfs);
  if (!hasPlots(canton)) throw new NotFound();
  const db = await getDb();
  const load = await claimLoad(db, bfs, name, canton);
  if (load) after(load);
  return municipalityStatus(db, bfs);
});
