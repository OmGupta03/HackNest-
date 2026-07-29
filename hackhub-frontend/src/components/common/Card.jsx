const variantStyles = {
  default: 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800/80 shadow-xs dark:shadow-md',
  interactive: 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800/80 shadow-xs hover:shadow-xl hover:-translate-y-1 hover:border-brand-500/40 dark:hover:border-brand-500/40 transition-all duration-300 cursor-pointer',
  highlighted: 'bg-gradient-to-b from-brand-50/50 to-white dark:from-brand-950/40 dark:to-slate-900/80 border-brand-200 dark:border-brand-800/50 shadow-md',
  flat: 'bg-slate-100/70 dark:bg-slate-900/50 border-transparent',
};

const Card = ({ children, variant = 'default', className = '', ...props }) => (
  <div className={`rounded-2xl border p-6 backdrop-blur-sm transition-colors ${variantStyles[variant] || variantStyles.default} ${className}`} {...props}>
    {children}
  </div>
);

export default Card;
