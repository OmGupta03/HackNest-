import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { HiBars3, HiXMark, HiSun, HiMoon } from 'react-icons/hi2';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import Button from './Button';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link to="/" className="group text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5" onClick={closeMenu}>
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white flex items-center justify-center text-xs font-black shadow-md shadow-brand-600/20 group-hover:scale-105 transition-transform">
            HN
          </div>
          <span className="font-extrabold tracking-tight">Hack<span className="text-brand-600 dark:text-brand-400">Nest</span></span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 cursor-pointer focus:outline-none transition-all"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <HiSun className="text-amber-400 text-lg" /> : <HiMoon className="text-brand-600 text-lg" />}
          </button>

          {user ? (
            <div className="flex items-center gap-4 border-l border-slate-200 dark:border-slate-800 pl-6">
              <NavLink
                to={`/${user.role}/dashboard`}
                className={({ isActive }) =>
                  `transition-colors ${isActive ? 'text-brand-600 dark:text-brand-400 font-semibold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  `transition-colors ${isActive ? 'text-brand-600 dark:text-brand-400 font-semibold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}`
                }
              >
                Profile
              </NavLink>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3 border-l border-slate-200 dark:border-slate-800 pl-6">
              <Link to="/login" className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition">
                Login
              </Link>
              <Link to="/signup">
                <Button size="sm">Sign Up</Button>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Hamburger Toggle & Theme toggle */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer focus:outline-none"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <HiSun className="text-amber-400 text-xl" /> : <HiMoon className="text-brand-600 text-xl" />}
          </button>
          <button
            className="p-2 text-2xl text-slate-700 dark:text-slate-300 rounded-xl cursor-pointer focus:outline-none"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <HiXMark /> : <HiBars3 />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {menuOpen && (
        <nav className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-6 py-4 flex flex-col gap-3 text-sm font-medium shadow-xl animate-fade-in-up">
          {user ? (
            <>
              <Link to={`/${user.role}/dashboard`} onClick={closeMenu} className="text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 py-1.5">
                Dashboard
              </Link>
              <Link to="/profile" onClick={closeMenu} className="text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 py-1.5">
                Profile
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout} className="w-full mt-2">
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu} className="text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 py-1.5">
                Login
              </Link>
              <Link to="/signup" onClick={closeMenu} className="mt-1">
                <Button size="sm" className="w-full">Sign Up</Button>
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
};

export default Navbar;
