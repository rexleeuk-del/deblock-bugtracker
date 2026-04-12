import { EscalationTeam, ResolutionType, Severity, TriageRule } from './types';

// ---------------------------------------------------------------------------
// Triage Rule Matrix — functional (onboarding) bugs
// ---------------------------------------------------------------------------
export const TRIAGE_RULES: Record<string, TriageRule> = {
  // ── Functional ────────────────────────────────────────────────────────────
  'form-validation': {
    category: 'form-validation',
    severity: 'low',
    resolutionType: 'auto',
    autoAction: 'Clear field state → re-validate with corrected schema → re-render form',
    autoResolutionTime: 3,
  },
  'api-timeout': {
    category: 'api-timeout',
    severity: 'medium',
    resolutionType: 'auto',
    autoAction: 'Exponential back-off retry (3× max) → circuit-breaker open if all fail',
    autoResolutionTime: 12,
  },
  'session-expired': {
    category: 'session-expired',
    severity: 'low',
    resolutionType: 'auto',
    autoAction: 'Refresh JWT via silent token exchange → restore last good state',
    autoResolutionTime: 4,
  },
  'document-upload-fail': {
    category: 'document-upload-fail',
    severity: 'medium',
    resolutionType: 'semi-auto',
    assignedTeam: 'identity-ops',
    autoAction: 'Retry upload × 2 → if still failing, route to Identity Ops for manual ingestion',
    autoResolutionTime: 20,
    escalationReason: 'Repeated upload failure may indicate corrupted file or unsupported format',
  },
  'kyc-provider-outage': {
    category: 'kyc-provider-outage',
    severity: 'critical',
    resolutionType: 'human',
    assignedTeam: 'identity-ops',
    autoResolutionTime: 0,
    escalationReason: 'KYC provider (IDnow / WebID) unavailable — manual VideoIdent fallback required',
  },
  'aml-flag': {
    category: 'aml-flag',
    severity: 'critical',
    resolutionType: 'human',
    assignedTeam: 'compliance',
    autoResolutionTime: 0,
    escalationReason: 'AML/CFT alert triggered — BaFin-regulated review mandatory before account creation',
  },
  'schufa-mismatch': {
    category: 'schufa-mismatch',
    severity: 'high',
    resolutionType: 'human',
    assignedTeam: 'identity-ops',
    autoResolutionTime: 0,
    escalationReason: 'SCHUFA data does not match submitted personal info — manual reconciliation needed',
  },
  'gdpr-consent-missing': {
    category: 'gdpr-consent-missing',
    severity: 'high',
    resolutionType: 'auto',
    autoAction: 'Re-present GDPR consent modal with explicit opt-in checkboxes → block progression until confirmed',
    autoResolutionTime: 5,
  },
  'iban-validation-fail': {
    category: 'iban-validation-fail',
    severity: 'low',
    resolutionType: 'auto',
    autoAction: 'Run IBAN checksum correction (MOD-97) → highlight field with corrected hint → allow re-entry',
    autoResolutionTime: 4,
  },
  'video-ident-fail': {
    category: 'video-ident-fail',
    severity: 'high',
    resolutionType: 'human',
    assignedTeam: 'identity-ops',
    autoResolutionTime: 0,
    escalationReason: 'VideoIdent session failed or face-match score below 85% threshold — manual ID review required',
  },
  'address-not-found': {
    category: 'address-not-found',
    severity: 'medium',
    resolutionType: 'semi-auto',
    assignedTeam: 'customer-support',
    autoAction: 'Run fuzzy address match against Deutsche Post PLZ database → suggest top-3 alternatives',
    autoResolutionTime: 8,
    escalationReason: 'No valid German postal address found after fuzzy match',
  },
  'duplicate-user': {
    category: 'duplicate-user',
    severity: 'high',
    resolutionType: 'human',
    assignedTeam: 'compliance',
    autoResolutionTime: 0,
    escalationReason: 'Duplicate PII detected — potential re-registration or identity conflict; compliance review required',
  },
  'rate-limit-exceeded': {
    category: 'rate-limit-exceeded',
    severity: 'medium',
    resolutionType: 'auto',
    autoAction: 'Queue request in backpressure buffer → process at reduced rate → notify user of brief delay',
    autoResolutionTime: 15,
  },
  'translation-missing': {
    category: 'translation-missing',
    severity: 'low',
    resolutionType: 'auto',
    autoAction: 'Fall back to EN-GB locale → log missing key to i18n backlog → schedule DE translation sprint',
    autoResolutionTime: 2,
  },
  'network-error': {
    category: 'network-error',
    severity: 'medium',
    resolutionType: 'auto',
    autoAction: 'Detect offline state via navigator.onLine → show "Reconnecting…" UI → auto-resume on reconnect',
    autoResolutionTime: 10,
  },
  'bafin-compliance-block': {
    category: 'bafin-compliance-block',
    severity: 'critical',
    resolutionType: 'human',
    assignedTeam: 'legal',
    autoResolutionTime: 0,
    escalationReason: 'BaFin regulatory check returned non-compliant flag — legal team must review before proceeding',
  },

  // ── Product bugs ──────────────────────────────────────────────────────────
  'regression-failure': {
    category: 'regression-failure',
    severity: 'high',
    resolutionType: 'semi-auto',
    assignedTeam: 'engineering',
    autoAction: 'Block merge → run full regression suite → create fix ticket → notify tech lead',
    autoResolutionTime: 30,
    escalationReason: 'Automated regression caught a breaking change — requires engineering review before release',
  },
  'ui-regression': {
    category: 'ui-regression',
    severity: 'medium',
    resolutionType: 'semi-auto',
    assignedTeam: 'engineering',
    autoAction: 'Capture visual snapshot diff → open regression ticket → notify frontend team via Slack',
    autoResolutionTime: 20,
    escalationReason: 'Visual or functional UI regression detected in automated snapshot comparison',
  },
  'vendor-api-change': {
    category: 'vendor-api-change',
    severity: 'high',
    resolutionType: 'human',
    assignedTeam: 'engineering',
    autoResolutionTime: 0,
    escalationReason: 'Vendor broke API contract without notice — requires direct vendor engagement and emergency patch',
  },
  'third-party-outage': {
    category: 'third-party-outage',
    severity: 'high',
    resolutionType: 'human',
    assignedTeam: 'engineering',
    autoResolutionTime: 0,
    escalationReason: 'External dependency down — activate fallback/degraded mode and escalate via vendor SLA process',
  },
  'performance-degradation': {
    category: 'performance-degradation',
    severity: 'high',
    resolutionType: 'semi-auto',
    assignedTeam: 'engineering',
    autoAction: 'Profile hotspots → analyse DB query plans → scale affected service → page on-call if SLA breached',
    autoResolutionTime: 25,
    escalationReason: 'Latency or throughput outside SLA — may need capacity scaling or query optimisation',
  },
  'mobile-crash': {
    category: 'mobile-crash',
    severity: 'critical',
    resolutionType: 'human',
    assignedTeam: 'engineering',
    autoResolutionTime: 0,
    escalationReason: 'Production crash affects live users — hotfix release and app store review cycle required',
  },
  'payment-processing-error': {
    category: 'payment-processing-error',
    severity: 'critical',
    resolutionType: 'human',
    assignedTeam: 'compliance',
    autoResolutionTime: 0,
    escalationReason: 'Payment failure — financial compliance review and PCI DSS incident logging required',
  },
  'data-sync-failure': {
    category: 'data-sync-failure',
    severity: 'medium',
    resolutionType: 'semi-auto',
    assignedTeam: 'engineering',
    autoAction: 'Retry sync job → validate data integrity checksums → alert on-call engineer if backlog grows',
    autoResolutionTime: 18,
    escalationReason: 'Records stuck in pending state — data integrity risk if not resolved promptly',
  },
};

export function triageBug(
  category: string,
  dynamicRules?: Record<string, TriageRule>,
): TriageRule {
  const map = dynamicRules ?? TRIAGE_RULES;
  return (
    map[category] ?? {
      category,
      severity: 'medium',
      resolutionType: 'human',
      autoResolutionTime: 0,
      escalationReason: 'No triage rule defined — escalated for manual review',
    }
  );
}

export function getSeverityWeight(s: Severity): number {
  return { critical: 4, high: 3, medium: 2, low: 1 }[s];
}

export function getTeamLabel(team: EscalationTeam): string {
  const labels: Record<EscalationTeam, string> = {
    engineering: 'Engineering On-Call',
    compliance: 'Compliance & AML Team',
    'identity-ops': 'Identity Operations',
    'customer-support': 'Customer Support DE',
    legal: 'Legal & Regulatory',
  };
  return labels[team];
}

export function getResolutionLabel(r: ResolutionType): string {
  return {
    auto: 'Auto-Resolve',
    human: 'Human Required',
    'semi-auto': 'Semi-Auto',
  }[r];
}
