import { after } from "next/server";
import { z } from "zod";
import { claimLoad, municipalityStatus } from "@/data/municipalities";
import { fetchBoundary } from "@/data/geoadmin";
import { isCutoverBlocked } from "@/search/municipality-cutover";
import { getDb } from "@/db/client";
import { handler } from "@/lib/api";

/** The most that Vercel allows. Zürich takes four minutes or more to load. */
export const maxDuration = 800;
type Context = { params: Promise<{ bfs: string }> };
const readBfs = async ({ params }: Context) => z.coerce.number().int().positive().max(9999).parse((await params).bfs);

export const GET = handler<Context>(async (_request, context) => municipalityStatus(await getDb(), await readBfs(context)));

/** Starts loading and answers at once. The page then asks GET for the progress. */
export const POST = handler<Context>(async (_request, context) => {
  const bfs = await readBfs(context);
  const db = await getDb();
  if (isCutoverBlocked(bfs)) return municipalityStatus(db, bfs);
  const { name, canton } = await fetchBoundary(bfs);
  const load = await claimLoad(db, bfs, name, canton);
  if (load) after(load);
  return municipalityStatus(db, bfs);
});
