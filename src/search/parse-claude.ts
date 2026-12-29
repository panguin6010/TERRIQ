import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { municipalityList } from "./places";
import { criteriaSchema, DEVELOPMENT, LAND_USES, type ParsedRequest } from "./types";

const answerSchema = z.object({
  placeNames: z.array(z.string()),
  areaMin: z.number().nullable(),
  areaMax: z.number().nullable(),
  azMin: z.number().nullable(),
  floorsMin: z.number().nullable(),
  use: z.enum(LAND_USES),
  development: z.enum(DEVELOPMENT),
});

const SYSTEM = `You turn a request for building land in Switzerland into search filters. The request can be in any language.

- placeNames: Swiss municipalities or cantons as the person means them, spelled officially. Write a canton as "Kanton Aargau". Empty if none is named.
- areaMin, areaMax: plot size in square metres.
- azMin: lowest acceptable Ausnützungsziffer (floor area ratio) as a ratio, so 60 % is 0.6.
- floorsMin: full storeys. "At least W3" is 3.
- use: "housing" when a residential zone or homes are asked for, "work" for commercial or industrial land, otherwise "any".
- development: "empty" only when unbuilt plots are asked for explicitly, "underused" for plots with an existing building to replace or extend, otherwise "all". The word "Bauland" alone is "all".

Use null for anything the request does not state. Do not add assumptions.`;

/** Returns null whenever Claude gives no usable answer. The caller then uses the built-in reader. */
export async function parseWithClaude(text: string): Promise<ParsedRequest | null> {
  if (!process.env.ANTHROPIC_API_KEY || municipalityList(text)) return null;
  try {
    const response = await new Anthropic({ timeout: 12_000, maxRetries: 0 }).messages.parse({
      model: "claude-opus-5-6",
      max_tokens: 4_000,
      system: SYSTEM,
      messages: [{ role: "user", content: text }],
      output_config: { effort: "low", format: zodOutputFormat(answerSchema) },
    });
    if (response.stop_reason !== "end_turn" || !response.parsed_output) return null;
    const { placeNames, ...rest } = response.parsed_output;
    const criteria = criteriaSchema.safeParse(rest);
    // resolvePlaces applies the limit after resolving names and removing duplicates.
    return criteria.success ? { placeNames, criteria: criteria.data } : null;
  } catch (error) {
    console.error("Reading the request with Claude failed:", error instanceof Error ? error.message : error);
    return null;
  }
}
