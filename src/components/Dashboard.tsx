'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { Bug, Metrics, ProductAreaHealth, StepHealth } from '@/lib/types';
import { ONBOARDING_STEPS, PRODUCT_AREAS } from '@/lib/bugData';
import { createBug, createInitialBugs, getNextStatus, getStatusDelay } from '@/lib/simulator';
import { useTriageRules } from '@/lib/useTriageRules';
import FunnelHealth from './FunnelHealth';
import ProductHealth from './ProductHealth';
import BugFeed from './BugFeed';
import MetricsPanel from './MetricsPanel';
import EscalationQueue from './EscalationQueue';
import TriageMatrix from './TriageMatrix';

type Tab = 'live' | 'triage';

const DISPLAY_INTERVAL_MS = 5000;

function computeDisplay(
  bugs: Bug[],
  resTimes: number[],
  prevSteps: StepHealth[],
  prevAreas: ProductAreaHealth[],
) {
  const total        = bugs.length;
  const resolved     = bugs.filter(b => b.status === 'resolved');
  const escalated    = bugs.filter(b => b.status === 'escalated' || b.status === 'human-review');
  const inProgress   = bugs.filter(b => ['detected', 'triaging', 'auto-resolving'].includes(b.status));
  const criticalOpen = bugs.filter(b => b.severity === 'critical' && b.status !== 'resolved').length;
  const avgRes       = resTimes.length > 0
    ? resTimes.reduce((a, b) => a + b, 0) / resTimes.length
    : 0;

  const metrics: Metrics = {
    totalDetected: total,
    autoResolved: resolved.length,
    humanEscalated: escalated.length,
    inProgress: inProgress.length,
    avgResolutionTimeSec: avgRes,
    autoResolutionRate: total > 0 ? Math.round((resolved.length / total) * 100) : 0,
    activeOnboardingUsers: 1247 + Math.floor(bugs.length * 0.8),
    onboardingSuccessRate: Math.max(72, 89.4 - escalated.length * 0.4),
    criticalOpen,
  };

  const activeFunctional = bugs.filter(b =>
    b.bugType !== 'product' &&
    ['detected', 'triaging', 'auto-resolving', 'escalated', 'human-review'].includes(b.status)
  );
  const steps = prevSteps.map(step => {
    const active = activeFunctional.filter(b => b.step === step.step).length;
    const health = Math.max(40, step.health - active * 3);
    return { ...step, activeBugs: active, health };
  });

  const activeProduct = bugs.filter(b =>
    b.bugType === 'product' &&
    ['detected', 'triaging', 'auto-resolving', 'escalated', 'human-review'].includes(b.status)
  );
  const areas = prevAreas.map(area => {
    const active = activeProduct.filter(b => b.productArea === area.area || b.step === area.area).length;
    const health = Math.max(40, area.health - active * 5);
    return { ...area, activeBugs: active, health };
  });

  return { metrics, steps, areas };
}

