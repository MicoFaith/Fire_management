import { useCallback, useEffect, useState } from 'react';
import Pagination from '../components/Pagination';
import { Plus, X, Wrench, User, Calendar } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  extinguisherId: '', actionTaken: '', maintenanceDate: '',
  issuesIdentified: '', notesAndRecommendations: '',
};

export default function Maintenance() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });
  const [extinguishers, setExtinguishers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const canLog = ['ADMIN', 'INSPECTOR'].includes(user?.role);

  const load = useCallback(() => {
    return api.get('/maintenance', { params: { page, limit: 10 } }).then((r) => {
      setRecords(r.data.data);
      setPagination(r.data.pagination);
    });
  }, [page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    api.get('/extinguishers', { params: { page: 1, limit: 100 } }).then((r) => setExtinguishers(r.data.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/maintenance', {
        extinguisherId: form.extinguisherId,
        actionTaken: form.actionTaken,
        maintenanceDate: form.maintenanceDate,
        issuesIdentified: form.issuesIdentified || undefined,
        notesAndRecommendations: form.notesAndRecommendations || undefined,
      });
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log maintenance');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Maintenance Log</h1>
          <p className="text-slate-500">Record and track maintenance activities — {pagination.total} entries</p>
        </div>
        {canLog && (
          <button type="button" onClick={() => { setShowForm(true); setError(''); setForm(emptyForm); }}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 transition-colors">
            <Plus className="h-4 w-4" /> Log Maintenance
          </button>
        )}
      </div>

      {records.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Wrench className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-slate-500">No maintenance records yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((m) => (
            <div key={m.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50">
                    <Wrench className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{m.extinguisher?.serialNumber}</p>
                    <p className="text-sm text-slate-500">{m.extinguisher?.location}</p>
                    <p className="mt-1 font-medium text-red-600 text-sm">{m.actionTaken}</p>
                  </div>
                </div>
                <div className="text-right text-sm text-slate-500">
                  <div className="flex items-center gap-1.5 justify-end">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(m.maintenanceDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                  <div className="flex items-center gap-1.5 justify-end mt-1">
                    <User className="h-3.5 w-3.5" />
                    {m.inspector?.firstName} {m.inspector?.lastName}
                  </div>
                </div>
              </div>
              {m.issuesIdentified && (
                <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm">
                  <span className="font-medium text-amber-700">Issues identified: </span>
                  <span className="text-amber-600">{m.issuesIdentified}</span>
                </div>
              )}
              {m.notesAndRecommendations && (
                <p className="mt-2 text-sm text-slate-500">
                  <span className="font-medium text-slate-700">Notes: </span>{m.notesAndRecommendations}
                </p>
              )}
            </div>
          ))}
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Log Maintenance Activity</h2>
                <p className="text-sm text-slate-500">Record maintenance work performed on an extinguisher</p>
              </div>
              <button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Fire Extinguisher</label>
                <select value={form.extinguisherId} onChange={(e) => setForm({ ...form, extinguisherId: e.target.value })} required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none">
                  <option value="">Select extinguisher...</option>
                  {extinguishers.map((e) => <option key={e.id} value={e.id}>{e.serialNumber} — {e.location}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Maintenance Date</label>
                <input type="date" value={form.maintenanceDate} onChange={(e) => setForm({ ...form, maintenanceDate: e.target.value })} required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Action Taken <span className="text-red-500">*</span></label>
                <textarea value={form.actionTaken} onChange={(e) => setForm({ ...form, actionTaken: e.target.value })} required rows={2}
                  placeholder="Describe the maintenance action performed..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Issues Identified</label>
                <textarea value={form.issuesIdentified} onChange={(e) => setForm({ ...form, issuesIdentified: e.target.value })} rows={2}
                  placeholder="Describe any issues found (optional)..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Notes &amp; Recommendations</label>
                <textarea value={form.notesAndRecommendations} onChange={(e) => setForm({ ...form, notesAndRecommendations: e.target.value })} rows={3}
                  placeholder="Additional notes and recommendations for follow-up (optional)..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
                  Save Maintenance Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
