import { getDb } from "@/db/client";
import { getSender, saveSender } from "@/db/shortlist";
import { handler } from "@/lib/api";
import { senderSchema } from "@/lib/shortlist";

export const GET = handler(async () => ({ sender: await getSender(await getDb()) }));

export const PUT = handler(async (request) => {
  const sender = senderSchema.parse(await request.json());
  await saveSender(await getDb(), sender);
  return { sender };
});