export default function Dashboard() {
  const { rules, upsertRule, deleteRule, resetToDefaults, triageBugDynamic } = useTriageRules();

  // ── Internal simulation state (ref — no re-renders on transitions) ────────
  const simBugsRef  = useRef<Bug[]>([]);
  const resTimesRef = useRef<number[]>([]);
  const seededRef   = useRef(false);

  // ── Display state (updated every 5 s) ────────────────────────────────────
  const [displayBugs, setDisplayBugs] = useState<Bug[]>([]);
  const [steps,   setSteps]   = useState<StepHealth[]>(ONBOARDING_STEPS);
  const [areas,   setAreas]   = useState<ProductAreaHealth[]>(PRODUCT_AREAS);
  const [metrics, setMetrics] = useState<Metrics>({
    totalDetected: 0, autoResolved: 0, humanEscalated: 0, inProgress: 0,
    avgResolutionTimeSec: 0, autoResolutionRate: 0,
    activeOnboardingUsers: 1247, onboardingSuccessRate: 89.4, criticalOpen: 0,
  });
  const stepsRef = useRef<StepHealth[]>(ONBOARDING_STEPS);
  const areasRef = useRef<ProductAreaHealth[]>(PRODUCT_AREAS);
  stepsRef.current = steps;
  areasRef.current = areas;

  const [running, setRunning] = useState(true);
  const [tab, setTab]         = useState<Tab>('live');

  // ── Push simulation snapshot to display ──────────────────────────────────
  const flushDisplay = useCallback(() => {
    const snapshot = [...simBugsRef.current];
    const { metrics: m, steps: s, areas: a } = computeDisplay(
      snapshot, resTimesRef.current, stepsRef.current, areasRef.current,
    );
    setDisplayBugs(snapshot);
    setMetrics(m);
    setSteps(s);
    setAreas(a);
  }, []);

  // ── Seed 5 bugs on first load ─────────────────────────────────────────────
  useEffect(() => {
    if (seededRef.current) return;
    seededRef.current = true;
    const initial = createInitialBugs(triageBugDynamic);
    simBugsRef.current = initial;
    flushDisplay();
  }, [triageBugDynamic, flushDisplay]);

  // ── Bug state machine (mutates ref only) ─────────────────────────────────
  const advanceBug = useCallback((id: string) => {
    const idx = simBugsRef.current.findIndex(b => b.id === id);
    if (idx === -1) return;

    const bug  = simBugsRef.current[idx];
    const next = getNextStatus(bug);
    if (next === bug.status) return;

    const updated: Bug = {
      ...bug,
      status: next,
      resolutionAttempts: bug.resolutionAttempts + 1,
      resolvedAt: next === 'resolved' ? new Date() : undefined,
    };

    if (next === 'resolved') {
      const ms = Date.now() - bug.timestamp.getTime();
      resTimesRef.current = [...resTimesRef.current.slice(-99), ms / 1000];
    }

    simBugsRef.current = [
      ...simBugsRef.current.slice(0, idx),
      updated,
      ...simBugsRef.current.slice(idx + 1),
    ];

    const isTerminal = ['resolved', 'human-review', 'failed'].includes(next);
    if (!isTerminal) {
      setTimeout(() => advanceBug(id), getStatusDelay(next));
    }
  }, []);

  // ── Spawn one new bug every 5 s ───────────────────────────────────────────
  useEffect(() => {
    if (!running) return;
    const spawn = () => {
      const bug = createBug(triageBugDynamic);
      simBugsRef.current = [...simBugsRef.current, bug];
      setTimeout(() => advanceBug(bug.id), getStatusDelay('detected'));
    };
    const interval = setInterval(spawn, DISPLAY_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [running, advanceBug, triageBugDynamic]);

  // ── Display ticker: refresh UI every 5 s ─────────────────────────────────
  useEffect(() => {
    if (!running) return;
    const ticker = setInterval(flushDisplay, DISPLAY_INTERVAL_MS);
    return () => clearInterval(ticker);
  }, [running, flushDisplay]);

  const criticalCount = displayBugs.filter(
    b => b.severity === 'critical' && b.status !== 'resolved'
  ).length;

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      {/* ── Top Bar ── */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-sm">D</div>
            <div>
              <h1 className="font-bold text-slate-900 text-sm leading-none">Deblock Bug Detection</h1>
              <p className="text-xs text-slate-400 mt-0.5">German Onboarding Flow · Automated Triage &amp; Resolution</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {criticalCount > 0 && (
              <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold px-3 py-1.5 rounded-full animate-pulse">
                🚨 {criticalCount} CRITICAL
              </div>
            )}
            <div className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${running ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
              <span className={`w-2 h-2 rounded-full ${running ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`} />
              {running ? 'LIVE' : 'PAUSED'}
            </div>
            <button
              onClick={() => setRunning(r => !r)}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium transition-colors border border-slate-200"
            >
              {running ? '⏸ Pause' : '▶ Resume'}
            </button>
            <button
              onClick={() => {
                simBugsRef.current = [];
                resTimesRef.current = [];
                seededRef.current = false;
                setDisplayBugs([]);
                setSteps(ONBOARDING_STEPS);
                setAreas(PRODUCT_AREAS);
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium transition-colors border border-slate-200"
            >
              🗑 Reset
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-screen-2xl mx-auto px-4 flex gap-1 pb-0">
          {(['live', 'triage'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`text-xs font-semibold px-4 py-2 border-b-2 transition-colors ${
                tab === t
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {t === 'live' ? '📡 Live Monitor' : '📋 Triage Rules'}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-4 py-4">
        {tab === 'live' && (
          <>
            {/* ── Three-column grid ── */}
            <div
              className="grid grid-cols-1 lg:grid-cols-[280px_1fr_300px] gap-4 mb-4"
              style={{ height: 'calc(100vh - 220px)' }}
            >
              {/* Left: Funnel Health + Product Health stacked */}
              <div className="flex flex-col gap-4 min-h-0">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 overflow-hidden flex flex-col flex-1 min-h-0">
                  <FunnelHealth steps={steps} />
                </div>
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 overflow-hidden flex flex-col flex-1 min-h-0">
                  <ProductHealth areas={areas} />
                </div>
              </div>

              {/* Centre: Bug Feed */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 overflow-hidden flex flex-col">
                <BugFeed bugs={displayBugs} />
              </div>

              {/* Right: Metrics */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 overflow-hidden flex flex-col">
                <MetricsPanel metrics={metrics} />
              </div>
            </div>

            {/* ── Escalation Queue ── */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <EscalationQueue bugs={displayBugs} />
            </div>
          </>
        )}

        {tab === 'triage' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <TriageMatrix
              rules={rules}
              onUpsert={upsertRule}
              onDelete={deleteRule}
              onReset={resetToDefaults}
            />
          </div>
        )}
      </main>
    </div>
  );
}
