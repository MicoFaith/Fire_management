import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import api from '../api/client';
import Pagination from '../components/Pagination';

const TYPE_STYLES = {
  EXTINGUISHER_EXPIRED: 'bg-red-100 text-red-700',
  INSPECTION_OVERDUE: 'bg-red-100 text-red-700',
  INSPECTION_SCHEDULED: 'bg-blue-100 text-blue-700',
  INSPECTION_ASSIGNED: 'bg-blue-100 text-blue-700',
  MAINTENANCE_LOGGED: 'bg-amber-100 text-amber-700',
};

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 15 });
  const [unreadCount, setUnreadCount] = useState(0);

  const load = useCallback(() => {
    return api.get('/notifications', { params: { page, limit: 15 } }).then((r) => {
      setItems(r.data.data);
      setPagination(r.data.pagination);
      setUnreadCount(r.data.meta?.unreadCount ?? r.data.data.filter((n) => !n.read).length);
    });
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`).catch(() => {});
    load();
  };

  const markAllRead = async () => {
    await api.post('/notifications/read-all').catch(() => {});
    load();
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-slate-500">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button type="button" onClick={markAllRead}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {items.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-slate-500">No notifications</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((n) => (
              <li key={n.id} className={`p-4 ${!n.read ? 'bg-blue-50/50' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${TYPE_STYLES[n.type] || 'bg-slate-100 text-slate-600'}`}>
                      {n.type.replace(/_/g, ' ')}
                    </span>
                    <p className="mt-2 text-sm text-slate-800">{n.message}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {!n.read && (
                    <button type="button" onClick={() => markRead(n.id)}
                      className="shrink-0 text-xs font-medium text-red-600 hover:text-red-800">
                      Mark read
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
