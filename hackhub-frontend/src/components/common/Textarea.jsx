import React from 'react';

const Textarea = React.forwardRef(({ label, error, rows = 4, className = '', ...props }, ref) => (
  <div className="mb-4">
    {label && <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">{label}</label>}
    <textarea
      ref={ref}
      rows={rows}
      className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/80 transition-all ${
        error ? 'border-red-500 focus:ring-red-500/80' : 'border-slate-300 dark:border-slate-800'
      } ${className}`}
      {...props}
    />
    {error && <p className="text-xs text-red-500 dark:text-red-400 mt-1.5 font-medium">{error}</p>}
  </div>
));

Textarea.displayName = 'Textarea';

export default Textarea;
