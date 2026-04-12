'use client';
import { BugStatus } from '@/lib/types';

const config: Record<BugStatus, { bg: string; text: string; label: string; pulse?: boolean }> = {
  detected:        { bg: 'bg-blue-100 border border-blue-300',   text: 'text-blue-700',   label: '⚡ Detected',       pulse: true },
  triaging:        { bg: 'bg-purple-100 border border-purple-300', text: 'text-purple-700', label: '🔍 Triaging',      pulse: true },
  'auto-resolving':{ bg: 'bg-amber-100 border border-amber-300',  text: 'text-amber-700',  label: '⚙️ Auto-Resolving', pulse: true },
  resolved:        { bg: 'bg-green-100 border border-green-300',  text: 'text-green-700',  label: '✅ Resolved' },
  escalated:       { bg: 'bg-red-100 border border-red-300',      text: 'text-red-700',    label: '🚨 Escalated',     pulse: true },
  'human-review':  { bg: 'bg-orange-100 border border-orange-300',text: 'text-orange-700', label: '👤 Human Review' },
  failed:          { bg: 'bg-gray-100 border border-gray-300',    text: 'text-gray-600',   label: '✗ Failed' },
};

export default function StatusBadge({ status }: { status: BugStatus }) {
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${c.bg} ${c.text} ${c.pulse ? 'animate-pulse' : ''}`}>
      {c.label}
    </span>
  );
}
