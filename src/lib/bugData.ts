import { BugCategory, BugType, OnboardingStep, ProductAreaHealth, StepHealth } from './types';

// ---------------------------------------------------------------------------
// Onboarding Step Definitions (German market)
// ---------------------------------------------------------------------------
export const ONBOARDING_STEPS: StepHealth[] = [
  {
    step: 'email-registration',
    nameEN: 'Email Registration',
    nameDE: 'E-Mail Registrierung',
    health: 99,
    activeBugs: 0,
    completionRate: 97.2,
    icon: '📧',
  },
  {
    step: 'phone-verification',
    nameEN: 'Phone Verification',
    nameDE: 'Telefon-Verifizierung',
    health: 96,
    activeBugs: 1,
    completionRate: 94.1,
    icon: '📱',
  },
  {
    step: 'personal-info',
    nameEN: 'Personal Information',
    nameDE: 'Persönliche Angaben',
    health: 93,
    activeBugs: 2,
    completionRate: 91.8,
    icon: '👤',
  },
  {
    step: 'address-verification',
    nameEN: 'Address Verification',
    nameDE: 'Adressverifizierung',
    health: 88,
    activeBugs: 3,
    completionRate: 87.4,
    icon: '📍',
  },
  {
    step: 'document-upload',
    nameEN: 'Document Upload',
    nameDE: 'Dokument-Upload',
    health: 84,
    activeBugs: 4,
    completionRate: 83.2,
    icon: '📄',
  },
  {
    step: 'kyc-video-ident',
    nameEN: 'KYC / Video Ident',
    nameDE: 'KYC / VideoIdent',
    health: 79,
    activeBugs: 5,
    completionRate: 76.9,
    icon: '🎥',
  },
  {
    step: 'schufa-check',
    nameEN: 'Credit Check (SCHUFA)',
    nameDE: 'SCHUFA-Bonitätsprüfung',
    health: 91,
    activeBugs: 2,
    completionRate: 89.5,
    icon: '💳',
  },
  {
    step: 'gdpr-consent',
    nameEN: 'Privacy Consent (DSGVO)',
    nameDE: 'DSGVO-Einwilligung',
    health: 98,
    activeBugs: 0,
    completionRate: 98.1,
    icon: '🔒',
  },
  {
    step: 'iban-setup',
    nameEN: 'Bank Account Setup (IBAN)',
    nameDE: 'IBAN-Einrichtung',
    health: 95,
    activeBugs: 1,
    completionRate: 93.7,
    icon: '🏦',
  },
  {
    step: 'account-activation',
    nameEN: 'Account Activation',
    nameDE: 'Kontoaktivierung',
    health: 97,
    activeBugs: 0,
    completionRate: 96.4,
    icon: '✅',
  },
];

// ---------------------------------------------------------------------------
// Product Area Definitions
// ---------------------------------------------------------------------------
export const PRODUCT_AREAS: ProductAreaHealth[] = [
  {
    area: 'mobile-app',
    name: 'Mobile App (iOS / Android)',
    health: 94,
    activeBugs: 0,
    icon: '📱',
  },
  {
    area: 'payment-processing',
    name: 'Payment Processing',
    health: 97,
    activeBugs: 0,
    icon: '💳',
  },
  {
    area: 'api-gateway',
    name: 'API Gateway',
    health: 89,
    activeBugs: 0,
    icon: '🔌',
  },
  {
    area: 'vendor-integrations',
    name: 'Vendor Integrations',
    health: 76,
    activeBugs: 0,
    icon: '🔗',
    vendor: 'IDnow / SCHUFA / Twilio',
  },
  {
    area: 'web-app',
    name: 'Web Application',
    health: 95,
    activeBugs: 0,
    icon: '🌐',
  },
  {
    area: 'data-pipeline',
    name: 'Data Pipeline',
    health: 91,
    activeBugs: 0,
    icon: '🔄',
  },
];

