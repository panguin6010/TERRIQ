import { getDb } from "@/db/client";
import { removeShortlistEntry, saveShortlistEntry } from "@/db/shortlist";
import { handler, NotFound } from "@/lib/api";
import { shortlistPatch } from "@/lib/shortlist";

type Context = { params: Promise<{ id: string }> };

export const PUT = handler<Context>(async (request, { params }) => {
  const patch = shortlistPatch.parse(await request.json());
  const entry = await saveShortlistEntry(await getDb(), (await params).id, patch);
  if (!entry) throw new NotFound();
  return { entry };
});

export const DELETE = handler<Context>(async (_request, { params }) => {
  await removeShortlistEntry(await getDb(), (await params).id);
});
