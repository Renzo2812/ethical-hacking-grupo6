export function PortalBrand() {
  return (
    <div className="flex items-center gap-3">
      <div aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-400/20 text-indigo-200">
        <span className="document-icon" />
      </div>
      <div>
        <p className="text-sm font-semibold text-white">Portal de facturación</p>
        <p className="mt-0.5 text-xs text-slate-300">UPC · Grupo 6</p>
      </div>
    </div>
  );
}

export function SessionStatus({ active }: { active: boolean }) {
  const color = active ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700";

  return (
    <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${color}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {active ? "Sesión activa" : "Sin sesión"}
    </span>
  );
}

export function LogoutButton() {
  return (
    <form action="/api/sesion/salir" method="post">
      <button type="submit" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-100">
        Cerrar sesión
      </button>
    </form>
  );
}
