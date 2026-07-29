import { useEffect, useState } from 'react';
import {
  HiUsers,
  HiTrophy,
  HiUserGroup,
  HiDocumentCheck,
  HiShieldCheck,
  HiKey,
  HiNoSymbol,
  HiTrash,
  HiMagnifyingGlass,
  HiCheckCircle,
  HiExclamationTriangle,
  HiChartBar,
} from 'react-icons/hi2';
import * as adminService from '../../../services/adminService';
import Card from '../../../components/common/Card';
import Loader from '../../../components/common/Loader';
import PageHeader from '../../../components/common/PageHeader';
import Badge from '../../../components/common/Badge';
import Input from '../../../components/common/Input';
import Select from '../../../components/common/Select';
import Button from '../../../components/common/Button';
import AuditLogViewer from '../../../components/dashboard/AuditLogViewer';
import PlatformHealthCard from '../../../components/dashboard/PlatformHealthCard';
import { useToast } from '../../../hooks/useToast';
import { useConfirm } from '../../../hooks/useConfirm';

const ROLES = ['all', 'admin', 'organizer', 'participant', 'judge'];

const AdminDashboard = () => {
  const { showToast } = useToast();
  const confirm = useConfirm();

  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [hackathons, setHackathons] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Password reset modal state
  const [resetModalUser, setResetModalUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, usersRes, hackathonsRes, logsRes] = await Promise.all([
        adminService.getAnalytics(),
        adminService.getUsers(search, roleFilter),
        adminService.getAllHackathonsAdmin(),
        adminService.getAuditLogs(),
      ]);

      setAnalytics(analyticsRes.analytics);
      setUsers(usersRes.users);
      setHackathons(hackathonsRes.hackathons);
      setAuditLogs(logsRes.logs || []);
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const usersRes = await adminService.getUsers(search, roleFilter);
        setUsers(usersRes.users);
      } catch (err) {
        console.error(err);
      }
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // Actions
  const handleRoleChange = async (userId, newRole) => {
    setActionLoading(true);
    try {
      await adminService.updateUserRole(userId, newRole);
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u)));
      showToast(`User role updated to ${newRole}`, 'success');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleBlock = async (id) => {
    setActionLoading(true);
    try {
      const res = await adminService.toggleBlockUser(id);
      setUsers((prev) => prev.map((u) => (u._id === id ? res.user : u)));
      showToast(res.user.isBlocked ? 'User account blocked' : 'User account unblocked', 'info');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetModalUser || newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'warning');
      return;
    }
    setActionLoading(true);
    try {
      await adminService.resetUserPassword(resetModalUser._id, newPassword);
      showToast(`Password reset successfully for ${resetModalUser.email}`, 'success');
      setResetModalUser(null);
      setNewPassword('');
      fetchData();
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
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleTakedown = async (id) => {
    setActionLoading(true);
    try {
      const res = await adminService.toggleTakedownHackathon(id);
      setHackathons((prev) => prev.map((h) => (h._id === id ? res.hackathon : h)));
      showToast(res.message, 'info');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loader label="Computing platform telemetry & loading control center..." />;

  const statItems = [
    { label: 'Total Platform Users', value: analytics?.totalUsers || 0, icon: HiUsers, color: 'brand' },
    { label: 'Active Hackathons', value: `${analytics?.activeHackathons || 0} / ${analytics?.totalHackathons || 0}`, icon: HiTrophy, color: 'amber' },
    { label: 'Total Registered Teams', value: analytics?.totalTeams || 0, icon: HiUserGroup, color: 'emerald' },
    { label: 'Total Submissions', value: analytics?.totalSubmissions || 0, icon: HiDocumentCheck, color: 'sky' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <PageHeader
        title="Administrator Command Center"
        description="Global platform telemetry, user role delegation, hackathon content moderation, and security audit logs."
      />

      {/* 1. Global Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {statItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} variant="interactive" className="p-5 text-center flex flex-col justify-between">
              <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 border border-brand-200/60 dark:border-brand-800/40 flex items-center justify-center text-xl shadow-xs">
                <Icon />
              </div>
              <div>
                <p className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{item.value}</p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">{item.label}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* 2. Platform Analytics & Visual Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Role Distribution & Growth */}
        <Card className="lg:col-span-2 p-6 sm:p-8 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
                <HiChartBar className="text-brand-600 dark:text-brand-400 text-xl" />
                User Base Distribution & Growth Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Breakdown of active platform accounts by assigned security role.
              </p>
            </div>
            <Badge variant="brand">Live Telemetry</Badge>
          </div>

          <div className="space-y-4">
            {analytics?.usersByRole?.map((r) => {
              const count = r.count;
              const percentage = analytics.totalUsers > 0 ? Math.round((count / analytics.totalUsers) * 100) : 0;
              return (
                <div key={r._id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300 capitalize">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-brand-500" />
                      {r._id}s
                    </span>
                    <span className="font-mono text-brand-600 dark:text-brand-400">
                      {count} accounts ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800 p-0.5">
                    <div
                      className="h-full bg-gradient-to-r from-brand-600 to-indigo-500 rounded-full transition-all duration-700 shadow-xs"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Theme Distribution */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Hackathons Distribution by Theme
            </h3>
            <div className="flex flex-wrap gap-2">
              {analytics?.themeDistribution?.map((t) => (
                <span
                  key={t._id}
                  className="px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5"
                >
                  <span className="font-bold text-brand-600 dark:text-brand-400">{t._id || 'General'}:</span>
                  {t.count} events
                </span>
              ))}
            </div>
          </div>
        </Card>

        {/* Submission Ratio & Platform Health */}
        <div className="space-y-6">
          <Card className="p-6 text-center flex flex-col items-center justify-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Platform Conversion Ratio
            </span>
            <div className="relative w-24 h-24 flex items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/80 border-4 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-extrabold text-2xl shadow-inner">
              {analytics?.submissionRatio || 0}%
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Registered teams that completed final project submission.
            </p>
          </Card>

          <PlatformHealthCard health={analytics?.systemHealth} />
        </div>
      </div>

      {/* 3. User Management Table (CRUD & Moderation) */}
      <Card className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <HiUsers className="text-brand-600 dark:text-brand-400 text-xl" />
              Platform User Account Directory
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Role assignment, instant security blocks, password resets, and account purges.
            </p>
          </div>
        </div>

        {/* Search & Role Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search by account name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="!mb-0"
            />
          </div>
          <div className="w-full sm:w-56">
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="!mb-0 capitalize"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r === 'all' ? 'Filter by All Roles' : `${r.charAt(0).toUpperCase() + r.slice(1)}s`}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Users Table */}
        {users.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 text-center py-8 text-sm">
            No platform user accounts match your search query.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Account User</th>
                  <th className="px-6 py-4">Role Delegation</th>
                  <th className="px-6 py-4">Security Status</th>
                  <th className="px-6 py-4 text-right">Moderation Actions</th>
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
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        disabled={actionLoading || u.role === 'admin'}
                        className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer capitalize"
                      >
                        <option value="participant">Participant</option>
                        <option value="organizer">Organizer</option>
                        <option value="judge">Judge</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={u.isBlocked ? 'danger' : 'success'}>
                        {u.isBlocked ? 'Blocked' : 'Active'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button
                        onClick={() => handleToggleBlock(u._id)}
                        disabled={actionLoading || u.role === 'admin'}
                        className={`text-xs font-semibold cursor-pointer transition-colors ${
                          u.isBlocked
                            ? 'text-emerald-600 dark:text-emerald-400 hover:underline'
                            : 'text-amber-600 dark:text-amber-400 hover:underline'
                        }`}
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>

                      <button
                        onClick={() => setResetModalUser(u)}
                        disabled={actionLoading}
                        className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
                      >
                        Reset Password
                      </button>

                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        disabled={actionLoading || u.role === 'admin'}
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
        )}
      </Card>

      {/* 4. Global Hackathon Moderation List */}
      <Card className="p-6 space-y-6">
        <div>
          <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
            <HiExclamationTriangle className="text-amber-500 text-xl" />
            Global Hackathon Content Moderation
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Audit and take down events that violate platform terms or community guidelines.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left text-sm text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-900 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Hackathon Title</th>
                <th className="px-6 py-4">Organizer</th>
                <th className="px-6 py-4">Theme / Mode</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Takedown Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {hackathons.map((h) => (
                <tr key={h._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                    {h.title}
                    {h.isTakedown && (
                      <span className="ml-2 inline-block px-2 py-0.5 bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 text-[10px] rounded font-bold">
                        TAKEN DOWN
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-400">
                    {h.organizer?.name || 'Unknown'} ({h.organizer?.email})
                  </td>
                  <td className="px-6 py-4 text-xs font-semibold capitalize">
                    {h.theme} ({h.mode})
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={h.status === 'completed' ? 'success' : 'brand'} className="capitalize">
                      {h.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button
                      variant={h.isTakedown ? 'outline' : 'danger'}
                      size="sm"
                      onClick={() => handleToggleTakedown(h._id)}
                      disabled={actionLoading}
                    >
                      {h.isTakedown ? 'Restore Event' : 'Takedown Event'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 5. Live Audit Log Feed */}
      <AuditLogViewer logs={auditLogs} />

      {/* Password Reset Modal */}
      {resetModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-6">
            <h3 className="font-extrabold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <HiKey className="text-brand-500" /> Reset User Password
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Directly set a new password for <span className="font-bold text-slate-800 dark:text-slate-200">{resetModalUser.email}</span>.
            </p>
            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              <Input
                type="password"
                label="New Password"
                placeholder="Enter at least 6 characters..."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setResetModalUser(null)}>
                  Cancel
                </Button>
                <Button size="sm" type="submit" disabled={actionLoading}>
                  Set New Password
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
