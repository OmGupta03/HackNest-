import { NavLink, Link } from 'react-router-dom';
import {
  HiChartBar,
  HiUsers,
  HiTrophy,
  HiPlusCircle,
  HiUserGroup,
  HiDocumentCheck,
  HiClipboardDocumentList,
  HiHome,
  HiUser,
  HiArrowLeftOnRectangle,
  HiScale,
} from 'react-icons/hi2';
import { useAuth } from '../../hooks/useAuth';
import Badge from './Badge';

const linksByRole = {
  admin: [
    { to: '/admin/dashboard', label: 'Overview', icon: HiChartBar },
    { to: '/admin/users', label: 'User Management', icon: HiUsers },
  ],
  organizer: [
    { to: '/organizer/dashboard', label: 'Overview', icon: HiChartBar },
    { to: '/organizer/hackathons', label: 'My Hackathons', icon: HiTrophy },
    { to: '/organizer/judges', label: 'Judge Assignment', icon: HiScale },
  ],
  participant: [
    { to: '/participant/dashboard', label: 'Overview', icon: HiChartBar },
    { to: '/participant/team', label: 'My Team Workspace', icon: HiUserGroup },
    { to: '/participant/submission', label: 'Project Submission', icon: HiDocumentCheck },
  ],
  judge: [
    { to: '/judge/dashboard', label: 'Overview', icon: HiChartBar },
    { to: '/judge/assigned', label: 'Assigned Projects', icon: HiClipboardDocumentList },
    { to: '/judge/leaderboard', label: 'Live Standings', icon: HiTrophy },
  ],
};

const Sidebar = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const links = linksByRole[user?.role] || [];

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800/80 h-full p-5 flex flex-col justify-between transition-colors shadow-xs overflow-y-auto shrink-0">
      <div>
        {/* Brand Header */}
        <Link
          to="/"
          onClick={onNavigate}
          className="group flex items-center gap-2.5 pb-6 border-b border-slate-200/80 dark:border-slate-800/80 mb-6"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white flex items-center justify-center text-xs font-black shadow-md shadow-brand-600/20 group-hover:scale-105 transition-transform">
            HN
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
              Hack<span className="text-brand-600 dark:text-brand-400">Nest</span>
            </span>
            <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500">
              {user?.role} Portal
            </p>
          </div>
        </Link>

        {/* Navigation Links */}
        <div className="mb-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 mb-2">
            Navigation
          </p>
          <nav className="flex flex-col gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-md shadow-brand-600/25'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-200'
                    }`
                  }
                >
                  <Icon className="text-lg shrink-0" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* User Info Footer */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-indigo-500 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-brand-500/10 shrink-0">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate leading-none mb-0.5">{user?.name}</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate leading-none">{user?.email}</p>
          </div>
          <Badge variant="brand" size="xs" className="capitalize shrink-0 text-[9px] px-1.5 py-0.5 font-extrabold">
            {user?.role}
          </Badge>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
