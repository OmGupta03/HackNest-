import { useEffect, useState } from 'react';
import { HiMagnifyingGlass, HiUserGroup, HiNoSymbol, HiCheckCircle, HiTrash } from 'react-icons/hi2';
import * as adminService from '../../../services/adminService';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';
import Card from '../../../components/common/Card';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import Badge from '../../../components/common/Badge';
import PageHeader from '../../../components/common/PageHeader';
import Loader from '../../../components/common/Loader';
import EmptyState from '../../../components/common/EmptyState';

const ROLES = ['all', 'admin', 'organizer', 'participant', 'judge'];

const UserManagement = () => {
  const { showToast } = useToast();
  const confirm = useConfirm();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers(search, role === 'all' ? '' : role);
      setUsers(res.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, role]);

  const handleToggleBlock = async (id) => {
    setActionLoading(true);
    try {
      const res = await adminService.toggleBlockUser(id);
      setUsers((prev) => prev.map((u) => (u._id === id ? res.user : u)));
      showToast(res.user.isBlocked ? 'User account blocked' : 'User account unblocked', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    const ok = await confirm({
      title: 'Delete User Account',
      message: 'Are you sure you want to permanently delete this user account? This action cannot be undone.',
      danger: true,
    });
    if (!ok) return;

    setActionLoading(true);
    try {
      await adminService.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      showToast('User account deleted');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="User Account Management"
        description="View registered platform accounts, change access block status, or revoke user access."
      />

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search by user name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="!mb-0"
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="!mb-0 capitalize"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r === 'all' ? 'All Roles' : `${r.charAt(0).toUpperCase() + r.slice(1)}s`}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <Loader label="Loading user accounts..." />
      ) : users.length === 0 ? (
        <EmptyState icon={HiUserGroup} title="No Users Found" message="No user accounts match your active search filters." />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-900/90 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">User Details</th>
                  <th className="px-6 py-4">Account Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="brand" className="capitalize">
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={u.isBlocked ? 'danger' : 'success'}>
                        {u.isBlocked ? 'Blocked' : 'Active'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button
                        onClick={() => handleToggleBlock(u._id)}
                        disabled={actionLoading}
                        className={`text-xs font-semibold cursor-pointer transition-colors ${
                          u.isBlocked
                            ? 'text-emerald-600 dark:text-emerald-400 hover:underline'
                            : 'text-amber-600 dark:text-amber-400 hover:underline'
                        }`}
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        disabled={actionLoading}
                        className="text-xs text-red-600 dark:text-red-400 hover:underline font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default UserManagement;
