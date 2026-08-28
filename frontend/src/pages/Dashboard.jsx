import { useEffect, useState } from 'react';
import { Flame, Calendar, AlertTriangle, Wrench, CheckCircle, ArrowRight, TrendingUp, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import {
  ChartCard,
  InventoryStatusPie,
  InventoryTypeBar,
  InspectionStatusPie,
  ComplianceBar,
  InspectionsTrend,
} from '../components/DashboardCharts';

const STATUS_STYLES = {
  SCHEDULED: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  OVERDUE: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-slate-100 text-slate-600',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [compliance, setCompliance] = useState(null);
  const [inspectionStats, setInspectionStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [allInspections, setAllInspections] = useState([]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    Promise.all([
      api.get('/reports/dashboard'),
      api.get('/reports/inventory'),
      api.get('/reports/compliance'),
      api.get('/reports/inspections'),
      api.get('/inspections'),
    ]).then(([dash, inv, comp, inspReport, insp]) => {
      setStats(dash.data.data);
      setInventory(inv.data.data);
      setCompliance(comp.data.data);
      setInspectionStats(inspReport.data.data);
      const inspList = insp.data.data || [];
      setAllInspections(inspList);
      setRecent(inspList.slice(0, 6));
    }).catch(() => {});
  }, []);

  if (!stats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-600 border-t-transparent" />
      </div>
    );
  }

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const nonCompliant = (compliance?.total ?? 0) - (compliance?.compliantCount ?? 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{greeting()}, {user?.firstName}</h1>
          <p className="mt-1 text-slate-500">{today}</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
          <div className="h-2 w-2 rounded-full bg-emerald-500" />
          System Operational
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Extinguishers"
          value={stats.totalExtinguishers}
          subtitle={`${stats.activeCount} active units`}
          icon={Flame}
          color="red"
        />
        <StatCard
          title="Pending Inspections"
          value={stats.pendingInspections}
          subtitle="Awaiting completion"
          icon={Calendar}
          color="amber"
        />
        <StatCard
          title="Overdue Inspections"
          value={stats.overdueInspections}
          subtitle="Require immediate attention"
          icon={AlertTriangle}
          color="red"
        />
        <StatCard
          title="Maintenance This Month"
          value={stats.maintenanceThisMonth}
          subtitle="Maintenance activities logged"
          icon={Wrench}
          color="emerald"
        />
      </div>

      {/* Trend */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-red-600" />
          <h2 className="text-lg font-semibold text-slate-900">Inspection Trends</h2>
        </div>
        <ChartCard title="Inspections over time" subtitle="Completed vs scheduled over the last 6 months">
          <InspectionsTrend inspections={allInspections} />
        </ChartCard>
      </div>

      {/* Charts */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-red-600" />
          <h2 className="text-lg font-semibold text-slate-900">Analytics Overview</h2>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartCard title="Inventory by Status" subtitle="Distribution of all registered units">
            <InventoryStatusPie byStatus={inventory?.byStatus} />
          </ChartCard>
          <ChartCard title="Extinguishers by Type" subtitle="Water, CO₂, foam, and dry chemical">
            <InventoryTypeBar byType={inventory?.byType} />
          </ChartCard>
          <ChartCard title="Inspection Status" subtitle="Scheduled, completed, overdue, and cancelled">
            <InspectionStatusPie inspectionStats={inspectionStats} />
          </ChartCard>
          <ChartCard title="Compliance Breakdown" subtitle="Active & valid vs non-compliant units">
            <ComplianceBar
              compliant={compliance?.compliantCount ?? 0}
              nonCompliant={nonCompliant}
            />
          </ChartCard>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Compliance Rate</h3>
              <TrendingUp className="h-4 w-4 text-slate-400" />
            </div>
            <div className="mt-4 flex items-end gap-3">
              <span className={`text-5xl font-bold ${(compliance?.complianceRate ?? 0) >= 80 ? 'text-emerald-600' : 'text-red-600'}`}>
                {compliance?.complianceRate ?? 0}%
              </span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-700 ${(compliance?.complianceRate ?? 0) >= 80 ? 'bg-emerald-500' : 'bg-red-500'}`}
                style={{ width: `${compliance?.complianceRate ?? 0}%` }}
              />
            </div>
            <p className="mt-3 text-sm text-slate-500">
              {compliance?.compliantCount} of {compliance?.total} units compliant
            </p>
            {stats.expiredCount > 0 && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {stats.expiredCount} expired unit{stats.expiredCount > 1 ? 's' : ''} need attention
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="font-semibold text-slate-900">Recent Inspections</h3>
            <Link to="/inspections" className="flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recent.length === 0 ? (
              <div className="px-6 py-10 text-center text-slate-500">
                <Calendar className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                <p className="text-sm">No inspections scheduled yet</p>
                <Link to="/inspections" className="mt-2 inline-block text-sm font-medium text-red-600 hover:text-red-700">
                  Schedule first inspection →
                </Link>
              </div>
            ) : recent.map((i) => (
              <div key={i.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-slate-900 truncate">{i.extinguisher?.serialNumber}</p>
                    {i.status === 'COMPLETED' && <CheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />}
                  </div>
                  <p className="text-xs text-slate-500 truncate">{i.extinguisher?.location}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {new Date(i.inspectionDate).toLocaleDateString()} at {i.inspectionTime}
                    {i.inspector && ` · ${i.inspector.firstName} ${i.inspector.lastName}`}
                  </p>
                </div>
                <span className={`ml-3 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[i.status] || 'bg-slate-100 text-slate-600'}`}>
                  {i.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/extinguishers"
          className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-red-200 hover:shadow-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-50 group-hover:bg-red-100 transition-colors">
            <Flame className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">Manage Inventory</p>
            <p className="text-sm text-slate-500">View and update extinguishers</p>
          </div>
          <ArrowRight className="ml-auto h-4 w-4 text-slate-400 group-hover:text-red-600 transition-colors" />
        </Link>
        <Link to="/inspections"
          className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-amber-200 hover:shadow-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-amber-50 group-hover:bg-amber-100 transition-colors">
            <Calendar className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">Schedule Inspection</p>
            <p className="text-sm text-slate-500">Plan upcoming inspections</p>
          </div>
          <ArrowRight className="ml-auto h-4 w-4 text-slate-400 group-hover:text-amber-600 transition-colors" />
        </Link>
        <Link to="/reports"
          className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-emerald-200 hover:shadow-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-50 group-hover:bg-emerald-100 transition-colors">
            <Wrench className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">View Reports</p>
            <p className="text-sm text-slate-500">Analytics and compliance</p>
          </div>
          <ArrowRight className="ml-auto h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
        </Link>
      </div>
    </div>
  );
}
