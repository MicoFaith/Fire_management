import { useCallback, useEffect, useState } from 'react';
import Pagination from '../components/Pagination';
import { Plus, CheckCircle, X, Calendar, Clock, User } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUS_STYLES = {
  SCHEDULED: 'bg-blue-100 text-blue-700 ring-1 ring-blue-200',
  COMPLETED: 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200',
  OVERDUE: 'bg-red-100 text-red-700 ring-1 ring-red-200',
  CANCELLED: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
};

const ALL_STATUSES = ['SCHEDULED', 'COMPLETED', 'OVERDUE', 'CANCELLED'];

const emptyForm = { extinguisherId: '', inspectionDate: '', inspectionTime: '09:00', inspectorId: '' };

export default function Inspections() {
  const { user } = useAuth();
  const [inspections, setInspections] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });
  const [statusCounts, setStatusCounts] = useState({});
  const [extinguishers, setExtinguishers] = useState([]);
  const [inspectors, setInspectors] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [completeModal, setCompleteModal] = useState(null);
  const [resultNotes, setResultNotes] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const canManage = ['ADMIN', 'INSPECTOR'].includes(user?.role);

  const load = useCallback(() => {
    const params = {
      page,
      limit: 10,
      ...(filterStatus !== 'ALL' && { status: filterStatus }),
    };
    return api.get('/inspections', { params }).then((r) => {
      setInspections(r.data.data);
      setPagination(r.data.pagination);
      if (r.data.meta?.statusCounts) setStatusCounts(r.data.meta.statusCounts);
    });
  }, [page, filterStatus]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [filterStatus]);

  useEffect(() => {
    api.get('/extinguishers', { params: { page: 1, limit: 100 } }).then((r) => setExtinguishers(r.data.data));
    if (canManage) {
      api.get('/users', { params: { page: 1, limit: 100 } })
        .then((r) => setInspectors(r.data.data.filter((u) => u.role === 'INSPECTOR')))
        .catch(() => {});
    }
  }, [canManage]);

  const totalInspections = Object.values(statusCounts).reduce((a, b) => a + b, 0) || pagination.total;

  const handleSchedule = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/inspections/schedule', {
        extinguisherId: form.extinguisherId,
        inspectionDate: form.inspectionDate,
        inspectionTime: form.inspectionTime,
        inspectorId: form.inspectorId || undefined,
      });
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to schedule inspection');
    }
  };

  const handleComplete = async () => {
    try {
      await api.patch(`/inspections/${completeModal}/complete`, { resultNotes });
      setCompleteModal(null);
      setResultNotes('');
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to complete inspection');
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this inspection?')) return;
    try {
      await api.patch(`/inspections/${id}/status`, { status: 'CANCELLED' });
      load();
    } catch {}
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inspections</h1>
          <p className="text-slate-500">Schedule and track fire extinguisher inspections — {totalInspections} total</p>
        </div>
        <button type="button" onClick={() => { setShowForm(true); setError(''); }}
          className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 transition-colors">
          <Plus className="h-4 w-4" /> Schedule Inspection
        </button>
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilterStatus('ALL')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${filterStatus === 'ALL' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
          All ({totalInspections})
        </button>
        {ALL_STATUSES.map((s) => (
          <button key={s} type="button" onClick={() => setFilterStatus(s)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${filterStatus === s ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            {s.charAt(0) + s.slice(1).toLowerCase()} ({statusCounts[s] || 0})
          </button>
        ))}
      </div>

      {/* Inspection cards */}
      {inspections.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Calendar className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-slate-500">No inspections found</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-6 py-3.5 font-semibold text-slate-700">Extinguisher</th>
                <th className="px-6 py-3.5 font-semibold text-slate-700">Location</th>
                <th className="px-6 py-3.5 font-semibold text-slate-700">Date &amp; Time</th>
                <th className="px-6 py-3.5 font-semibold text-slate-700">Inspector</th>
                <th className="px-6 py-3.5 font-semibold text-slate-700">Status</th>
                <th className="px-6 py-3.5 font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inspections.map((i) => (
                <tr key={i.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900">{i.extinguisher?.serialNumber}</td>
                  <td className="px-6 py-4 text-slate-600">{i.extinguisher?.location}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {new Date(i.inspectionDate).toLocaleDateString()}
                      <Clock className="ml-1 h-3.5 w-3.5 text-slate-400" />
                      {i.inspectionTime}
                    </div>
                    {i.completedAt && (
                      <div className="mt-0.5 text-xs text-slate-400">Completed {new Date(i.completedAt).toLocaleDateString()}</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {i.inspector ? (
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        {i.inspector.firstName} {i.inspector.lastName}
                      </div>
                    ) : <span className="text-slate-400">Unassigned</span>}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[i.status]}`}>{i.status}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1.5">
                      {canManage && i.status === 'SCHEDULED' && (
                        <button type="button" onClick={() => { setCompleteModal(i.id); setResultNotes(''); }}
                          className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 transition-colors">
                          <CheckCircle className="h-3.5 w-3.5" /> Complete
                        </button>
                      )}
                      {canManage && (i.status === 'SCHEDULED' || i.status === 'OVERDUE') && (
                        <button type="button" onClick={() => handleCancel(i.id)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Schedule Inspection Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Schedule Inspection</h2>
                <p className="text-sm text-slate-500">Assign an extinguisher for inspection</p>
              </div>
              <button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSchedule} className="space-y-4 p-6">
              {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Fire Extinguisher</label>
                <select value={form.extinguisherId} onChange={(e) => setForm({ ...form, extinguisherId: e.target.value })} required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none">
                  <option value="">Select extinguisher...</option>
                  {extinguishers.map((e) => (
                    <option key={e.id} value={e.id}>{e.serialNumber} — {e.location}</option>
                  ))}
                </select>
              </div>
              {canManage && inspectors.length > 0 && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Assign Inspector (optional)</label>
                  <select value={form.inspectorId} onChange={(e) => setForm({ ...form, inspectorId: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none">
                    <option value="">Select inspector...</option>
                    {inspectors.map((u) => (
                      <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Inspection Date</label>
                  <input type="date" value={form.inspectionDate} onChange={(e) => setForm({ ...form, inspectionDate: e.target.value })} required
                    min={new Date().toISOString().slice(0, 10)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Time</label>
                  <input type="time" value={form.inspectionTime} onChange={(e) => setForm({ ...form, inspectionTime: e.target.value })} required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
                  Schedule & Notify
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Modal */}
      {completeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Complete Inspection</h2>
                <p className="text-sm text-slate-500">Record the inspection result</p>
              </div>
              <button type="button" onClick={() => setCompleteModal(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Result Notes</label>
                <textarea value={resultNotes} onChange={(e) => setResultNotes(e.target.value)} rows={4}
                  placeholder="Describe the inspection outcome, findings, and recommendations..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setCompleteModal(null)}
                  className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-medium hover:bg-slate-50">
                  Cancel
                </button>
                <button type="button" onClick={handleComplete}
                  className="flex-1 rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                  Mark as Completed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
