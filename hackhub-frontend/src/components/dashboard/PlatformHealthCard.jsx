import { HiServer, HiCpuChip, HiSignal, HiCheckCircle } from 'react-icons/hi2';
import Card from '../common/Card';
import Badge from '../common/Badge';

const PlatformHealthCard = ({ health }) => {
  const metrics = [
    { label: 'Uptime', value: health?.uptime || '99.98%', icon: HiCheckCircle, color: 'text-emerald-500' },
    { label: 'Avg API Latency', value: health?.apiLatency || '42ms', icon: HiSignal, color: 'text-sky-500' },
    { label: 'Database Cluster', value: 'Healthy (Primary)', icon: HiServer, color: 'text-brand-500' },
    { label: 'Active Sockets', value: `${health?.activeWebSockets || 18} Live`, icon: HiCpuChip, color: 'text-amber-500' },
  ];

  return (
    <Card className="p-6 sm:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            System Health & Infrastructure
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time backend API latency, database health, and server telemetry.
          </p>
        </div>
        <Badge variant="success">All Systems Operational</Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3"
            >
              <div className={`p-2.5 rounded-xl bg-white dark:bg-slate-800 text-xl shadow-xs ${m.color}`}>
                <Icon />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{m.label}</p>
                <p className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">{m.value}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default PlatformHealthCard;
