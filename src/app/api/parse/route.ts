import { z } from "zod";
import { handler } from "@/lib/api";
import { parseRequest } from "@/search/parse";
import { parseWithClaude } from "@/search/parse-claude";
import { resolvePlaces } from "@/search/resolve";
import type { Filters } from "@/search/types";

export const maxDuration = 30;

export const POST = handler(async (request) => {
  const { text } = z.object({ text: z.string().trim().min(1).max(1000) }).parse(await request.json());
  const { placeNames, criteria } = (await parseWithClaude(text)) ?? parseRequest(text);
  const { places, notFound, namesakes, merged } = resolvePlaces(placeNames, text);
  return { filters: { ...criteria, places } satisfies Filters, notFound, namesakes, merged };
});
