import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';

const STATUS_COLORS = {
  ACTIVE: '#10b981',
  EXPIRED: '#ef4444',
  MAINTENANCE: '#f59e0b',
  DECOMMISSIONED: '#94a3b8',
};

const TYPE_COLORS = {
  WATER: '#3b82f6',
  CO2: '#8b5cf6',
  FOAM: '#f97316',
  DRY_CHEMICAL: '#dc2626',
};

const INSPECTION_COLORS = {
  SCHEDULED: '#3b82f6',
  COMPLETED: '#10b981',
  OVERDUE: '#ef4444',
  CANCELLED: '#94a3b8',
};

const TYPE_LABELS = {
  WATER: 'Water',
  CO2: 'CO₂',
  FOAM: 'Foam',
  DRY_CHEMICAL: 'Dry Chemical',
};

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      <div className="mt-4 h-64">{children}</div>
    </div>
  );
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-slate-900">{payload[0].name}</p>
      <p className="text-slate-600">{payload[0].value} units</p>
    </div>
  );
}

// Donut with a centered total label
function DonutTotal({ data, colorKey, label = 'Total' }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  return (
    <div className="relative h-full">
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={62}
            outerRadius={88}
            paddingAngle={3}
            dataKey="value"
            nameKey="name"
          >
            {data.map((entry) => (
              <Cell key={entry.key} fill={colorKey[entry.key] || '#94a3b8'} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="bottom" height={36} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 top-[42%] -translate-y-1/2 text-center">
        <p className="text-3xl font-bold text-slate-900">{total}</p>
        <p className="-mt-1 text-xs font-medium text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export function InventoryStatusPie({ byStatus }) {
  const data = (byStatus || []).map((s) => ({
    name: s.status.charAt(0) + s.status.slice(1).toLowerCase(),
    value: s._count.status,
    key: s.status,
  }));

  if (!data.length) {
    return <p className="flex h-full items-center justify-center text-sm text-slate-500">No inventory data</p>;
  }

  return <DonutTotal data={data} colorKey={STATUS_COLORS} label="Units" />;
}

export function InventoryTypeBar({ byType }) {
  const data = (byType || []).map((t) => ({
    name: TYPE_LABELS[t.type] || t.type,
    count: t._count.type,
    key: t.type,
  }));

  if (!data.length) {
    return <p className="flex h-full items-center justify-center text-sm text-slate-500">No type data</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            return (
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg">
                <p className="font-semibold">{payload[0].payload.name}</p>
                <p className="text-slate-600">{payload[0].value} units</p>
              </div>
            );
          }}
        />
        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
          {data.map((entry) => (
            <Cell key={entry.key} fill={TYPE_COLORS[entry.key] || '#94a3b8'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function InspectionStatusPie({ inspectionStats }) {
  if (!inspectionStats) return null;

  const data = [
    { name: 'Scheduled', value: inspectionStats.scheduled || 0, key: 'SCHEDULED' },
    { name: 'Completed', value: inspectionStats.completed || 0, key: 'COMPLETED' },
    { name: 'Overdue', value: inspectionStats.overdue || 0, key: 'OVERDUE' },
    { name: 'Cancelled', value: inspectionStats.cancelled || 0, key: 'CANCELLED' },
  ].filter((d) => d.value > 0);

  if (!data.length) {
    return <p className="flex h-full items-center justify-center text-sm text-slate-500">No inspections yet</p>;
  }

  return <DonutTotal data={data} colorKey={INSPECTION_COLORS} label="Inspections" />;
}

export function ComplianceBar({ compliant, nonCompliant }) {
  const data = [
    { name: 'Compliant', value: compliant, fill: '#10b981' },
    { name: 'Non-compliant', value: nonCompliant, fill: '#ef4444' },
  ];

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
        <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12, fill: '#475569' }} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="value" radius={[0, 6, 6, 0]}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// New: inspections-over-time area chart. Groups a flat inspection list by month.
export function InspectionsTrend({ inspections }) {
  const list = inspections || [];

  // Build the last 6 month buckets (including current month)
  const now = new Date();
  const buckets = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      name: d.toLocaleDateString('en-US', { month: 'short' }),
      completed: 0,
      scheduled: 0,
    });
  }
  const index = new Map(buckets.map((b) => [b.key, b]));

  for (const insp of list) {
    if (!insp.inspectionDate) continue;
    const d = new Date(insp.inspectionDate);
    const bucket = index.get(`${d.getFullYear()}-${d.getMonth()}`);
    if (!bucket) continue;
    if (insp.status === 'COMPLETED') bucket.completed += 1;
    else bucket.scheduled += 1;
  }

  const hasData = buckets.some((b) => b.completed || b.scheduled);
  if (!hasData) {
    return <p className="flex h-full items-center justify-center text-sm text-slate-500">No inspection history yet</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={buckets} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#dc2626" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#dc2626" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradScheduled" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
        <Tooltip
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            return (
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg">
                <p className="mb-1 font-semibold text-slate-900">{label}</p>
                {payload.map((p) => (
                  <p key={p.dataKey} className="text-slate-600">
                    <span className="capitalize">{p.dataKey}</span>: {p.value}
                  </p>
                ))}
              </div>
            );
          }}
        />
        <Legend verticalAlign="top" align="right" height={28} iconType="plainline" wrapperStyle={{ fontSize: 11 }} />
        <Area
          type="monotone"
          dataKey="scheduled"
          name="Scheduled"
          stroke="#f59e0b"
          strokeWidth={2}
          strokeDasharray="5 4"
          fill="url(#gradScheduled)"
        />
        <Area
          type="monotone"
          dataKey="completed"
          name="Completed"
          stroke="#dc2626"
          strokeWidth={2}
          fill="url(#gradCompleted)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export { ChartCard };
