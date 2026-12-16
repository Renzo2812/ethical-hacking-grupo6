import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LogoutButton, PortalBrand, SessionStatus } from "@/components/portal";
import { canAccessDashboard, readSession, sessionCookie } from "@/lib/session";

export const metadata: Metadata = { title: "Inicio de sesión" };

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ estado?: string | string[] }>;
}) {
  const session = await readSession((await cookies()).get(sessionCookie)?.value);
  if (canAccessDashboard(session)) redirect("/dashboard");

  const { estado } = await searchParams;

  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section className="login-panel flex flex-col px-6 py-6 text-white sm:px-12 lg:px-14 lg:py-10">
        <PortalBrand />
        <div className="hidden flex-1 flex-col justify-center lg:flex">
          <div aria-hidden="true" className="relative mb-12 grid h-64 place-items-center">
            <div className="invoice-grid absolute inset-[-2rem]" />
            <div className="absolute h-52 w-40 -translate-x-11 -rotate-12 rounded-2xl border border-indigo-200/30 bg-[#273763]" />
            <div className="absolute h-52 w-40 translate-x-11 rotate-12 rounded-2xl border border-indigo-200/30 bg-[#34467d]" />
            <div className="relative flex h-56 w-44 flex-col rounded-2xl border border-white/70 bg-white p-5 shadow-2xl">
              <div className="mb-5 grid size-9 place-items-center rounded-lg bg-indigo-100 text-brand"><span className="document-icon" /></div>
              <div className="mb-2 h-2 w-24 rounded-full bg-slate-300" />
              <div className="h-1.5 w-16 rounded-full bg-slate-200" />
              <div className="mt-auto space-y-2 border-t border-slate-200 pt-4">
                <div className="h-1.5 rounded-full bg-slate-200" />
                <div className="h-1.5 w-20 rounded-full bg-slate-200" />
              </div>
              <span className="absolute -right-5 top-6 grid size-10 place-items-center rounded-full bg-indigo-300 text-xl font-bold text-navy">✓</span>
            </div>
          </div>
          <p className="max-w-sm text-4xl font-semibold tracking-tight xl:text-5xl">Facturación electrónica</p>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-slate-300">Laboratorio local de control de acceso con comprobantes simulados.</p>
        </div>
        <p className="mt-6 hidden text-sm text-slate-300 lg:block">Ethical Hacking · UPC</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
          <SessionStatus active={Boolean(session)} />
          <h1 className="mt-5 text-3xl font-semibold tracking-tight">{session ? "Acceso restringido" : "Iniciar sesión"}</h1>
          {session ? (
            <>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Iniciaste sesión como <strong>{session.email}</strong> con el rol Lector. El panel requiere el rol Administrador.
              </p>
              <div className="mt-6"><LogoutButton /></div>
            </>
          ) : (
            <>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">Ingresa tu cuenta de prueba para acceder al portal.</p>
              {estado === "invalido" && (
                <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">El correo o la contraseña son incorrectos.</p>
              )}
              {estado === "cerrada" && (
                <p role="status" className="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">Cerraste sesión correctamente.</p>
              )}
              <form action="/api/sesion" method="post" className="mt-6 space-y-5">
                <label className="block text-sm font-semibold" htmlFor="email">
                  Correo electrónico
                  <input className="field" id="email" name="email" type="email" autoComplete="username" placeholder="cuenta@demo.test" required />
                </label>
                <label className="block text-sm font-semibold" htmlFor="password">
                  Contraseña
                  <input className="field" id="password" name="password" type="password" autoComplete="current-password" required />
                </label>
                <button type="submit" className="w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-800">Ingresar al portal</button>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
