import { Bug, BugStatus, BugType, TriageRule } from './types';
import {
  getRandomBugTemplate,
  getRandomFunctionalTemplate,
  getRandomProductTemplate,
  generateUserId,
  FUNCTIONAL_BUG_TEMPLATES,
  PRODUCT_BUG_TEMPLATES,
} from './bugData';
import { triageBug } from './triageEngine';

let bugCounter = 1000;

function buildBug(
  template: ReturnType<typeof getRandomBugTemplate>,
  rule: TriageRule,
  statusOverride?: BugStatus,
): Bug {
  const id = `BUG-${++bugCounter}`;
  const status = statusOverride ?? 'detected';
  return {
    id,
    timestamp: new Date(),
    step: template.step,
    bugType: (template.bugType ?? 'functional') as BugType,
    category: template.category,
    severity: rule.severity,
    status,
    resolutionType: rule.resolutionType,
    message: template.messageEN,
    messageDE: template.messageDE,
    userId: generateUserId(),
    details: template.details,
    resolutionAttempts: statusOverride ? 1 : 0,
    resolvedAt: statusOverride === 'resolved' ? new Date() : undefined,
    assignedTeam: rule.assignedTeam,
    autoResolutionAction: rule.autoAction,
    escalationReason: rule.escalationReason,
    ttl: rule.autoResolutionTime > 0 ? rule.autoResolutionTime * 1000 : undefined,
    productArea: template.productArea,
  };
}

export function createBug(
  triageFn?: (category: string) => TriageRule,
): Bug {
  const template = getRandomBugTemplate();
  const rule = triageFn ? triageFn(template.category) : triageBug(template.category);
  return buildBug(template, rule);
}

/** Generate pre-seeded bugs shown on first load — all auto-resolving so the
 *  feed looks active but calm. Escalations only appear after live spawning begins. */
export function createInitialBugs(
  triageFn?: (category: string) => TriageRule,
): Bug[] {
  const resolve = (cat: string) =>
    triageFn ? triageFn(cat) : triageBug(cat);

  // 7 seeds — all from auto / semi-auto categories, all shown mid-resolution
  const seeds: Array<{ templateIdx: number; pool: 'functional' | 'product' }> = [
    { templateIdx: 2,  pool: 'functional' }, // api-timeout — medium, auto
    { templateIdx: 0,  pool: 'functional' }, // form-validation — low, auto
    { templateIdx: 4,  pool: 'functional' }, // session-expired — low, auto
    { templateIdx: 8,  pool: 'functional' }, // rate-limit-exceeded — medium, auto
    { templateIdx: 9,  pool: 'functional' }, // network-error — medium, auto
    { templateIdx: 0,  pool: 'product'    }, // regression-failure — high, semi-auto
    { templateIdx: 8,  pool: 'product'    }, // performance-degradation — high, semi-auto
  ];

  return seeds.map(({ templateIdx, pool }, i) => {
    const pool_ = pool === 'functional' ? FUNCTIONAL_BUG_TEMPLATES : PRODUCT_BUG_TEMPLATES;
    const template = pool_[Math.min(templateIdx, pool_.length - 1)];
    const rule = resolve(template.category);
    const bug = buildBug(template, rule, 'auto-resolving');
    // Stagger timestamps so they don't all show "0s ago"
    bug.timestamp = new Date(Date.now() - (i + 1) * 12000);
    return bug;
  });
}

export function getNextStatus(bug: Bug): BugStatus {
  switch (bug.status) {
    case 'detected':
      return 'triaging';
    case 'triaging':
      if (bug.resolutionType === 'human') return 'escalated';
      return 'auto-resolving';
    case 'auto-resolving':
      if (bug.resolutionType === 'semi-auto' && bug.resolutionAttempts >= 2) return 'escalated';
      return 'resolved';
    case 'escalated':
      return 'human-review';
    default:
      return bug.status;
  }
}

export function getStatusDelay(status: BugStatus): number {
  const delays: Record<BugStatus, number> = {
    detected: 1200,
    triaging: 800,
    'auto-resolving': 3000 + Math.random() * 5000,
    escalated: 0,
    'human-review': 0,
    resolved: 0,
    failed: 0,
  };
  return delays[status] ?? 1000;
}
