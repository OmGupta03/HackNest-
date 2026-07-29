const Loader = ({ label = 'Loading...' }) => (
  <div className="flex flex-col justify-center items-center py-16 gap-3">
    <div className="relative flex items-center justify-center">
      <div className="w-10 h-10 border-3 border-brand-500/20 border-t-brand-600 dark:border-t-brand-400 rounded-full animate-spin" />
      <div className="absolute w-6 h-6 bg-brand-500/10 rounded-full animate-pulse" />
    </div>
    {label && <p className="text-xs font-medium text-slate-500 dark:text-slate-400 animate-pulse">{label}</p>}
  </div>
);

export default Loader;
