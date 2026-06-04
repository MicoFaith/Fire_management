import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, X, Flame } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Pagination from '../components/Pagination';

const TYPES = ['WATER', 'CO2', 'FOAM', 'DRY_CHEMICAL'];
const TYPE_LABELS = { WATER: 'Water', CO2: 'CO₂', FOAM: 'Foam', DRY_CHEMICAL: 'Dry Chemical' };

const SIZES = [
  { v: 'LB_2_5', l: '2.5 lb' },
  { v: 'LB_5', l: '5 lb' },
  { v: 'LB_9', l: '9 lb' },
  { v: 'LB_12', l: '12 lb' },
];
const SIZE_LABELS = { LB_2_5: '2.5 lb', LB_1_5: '2.5 lb', LB_5: '5 lb', LB_9: '9 lb', LB_12: '12 lb' };

const STATUSES = ['ACTIVE', 'EXPIRED', 'MAINTENANCE', 'DECOMMISSIONED'];

const STATUS_STYLES = {
  ACTIVE: 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200',
  EXPIRED: 'bg-red-100 text-red-700 ring-1 ring-red-200',
  MAINTENANCE: 'bg-amber-100 text-amber-700 ring-1 ring-amber-200',
  DECOMMISSIONED: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
};

const empty = {
  serialNumber: '', location: '', type: 'DRY_CHEMICAL', size: 'LB_5',
  installationDate: '', expiryDate: '', status: 'ACTIVE',
};

export default function Extinguishers() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });
  const [statusCounts, setStatusCounts] = useState({});
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);

  const canEdit = ['ADMIN', 'INSPECTOR'].includes(user?.role);
  const canDelete = user?.role === 'ADMIN';

  const load = useCallback(() => {
    const params = {
      page,
      limit: 10,
      ...(search.trim() && { search: search.trim() }),
      ...(filterStatus !== 'ALL' && { status: filterStatus }),
    };
    return api.get('/extinguishers', { params }).then((r) => {
      setItems(r.data.data);
      setPagination(r.data.pagination);
      if (r.data.meta?.statusCounts) setStatusCounts(r.data.meta.statusCounts);
    });
  }, [page, search, filterStatus]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, filterStatus]);

  const totalRegistered = Object.values(statusCounts).reduce((a, b) => a + b, 0) || pagination.total;

  const openCreate = () => { setForm(empty); setError(''); setModal('create'); };
  const openEdit = (item) => {
    const size = item.size === 'LB_1_5' ? 'LB_2_5' : item.size;
    setForm({ ...item, size, installationDate: item.installationDate?.slice(0, 10), expiryDate: item.expiryDate?.slice(0, 10) });
    setError('');
    setModal(item.id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (modal === 'create') {
        await api.post('/extinguishers', form);
      } else {
        await api.put(`/extinguishers/${modal}`, form);
      }
      setModal(null);
      load();
    } catch (err) {
      const data = err.response?.data;
      const validation = data?.errors?.map((e) => e.msg).join('; ');
      setError(data?.message || validation || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    setDeleting(id);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/extinguishers/${deleting}`);
      setDeleting(null);
      load();
    } catch {
      setDeleting(null);
    }
  };

  const isExpiringSoon = (date) => {
    const days = (new Date(date) - new Date()) / (1000 * 60 * 60 * 24);
    return days > 0 && days <= 90;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Fire Extinguishers</h1>
          <p className="text-slate-500">Manage inventory across all facilities — {totalRegistered} units registered</p>
        </div>
        {canEdit && (
          <button type="button" onClick={openCreate}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 transition-colors">
            <Plus className="h-4 w-4" /> Register Extinguisher
          </button>
        )}
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilterStatus('ALL')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${filterStatus === 'ALL' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
          All ({totalRegistered})
        </button>
        {STATUSES.map((s) => (
          <button key={s} type="button" onClick={() => setFilterStatus(s)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${filterStatus === s ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            {s.charAt(0) + s.slice(1).toLowerCase()} ({statusCounts[s] || 0})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by serial number or location..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
        {search && (
          <button type="button" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Serial Number</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Location</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Type</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Size</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Expiry Date</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Status</th>
              {(canEdit || canDelete) && <th className="px-6 py-3.5 font-semibold text-slate-700">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td colSpan={canEdit || canDelete ? 7 : 6} className="px-6 py-12 text-center text-slate-500">
                  <Flame className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                  No extinguishers found
                </td>
              </tr>
            ) : items.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-semibold text-slate-900">{item.serialNumber}</td>
                <td className="px-6 py-4 text-slate-600">{item.location}</td>
                <td className="px-6 py-4 text-slate-600">{TYPE_LABELS[item.type] || item.type}</td>
                <td className="px-6 py-4 text-slate-600">{SIZE_LABELS[item.size] || item.size}</td>
                <td className="px-6 py-4">
                  <span className={isExpiringSoon(item.expiryDate) ? 'font-medium text-amber-600' : 'text-slate-600'}>
                    {new Date(item.expiryDate).toLocaleDateString()}
                    {isExpiringSoon(item.expiryDate) && <span className="ml-1 text-xs">(soon)</span>}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[item.status]}`}>
                    {item.status}
                  </span>
                </td>
                {(canEdit || canDelete) && (
                  <td className="px-6 py-4">
                    <div className="flex gap-1.5">
                      {canEdit && (
                        <button type="button" onClick={() => openEdit(item)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors" title="Edit">
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                      {canDelete && (
                        <button type="button" onClick={() => handleDelete(item.id)}
                          className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                )}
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

      {/* Add / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{modal === 'create' ? 'Register New Extinguisher' : 'Edit Extinguisher'}</h2>
                <p className="text-sm text-slate-500">{modal === 'create' ? 'Add a new unit to the inventory' : 'Update extinguisher information'}</p>
              </div>
              <button type="button" onClick={() => setModal(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Serial Number</label>
                <input value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} required
                  placeholder="e.g. FE-RW-2025-011"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Location</label>
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required
                  placeholder="e.g. Building A — Floor 1 Lobby"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none">
                    {TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Size</label>
                  <select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none">
                    {SIZES.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Installation Date</label>
                  <input type="date" value={form.installationDate} onChange={(e) => setForm({ ...form, installationDate: e.target.value })} required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Expiry Date</label>
                  <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none">
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)}
                  className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
                  {modal === 'create' ? 'Register Unit' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Delete Extinguisher</h3>
            <p className="mt-1 text-sm text-slate-500">This will permanently remove the extinguisher and all related records. This action cannot be undone.</p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setDeleting(null)}
                className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-medium hover:bg-slate-50">
                Cancel
              </button>
              <button type="button" onClick={confirmDelete}
                className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