// ---------------------------------------------------------------------------
// Bug template pool
// ---------------------------------------------------------------------------
interface BugTemplate {
  category: string;
  step: string;
  bugType: BugType;
  productArea?: string;
  vendor?: string;
  messageEN: string;
  messageDE: string;
  details: Record<string, string | number | boolean | string[]>;
}

// ── Functional (onboarding flow) bugs ─────────────────────────────────────

export const FUNCTIONAL_BUG_TEMPLATES: BugTemplate[] = [
  // --- Auto-resolvable ---
  {
    category: 'form-validation',
    step: 'personal-info',
    bugType: 'functional',
    messageEN: 'Date of birth field rejects valid German format DD.MM.YYYY',
    messageDE: 'Datumsfeld akzeptiert gültiges Format TT.MM.JJJJ nicht',
    details: { field: 'date_of_birth', expected_format: 'DD.MM.YYYY', received: 'ISO8601' },
  },
  {
    category: 'form-validation',
    step: 'address-verification',
    bugType: 'functional',
    messageEN: 'Postal code (PLZ) field allows non-German 5-digit format',
    messageDE: 'PLZ-Feld lässt ungültige Postleitzahl zu',
    details: { field: 'postal_code', validation: 'DE_PLZ_REGEX', failed_value: '1234' },
  },
  {
    category: 'api-timeout',
    step: 'kyc-video-ident',
    bugType: 'functional',
    messageEN: 'IDnow VideoIdent API response timeout after 30s',
    messageDE: 'IDnow VideoIdent API Zeitüberschreitung nach 30s',
    details: { endpoint: '/api/kyc/idnow/session', timeout_ms: 30000, http_status: 504 },
  },
  {
    category: 'api-timeout',
    step: 'schufa-check',
    bugType: 'functional',
    messageEN: 'SCHUFA REST API latency spike — p99 at 8.2s',
    messageDE: 'SCHUFA REST API Latenzstoß — p99 bei 8,2s',
    details: { endpoint: '/api/schufa/query', p99_ms: 8200, sla_ms: 5000 },
  },
  {
    category: 'session-expired',
    step: 'document-upload',
    bugType: 'functional',
    messageEN: 'JWT token expired mid-upload; user loses progress',
    messageDE: 'JWT-Token während des Uploads abgelaufen; Fortschritt verloren',
    details: { token_age_min: 31, session_timeout_min: 30, step_progress: '60%' },
  },
  {
    category: 'iban-validation-fail',
    step: 'iban-setup',
    bugType: 'functional',
    messageEN: 'IBAN checksum fails for valid Sparkasse account',
    messageDE: 'IBAN-Prüfsumme schlägt für gültiges Sparkasse-Konto fehl',
    details: { bank: 'Sparkasse', bic: 'SSKMDEMMXXX', iban_length: 22, error: 'MOD97_FAIL' },
  },
  {
    category: 'translation-missing',
    step: 'gdpr-consent',
    bugType: 'functional',
    messageEN: "Missing DE translation for key 'consent.marketing_third_party'",
    messageDE: 'Fehlende DE-Übersetzung für Schlüssel consent.marketing_third_party',
    details: { i18n_key: 'consent.marketing_third_party', fallback: 'en-GB', screen: 'GdprConsentScreen' },
  },
  {
    category: 'gdpr-consent-missing',
    step: 'gdpr-consent',
    bugType: 'functional',
    messageEN: 'GDPR consent flags not persisted after iOS app backgrounding',
    messageDE: 'DSGVO-Einwilligungsflags nach iOS-App-Hintergrundlegung nicht gespeichert',
    details: { platform: 'iOS', os_version: '17.4', flags_lost: ['marketing', 'analytics'] },
  },
  {
    category: 'rate-limit-exceeded',
    step: 'phone-verification',
    bugType: 'functional',
    messageEN: 'SMS OTP rate limit hit — 10 requests/min from single IP',
    messageDE: 'SMS-OTP-Ratenlimit erreicht — 10 Anfragen/Min. von einer IP',
    details: { ip: '185.220.x.x', requests_per_min: 10, limit: 5, sms_provider: 'Twilio' },
  },
  {
    category: 'network-error',
    step: 'document-upload',
    bugType: 'functional',
    messageEN: 'WebSocket disconnection during live liveness check',
    messageDE: 'WebSocket-Trennung während Live-Liveness-Check',
    details: { ws_code: 1006, duration_connected_sec: 14, liveness_progress: '40%' },
  },
  // --- Semi-auto ---
  {
    category: 'document-upload-fail',
    step: 'document-upload',
    bugType: 'functional',
    messageEN: 'Personalausweis upload fails — HEIC image format unsupported',
    messageDE: 'Personalausweis-Upload schlägt fehl — HEIC-Bildformat nicht unterstützt',
    details: { file_format: 'HEIC', supported: 'JPEG,PNG,PDF', file_size_kb: 4200 },
  },
  {
    category: 'address-not-found',
    step: 'address-verification',
    bugType: 'functional',
    messageEN: 'Street "Hauptstraße" with PLZ 10115 returns no match in Deutsche Post DB',
    messageDE: 'Straße "Hauptstraße" mit PLZ 10115 nicht in Deutsche Post-Datenbank',
    details: { street: 'Hauptstraße', plz: '10115', city: 'Berlin', db_version: '2024-Q1' },
  },
  // --- Human required ---
  {
    category: 'aml-flag',
    step: 'kyc-video-ident',
    bugType: 'functional',
    messageEN: 'PEP/Sanctions list match: user name matches OFAC SDN entry',
    messageDE: 'PEP/Sanktionslisten-Treffer: Name stimmt mit OFAC SDN überein',
    details: { match_score: 0.91, list: 'OFAC_SDN', action_required: 'FREEZE_AND_REVIEW' },
  },
  {
    category: 'kyc-provider-outage',
    step: 'kyc-video-ident',
    bugType: 'functional',
    messageEN: 'IDnow platform reports P1 incident — all VideoIdent sessions queued',
    messageDE: 'IDnow-Statusseite meldet P1-Vorfall — alle VideoIdent-Sitzungen in Warteschlange',
    details: { provider: 'IDnow', incident_id: 'INC-2024-DE-0491', affected_region: 'EU-WEST' },
  },
  {
    category: 'schufa-mismatch',
    step: 'schufa-check',
    bugType: 'functional',
    messageEN: 'SCHUFA address differs from submitted address by 2 fields',
    messageDE: 'SCHUFA-Adresse weicht in 2 Feldern von angegebener Adresse ab',
    details: { fields_mismatched: ['street_number', 'city'], schufa_record_age_months: 14 },
  },
  {
    category: 'video-ident-fail',
    step: 'kyc-video-ident',
    bugType: 'functional',
    messageEN: 'Face-match confidence 61% — below 85% acceptance threshold',
    messageDE: 'Gesichtserkennung 61% — unterhalb der 85%-Akzeptanzschwelle',
    details: { confidence: 0.61, threshold: 0.85, attempt: 2, document: 'DE_PERSONALAUSWEIS' },
  },
  {
    category: 'duplicate-user',
    step: 'personal-info',
    bugType: 'functional',
    messageEN: 'Duplicate PII detected — same DOB + name hash exists in system',
    messageDE: 'Doppelte PII erkannt — gleicher Geburtstag + Name-Hash bereits vorhanden',
    details: { matching_fields: ['dob', 'name_hash', 'phone'], existing_account_age_days: 42 },
  },
  {
    category: 'bafin-compliance-block',
    step: 'account-activation',
    bugType: 'functional',
    messageEN: "BaFin §25h KWG check returned 'high_risk' — account creation blocked",
    messageDE: 'BaFin §25h KWG Prüfung ergab "Hochrisiko" — Kontoeröffnung gesperrt',
    details: { regulation: 'KWG §25h', risk_score: 'HIGH', bafin_reference: 'BF-2024-DE-772' },
  },
];

