import { NextResponse, type NextRequest } from "next/server";
import { sessionCookie, sessionCookieOptions } from "@/lib/session";

export function POST(request: NextRequest) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return new NextResponse("Origen no permitido.", { status: 403 });
  }

  const response = NextResponse.redirect(new URL("/login?estado=cerrada", request.url), 303);
  response.cookies.set(sessionCookie, "", { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
