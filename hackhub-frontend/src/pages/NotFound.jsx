import { Link } from 'react-router-dom';
import { HiHome, HiExclamationTriangle } from 'react-icons/hi2';
import Button from '../components/common/Button';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 relative">
      {/* Background Radial Glow */}
      <div className="absolute w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-16 h-16 rounded-3xl bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 border border-brand-200/60 dark:border-brand-800/40 flex items-center justify-center text-3xl mb-6 shadow-xs">
        <HiExclamationTriangle />
      </div>

      <h1 className="text-7xl sm:text-8xl font-black text-brand-600 dark:text-brand-400 mb-2 tracking-tighter">404</h1>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Page Not Found</h2>
      <p className="text-slate-600 dark:text-slate-400 max-w-md mb-8 text-sm leading-relaxed">
        The route you requested doesn't exist, has been relocated, or is currently unavailable.
      </p>
      <Link to="/">
        <Button size="lg" className="px-6">
          <HiHome className="mr-2 text-lg" /> Return to Home
        </Button>
      </Link>
    </div>
  );
};

export default NotFound;
