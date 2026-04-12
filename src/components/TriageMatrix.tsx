'use client';
import { useState } from 'react';
import { EscalationTeam, ResolutionType, Severity, TriageRule } from '@/lib/types';
import { RulesMap } from '@/lib/useTriageRules';
import { TRIAGE_RULES } from '@/lib/triageEngine';
import SeverityBadge from './SeverityBadge';

// ── Styles & labels ──────────────────────────────────────────────────────────

const RESOLUTION_STYLES: Record<ResolutionType, string> = {
  auto:        'bg-green-100 text-green-700 border border-green-200',
  'semi-auto': 'bg-amber-100 text-amber-700 border border-amber-200',
  human:       'bg-red-100 text-red-700 border border-red-200',
};

const RESOLUTION_LABEL: Record<ResolutionType, string> = {
  auto:        '⚡ Auto',
  'semi-auto': '⚙️ Semi',
  human:       '👤 Human',
};

const SEVERITY_OPTIONS: Severity[]       = ['critical', 'high', 'medium', 'low'];
const RESOLUTION_OPTIONS: ResolutionType[] = ['auto', 'semi-auto', 'human'];
const TEAM_OPTIONS: EscalationTeam[]     = ['engineering', 'compliance', 'identity-ops', 'customer-support', 'legal'];

function catLabel(cat: string) {
  return cat.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
}

// ── Empty rule factory ───────────────────────────────────────────────────────

function emptyRule(): TriageRule {
  return {
    category: '',
    severity: 'medium',
    resolutionType: 'human',
    assignedTeam: undefined,
    autoAction: '',
    autoResolutionTime: 0,
    escalationReason: '',
  };
}

// ── Edit Modal ───────────────────────────────────────────────────────────────

interface ModalProps {
  rule: TriageRule;
  isNew: boolean;
  existingCategories: string[];
  onSave: (rule: TriageRule) => void;
  onClose: () => void;
}

