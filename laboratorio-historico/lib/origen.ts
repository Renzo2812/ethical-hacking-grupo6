import type { NextRequest } from "next/server";

function origenDelCliente(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) return origin;

  const host = request.headers.get("host");
  if (!host) return new URL(request.url).origin;

  const protocolo = request.nextUrl.protocol || "http:";
  return `${protocolo}//${host}`;
}

// Next 15.2.2 puede exponer request.url con host localhost aunque el cliente use 127.0.0.1.
export function origenCoincide(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  if (origin === new URL(request.url).origin) return true;

  const host = request.headers.get("host");
  if (!host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function urlEnOrigen(request: NextRequest, path: string) {
  return new URL(path, origenDelCliente(request));
}
