'use client';
import { Metrics } from '@/lib/types';

function Stat({
  label, value, sub, color = 'text-slate-800'
}: {
  label: string; value: string | number; sub?: string; color?: string;
}) {
  return (
    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-0.5">{label}</p>
      <p className={`text-2xl font-bold leading-none ${color}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  );
}

function Ring({ pct, color }: { pct: number; color: string }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#e2e8f0" strokeWidth="6" />
      <circle
        cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="6"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
        style={{ transition: 'stroke-dashoffset 0.7s ease' }}
      />
      <text x="36" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>
        {Math.round(pct)}%
      </text>
    </svg>
  );
}

export default function MetricsPanel({ metrics }: { metrics: Metrics }) {
  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">System Metrics</p>

      {/* Auto-resolution rate ring */}
      <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
        <Ring pct={metrics.autoResolutionRate} color="#22c55e" />
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Auto-Resolution Rate</p>
          <p className="text-xs text-slate-400 mt-0.5">{metrics.autoResolved} of {metrics.totalDetected} bugs resolved automatically</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Stat label="Total Detected"  value={metrics.totalDetected}    sub="Since session start" />
        <Stat label="Auto-Resolved"   value={metrics.autoResolved}     color="text-green-600" sub="No human needed" />
        <Stat label="Escalated"       value={metrics.humanEscalated}   color="text-red-600"   sub="Human required" />
        <Stat label="In Progress"     value={metrics.inProgress}       color="text-amber-600" sub="Being processed" />
      </div>

      {/* Onboarding success rate ring */}
      <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
        <Ring pct={metrics.onboardingSuccessRate} color="#3b82f6" />
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Onboarding Success</p>
          <p className="text-xs text-slate-400 mt-0.5">{metrics.activeOnboardingUsers.toLocaleString()} active users</p>
        </div>
      </div>

      <Stat
        label="Avg. Resolution Time"
        value={`${metrics.avgResolutionTimeSec.toFixed(1)}s`}
        sub="Auto-resolved bugs only"
        color={metrics.avgResolutionTimeSec < 10 ? 'text-green-600' : 'text-amber-600'}
      />
      <Stat
        label="Critical Open"
        value={metrics.criticalOpen}
        color={metrics.criticalOpen > 0 ? 'text-red-600' : 'text-green-600'}
        sub={metrics.criticalOpen > 0 ? 'Immediate action required' : 'All clear'}
      />
    </div>
  );
}
