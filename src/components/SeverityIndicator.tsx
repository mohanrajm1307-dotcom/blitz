import {AlertOctagon, AlertTriangle, CheckCircle2, Info} from 'lucide-react';
import {SeverityLevel} from '../types/disaster';

export const SEVERITY_COLORS: Record<
  SeverityLevel,
  {hex: string; textClass: string; bgClass: string; borderClass: string}
> = {
  Critical: {
    hex: '#EF4444',
    textClass: 'text-red-400',
    bgClass: 'bg-red-500/12',
    borderClass: 'border-red-500/35',
  },
  High: {
    hex: '#F97316',
    textClass: 'text-orange-400',
    bgClass: 'bg-orange-500/12',
    borderClass: 'border-orange-500/35',
  },
  Moderate: {
    hex: '#EAB308',
    textClass: 'text-amber-300',
    bgClass: 'bg-amber-500/12',
    borderClass: 'border-amber-500/35',
  },
  Low: {
    hex: '#22C55E',
    textClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/12',
    borderClass: 'border-emerald-500/35',
  },
};

export function SeverityLabel({severity}: {severity: SeverityLevel}) {
  const cfg = SEVERITY_COLORS[severity];
  const Icon =
    severity === 'Critical'
      ? AlertOctagon
      : severity === 'High'
        ? AlertTriangle
        : severity === 'Moderate'
          ? Info
          : CheckCircle2;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.textClass}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{severity}</span>
    </span>
  );
}
