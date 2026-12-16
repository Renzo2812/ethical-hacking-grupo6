import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LogoutButton, PortalBrand, SessionStatus } from "@/components/portal";
import { comprobantes } from "@/lib/comprobantes";
import { canAccessDashboard, readSession, sessionCookie } from "@/lib/session";

export const metadata: Metadata = { title: "Panel administrativo" };

const moneda = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" });
const fechaLocal = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const estilosEstado = {
  Pagado: "bg-emerald-50 text-emerald-800",
  Pendiente: "bg-amber-50 text-amber-900",
  Anulado: "bg-slate-100 text-slate-700",
};

export default async function DashboardPage() {
  const session = await readSession((await cookies()).get(sessionCookie)?.value);
  if (!session || !canAccessDashboard(session)) redirect("/login");

  const pagos = comprobantes.filter(({ estado }) => estado === "Pagado");
  const pendientes = comprobantes.filter(({ estado }) => estado === "Pendiente");
  const total = (items: typeof comprobantes) => moneda.format(items.reduce((suma, item) => suma + item.totalCentimos, 0) / 100);
  const indicadores = [
    { label: "Comprobantes registrados", value: comprobantes.length, detail: "Facturas y boletas", color: "bg-indigo-500" },
    { label: "Monto cobrado", value: total(pagos), detail: `${pagos.length} comprobantes pagados`, color: "bg-emerald-500" },
    { label: "Pendiente de cobro", value: total(pendientes), detail: `${pendientes.length} comprobantes pendientes`, color: "bg-amber-500" },
  ];

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex flex-col bg-navy px-5 py-5 lg:px-5 lg:py-8">
        <PortalBrand />
        <nav aria-label="Navegación del portal" className="mt-5 lg:mt-12">
          <a href="/dashboard" aria-current="page" className="flex items-center gap-3 rounded-xl bg-indigo-400/20 px-3.5 py-3 text-sm font-medium text-white">
            <span aria-hidden="true" className="document-icon text-indigo-200" /> Comprobantes
          </a>
        </nav>
        <p className="mt-auto hidden border-t border-white/15 pt-5 text-xs text-slate-300 lg:block">Ethical Hacking · Laboratorio local</p>
      </aside>

      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-8 xl:px-11">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-brand">AD</span>
            <div>
              <p className="text-sm font-semibold">Administrador</p>
              <p className="text-xs text-slate-600">{session.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SessionStatus active />
            <LogoutButton />
          </div>
        </header>

        <main className="mx-auto max-w-[88rem] px-5 py-7 sm:px-8 sm:py-9 xl:px-11">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Panel administrativo</h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">Consulta los comprobantes y estados de pago del laboratorio.</p>

          <dl className="mt-7 grid gap-4 sm:grid-cols-3">
            {indicadores.map(({ label, value, detail, color }) => (
              <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <dt className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${color}`} />{label}
                </dt>
                <dd className="mt-2.5 text-2xl font-semibold tabular-nums tracking-tight">{value}</dd>
                <dd className="mt-1 text-xs text-slate-600">{detail}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-7 rounded-2xl border border-slate-200 bg-white shadow-sm" aria-labelledby="listado">
            <div className="px-5 py-5 sm:px-6">
              <h2 id="listado" className="text-lg font-semibold tracking-tight">Comprobantes de pago</h2>
              <p className="mt-1 text-sm text-slate-600">Datos ficticios · Importes en soles</p>
            </div>
            <div className="overflow-x-auto rounded-b-2xl" tabIndex={0} role="region" aria-labelledby="listado">
              <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
                <thead className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                  <tr>
                    <th className="px-5 py-3.5 sm:px-6" scope="col">Comprobante</th>
                    <th className="px-4 py-3.5" scope="col">Cliente</th>
                    <th className="px-4 py-3.5" scope="col">Emisión</th>
                    <th className="px-4 py-3.5" scope="col">Estado</th>
                    <th className="px-5 py-3.5 text-right sm:px-6" scope="col">Importe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {comprobantes.map((item) => (
                    <tr key={item.numero}>
                      <th className="px-5 py-3 sm:px-6" scope="row">
                        <span className="block font-semibold">{item.numero}</span>
                        <span className="text-xs font-normal text-slate-600">{item.tipo}</span>
                      </th>
                      <td className="px-4 py-3 text-slate-700">{item.cliente}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700"><time dateTime={item.fecha}>{fechaLocal.format(new Date(item.fecha))}</time></td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${estilosEstado[item.estado]}`}>
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{item.estado}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-medium tabular-nums sm:px-6">{moneda.format(item.totalCentimos / 100)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
