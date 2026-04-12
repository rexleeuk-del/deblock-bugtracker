'use client';
import { StepHealth } from '@/lib/types';

function HealthBar({ value }: { value: number }) {
  const color =
    value >= 90 ? 'bg-green-500' :
    value >= 75 ? 'bg-yellow-500' :
    value >= 60 ? 'bg-orange-500' : 'bg-red-500';
  return (
    <div className="w-full bg-slate-200 rounded-full h-1.5">
      <div className={`${color} h-1.5 rounded-full transition-all duration-700`} style={{ width: `${value}%` }} />
    </div>
  );
}

function healthColor(v: number) {
  if (v >= 90) return 'text-green-600';
  if (v >= 75) return 'text-yellow-600';
  if (v >= 60) return 'text-orange-600';
  return 'text-red-600';
}

function healthDot(v: number) {
  if (v >= 90) return 'bg-green-500';
  if (v >= 75) return 'bg-yellow-500';
  if (v >= 60) return 'bg-orange-500';
  return 'bg-red-500 animate-pulse';
}

export default function FunnelHealth({ steps }: { steps: StepHealth[] }) {
  const overall = Math.round(steps.reduce((s, x) => s + x.health, 0) / steps.length);

  return (
    <div className="flex flex-col h-full">
      {/* Overall */}
      <div className="mb-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Funnel Health</span>
          <span className={`text-lg font-bold ${healthColor(overall)}`}>{overall}%</span>
        </div>
        <HealthBar value={overall} />
        <p className="text-xs text-slate-400 mt-1">{steps.reduce((s, x) => s + x.activeBugs, 0)} active issues across {steps.length} steps</p>
      </div>

      {/* Steps */}
      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        {steps.map((step, idx) => (
          <div key={step.step} className="group p-2.5 rounded-lg border border-slate-100 hover:border-slate-300 hover:bg-slate-50 transition-all">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-sm">{step.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-medium text-slate-700 truncate">{step.nameEN}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {step.activeBugs > 0 && (
                      <span className="text-xs bg-red-100 text-red-600 font-bold px-1.5 rounded-full border border-red-200">
                        {step.activeBugs}
                      </span>
                    )}
                    <span className={`text-xs font-bold ${healthColor(step.health)}`}>{step.health}%</span>
                  </div>
                </div>
              </div>
              <div className={`w-2 h-2 rounded-full shrink-0 ${healthDot(step.health)}`} />
            </div>
            <HealthBar value={step.health} />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-slate-400">Step {idx + 1}</span>
              <span className="text-xs text-slate-400">{step.completionRate}% complete</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
