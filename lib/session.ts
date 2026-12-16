import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";

export type Session = {
  email: string;
  role: "admin" | "lector";
};

export const sessionCookie = "facturacion_sesion";
const sessionDuration = 60 * 60;
const issuer = "portal-facturacion-upc";

// El servidor local usa HTTP en la interfaz de loopback.
export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  maxAge: sessionDuration,
} as const;

function signingKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || !/^[0-9a-f]{64}$/i.test(secret)) {
    throw new Error("SESSION_SECRET debe contener 64 caracteres hexadecimales.");
  }

  return new TextEncoder().encode(secret);
}

export function createSession(session: Session) {
  return new SignJWT({ role: session.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(issuer)
    .setSubject(session.email)
    .setIssuedAt()
    .setExpirationTime(`${sessionDuration}s`)
    .sign(signingKey());
}

export async function readSession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;

  const key = signingKey();
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer,
      requiredClaims: ["sub", "exp"],
    });

    if (!payload.sub || (payload.role !== "admin" && payload.role !== "lector")) {
      return null;
    }

    return { email: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}

export function canAccessDashboard(session: Session | null) {
  return session?.role === "admin";
}
