import { NextResponse, type NextRequest } from "next/server";
import { canAccessDashboard, readSession, sessionCookie } from "@/lib/session";

export async function middleware(request: NextRequest) {
  const session = await readSession(request.cookies.get(sessionCookie)?.value);

  if (!canAccessDashboard(session)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/dashboard/:path*",
};
