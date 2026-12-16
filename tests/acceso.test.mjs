import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { after, before, test } from "node:test";
import { SignJWT } from "jose/jwt/sign";

let server;
let origin;
const testSecret = randomBytes(32).toString("hex");

before(async () => {
  server = spawn(process.execPath, [
    "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "0",
  ], {
    env: { ...process.env, SESSION_SECRET: testSecret },
  });

  await new Promise((resolve, reject) => {
    let output = "";
    const timeout = setTimeout(() => reject(new Error(`El servidor no inició.\n${output}`)), 20_000);
    server.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    server.once("exit", (code) => {
      clearTimeout(timeout);
      reject(new Error(`El servidor salió con código ${code}.\n${output}`));
    });
    server.stderr.on("data", (chunk) => { output += chunk; });
    server.stdout.on("data", (chunk) => {
      output += chunk;
      const address = output.match(/Local:\s+(http:\/\/127\.0\.0\.1:\d+)/);
      if (address && output.includes("Ready in")) {
        clearTimeout(timeout);
        origin = address[1];
        resolve();
      }
    });
  });
});

after(() => {
  server?.kill();
});

function request(path, options = {}) {
  return fetch(`${origin}${path}`, { ...options, redirect: "manual", signal: AbortSignal.timeout(10_000) });
}

function login(email, password) {
  return request("/api/sesion", {
    method: "POST",
    headers: { Origin: origin },
    body: new URLSearchParams({ email, password }),
  });
}

function destination(response) {
  const location = response.headers.get("location");
  assert.ok(location, "Se esperaba una redirección");
  const url = new URL(location, origin);
  assert.equal(url.origin, origin);
  return url.pathname + url.search;
}

async function expectDashboardDenied(response) {
  assert.equal(response.status, 307);
  assert.equal(destination(response), "/login");
  assert.doesNotMatch(await response.text(), /F001-000016/);
}

async function sessionFixture(secret, expiration) {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer("portal-facturacion-upc")
    .setSubject("admin@demo.test")
    .setExpirationTime(expiration)
    .sign(new TextEncoder().encode(secret));
  return `facturacion_sesion=${token}`;
}

test("el panel redirige al visitante y no entrega comprobantes", async () => {
  await expectDashboardDenied(await request("/dashboard"));
  const page = await request("/login");
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Sin sesión/);
});

test("las credenciales incorrectas muestran un error sin crear sesión", async () => {
  const response = await login("admin@demo.test", "incorrecta");
  assert.equal(response.status, 303);
  assert.equal(destination(response), "/login?estado=invalido");
  assert.equal(response.headers.get("set-cookie"), null);
  const page = await request(destination(response));
  assert.match(await page.text(), /El correo o la contraseña son incorrectos/);
});

test("el administrador inicia sesión, ve los comprobantes y puede cerrar sesión", async () => {
  const response = await login("admin@demo.test", "AdminDemo2026!");
  assert.equal(response.status, 303);
  assert.equal(destination(response), "/dashboard");
  const setCookie = response.headers.get("set-cookie");
  assert.match(setCookie, /^facturacion_sesion=[^;]+;/);
  assert.match(setCookie, /; HttpOnly/i);
  assert.match(setCookie, /; SameSite=Lax/i);
  assert.match(setCookie, /; Max-Age=3600/i);
  assert.match(setCookie, /; Path=\/(?:;|$)/i);

  const cookie = setCookie.split(";", 1)[0];
  const dashboard = await request("/dashboard", { headers: { cookie } });
  assert.equal(dashboard.status, 200);
  assert.match(dashboard.headers.get("cache-control"), /no-store/);
  const html = await dashboard.text();
  assert.match(html, /Panel administrativo/);
  assert.match(html, /Sesión activa/);
  assert.match(html, /F001-000016/);

  const logout = await request("/api/sesion/salir", {
    method: "POST", headers: { cookie, Origin: origin },
  });
  assert.equal(logout.status, 303);
  assert.equal(destination(logout), "/login?estado=cerrada");
  const expiration = logout.headers.get("set-cookie");
  assert.match(expiration, /^facturacion_sesion=;/);
  assert.match(expiration, /; Max-Age=0/i);
  const page = await request(destination(logout));
  const signedOut = await page.text();
  assert.match(signedOut, /Cerraste sesión correctamente/);
  assert.match(signedOut, /Sin sesión/);
  await expectDashboardDenied(await request("/dashboard"));
});

test("el lector puede iniciar sesión, pero el panel requiere el rol administrador", async () => {
  const response = await login("lector@demo.test", "LectorDemo2026!");
  assert.equal(response.status, 303);
  assert.equal(destination(response), "/login");
  const cookie = response.headers.get("set-cookie").split(";", 1)[0];
  const options = { headers: { cookie } };
  await expectDashboardDenied(await request("/dashboard", options));
  const page = await request("/login", options);
  const html = await page.text();
  assert.match(html, /Acceso restringido/);
  assert.match(html, /Sesión activa/);
  assert.doesNotMatch(html, /F001-000016/);
});

test("una cookie con formato inválido se trata como sesión ausente", async () => {
  const options = { headers: { cookie: "facturacion_sesion=sesion-invalida" } };
  await expectDashboardDenied(await request("/dashboard", options));
  assert.match(await (await request("/login", options)).text(), /Sin sesión/);
});

test("una sesión correctamente firmada, pero ya vencida, se rechaza", async () => {
  const expiration = Math.floor(Date.now() / 1000) - 60;
  const cookie = await sessionFixture(testSecret, expiration);
  await expectDashboardDenied(await request("/dashboard", { headers: { cookie } }));
});

test("una sesión vigente con firma de otra clave se rechaza", async () => {
  const cookie = await sessionFixture(randomBytes(32).toString("hex"), "5m");
  await expectDashboardDenied(await request("/dashboard", { headers: { cookie } }));
});

test("el inicio y el cierre de sesión rechazan un origen distinto sin cambiar la cookie", async () => {
  const validLogin = await login("admin@demo.test", "AdminDemo2026!");
  assert.equal(validLogin.status, 303);
  const cookie = validLogin.headers.get("set-cookie").split(";", 1)[0];

  const headers = { Origin: "http://otro-origen.test" };
  const deniedLogin = await request("/api/sesion", {
    method: "POST",
    headers,
    body: new URLSearchParams({ email: "admin@demo.test", password: "AdminDemo2026!" }),
  });
  assert.equal(deniedLogin.status, 403);
  assert.equal(deniedLogin.headers.get("set-cookie"), null);

  const deniedLogout = await request("/api/sesion/salir", {
    method: "POST", headers: { ...headers, cookie },
  });
  assert.equal(deniedLogout.status, 403);
  assert.equal(deniedLogout.headers.get("set-cookie"), null);
  assert.equal((await request("/dashboard", { headers: { cookie } })).status, 200);
});
