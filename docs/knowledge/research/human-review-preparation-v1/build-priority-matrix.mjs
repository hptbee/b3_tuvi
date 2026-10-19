// Builds HUMAN_REVIEW_PRIORITY_MATRIX.json deterministically from the nine worker outputs. Read-only inputs.
// Run: node docs/knowledge/research/human-review-preparation-v1/build-priority-matrix.mjs [--check]
// Workflow/readiness states only. Nothing here grants runtime use, a MET gate, an approval or release.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DIR = 'docs/knowledge/research/human-review-preparation-v1';
export const STATES = ['RESEARCH_PREPARED', 'OWNER_DECISION_PENDING', 'HUMAN_REVIEW_PENDING', 'PANEL_DECISION_PENDING', 'INDEPENDENT_CASE_DESIGN_PENDING', 'RIGHTS_PENDING', 'ENGINEERING_PENDING'];
export const ROLES = ['OWNER', 'LEGAL_ADVISOR', 'ENGINEERING_OWNER', 'DOMAIN_REVIEWER', 'READER_MING', 'READER_QING', 'READER_VN', 'PANEL', 'DESIGNER', 'ENGINEER'];
const J = (dir, f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const uniq = (a) => [...new Set(a.filter(Boolean))];

// One canonical id per underlying question; other ids used by workers are aliases (CROSS_AGENT_RECONCILIATION.md).
export const ALIASES = { 'R-1': 'RP-02', 'OD-2': 'RP-02', 'c3-gloss': 'TP-OP-01', 'ENG-SELECTOR': 'TP-ENG-01', 'OD-5': 'R-5', 'SA-01': 'R10' };
const canon = (id) => ALIASES[id] ?? id;
// Bare R<n> ids in worker data are reconciliation ids from earlier waves; label them so they do not read as worker ids.
const cleanId = (x) => { const y = String(x).replace(/\s+\(.*\)$/, ''); return /^R\d+$/.test(y) ? `reconciliation ${y}` : y; };

// Rows the record names but no worker owns as a decision. Each cites where it is defined.
const LEAD_ROWS = [
  { id: 'R-3', title: 'Record Wikisource attribution and share-alike handling (gate c8)', decisionOwner: ['OWNER'], states: ['OWNER_DECISION_PENDING', 'RIGHTS_PENDING'], source: 'citation-readiness-v1/RIGHTS_DECISION_REGISTER.md' },
  { id: 'R-4', title: 'Record handling of the conflicting iztro transcription notices (gate c8, only if iztro copies are shown to reviewers)', decisionOwner: ['OWNER'], states: ['OWNER_DECISION_PENDING', 'RIGHTS_PENDING'], source: 'citation-readiness-v1/RIGHTS_DECISION_REGISTER.md' },
  { id: 'R-5', title: 'Record the NAJ reuse terms (gate c8); no NAJ image is copied', decisionOwner: ['OWNER'], states: ['OWNER_DECISION_PENDING', 'RIGHTS_PENDING'], source: 'citation-readiness-v1/RIGHTS_DECISION_REGISTER.md' },
  { id: 'HW3-C-10', title: 'Year boundary for temporal rules (lunar new year / 立春 / per profile); linked to TP-03, recommended in the same owner session', decisionOwner: ['OWNER', 'DOMAIN_REVIEWER'], states: ['OWNER_DECISION_PENDING'], source: 'knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md:16' },
  { id: 'HW3-C-05', title: 'The 斗君 anchor for any monthly layer, and the leap-month rule; linked to TP-04, recommended in the same owner session', decisionOwner: ['OWNER', 'DOMAIN_REVIEWER'], states: ['OWNER_DECISION_PENDING'], source: 'knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md:11' },
  { id: 'HW3-C-08', title: 'Rule on the Source Review standard: adopt S1–S6, keep the wave-2 convention, or other; includes what "independent" means for c9', decisionOwner: ['OWNER'], states: ['OWNER_DECISION_PENDING'], source: 'knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md:14' },
  { id: 'OD-1', title: 'Apply the 850734 re-pin map to frozen records, or keep it as an addendum only', decisionOwner: ['OWNER'], states: ['OWNER_DECISION_PENDING'], source: 'source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md:25' },
  { id: 'PANEL-APPOINT', title: 'Appoint the Source Review panel (constitution, members, conflict-of-interest forms)', decisionOwner: ['OWNER'], states: ['OWNER_DECISION_PENDING'], source: 'nc01-review/DOSSIER.json dependencies.owner; human-review-protocol/PROCESS.md' },
  { id: 'C9-DESIGNER', title: 'Engage an independent human c9 case designer for the batch', decisionOwner: ['OWNER', 'PANEL'], states: ['INDEPENDENT_CASE_DESIGN_PENDING'], source: 'human-review-protocol/PROTOCOL.json independenceRules; tuhoa-nham-review and nc01-review c9 requirements' },
  { id: 'HRP-01', title: 'Adopt (or amend) the PROPOSED rules of the review protocol before any record relies on them', decisionOwner: ['OWNER'], states: ['OWNER_DECISION_PENDING'], source: 'human-review-protocol/PROTOCOL.json (rules with basis PROPOSED)' },
  { id: 'HWF-05', title: 'Human reading of the Ming frames cited by Q-BR-01 (recommended before parts A and B)', decisionOwner: ['READER_MING'], states: ['HUMAN_REVIEW_PENDING'], source: 'brightness-adjudication/BRIGHTNESS_DECISION.json reviewerQuestion.prerequisite' },
  { id: 'NC01-SCOPE', title: 'NC-01 scope option (S-A ages included, S-B anchor and direction only, S-C step without absolute ages)', decisionOwner: ['PANEL'], states: ['PANEL_DECISION_PENDING'], source: 'nc01-review/DOSSIER.json scopeOptions' },
  { id: 'NC01-AGE-CONV', title: 'Age-on-anchor convention (needed only under S-A)', decisionOwner: ['OWNER'], states: ['OWNER_DECISION_PENDING'], source: 'nc01-review/DOSSIER.json dependencies.owner' },
  { id: 'HW3-C-06', title: 'Qing reading needed for NC-01 ages or step (S-A; S-C for the step)', decisionOwner: ['READER_QING'], states: ['HUMAN_REVIEW_PENDING'], source: 'knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md:12; nc01-review/DOSSIER.json dependencies.readers' },
  { id: 'NC01-WV-1', title: 'Gloss of witness variant WV-1 (自/起) at the NC-01 governing lines', decisionOwner: ['READER_QING'], states: ['HUMAN_REVIEW_PENDING'], source: 'nc01-review/DOSSIER.json witnessVariants' },
  { id: 'NC01-WV-2', title: 'Ming reading for witness variant WV-2 (only if the Ming witness W1 is relied on)', decisionOwner: ['READER_MING'], states: ['HUMAN_REVIEW_PENDING'], source: 'nc01-review/DOSSIER.json witnessVariants' },
  { id: 'NC-01.c7', title: 'Panel c7 decision for NC-01 on the chosen scope', decisionOwner: ['PANEL'], states: ['PANEL_DECISION_PENDING'], source: 'nc01-review/DOSSIER.json c7Spec' },
];

// Source Review batch 1: what each candidate needs. `when` marks conditional requirements.
export const BATCH_1 = {
  tuhoa_nham: [['HW3-C-08'], ['HW-10'], ['SA-14'], ['TP-OP-01'], ['TP-03'], ['TP-04'], ['TP-05'], ['tuhoa_nham.c7'], ['HW-01', 'only for a Ming claim'], ['R-5'], ['R-3'], ['PANEL-APPOINT'], ['C9-DESIGNER'], ['HRP-01'], ['TP-ENG-01', 'after approval, before any runtime use']],
  'NC-01': [['HW3-C-08'], ['NC01-SCOPE'], ['NC-01.c7'], ['NC01-WV-1'], ['R-5'], ['R-3'], ['PANEL-APPOINT'], ['C9-DESIGNER'], ['HRP-01'], ['HW3-C-10', 'the year boundary decides the birth-year triad near new year (nc01-review OBS-2)'], ['R-4', 'only if iztro copies are shown'], ['HW3-C-06', 'only under S-A, or S-C for the step'], ['NC01-AGE-CONV', 'only under S-A'], ['NC01-WV-2', 'only if W1 is relied on']],
};
const CROSS_CUTTING = ['R10', 'Q-BR-01.A', 'Q-BR-01.B', 'Q-BR-01.C', 'RP-01', 'RP-02', 'RP-03', 'RP-04'];
const NON_BLOCKING = ['HW-11'];

function workerRows(dir) {
  const rows = [];
  const add = (r) => rows.push({ aliases: [], dependsOn: [], ...r, id: canon(r.id) });
  for (const d of J(dir, 'rights-policy/RIGHTS_POLICY_OPTIONS.json').decisions) {
    add({ id: d.decisionId, worker: 'R1', source: 'rights-policy/RIGHTS_POLICY_OPTIONS.json', title: d.title, decisionOwner: d.decisionOwner.map((o) => (o === 'HUMAN_REVIEWER' ? 'DOMAIN_REVIEWER' : o)), states: d.states, dependsOn: d.dependsOn });
  }
  const r2 = J(dir, 'r10-adjudication/R10_DECISION.json');
  add({ id: 'R10', aliases: ['SA-01'], worker: 'R2', source: 'r10-adjudication/R10_DECISION.json', title: r2.item.topic, decisionOwner: ['DOMAIN_REVIEWER', 'OWNER'], states: r2.states.workflowStates });
  const r3 = J(dir, 'brightness-adjudication/BRIGHTNESS_DECISION.json');
  for (const p of ['A', 'B', 'C']) {
    add({ id: `Q-BR-01.${p}`, aliases: (r3.decisionOptions[p].covers || []).map(cleanId), worker: 'R3', source: 'brightness-adjudication/BRIGHTNESS_DECISION.json', title: `陷 / 閑宮 coordinated question, part ${p}`, decisionOwner: [p === 'C' ? 'OWNER' : 'DOMAIN_REVIEWER'], states: [r3.states.parts[p].state], dependsOn: p === 'C' ? [] : ['HWF-05'] });
  }
  const r4 = J(dir, 'repin-human-review/REPIN_REVIEW_CASES.json');
  for (const c of r4.cases) add({ id: c.id, worker: 'R4', source: 'repin-human-review/REPIN_REVIEW_CASES.json', title: `Re-pin case (${c.group}, ${c.ambiguityType})`, decisionOwner: ['DOMAIN_REVIEWER'], states: c.states.filter((s) => s !== 'OWNER_DECISION_PENDING'), dependsOn: [] });
  for (const v of J(dir, 'textual-variant-adjudication/TEXTUAL_VARIANT_DECISIONS.json').variants) {
    // R5's own owner fields; a reviewer question on a Ming print frame (冊n fNN) also needs READER_MING.
    const ownerMap = { DOMAIN_REVIEWER: 'DOMAIN_REVIEWER', OWNER: 'OWNER', ENGINEERING: 'ENGINEERING_OWNER' };
    const owner = uniq([v.decisionOwner, ...(v.secondaryDecisionOwners || [])].map((o) => ownerMap[o]).concat(/冊\d/.test(v.reviewerQuestion?.text || '') ? ['READER_MING'] : []));
    add({ id: v.id, aliases: v.mapsTo.filter((m) => /^[A-Z][A-Z0-9]*-[A-Z0-9-]+$/.test(m)), worker: 'R5', source: 'textual-variant-adjudication/TEXTUAL_VARIANT_DECISIONS.json', title: v.title, decisionOwner: owner, states: uniq([v.state, ...(v.secondaryStates || [])]), tierHint: v.tier });
  }
  for (const d of J(dir, 'tuhoa-profile/TUHOA_PROFILE_DECISIONS.json').decisions) {
    const roleToken = String(d.role || '').match(/^[A-Z_]+/)?.[0];
    add({ id: d.decisionId, aliases: d.existingIds.map(cleanId).filter((x) => x !== d.decisionId && /^[A-Za-z]/.test(x)), worker: 'R6', source: 'tuhoa-profile/TUHOA_PROFILE_DECISIONS.json', title: d.title, decisionOwner: uniq([d.decisionOwner, ROLES.includes(roleToken) ? roleToken : null]), states: [d.state] });
  }
  for (const r of LEAD_ROWS) add({ worker: 'Lead', ...r });
  for (const [alias, id] of Object.entries(ALIASES)) { const row = rows.find((r) => r.id === id); if (row) row.aliases = uniq([...row.aliases, alias]); }
  for (const r of rows) r.aliases = uniq(r.aliases).filter((a) => a !== r.id).sort();
  return rows;
}

export function buildPriorityMatrix(dir = DIR) {
  const rows = workerRows(dir);
  const ids = new Set(rows.map((r) => r.id));
  const dup = rows.map((r) => r.id).filter((x, i, a) => a.indexOf(x) !== i);
  if (dup.length) throw new Error(`duplicate canonical ids: ${uniq(dup).join(', ')}`);
  const batchIds = new Set(Object.values(BATCH_1).flat().map(([id]) => id));
  for (const id of [...batchIds, ...CROSS_CUTTING, ...NON_BLOCKING]) if (!ids.has(id)) throw new Error(`batch or tier id without a row: ${id}`);
  for (const r of rows) {
    for (const s of r.states) if (!STATES.includes(s)) throw new Error(`${r.id}: unknown state ${s}`);
    for (const o of r.decisionOwner) if (!ROLES.includes(o)) throw new Error(`${r.id}: unknown role ${o}`);
    if (r.states.some((x) => x !== 'RESEARCH_PREPARED') && !r.decisionOwner.length) throw new Error(`${r.id}: pending row without a decision owner`);
    r.dependsOn = r.dependsOn.map(canon);
    for (const d of r.dependsOn) if (!ids.has(d)) throw new Error(`${r.id}: depends on unknown ${d}`);
    r.sourceReviewBatch1 = Object.entries(BATCH_1).filter(([, req]) => req.some(([id]) => id === r.id)).map(([c]) => c);
    // Tier rule: 1 = on the batch-1 path or a cross-cutting standard; 3 = no interpretive effect or explicitly non-blocking; 2 = the rest.
    r.tier = r.sourceReviewBatch1.length || CROSS_CUTTING.includes(r.id) ? 1 : (NON_BLOCKING.includes(r.id) || ['P2', 'P3'].includes(r.tierHint) || !r.decisionOwner.length) ? 3 : 2;
    r.unblocks = rows.filter((o) => o.dependsOn.includes(r.id)).map((o) => o.id).sort();
    r.grantsNothing = true;
    delete r.tierHint;
  }
  const order = (r) => [r.tier, r.worker === 'Lead' ? 'R0' : r.worker, r.id].join('|');
  rows.sort((a, b) => (order(a) < order(b) ? -1 : order(a) > order(b) ? 1 : 0));
  const count = (f) => rows.reduce((m, r) => { for (const k of [].concat(f(r))) m[k] = (m[k] || 0) + 1; return m; }, {});
  const sorted = (m) => Object.fromEntries(Object.entries(m).sort());
  return {
    packet: 'human-review-preparation-v1',
    file: 'HUMAN_REVIEW_PRIORITY_MATRIX.json',
    builtBy: 'build-priority-matrix.mjs',
    rule: 'One row per canonical decision. Tier 1: needed by Source Review batch 1 (tuhoa_nham, NC-01) or a cross-cutting standard (R10, Q-BR-01, the minimum viable rights decision RP-01..04). Tier 3: textual variants of tier P2/P3, research-only items without a decision owner, or explicitly non-blocking items. Tier 2: everything else. States are workflow/readiness states only and grant nothing.',
    neverClaimed: ['SOURCE_VERIFIED', 'HUMAN_VERIFIED', 'EXPERT_APPROVED', 'RELEASE_AUTHORIZED'],
    aliases: ALIASES,
    sourceReviewBatch1: Object.fromEntries(Object.entries(BATCH_1).map(([c, req]) => [c, req.map(([id, when]) => (when ? { id, when } : { id }))])),
    counts: {
      rows: rows.length,
      byTier: sorted(count((r) => `tier${r.tier}`)),
      byWorker: sorted(count((r) => r.worker)),
      byOwner: sorted(count((r) => r.decisionOwner)),
      byState: sorted(count((r) => r.states)),
      batch1Rows: rows.filter((r) => r.sourceReviewBatch1.length).length,
      eligibleCandidates: 0,
    },
    rows,
  };
}

export const serialize = (m) => JSON.stringify(m, null, 1) + '\n';
export const OUTPUTS = [['HUMAN_REVIEW_PRIORITY_MATRIX.json', buildPriorityMatrix]];

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')); // DIR is repo-relative
  if (process.argv.includes('--check')) {
    const bad = OUTPUTS.filter(([f, b]) => !fs.existsSync(path.join(DIR, f)) || fs.readFileSync(path.join(DIR, f), 'utf8') !== serialize(b()));
    console.log(bad.length ? `differs from a fresh build: ${bad.map(([f]) => f).join(', ')}` : 'matrix reproduces');
    process.exit(bad.length ? 1 : 0);
  }
  for (const [f, b] of OUTPUTS) fs.writeFileSync(path.join(DIR, f), serialize(b()));
  console.log(JSON.stringify(buildPriorityMatrix().counts, null, 1));
}
