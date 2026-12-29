import { NextResponse } from "next/server";
import { preload } from "@/data/preload";
import { getDb } from "@/db/client";
import { handler } from "@/lib/api";

/** The most that Vercel allows. Zürich takes four minutes or more to load. */
export const maxDuration = 800;
export const dynamic = "force-dynamic";

/**
 * Called by Vercel's schedule, see `vercel.json`. It takes no input, says nothing about the data, and only does what is due
 * anyway, one municipality at a time. So it needs no login. Set `CRON_SECRET` in Vercel to refuse everybody else.
 */
export const GET = handler(async (request) => {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "login" }, { status: 401 });
  const loaded = await preload(await getDb());
  if (loaded.length) console.log(`Loaded ahead: ${loaded.join(", ")}`);
  return { ok: true };
});
