export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type BugStatus =
  | 'detected'
  | 'triaging'
  | 'auto-resolving'
  | 'resolved'
  | 'escalated'
  | 'human-review'
  | 'failed';

export type ResolutionType = 'auto' | 'human' | 'semi-auto';

export type BugType = 'functional' | 'product';

export type OnboardingStep =
  | 'email-registration'
  | 'phone-verification'
  | 'personal-info'
  | 'address-verification'
  | 'document-upload'
  | 'kyc-video-ident'
  | 'schufa-check'
  | 'gdpr-consent'
  | 'iban-setup'
  | 'account-activation';

export type BugCategory =
  | 'form-validation'
  | 'api-timeout'
  | 'session-expired'
  | 'document-upload-fail'
  | 'kyc-provider-outage'
  | 'aml-flag'
  | 'schufa-mismatch'
  | 'gdpr-consent-missing'
  | 'iban-validation-fail'
  | 'video-ident-fail'
  | 'address-not-found'
  | 'duplicate-user'
  | 'rate-limit-exceeded'
  | 'translation-missing'
  | 'network-error'
  | 'bafin-compliance-block';

export type EscalationTeam =
  | 'engineering'
  | 'compliance'
  | 'identity-ops'
  | 'customer-support'
  | 'legal';

export interface Bug {
  id: string;
  timestamp: Date;
  step: string; // OnboardingStep for functional bugs; productArea for product bugs
  bugType: BugType;
  category: string;
  severity: Severity;
  status: BugStatus;
  resolutionType: ResolutionType;
  message: string;
  messageDE: string;
  userId: string;
  details: Record<string, string | number | boolean | string[]>;
  resolutionAttempts: number;
  resolvedAt?: Date;
  assignedTeam?: EscalationTeam;
  autoResolutionAction?: string;
  escalationReason?: string;
  ttl?: number;
  productArea?: string;
}

export interface StepHealth {
  step: OnboardingStep;
  nameEN: string;
  nameDE: string;
  health: number;
  activeBugs: number;
  completionRate: number;
  icon: string;
}

export interface ProductAreaHealth {
  area: string;
  name: string;
  health: number;
  activeBugs: number;
  icon: string;
  vendor?: string;
}

export interface TriageRule {
  category: string;
  severity: Severity;
  resolutionType: ResolutionType;
  assignedTeam?: EscalationTeam;
  autoAction?: string;
  autoResolutionTime: number;
  escalationReason?: string;
}

export interface Metrics {
  totalDetected: number;
  autoResolved: number;
  humanEscalated: number;
  inProgress: number;
  avgResolutionTimeSec: number;
  autoResolutionRate: number;
  activeOnboardingUsers: number;
  onboardingSuccessRate: number;
  criticalOpen: number;
}
