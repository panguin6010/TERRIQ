import { NextResponse } from "next/server";
import { z } from "zod";
import { handler } from "@/lib/api";
import { accessConfig, createSession, isPassword, SESSION_COOKIE, SESSION_DAYS } from "@/lib/session";

export const POST = handler(async (request) => {
  // The page sends JSON. A browser that sends the form before the page's script is ready expects a page back.
  const plain = !request.headers.get("content-type")?.startsWith("application/json");
  const { password } = z.object({ password: z.string().max(200) }).parse(plain ? Object.fromEntries(await request.formData()) : await request.json());
  const goTo = (location: string) => new NextResponse(null, { status: 303, headers: { location } });
  const access = accessConfig();
  if (access.mode !== "password" || !(await isPassword(password, access))) {
    await new Promise((resolve) => setTimeout(resolve, 800)); // Slows down guessing.
    return plain ? goTo("/login?wrong") : NextResponse.json({ error: "password" }, { status: 401 });
  }
  const response = plain ? goTo("/") : NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, await createSession(access), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_DAYS * 86_400,
  });
  return response;
});
