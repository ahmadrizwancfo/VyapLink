import { ReactNode } from 'react';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: ReactNode;
  accentClass?: string;
}

export function KpiCard({
  title,
  value,
  subtitle,
  icon,
  accentClass = 'text-dash-primary bg-dash-primary/10',
}: KpiCardProps) {
  return (
    <div className="p-4 bg-dash-card rounded-2xl border border-dash-border shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-dash-muted">{title}</span>
        <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${accentClass}`}>
          {icon}
        </span>
      </div>
      <div className="mt-2.5">
        <span className="font-price font-extrabold text-2xl text-dash-text block tracking-tight">
          {value}
        </span>
        {subtitle && (
          <span className="text-[11px] font-medium text-dash-muted mt-0.5 block">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
