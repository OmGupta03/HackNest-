import { useState, useEffect } from 'react';

const getTimeParts = (targetDate) => {
  const diff = new Date(targetDate).getTime() - Date.now();
  if (diff <= 0) return null;

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

const CountdownTimer = ({ targetDate, label }) => {
  const [timeLeft, setTimeLeft] = useState(() => getTimeParts(targetDate));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeParts(targetDate));
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (!timeLeft) {
    const formattedText = label?.toLowerCase().includes('closes')
      ? 'Registration Deadline Has Passed'
      : label?.toLowerCase().includes('starts')
      ? 'Hackathon Has Commenced'
      : 'Deadline Has Passed';

    return (
      <div className="text-center py-2">
        <p className="text-xs uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-1">Event Timeline</p>
        <p className="text-sm font-extrabold text-amber-600 dark:text-amber-400">{formattedText}</p>
      </div>
    );
  }

  const units = [
    { value: timeLeft.days, label: 'Days' },
    { value: timeLeft.hours, label: 'Hrs' },
    { value: timeLeft.minutes, label: 'Min' },
    { value: timeLeft.seconds, label: 'Sec' },
  ];

  return (
    <div>
      <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 mb-3 text-center">{label}</p>
      <div className="flex justify-center gap-3">
        {units.map((u) => (
          <div key={u.label} className="bg-brand-50/80 dark:bg-brand-950/60 border border-brand-200/80 dark:border-brand-800/40 rounded-xl px-4 py-2.5 text-center min-w-[64px] shadow-xs">
            <p className="text-2xl font-extrabold text-brand-600 dark:text-brand-400 tracking-tight">{String(u.value).padStart(2, '0')}</p>
            <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mt-0.5">{u.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CountdownTimer;
