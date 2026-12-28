import { NextResponse } from "next/server";
import { z } from "zod";
import { handler } from "@/lib/api";
import { accessConfig, createSession, isPassword, SESSION_COOKIE, SESSION_DAYS } from "@/lib/session";

export const POST = handler(async (request) => {
  const { password } = z.object({ password: z.string().max(200) }).parse(await request.json());
  const access = accessConfig();
  if (access.mode !== "password" || !(await isPassword(password, access))) {
    await new Promise((resolve) => setTimeout(resolve, 800)); // Slows down guessing.
    return NextResponse.json({ error: "password" }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, await createSession(access), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_DAYS * 86_400,
  });
  return response;
});
