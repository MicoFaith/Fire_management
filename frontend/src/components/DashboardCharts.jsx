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
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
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

export function InventoryStatusPie({ byStatus }) {
  const data = (byStatus || []).map((s) => ({
    name: s.status.charAt(0) + s.status.slice(1).toLowerCase(),
    value: s._count.status,
    key: s.status,
  }));

  if (!data.length) {
    return <p className="flex h-full items-center justify-center text-sm text-slate-500">No inventory data</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
          nameKey="name"
        >
          {data.map((entry) => (
            <Cell key={entry.key} fill={STATUS_COLORS[entry.key] || '#94a3b8'} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend verticalAlign="bottom" height={36} iconType="circle" />
      </PieChart>
    </ResponsiveContainer>
  );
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

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          outerRadius={85}
          paddingAngle={2}
          dataKey="value"
          nameKey="name"
        >
          {data.map((entry) => (
            <Cell key={entry.key} fill={INSPECTION_COLORS[entry.key]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend verticalAlign="bottom" height={36} iconType="circle" />
      </PieChart>
    </ResponsiveContainer>
  );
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

export { ChartCard };
