import { getDb } from "@/db/client";
import { listShortlist } from "@/db/shortlist";
import { handler } from "@/lib/api";

export const GET = handler(async () => ({ entries: await listShortlist(await getDb()) }));
