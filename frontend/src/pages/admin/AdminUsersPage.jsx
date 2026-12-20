import { useEffect, useState, useCallback } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../lib/format';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.users || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleToggle = async (targetUser, role) => {
    try {
      await api.patch(`/admin/users/${targetUser._id}/role`, { role });
      showToast(`Updated ${targetUser.name}'s role to ${role}.`);
      await loadUsers();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Users</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Manage registered customers and administrator permissions.
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 bg-canvas text-[11px] uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">User</th>
                <th className="px-5 py-3.5 font-semibold">Joined</th>
                <th className="px-5 py-3.5 font-semibold">Orders</th>
                <th className="px-5 py-3.5 font-semibold">Total Spent</th>
                <th className="px-5 py-3.5 font-semibold">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-neutral-400">
                    Loading users...
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <tr key={u._id} className="hover:bg-canvas/60">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
                            {u.name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              {u.name}{' '}
                              {isSelf && (
                                <span className="ml-1 text-[10px] font-medium text-accent">(You)</span>
                              )}
                            </p>
                            <p className="text-xs text-neutral-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-neutral-500">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold text-ink">{u.orderCount}</td>
                      <td className="px-5 py-4 text-xs font-bold text-ink">
                        {formatCurrency(u.totalSpent)}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          disabled={isSelf}
                          value={u.role}
                          onChange={(e) => handleRoleToggle(u, e.target.value)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize focus:outline-none disabled:opacity-60 ${
                            u.role === 'admin'
                              ? 'border-accent/30 bg-accent-soft text-accent'
                              : 'border-neutral-200 bg-white text-neutral-700'
                          }`}
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
