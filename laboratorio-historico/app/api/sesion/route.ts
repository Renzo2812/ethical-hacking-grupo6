import { NextResponse, type NextRequest } from "next/server";
import { origenCoincide, urlEnOrigen } from "@/lib/origen";
import { canAccessDashboard, createSession, sessionCookie, sessionCookieOptions, type Session } from "@/lib/session";

const cuentas: (Session & { password: string })[] = [
  { email: "admin@demo.test", password: "AdminDemo2026!", role: "admin" },
  { email: "lector@demo.test", password: "LectorDemo2026!", role: "lector" },
];

export async function POST(request: NextRequest) {
  if (!origenCoincide(request)) {
    return new NextResponse("Origen no permitido.", { status: 403 });
  }

  const form = await request.formData().catch(() => null);
  const email = form?.get("email");
  const password = form?.get("password");
  const cuenta = cuentas.find((item) => item.email === email && item.password === password);

  if (!cuenta) {
    return NextResponse.redirect(urlEnOrigen(request, "/login?estado=invalido"), 303);
  }

  const destino = canAccessDashboard(cuenta) ? "/dashboard" : "/login";
  const response = NextResponse.redirect(urlEnOrigen(request, destino), 303);
  response.cookies.set(sessionCookie, await createSession(cuenta), sessionCookieOptions);
  return response;
}
