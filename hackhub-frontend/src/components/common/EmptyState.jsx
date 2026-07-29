import { HiInboxStack } from 'react-icons/hi2';

const EmptyState = ({
  icon: Icon = HiInboxStack,
  title = 'No items found',
  message = 'Nothing here yet. Check back later or try adjusting your filters.',
  action,
  className = '',
}) => (
  <div className={`flex flex-col items-center justify-center text-center py-16 px-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/40 dark:bg-slate-900/30 ${className}`}>
    <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200/80 dark:border-brand-800/40 text-brand-600 dark:text-brand-400 flex items-center justify-center text-2xl mb-4 shadow-xs">
      <Icon />
    </div>
    <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">{title}</h3>
    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6 leading-relaxed">{message}</p>
    {action && <div>{action}</div>}
  </div>
);

export default EmptyState;