// ── Product bugs ───────────────────────────────────────────────────────────

export const PRODUCT_BUG_TEMPLATES: BugTemplate[] = [
  // --- Regression ---
  {
    category: 'regression-failure',
    step: 'mobile-app',
    bugType: 'product',
    productArea: 'mobile-app',
    messageEN: 'Automated regression suite: onboarding flow crashes on Android 14 after v2.4.1 deploy',
    messageDE: 'Regressionssuite: Onboarding-Flow stürzt auf Android 14 nach v2.4.1-Deploy ab',
    details: { suite: 'onboarding_e2e', failed_tests: 3, platform: 'Android 14', build: 'v2.4.1' },
  },
  {
    category: 'regression-failure',
    step: 'web-app',
    bugType: 'product',
    productArea: 'web-app',
    messageEN: 'Regression: document upload step returns HTTP 500 after latest backend merge',
    messageDE: 'Regression: Dokument-Upload gibt HTTP 500 nach letztem Backend-Merge zurück',
    details: { route: '/onboarding/document-upload', http_status: 500, pr: '#2847', triggered_by: 'CI' },
  },
  {
    category: 'ui-regression',
    step: 'web-app',
    bugType: 'product',
    productArea: 'web-app',
    messageEN: 'Visual regression: IBAN input field overflows container on Firefox 124',
    messageDE: 'Visuelle Regression: IBAN-Eingabefeld überläuft Container in Firefox 124',
    details: { component: 'IbanInputField', browser: 'Firefox 124', snapshot_diff: '34px overflow', tool: 'Percy' },
  },
  {
    category: 'ui-regression',
    step: 'mobile-app',
    bugType: 'product',
    productArea: 'mobile-app',
    messageEN: 'Regression: progress bar missing on KYC step after iOS 17.4 SDK update',
    messageDE: 'Regression: Fortschrittsbalken auf KYC-Schritt nach iOS 17.4 SDK-Update fehlt',
    details: { component: 'OnboardingProgressBar', platform: 'iOS 17.4', sdk_version: '17.4.0', jira: 'MOB-1143' },
  },
  // --- Vendor ---
  {
    category: 'vendor-api-change',
    step: 'vendor-integrations',
    bugType: 'product',
    productArea: 'vendor-integrations',
    vendor: 'IDnow',
    messageEN: 'IDnow breaking change: /session/create response schema changed without notice',
    messageDE: 'IDnow: Breaking Change — /session/create Antwortschema ohne Vorankündigung geändert',
    details: { vendor: 'IDnow', endpoint: '/v4/session/create', removed_field: 'session_token_v3', migration: 'NONE_PROVIDED' },
  },
  {
    category: 'vendor-api-change',
    step: 'vendor-integrations',
    bugType: 'product',
    productArea: 'vendor-integrations',
    vendor: 'Twilio',
    messageEN: 'Twilio deprecation: SMS delivery receipts webhook format changed in EU region',
    messageDE: 'Twilio: SMS-Webhook-Format in EU-Region veraltet und geändert',
    details: { vendor: 'Twilio', region: 'EU-WEST-1', change_type: 'webhook_format', migration_deadline: '2024-06-01' },
  },
  {
    category: 'third-party-outage',
    step: 'vendor-integrations',
    bugType: 'product',
    productArea: 'vendor-integrations',
    vendor: 'SCHUFA',
    messageEN: 'SCHUFA B2B portal degraded — batch credit queries returning stale data',
    messageDE: 'SCHUFA B2B-Portal beeinträchtigt — Massen-Bonitätsabfragen liefern veraltete Daten',
    details: { vendor: 'SCHUFA', service: 'B2B_BATCH_API', impact: 'STALE_DATA', sla_breach: true },
  },
  {
    category: 'third-party-outage',
    step: 'vendor-integrations',
    bugType: 'product',
    productArea: 'vendor-integrations',
    vendor: 'Stripe',
    messageEN: 'Stripe webhook delivery failing — payment confirmation events dropped in EU region',
    messageDE: 'Stripe Webhook-Zustellung fehlgeschlagen — Zahlungsbestätigungs-Events in EU verloren',
    details: { vendor: 'Stripe', region: 'eu-west-1', events_dropped: 143, incident_url: 'status.stripe.com' },
  },
  // --- Performance ---
  {
    category: 'performance-degradation',
    step: 'api-gateway',
    bugType: 'product',
    productArea: 'api-gateway',
    messageEN: 'API Gateway p95 latency degraded to 4.8s — SLA threshold is 2s',
    messageDE: 'API Gateway p95-Latenz auf 4,8s gestiegen — SLA-Schwellenwert bei 2s',
    details: { metric: 'p95_latency_ms', current: 4800, sla: 2000, region: 'eu-central-1', alert: 'PagerDuty' },
  },
  {
    category: 'performance-degradation',
    step: 'data-pipeline',
    bugType: 'product',
    productArea: 'data-pipeline',
    messageEN: 'User event pipeline lag at 18 min — real-time analytics delayed',
    messageDE: 'User-Event-Pipeline-Verzögerung bei 18 Min. — Echtzeit-Analytik verzögert',
    details: { pipeline: 'user_events_kafka', lag_minutes: 18, normal_lag_seconds: 30, consumer_group: 'analytics_v2' },
  },
  // --- Mobile crash ---
  {
    category: 'mobile-crash',
    step: 'mobile-app',
    bugType: 'product',
    productArea: 'mobile-app',
    messageEN: 'iOS crash: null pointer exception in VideoIdentViewController on session resume',
    messageDE: 'iOS-Absturz: Null-Pointer-Exception in VideoIdentViewController bei Session-Wiederherstellung',
    details: { crash_rate: '2.3%', affected_version: '2.4.0', os: 'iOS 17.x', sentry_id: 'SENT-8821' },
  },
  // --- Payment ---
  {
    category: 'payment-processing-error',
    step: 'payment-processing',
    bugType: 'product',
    productArea: 'payment-processing',
    messageEN: 'SEPA direct debit mandate creation failing for new BIC format (ISO 20022)',
    messageDE: 'SEPA-Lastschriftmandat-Erstellung schlägt für neues BIC-Format (ISO 20022) fehl',
    details: { scheme: 'SEPA_DD', error: 'INVALID_BIC_FORMAT', iso_standard: '20022', affected_banks: 14 },
  },
  // --- Data sync ---
  {
    category: 'data-sync-failure',
    step: 'data-pipeline',
    bugType: 'product',
    productArea: 'data-pipeline',
    messageEN: 'KYC approval status not syncing to CRM — 37 records stuck in pending state',
    messageDE: 'KYC-Genehmigungsstatus synchronisiert nicht in CRM — 37 Datensätze in Wartezustand',
    details: { records_affected: 37, source: 'kyc_service', target: 'salesforce_crm', last_sync: '4h ago' },
  },
];

export const BUG_TEMPLATES = [...FUNCTIONAL_BUG_TEMPLATES, ...PRODUCT_BUG_TEMPLATES];

export function getRandomFunctionalTemplate() {
  const weights = FUNCTIONAL_BUG_TEMPLATES.map((_, i) => (i < 10 ? 3 : i < 12 ? 2 : 1));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < FUNCTIONAL_BUG_TEMPLATES.length; i++) {
    r -= weights[i];
    if (r <= 0) return FUNCTIONAL_BUG_TEMPLATES[i];
  }
  return FUNCTIONAL_BUG_TEMPLATES[0];
}

export function getRandomProductTemplate() {
  const idx = Math.floor(Math.random() * PRODUCT_BUG_TEMPLATES.length);
  return PRODUCT_BUG_TEMPLATES[idx];
}

export function getRandomBugTemplate() {
  // ~60% functional, ~40% product
  return Math.random() < 0.6
    ? getRandomFunctionalTemplate()
    : getRandomProductTemplate();
}

export function generateUserId(): string {
  return `DE_${Math.floor(1000 + Math.random() * 9000)}`;
}
