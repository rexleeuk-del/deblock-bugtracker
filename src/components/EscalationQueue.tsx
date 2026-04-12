'use client';
import { Bug, EscalationTeam } from '@/lib/types';
import SeverityBadge from './SeverityBadge';
import { getTeamLabel } from '@/lib/triageEngine';
import { ONBOARDING_STEPS } from '@/lib/bugData';

const TEAM_COLORS: Record<EscalationTeam, string> = {
  engineering:      'bg-blue-100 text-blue-700 border-blue-200',
  compliance:       'bg-red-100 text-red-700 border-red-200',
  'identity-ops':   'bg-purple-100 text-purple-700 border-purple-200',
  'customer-support': 'bg-green-100 text-green-700 border-green-200',
  legal:            'bg-amber-100 text-amber-700 border-amber-200',
};

const TEAM_ICONS: Record<EscalationTeam, string> = {
  engineering: '🛠',
  compliance: '⚖️',
  'identity-ops': '🪪',
  'customer-support': '💬',
  legal: '📜',
};

function stepName(stepId: string) {
  return ONBOARDING_STEPS.find(s => s.step === stepId)?.nameEN
    ?? stepId.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
}

export default function EscalationQueue({ bugs }: { bugs: Bug[] }) {
  const escalated = bugs.filter(b => b.status === 'escalated' || b.status === 'human-review');
  const sorted = [...escalated].sort((a, b) => {
    const w = { critical: 4, high: 3, medium: 2, low: 1 };
    return w[b.severity] - w[a.severity];
  });

  // Group by team
  const byTeam: Partial<Record<EscalationTeam, Bug[]>> = {};
  for (const bug of sorted) {
    if (bug.assignedTeam) {
      if (!byTeam[bug.assignedTeam]) byTeam[bug.assignedTeam] = [];
      byTeam[bug.assignedTeam]!.push(bug);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-red-500 text-sm">🚨</span>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Escalation Queue — Human Intervention Required
          </span>
        </div>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${escalated.length > 0 ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-green-100 text-green-700 border border-green-200'}`}>
          {escalated.length} open
        </span>
      </div>

      {escalated.length === 0 ? (
        <div className="text-center py-6 text-slate-400 text-sm border border-dashed border-slate-200 rounded-lg">
          <span className="text-2xl block mb-1">🎉</span>
          No escalations — all active issues are auto-resolving
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
          {Object.entries(byTeam).map(([team, teamBugs]) => (
            <div key={team} className="rounded-lg border border-slate-200 overflow-hidden">
              {/* Team header */}
              <div className={`flex items-center gap-2 px-3 py-2 border-b ${TEAM_COLORS[team as EscalationTeam]}`}>
                <span>{TEAM_ICONS[team as EscalationTeam]}</span>
                <span className="text-xs font-bold">{getTeamLabel(team as EscalationTeam)}</span>
                <span className="ml-auto text-xs font-bold opacity-75">{teamBugs!.length}</span>
              </div>
              {/* Bugs */}
              <div className="divide-y divide-slate-100 bg-white">
                {teamBugs!.map(bug => (
                  <div key={bug.id} className="px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-slate-400">{bug.id}</span>
                      <SeverityBadge severity={bug.severity} />
                    </div>
                    <p className="text-xs font-medium text-slate-800 leading-snug mb-1">{bug.message}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>👤 {bug.userId}</span>
                      <span>•</span>
                      <span>{stepName(bug.step)}</span>
                    </div>
                    {bug.escalationReason && (
                      <p className="mt-1.5 text-xs text-slate-500 bg-slate-50 rounded px-2 py-1 border border-slate-100 leading-snug">
                        {bug.escalationReason}
                      </p>
                    )}
                    <div className="mt-2 flex gap-1.5">
                      <button className="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors font-medium">
                        Assign
                      </button>
                      <button className="text-xs px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors font-medium">
                        View Details
                      </button>
                      {bug.severity === 'critical' && (
                        <button className="text-xs px-2 py-1 rounded bg-red-50 hover:bg-red-100 text-red-600 transition-colors font-medium">
                          Page On-Call
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
