import { z } from "zod";
import { askOwner, sendOwnerCode, startOwner } from "@/data/owner";
import { getDb } from "@/db/client";
import { handler } from "@/lib/api";

export const maxDuration = 60;

const phone = z.string().min(9).max(30);
const step = z.discriminatedUnion("step", [
  z.object({ step: z.literal("open") }),
  z.object({ step: z.literal("code"), phone }),
  z.object({ step: z.literal("ask"), phone, code: z.string().regex(/^\d{4,10}$/) }),
]);

/** Each step answers one click of a person. The number and the code are passed on to the canton and never stored or logged. */
export const POST = handler<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  const input = step.parse(await request.json());
  const db = await getDb();
  if (input.step === "open") return startOwner(db, id);
  if (input.step === "code") return sendOwnerCode(db, id, input.phone);
  return askOwner(db, id, input.phone, input.code);
});
