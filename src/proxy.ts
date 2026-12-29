import { NextResponse, type NextRequest } from "next/server";
import { accessConfig, isValidSession, SESSION_COOKIE } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const access = accessConfig();
  if (access.mode === "open") return NextResponse.next();
  if (access.mode === "misconfigured")
    return new NextResponse("APP_PASSWORD and SESSION_SECRET must be set.", { status: 503 });
  if (await isValidSession(request.cookies.get(SESSION_COOKIE)?.value, access)) return NextResponse.next();
  if (request.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "login" }, { status: 401 });
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = { matcher: ["/((?!login|api/login|api/preload$|_next/|draco/|maplibre/|icon|robots.txt).*)"] };
