'use client';

interface KpiCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon: string;
  color: 'emerald' | 'blue' | 'violet' | 'amber';
  trend?: 'up' | 'down' | 'neutral';
}

const colorMap = {
  emerald: {
    icon: 'bg-emerald-100 text-emerald-600',
    accent: 'text-emerald-600',
    bar: 'bg-emerald-500',
  },
  blue: {
    icon: 'bg-blue-100 text-blue-600',
    accent: 'text-blue-600',
    bar: 'bg-blue-500',
  },
  violet: {
    icon: 'bg-violet-100 text-violet-600',
    accent: 'text-violet-600',
    bar: 'bg-violet-500',
  },
  amber: {
    icon: 'bg-amber-100 text-amber-600',
    accent: 'text-amber-600',
    bar: 'bg-amber-500',
  },
};

export function KpiCard({ label, value, subValue, icon, color }: KpiCardProps) {
  const c = colorMap[color];
  return (
    <div className="kpi-card">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-500 truncate">{label}</p>
          <p className={`mt-2 text-2xl font-bold ${c.accent} truncate`}>{value}</p>
          {subValue && (
            <p className="mt-1 text-xs text-gray-400 truncate">{subValue}</p>
          )}
        </div>
        <div className={`ml-3 flex-shrink-0 flex h-12 w-12 items-center justify-center rounded-xl ${c.icon} text-2xl`}>
          {icon}
        </div>
      </div>
      <div className={`mt-4 h-1 w-full rounded-full bg-gray-100`}>
        <div className={`h-1 rounded-full ${c.bar} w-3/4`} />
      </div>
    </div>
  );
}
