export default function StatCard({ title, value, subtitle, icon: Icon, color = 'red', trend }) {
  const colors = {
    red: { tile: 'bg-red-50 text-red-600 border-red-100', bar: 'bg-red-500' },
    amber: { tile: 'bg-amber-50 text-amber-600 border-amber-100', bar: 'bg-amber-500' },
    emerald: { tile: 'bg-emerald-50 text-emerald-600 border-emerald-100', bar: 'bg-emerald-500' },
    blue: { tile: 'bg-blue-50 text-blue-600 border-blue-100', bar: 'bg-blue-500' },
  };
  const c = colors[color] || colors.red;

  return (
    <div className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className={`absolute inset-x-0 top-0 h-1 ${c.bar}`} />
      <div className="p-6 pt-7">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
            {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
          </div>
          {Icon && (
            <div className={`shrink-0 rounded-xl border p-3 transition-transform group-hover:scale-105 ${c.tile}`}>
              <Icon className="h-6 w-6" />
            </div>
          )}
        </div>
        {trend && (
          <p className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            {trend}
          </p>
        )}
      </div>
    </div>
  );
}
