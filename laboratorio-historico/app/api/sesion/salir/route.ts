import { NextResponse, type NextRequest } from "next/server";
import { origenCoincide, urlEnOrigen } from "@/lib/origen";
import { sessionCookie, sessionCookieOptions } from "@/lib/session";

export function POST(request: NextRequest) {
  if (!origenCoincide(request)) {
    return new NextResponse("Origen no permitido.", { status: 403 });
  }

  const response = NextResponse.redirect(urlEnOrigen(request, "/login?estado=cerrada"), 303);
  response.cookies.set(sessionCookie, "", { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