function RuleModal({ rule: initial, isNew, existingCategories, onSave, onClose }: ModalProps) {
  const [draft, setDraft] = useState<TriageRule>({ ...initial });
  const [error, setError] = useState('');

  const set = <K extends keyof TriageRule>(k: K, v: TriageRule[K]) =>
    setDraft(prev => ({ ...prev, [k]: v }));

  const handleSave = () => {
    if (!draft.category.trim()) { setError('Category name is required.'); return; }
    if (isNew && existingCategories.includes(draft.category.trim())) {
      setError(`A rule for "${draft.category}" already exists.`); return;
    }
    if (draft.resolutionType !== 'human' && !draft.autoAction?.trim()) {
      setError('Auto / Semi-Auto rules require an Auto Action description.'); return;
    }
    if (draft.resolutionType === 'human' && !draft.escalationReason?.trim()) {
      setError('Human rules require an Escalation Reason.'); return;
    }
    onSave({ ...draft, category: draft.category.trim() });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-800 text-sm">
            {isNew ? 'Add Triage Rule' : `Edit Rule — ${catLabel(initial.category)}`}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg leading-none">✕</button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
              Category ID
            </label>
            {isNew ? (
              <input
                value={draft.category}
                onChange={e => set('category', e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                placeholder="e.g. payment-fail"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400"
              />
            ) : (
              <p className="text-sm font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                {initial.category}
              </p>
            )}
          </div>

          {/* Severity + Resolution */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                Severity
              </label>
              <select
                value={draft.severity}
                onChange={e => set('severity', e.target.value as Severity)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                {SEVERITY_OPTIONS.map(s => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                Resolution Type
              </label>
              <select
                value={draft.resolutionType}
                onChange={e => set('resolutionType', e.target.value as ResolutionType)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                {RESOLUTION_OPTIONS.map(r => (
                  <option key={r} value={r}>{r === 'semi-auto' ? 'Semi-Auto' : r.charAt(0).toUpperCase() + r.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Assigned Team + Auto Resolution Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                Assigned Team <span className="text-slate-300 font-normal">(optional)</span>
              </label>
              <select
                value={draft.assignedTeam ?? ''}
                onChange={e => set('assignedTeam', (e.target.value || undefined) as EscalationTeam | undefined)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                <option value="">— None —</option>
                {TEAM_OPTIONS.map(t => (
                  <option key={t} value={t}>{catLabel(t)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                Auto-Resolve Time (s) <span className="text-slate-300 font-normal">0 = never</span>
              </label>
              <input
                type="number"
                min={0}
                value={draft.autoResolutionTime}
                onChange={e => set('autoResolutionTime', Math.max(0, Number(e.target.value)))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400"
              />
            </div>
          </div>

          {/* Auto Action */}
          {draft.resolutionType !== 'human' && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                Auto Action
              </label>
              <textarea
                rows={3}
                value={draft.autoAction ?? ''}
                onChange={e => set('autoAction', e.target.value)}
                placeholder="Describe the automated remediation steps…"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 resize-none focus:outline-none focus:ring-2 focus:ring-slate-400"
              />
            </div>
          )}

          {/* Escalation Reason */}
          {draft.resolutionType !== 'auto' && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                Escalation Reason
              </label>
              <textarea
                rows={3}
                value={draft.escalationReason ?? ''}
                onChange={e => set('escalationReason', e.target.value)}
                placeholder="Why does this require human / semi-auto handling?"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 resize-none focus:outline-none focus:ring-2 focus:ring-slate-400"
              />
            </div>
          )}

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-200">
          <button
            onClick={onClose}
            className="text-xs px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="text-xs px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-700 font-semibold transition-colors"
          >
            {isNew ? 'Add Rule' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Delete Confirmation ──────────────────────────────────────────────────────

function DeleteConfirm({ category, onConfirm, onClose }: { category: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <h2 className="font-bold text-slate-800 text-sm mb-2">Delete Rule</h2>
        <p className="text-sm text-slate-500 mb-6">
          Remove the triage rule for <span className="font-semibold text-slate-700">{catLabel(category)}</span>?
          New bugs of this type will be escalated to human review by default.
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="text-xs px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} className="text-xs px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 font-semibold transition-colors">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────

interface TriageMatrixProps {
  rules: RulesMap;
  onUpsert: (rule: TriageRule) => void;
  onDelete: (category: string) => void;
  onReset: () => void;
}

export default function TriageMatrix({ rules, onUpsert, onDelete, onReset }: TriageMatrixProps) {
  const [editingRule, setEditingRule] = useState<TriageRule | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const ruleList = Object.values(rules);
  const autoCount  = ruleList.filter(r => r.resolutionType === 'auto').length;
  const semiCount  = ruleList.filter(r => r.resolutionType === 'semi-auto').length;
  const humanCount = ruleList.filter(r => r.resolutionType === 'human').length;

  const isModified = JSON.stringify(rules) !== JSON.stringify(TRIAGE_RULES);

  const openAdd = () => { setIsNew(true); setEditingRule(emptyRule()); };
  const openEdit = (r: TriageRule) => { setIsNew(false); setEditingRule({ ...r }); };
  const closeModal = () => { setEditingRule(null); setIsNew(false); };

  return (
    <div>
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Triage Rule Matrix</p>
          <p className="text-xs text-slate-400 mt-0.5">Changes are saved automatically and apply to new bugs.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-green-100 text-green-700 border border-green-200 px-2 py-0.5 rounded text-xs font-semibold">{autoCount} auto</span>
          <span className="bg-amber-100 text-amber-700 border border-amber-200 px-2 py-0.5 rounded text-xs font-semibold">{semiCount} semi</span>
          <span className="bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded text-xs font-semibold">{humanCount} human</span>
          {isModified && (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 font-medium transition-colors"
            >
              ↩ Reset to defaults
            </button>
          )}
          <button
            onClick={openAdd}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-700 font-semibold transition-colors"
          >
            + Add Rule
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide">Bug Category</th>
              <th className="text-left px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide">Severity</th>
              <th className="text-left px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide">Resolution</th>
              <th className="text-left px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide hidden md:table-cell">Action / Team</th>
              <th className="text-right px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ruleList.map(rule => {
              const isDefault = JSON.stringify(rule) === JSON.stringify(TRIAGE_RULES[rule.category as keyof typeof TRIAGE_RULES]);
              return (
                <tr key={rule.category} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-3 py-2 font-medium text-slate-700">
                    {catLabel(rule.category)}
                    {!isDefault && (
                      <span className="ml-2 text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-1.5 py-0.5 rounded font-semibold">
                        modified
                      </span>
                    )}
                    {!(rule.category in TRIAGE_RULES) && (
                      <span className="ml-2 text-[10px] bg-purple-50 text-purple-600 border border-purple-200 px-1.5 py-0.5 rounded font-semibold">
                        custom
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2"><SeverityBadge severity={rule.severity} /></td>
                  <td className="px-3 py-2">
                    <span className={`px-2 py-0.5 rounded font-semibold text-xs ${RESOLUTION_STYLES[rule.resolutionType]}`}>
                      {RESOLUTION_LABEL[rule.resolutionType]}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-slate-500 hidden md:table-cell max-w-xs truncate">
                    {rule.autoAction ?? rule.escalationReason ?? '—'}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(rule)}
                        className="text-xs px-2 py-1 rounded border border-slate-200 text-slate-600 hover:bg-white font-medium transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeletingCategory(rule.category)}
                        className="text-xs px-2 py-1 rounded border border-red-200 text-red-500 hover:bg-red-50 font-medium transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── Modals ── */}
      {editingRule && (
        <RuleModal
          rule={editingRule}
          isNew={isNew}
          existingCategories={Object.keys(rules)}
          onSave={rule => { onUpsert(rule); closeModal(); }}
          onClose={closeModal}
        />
      )}

      {deletingCategory && (
        <DeleteConfirm
          category={deletingCategory}
          onConfirm={() => { onDelete(deletingCategory); setDeletingCategory(null); }}
          onClose={() => setDeletingCategory(null)}
        />
      )}

      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={e => e.target === e.currentTarget && setShowResetConfirm(false)}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <h2 className="font-bold text-slate-800 text-sm mb-2">Reset to Defaults</h2>
            <p className="text-sm text-slate-500 mb-6">
              This will discard all custom changes and restore the original 16 triage rules. This action cannot be undone.
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowResetConfirm(false)} className="text-xs px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium transition-colors">
                Cancel
              </button>
              <button
                onClick={() => { onReset(); setShowResetConfirm(false); }}
                className="text-xs px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-700 font-semibold transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
