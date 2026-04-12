'use client';
import { Severity } from '@/lib/types';

const config: Record<Severity, { bg: string; text: string; dot: string; label: string }> = {
  critical: { bg: 'bg-red-100 border border-red-300', text: 'text-red-700', dot: 'bg-red-500', label: 'CRITICAL' },
  high:     { bg: 'bg-orange-100 border border-orange-300', text: 'text-orange-700', dot: 'bg-orange-500', label: 'HIGH' },
  medium:   { bg: 'bg-yellow-100 border border-yellow-300', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'MEDIUM' },
  low:      { bg: 'bg-slate-100 border border-slate-300', text: 'text-slate-600', dot: 'bg-slate-400', label: 'LOW' },
};

export default function SeverityBadge({ severity }: { severity: Severity }) {
  const c = config[severity];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold tracking-wide ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}
