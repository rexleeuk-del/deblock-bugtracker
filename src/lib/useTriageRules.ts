'use client';
import { useState, useEffect } from 'react';
import { TRIAGE_RULES } from './triageEngine';
import { TriageRule } from './types';

export type RulesMap = Record<string, TriageRule>;

const STORAGE_KEY = 'deblock:triage-rules-v1';

export function useTriageRules() {
  // Always initialise with defaults so SSR and first client render match.
  // localStorage is loaded in a useEffect (client-only) to avoid hydration mismatches.
  const [rules, setRules] = useState<RulesMap>({ ...TRIAGE_RULES });
  const [hydrated, setHydrated] = useState(false);

  // Load persisted rules after first client render
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setRules(JSON.parse(stored));
    } catch {
      // corrupt storage — stay with defaults
    }
    setHydrated(true);
  }, []);

  // Persist on every change, but only after hydration to avoid overwriting
  // a valid stored value with the default during the first render cycle.
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
    } catch {
      // storage unavailable — silently continue
    }
  }, [rules, hydrated]);

  const upsertRule = (rule: TriageRule) => {
    setRules(prev => ({ ...prev, [rule.category]: rule }));
  };

  const deleteRule = (category: string) => {
    setRules(prev => {
      const next = { ...prev };
      delete next[category];
      return next;
    });
  };

  const resetToDefaults = () => {
    setRules({ ...TRIAGE_RULES });
  };

  /** Look up a rule by category; falls back to a safe default if not found */
  const triageBugDynamic = (category: string): TriageRule => {
    return rules[category] ?? {
      category,
      severity: 'medium',
      resolutionType: 'human',
      autoResolutionTime: 0,
      escalationReason: 'No triage rule defined — escalated for manual review',
    };
  };

  return { rules, upsertRule, deleteRule, resetToDefaults, triageBugDynamic };
}
