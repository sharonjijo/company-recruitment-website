export function StatCard({ icon: Icon, title, value, accent = "brand", sub }) {
  const accents = {
    brand: "bg-brand-50 text-brand-600 dark:bg-brand-900/40",
    emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-900/40",
    rose: "bg-rose-50 text-rose-600 dark:bg-rose-900/40",
    sky: "bg-sky-50 text-sky-600 dark:bg-sky-900/40",
  };
  return (
    <div className="card flex items-center gap-4 p-5">
      {Icon && (
        <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${accents[accent]}`}>
          <Icon size={22} />
        </div>
      )}
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <p className="text-2xl font-extrabold">{value}</p>
        {sub && <p className="text-xs text-slate-400">{sub}</p>}
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Badge({ color = "slate", children }) {
  const colors = {
    slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    brand: "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
    emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    amber: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    rose: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
  };
  return <span className={`badge ${colors[color]}`}>{children}</span>;
}
