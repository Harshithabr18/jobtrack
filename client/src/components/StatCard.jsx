export default function StatCard({ title, value, icon: Icon, accent = 'teal', subtitle }) {
  const accentMap = {
    teal: {
      iconWrap: 'bg-teal-50 text-teal-600 ring-teal-100',
      bar: 'bg-teal-500',
    },
    violet: {
      iconWrap: 'bg-violet-50 text-violet-600 ring-violet-100',
      bar: 'bg-violet-500',
    },
    amber: {
      iconWrap: 'bg-amber-50 text-amber-600 ring-amber-100',
      bar: 'bg-amber-500',
    },
    emerald: {
      iconWrap: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
      bar: 'bg-emerald-500',
    },
    rose: {
      iconWrap: 'bg-rose-50 text-rose-600 ring-rose-100',
      bar: 'bg-rose-500',
    },
  };

  const styles = accentMap[accent] || accentMap.teal;

  return (
    <div className="card-surface group relative overflow-hidden p-5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-150 group-hover:scale-105 ${styles.iconWrap}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      <div className={`mt-4 h-1 w-10 rounded-full opacity-75 ${styles.bar}`} />
    </div>
  );
}
