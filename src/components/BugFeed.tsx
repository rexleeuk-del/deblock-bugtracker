'use client';
import { Bug } from '@/lib/types';
import SeverityBadge from './SeverityBadge';
import StatusBadge from './StatusBadge';
import { ONBOARDING_STEPS } from '@/lib/bugData';

function timeAgo(date: Date): string {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ${s % 60}s ago`;
}

function stepIcon(stepId: string) {
  return ONBOARDING_STEPS.find(s => s.step === stepId)?.icon ?? '🔧';
}

function categoryLabel(cat: string): string {
  return cat.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
}

export default function BugFeed({ bugs }: { bugs: Bug[] }) {
  const visible = [...bugs].reverse().slice(0, 40);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Live Detection Feed</span>
        </div>
        <span className="text-xs text-slate-400">{bugs.length} total</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {visible.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-sm">
            <div className="text-3xl mb-2">🟢</div>
            Monitoring active — no issues detected yet
          </div>
        )}
        {visible.map(bug => (
          <div
            key={bug.id}
            className="p-3 rounded-lg border border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all animate-[fadeIn_0.35s_ease-out]"
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-sm shrink-0">{stepIcon(bug.step)}</span>
                <span className="text-xs font-mono font-bold text-slate-400 shrink-0">{bug.id}</span>
                {bug.bugType === 'product' ? (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-100 text-violet-700 border border-violet-200 uppercase tracking-wide shrink-0">Product</span>
                ) : (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-100 text-sky-700 border border-sky-200 uppercase tracking-wide shrink-0">Functional</span>
                )}
                <SeverityBadge severity={bug.severity} />
              </div>
              <StatusBadge status={bug.status} />
            </div>

            <p className="text-sm text-slate-800 font-medium leading-snug mb-1">{bug.message}</p>
            <p className="text-xs text-slate-500 italic mb-2">{bug.messageDE}</p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="bg-slate-100 px-2 py-0.5 rounded font-mono">{categoryLabel(bug.category)}</span>
              <span>👤 {bug.userId}</span>
              <span>{timeAgo(bug.timestamp)}</span>
              {bug.resolutionType === 'auto' && (
                <span className="text-green-600 font-semibold">⚡ Auto-resolve</span>
              )}
              {bug.resolutionType === 'human' && (
                <span className="text-red-600 font-semibold">🚨 Needs human</span>
              )}
              {bug.resolutionType === 'semi-auto' && (
                <span className="text-amber-600 font-semibold">⚙️ Semi-auto</span>
              )}
              {bug.resolvedAt && (
                <span className="text-green-600">
                  Resolved in {((bug.resolvedAt.getTime() - bug.timestamp.getTime()) / 1000).toFixed(1)}s
                </span>
              )}
            </div>

            {bug.autoResolutionAction && bug.status === 'auto-resolving' && (
              <div className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">
                <span className="font-semibold">Action: </span>{bug.autoResolutionAction}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
