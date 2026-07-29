import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { HiBars3, HiSun, HiMoon, HiArrowLeftOnRectangle } from 'react-icons/hi2';
import Sidebar from '../components/common/Sidebar';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors">
      {/* Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar: sticky fixed height on desktop, slide-in drawer on mobile */}
      <div
        className={`fixed md:sticky top-0 left-0 h-screen z-40 shrink-0 transform transition-transform duration-200 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header Bar for Dashboards */}
        <header className="shrink-0 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md z-30 px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden text-2xl text-slate-700 dark:text-slate-300 p-1 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar menu"
            >
              <HiBars3 />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 text-white flex items-center justify-center text-sm font-bold shadow-md shadow-brand-600/10 shrink-0">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 leading-none mb-0.5">Welcome back,</p>
                <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{user?.name}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 cursor-pointer focus:outline-none transition-all"
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? <HiSun className="text-amber-400 text-lg" /> : <HiMoon className="text-brand-600 text-lg" />}
            </button>

            <button
              onClick={logout}
              title="Sign Out"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
            >
              <HiArrowLeftOnRectangle className="text-base" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Dashboard Main View Area with Dedicated Vertical Scrollbar */}
        <main className="flex-1 overflow-y-auto p-6 sm:p-8 w-full max-w-7xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
