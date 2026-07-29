import { HiShieldCheck, HiUser, HiTrophy, HiKey } from 'react-icons/hi2';
import Card from '../common/Card';
import Badge from '../common/Badge';

const getActionIcon = (action) => {
  if (action.includes('ROLE')) return HiUser;
  if (action.includes('HACKATHON')) return HiTrophy;
  if (action.includes('PASSWORD')) return HiKey;
  return HiShieldCheck;
};

const getBadgeVariant = (action) => {
  if (action.includes('BLOCKED') || action.includes('TAKEDOWN') || action.includes('DELETED')) return 'danger';
  if (action.includes('ROLE')) return 'brand';
  if (action.includes('PASSWORD')) return 'warning';
  return 'success';
};

const AuditLogViewer = ({ logs = [] }) => {
  if (!logs || logs.length === 0) {
    return (
      <Card className="p-6 text-center text-slate-500 dark:text-slate-400 text-sm">
        No administrative audit events recorded yet.
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden p-0">
      <div className="p-4 sm:p-6 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
            <HiShieldCheck className="text-brand-600 dark:text-brand-400 text-xl" />
            System Audit Trail
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Immutable log of administrative moderation and privilege delegation events.
          </p>
        </div>
        <Badge variant="brand">{logs.length} Logged Events</Badge>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-96 overflow-y-auto">
        {logs.map((log) => {
          const Icon = getActionIcon(log.action);
          return (
            <div key={log._id} className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center text-base shrink-0 mt-0.5">
                  <Icon />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {log.performedBy?.name || 'System Admin'}
                    </span>
                    <Badge variant={getBadgeVariant(log.action)} className="text-[10px]">
                      {log.action}
                    </Badge>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      → {log.targetName || log.targetType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{log.details}</p>
                </div>
              </div>

              <span className="text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default AuditLogViewer;
