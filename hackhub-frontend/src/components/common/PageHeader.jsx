import { Link } from 'react-router-dom';
import { HiChevronRight } from 'react-icons/hi2';

const PageHeader = ({ title, description, breadcrumbs = [], action, className = '' }) => (
  <div className={`mb-8 ${className}`}>
    {breadcrumbs.length > 0 && (
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-3 font-medium">
        {breadcrumbs.map((crumb, index) => (
          <span key={crumb.label || index} className="flex items-center gap-1.5">
            {index > 0 && <HiChevronRight className="text-slate-400 text-xs" />}
            {crumb.to ? (
              <Link to={crumb.to} className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                {crumb.label}
              </Link>
            ) : (
              <span className="text-slate-800 dark:text-slate-200 font-semibold">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>
    )}
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed max-w-3xl">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  </div>
);

export default PageHeader;
