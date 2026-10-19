// Builds the Lead integration files deterministically from the worker outputs. Read-only inputs.
// Run: node docs/knowledge/research/vietnamese-editorial-adjudication-v1/build-integration.mjs [--check]
// AI research and engineering-readiness states only: nothing here is human review, a MET gate, an approval or release.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DIR = 'docs/knowledge/research/vietnamese-editorial-adjudication-v1';
export const WORKERS = ['a1-vn-practice', 'a2-tuhoa', 'a3-brightness', 'a4-r10', 'a5-terminology', 'a6-citations', 'a7-variants', 'a8-engine', 'a9-fortune', 'a10-tuhoa-nham', 'a11-nc01', 'a12-rights'];
export const STATES = ['AI_RECOMMENDED_FOR_VN_PROFILE', 'AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'TEXTUALLY_SUPPORTED', 'INSUFFICIENT_EVIDENCE',
  'UNRESOLVED_CONFLICT', 'ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE'];
export const CLASSES = ['VN_EDITORIAL_CHOICE', 'SOURCE_SPECIFIC_CHOICE', 'VALID_ALTERNATIVE', 'UNRESOLVED_EVIDENCE', 'RIGHTS_OR_POLICY_BLOCKER', 'LOW_PRIORITY_NO_PRODUCT_IMPACT'];
const UNRESOLVED = ['INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT'];
const WITHHELD = ['REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE'];
const J = (dir, f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const sorted = (m) => Object.fromEntries(Object.entries(m).sort());
// Index files carry pointers, not source text: Han runs longer than 4 characters in copied titles are elided.
const noText = (v) => (typeof v === 'string' ? v.replace(/[㐀-鿿豈-﫿]{5,}/g, '[…]') : v);
const tally = (rows, f) => sorted(rows.reduce((m, r) => { for (const k of [].concat(f(r))) m[k] = (m[k] || 0) + 1; return m; }, {}));

// The four process rows the Lead owns: the user's delegation covers research and editorial choices, not approval policy.
export const LEAD_DISPOSITIONS = ['HW3-C-08', 'HRP-01', 'PANEL-APPOINT', 'C9-DESIGNER'].map((id) => ({
  id, class: 'RIGHTS_OR_POLICY_BLOCKER', states: ['REQUIRES_POLICY_CHANGE'], humanGateUnchanged: true,
  rationale: 'A human-process or Source Review standard decision (panel, protocol rules, independent c9 design, scoring standard). AI delegation does not extend to approval policy; a separate policy proposal is required.',
  evidence: ['human-review-preparation-v1/HUMAN_REVIEW_PROCESS.md', 'human-review-preparation-v1/SOURCE_REVIEW_BATCH_1.md'],
}));

const normDisposition = (worker, d) => ({
  id: d.id ?? d.rowId, worker, class: d.class ?? d.disposition, states: [].concat(d.states ?? []),
  humanGateUnchanged: d.humanGateUnchanged === true, rationale: d.rationale ?? null,
  evidence: [].concat(d.evidence ?? d.evidenceRefs ?? d.recordIds ?? d.records ?? d.record ?? []),
});

export function loadWorkerRecords(dir) {
  return WORKERS.flatMap((w) => (J(dir, `${w}/DECISIONS.json`).records || []).map((r) => ({ worker: w, ...r })));
}

export function buildDecisionMatrix(dir = DIR) {
  const backlog = J(dir, 'BACKLOG_ASSIGNMENT.json').rows;
  const disp = [...WORKERS.flatMap((w) => (J(dir, `${w}/DECISIONS.json`).dispositions || []).map((d) => normDisposition(w, d))),
    ...LEAD_DISPOSITIONS.map((d) => ({ worker: 'Lead', ...d }))];
  const byId = new Map();
  for (const d of disp) {
    if (byId.has(d.id)) throw new Error(`duplicate disposition for ${d.id}`);
    byId.set(d.id, d);
  }
  const rows = backlog.map((b) => {
    const d = byId.get(b.id);
    if (!d) throw new Error(`no disposition for ${b.id}`);
    const expected = b.assignedTo === 'Lead' ? 'Lead' : WORKERS.find((w) => w.startsWith(`${b.assignedTo.toLowerCase()}-`));
    if (d.worker !== expected) throw new Error(`${b.id}: disposed by ${d.worker}, assigned to ${b.assignedTo}`);
    if (!CLASSES.includes(d.class)) throw new Error(`${b.id}: unknown class ${d.class}`);
    for (const s of d.states) if (!STATES.includes(s)) throw new Error(`${b.id}: unknown state ${s}`);
    if (!d.humanGateUnchanged) throw new Error(`${b.id}: humanGateUnchanged is not true`);
    return { id: b.id, title: noText(b.title), priorTier: b.tier, assignedTo: b.assignedTo, worker: d.worker, class: d.class, states: d.states, rationale: d.rationale, evidence: d.evidence, humanGateUnchanged: true };
  });
  const extra = [...byId.keys()].filter((id) => !backlog.some((b) => b.id === id));
  if (extra.length) throw new Error(`dispositions for ids outside the backlog: ${extra.join(', ')}`);
  return {
    packet: 'vietnamese-editorial-adjudication-v1', file: 'DECISION_MATRIX.json', builtBy: 'build-integration.mjs',
    rule: 'Exactly one disposition per backlog row (92), from the assigned worker or the Lead. Classes and states are AI research and engineering readiness only; humanGateUnchanged is true for every row.',
    neverClaimed: ['SOURCE_VERIFIED', 'HUMAN_VERIFIED', 'EXPERT_APPROVED', 'RELEASE_AUTHORIZED', 'c7 MET', 'c9 MET'],
    counts: { rows: rows.length, byClass: tally(rows, (r) => r.class), byState: tally(rows, (r) => r.states), byWorker: tally(rows, (r) => r.worker) },
    rows,
  };
}

export function buildUnresolvedAndWithheld(dir = DIR) {
  const records = loadWorkerRecords(dir);
  const pick = (r) => ({ worker: r.worker, id: r.id, topic: noText(r.topic ?? null), states: [].concat(r.states ?? []), implementationPermittedNow: r.implementationPermittedNow ?? null });
  const unresolved = records.filter((r) => r.selected == null || [].concat(r.states ?? []).some((s) => UNRESOLVED.includes(s))).map(pick);
  const withheld = records.filter((r) => [].concat(r.states ?? []).some((s) => WITHHELD.includes(s)) || r.implementationPermittedNow === 'SEPARATE_PR_REQUIRED').map(pick);
  const rulings = J(dir, 'escalations/ESCALATION_RULINGS.json');
  const openRulings = (Array.isArray(rulings) ? rulings : [...(rulings.rulings || []), ...(rulings.a8EscalationsRecordedNotReRuled?.records || [])]).filter((x) => [].concat(x.states ?? []).some((s) => UNRESOLVED.includes(s)))
    .map((x) => ({ id: x.id, fromWorker: x.fromWorker, states: [].concat(x.states ?? []) }));
  return {
    packet: 'vietnamese-editorial-adjudication-v1', file: 'UNRESOLVED_AND_WITHHELD.json', builtBy: 'build-integration.mjs',
    rule: 'Unresolved: a record with no selection, or in state INSUFFICIENT_EVIDENCE or UNRESOLVED_CONFLICT. Withheld: a record that requires a policy change, rights clearance or a separate PR. Nothing listed here is implemented.',
    counts: { unresolvedRecords: unresolved.length, withheldRecords: withheld.length, openEscalationRulings: openRulings.length },
    unresolved, withheld, openEscalationRulings: openRulings,
  };
}

export function buildRuntimeImpactMatrix(dir = DIR) {
  const records = loadWorkerRecords(dir);
  const rows = records.map((r) => ({ worker: r.worker, id: r.id, implementationPermittedNow: r.implementationPermittedNow ?? null,
    runtimeImpact: r.runtimeImpact ?? null, chartOutputImpact: r.chartOutputImpact ?? null }));
  for (const r of rows) if (!['NONE', 'INTERNAL_OPT_IN_ONLY', 'SEPARATE_PR_REQUIRED'].includes(r.implementationPermittedNow)) throw new Error(`${r.worker}/${r.id}: implementationPermittedNow is ${r.implementationPermittedNow}`);
  return {
    packet: 'vietnamese-editorial-adjudication-v1', file: 'RUNTIME_IMPACT_MATRIX.json', builtBy: 'build-integration.mjs',
    rule: 'Per worker record: what implementation is permitted now and the stated runtime and chart-output impact. Measured detail lives in the worker files (a8-engine/RUNTIME_IMPACT_MATRIX.json, a2-tuhoa, a7-variants, a9-fortune).',
    counts: { records: rows.length, byPermission: tally(rows, (r) => r.implementationPermittedNow) },
    rows,
  };
}

// Historical-reading records from every worker, plus A7's per-variant resolutions, in one index (pointers, no source text).
export function buildSourceVariantResolutions(dir = DIR) {
  const records = loadWorkerRecords(dir).filter((r) => r.questionKind === 'HISTORICAL_READING')
    .map((r) => ({ worker: r.worker, id: r.id, topic: noText(r.topic ?? null), states: [].concat(r.states ?? []), sourceFamily: r.sourceFamily ?? null, edition: r.edition ?? null,
      hasSelection: r.selected != null, implementationPermittedNow: r.implementationPermittedNow }));
  const a7 = J(dir, 'a7-variants/SOURCE_VARIANT_RESOLUTIONS.json');
  const variants = (a7.variants ?? a7.resolutions ?? []).map((v) => ({ id: v.id, title: noText(v.title ?? null), classification: v.classification ?? v.classifications ?? null,
    states: [].concat(v.states ?? v.state ?? []), runtimeImpact: v.runtimeImpact ?? null }));
  return {
    packet: 'vietnamese-editorial-adjudication-v1', file: 'SOURCE_VARIANT_RESOLUTIONS.json', builtBy: 'build-integration.mjs',
    rule: 'Index of historical-reading decisions (what a witness says), kept apart from VN product conventions. Pointers and states only; detail and locators live in the worker files.',
    counts: { historicalRecords: records.length, byWorker: tally(records, (r) => r.worker), a7Variants: variants.length },
    historicalRecords: records, a7Variants: variants,
  };
}

export const serialize = (m) => JSON.stringify(m, (k, v) => noText(v), 1) + '\n';
export const OUTPUTS = [['DECISION_MATRIX.json', buildDecisionMatrix], ['UNRESOLVED_AND_WITHHELD.json', buildUnresolvedAndWithheld],
  ['RUNTIME_IMPACT_MATRIX.json', buildRuntimeImpactMatrix], ['SOURCE_VARIANT_RESOLUTIONS.json', buildSourceVariantResolutions]];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')); // DIR is repo-relative
  if (process.argv.includes('--check')) {
    const bad = OUTPUTS.filter(([f, b]) => !fs.existsSync(path.join(DIR, f)) || fs.readFileSync(path.join(DIR, f), 'utf8') !== serialize(b()));
    console.log(bad.length ? `differs from a fresh build: ${bad.map(([f]) => f).join(', ')}` : 'integration files reproduce');
    process.exit(bad.length ? 1 : 0);
  }
  for (const [f, b] of OUTPUTS) fs.writeFileSync(path.join(DIR, f), serialize(b()));
  console.log(JSON.stringify(Object.fromEntries(OUTPUTS.map(([f, b]) => [f, b().counts])), null, 1));
}
