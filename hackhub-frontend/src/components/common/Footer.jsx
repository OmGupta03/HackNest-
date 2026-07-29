import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800/80 text-slate-500 dark:text-slate-400 py-12 mt-auto transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 text-white flex items-center justify-center text-xs font-black shadow-xs">
                HN
              </div>
              <span className="font-extrabold tracking-tight">Hack<span className="text-brand-600 dark:text-brand-400">Nest</span></span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
              Centralized hackathon management platform built specifically for campus hackathons, team formation, project submissions, and criteria judging.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3">Platform Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/login" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Sign In</Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Create Account</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3">Role Workflows</h4>
            <ul className="space-y-2 text-sm">
              <li className="text-slate-600 dark:text-slate-400">Participant Workspace</li>
              <li className="text-slate-600 dark:text-slate-400">Organizer Management</li>
              <li className="text-slate-600 dark:text-slate-400">Judge Criteria Evaluation</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>&copy; {new Date().getFullYear()} HackNest Platform. All rights reserved.</p>
          <p className="text-slate-400 dark:text-slate-500">Engineered with React & Tailwind CSS for campus communities.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
