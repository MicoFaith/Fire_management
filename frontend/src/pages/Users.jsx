import { useCallback, useEffect, useState } from 'react';
import Pagination from '../components/Pagination';
import { Users as UsersIcon, Plus, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

const ROLE_STYLES = {
  ADMIN: 'bg-red-100 text-red-700 ring-1 ring-red-200',
  INSPECTOR: 'bg-amber-100 text-amber-700 ring-1 ring-amber-200',
  USER: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
};

const emptyForm = {
  firstName: '', lastName: '', email: '', password: '', role: 'INSPECTOR',
};

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });
  const [updating, setUpdating] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const load = useCallback(() => {
    return api.get('/users', { params: { page, limit: 10 } }).then((r) => {
      setUsers(r.data.data);
      setPagination(r.data.pagination);
    });
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const updateRole = async (id, role) => {
    setUpdating(id);
    try {
      await api.patch(`/users/${id}/role`, { role });
      load();
    } finally {
      setUpdating(null);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      await api.post('/users', form);
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete user ${name}?`)) return;
    await api.delete(`/users/${id}`);
    load();
  };

  const counts = ['ADMIN', 'INSPECTOR', 'USER'].reduce((acc, r) => {
    acc[r] = users.filter((u) => u.role === r).length;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
          <p className="text-slate-500">Create accounts and manage roles — {pagination.total} users</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2">
            {['ADMIN', 'INSPECTOR', 'USER'].map((r) => (
              <div key={r} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${ROLE_STYLES[r]}`}>
                {r}: {counts[r]}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => { setShowForm(true); setFormError(''); }}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus className="h-4 w-4" /> Add User
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-6 py-3.5 font-semibold text-slate-700">User</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Email</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Role</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Verified</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Joined</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                  <UsersIcon className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                  No users found
                </td>
              </tr>
            ) : users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-600">
                      {u.firstName[0]}{u.lastName[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{u.firstName} {u.lastName}</p>
                      {u.id === currentUser?.id && (
                        <p className="text-xs font-medium text-red-600">You</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">{u.email}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_STYLES[u.role]}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-medium ${u.emailVerified ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {u.emailVerified ? 'Yes' : 'No'}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  {u.id !== currentUser?.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={u.role}
                        disabled={updating === u.id}
                        onChange={(e) => updateRole(u.id, e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-red-500 focus:outline-none disabled:opacity-50"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="INSPECTOR">INSPECTOR</option>
                        <option value="USER">USER</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDelete(u.id, `${u.firstName} ${u.lastName}`)}
                        className="text-xs font-medium text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  ) : (
                    <span className="text-sm text-slate-400">Current user</span>
                  )}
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

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Create New User</h2>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Close">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">First Name</label>
                  <input
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Last Name</label>
                  <input
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
                <PasswordInput
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={8}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="USER">USER — view status, schedule inspections</option>
                  <option value="INSPECTOR">INSPECTOR — inspections & maintenance</option>
                  <option value="ADMIN">ADMIN — full system access</option>
                </select>
              </div>
              <p className="text-xs text-slate-500">
                Admin-created accounts are email-verified and can sign in immediately.
              </p>
              <button
                type="submit"
                disabled={formLoading}
                className="w-full rounded-lg bg-red-600 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {formLoading ? 'Creating...' : 'Create User'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
