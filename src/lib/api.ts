import { NextResponse } from "next/server";
import { z } from "zod";
import { UpstreamError } from "@/data/http";
import { NotFound } from "./not-found";
import { OwnerRefused } from "./owner";

export { NotFound };

/** One place for bad input, missing records and outages, so that every route answers them alike. */
export function handler<C>(work: (request: Request, context: C) => Promise<unknown>) {
  return async (request: Request, context: C): Promise<Response> => {
    try {
      const result = await work(request, context);
      return result instanceof Response ? result : NextResponse.json(result ?? { ok: true });
    } catch (error) {
      if (error instanceof z.ZodError || error instanceof SyntaxError) return NextResponse.json({ error: "input" }, { status: 400 });
      if (error instanceof NotFound) return NextResponse.json({ error: "not_found" }, { status: 404 });
      if (error instanceof OwnerRefused)
        return NextResponse.json({ error: error.reason, detail: error.detail }, { status: error.reason === "limit" ? 429 : 422 });
      console.error(error);
      if (error instanceof UpstreamError) return NextResponse.json({ error: "upstream", host: error.host }, { status: 502 });
      return NextResponse.json({ error: "server" }, { status: 500 });
    }
  };
}
