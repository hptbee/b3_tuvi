#!/usr/bin/env node
// Read-only self-check for rights-policy/ (worker R1, human-review-preparation-v1).
// Recomputes every group and option-applicability count in RIGHTS_POLICY_OPTIONS.json
// from citation-readiness-v1 REMEDIATION_MATRIX.json and checks the decision records.
// Writes nothing. Exits 1 on any problem. Paths resolve from this file, not the cwd.
// No T1, V1 or H1 text is read or printed: rows carry ids, hashes, lengths and labels only.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../../..');
const MATRIX = 'docs/knowledge/research/citation-readiness-v1/quotation-classification/REMEDIATION_MATRIX.json';
const RIGHTS = 'docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json';
const OPTIONS = path.join(HERE, 'RIGHTS_POLICY_OPTIONS.json');

export const SOURCES = ['T1', 'V1', 'H1'];
const ACTIONABLE = new Set(['LOCATOR_AND_HASH_CANDIDATE', 'MINIMAL_EXCERPT_CANDIDATE', 'CANONICAL_REFERENCE_CANDIDATE']);

// Engineering binding of a row (D3, D6 and S9C file sets are disjoint per CLASSIFICATION.md §2).
export function binding(r) {
  if (r.dependentChecks.includes('D3_PROJECTION_TRUST')) return 'D3';
  if (r.dependentChecks.includes('D6_BACKEND_SUPPLEMENT_BINDING')) return 'D6';
  if (r.dependentChecks.some((c) => c.startsWith('S9C_'))) return 'S9C';
  return null;
}
const isEng = (r) => binding(r) !== null;
const nonCanonCopy = (r) => r.duplication.groupSize > 1 && r.duplication.isCanonical === false;

// Disjoint decision partition (covers all rows exactly once) and overlapping risk groups.
export const PARTITION = {
  'PG-01-ENG-D3': (r) => binding(r) === 'D3',
  'PG-02-ENG-D6': (r) => binding(r) === 'D6',
  'PG-03-ENG-S9C': (r) => binding(r) === 'S9C',
  'PG-04-TERMS': (r) => !isEng(r) && r.strategy === 'RETAIN_PENDING_RIGHTS_REVIEW',
  'PG-05-CANONICAL-REFERENCE': (r) => !isEng(r) && r.strategy === 'CANONICAL_REFERENCE_CANDIDATE',
  'PG-06-LOCATOR-HASH': (r) => !isEng(r) && r.strategy === 'LOCATOR_AND_HASH_CANDIDATE',
  'PG-07-MINIMAL-EXCERPT': (r) => !isEng(r) && r.strategy === 'MINIMAL_EXCERPT_CANDIDATE',
  'PG-08-COLLATION': (r) => !isEng(r) && r.strategy === 'REQUIRED_FOR_TEXTUAL_COLLATION',
  'PG-09-EDITORIAL': (r) => !isEng(r) && r.strategy === 'HUMAN_EDITORIAL_REVIEW',
};
export const RISK = {
  'HRG-01-H1-ALL': (r) => r.source === 'H1',
  'HRG-02-H1-PASSAGES': (r) => r.source === 'H1' && r.necessity !== 'TERMS_ONLY_NOT_A_PASSAGE' /* C1-R1 */,
  'HRG-03-PROJECT-WORDING': (r) => r.purpose === 'PROJECT_WORDING',
  'HRG-04-PROJECTION-INPUTS-D3': (r) => binding(r) === 'D3',
  'HRG-05-P1-LONG-OR-UNATTRIBUTED-PROSE': (r) => r.priority === 1,
  'HRG-06-OVER-150-CODE-POINTS': (r) => r.nfcCodePoints > 150,
  'HRG-07-APPROVED-SPAN-COPIES': (r) => r.duplication.approvedSpanCopyOf.length > 0,
  'HRG-08-WHOLE-TEXT-FILE-CONTENT': (r) => r.purpose === 'TEXT_FILE_CONTENT',
  'HRG-09-CODE-OR-TEST-LITERAL': (r) => r.purpose === 'CODE_OR_TEST_LITERAL',
  'HRG-10-PASSAGE-NOT-ATTRIBUTED-IN-PLACE': (r) => r.necessity !== 'TERMS_ONLY_NOT_A_PASSAGE' /* C1-R1 */ && r.blockers.includes('ATTRIBUTION_NOT_IN_PLACE'),
};
// Rows each option could technically address (applicability, not a recommendation and not a rights finding).
export const APPLICABILITY = {
  'OPT-RETAIN': () => true,
  'OPT-SHORTEN': (r) => r.shorterSpan.status === 'POSSIBLE_UP_TO_15' || r.shorterSpan.status === 'COMPARED_SEGMENT_OR_DIFF_UP_TO_15',
  'OPT-SHORTEN-TARGETED': (r) => r.strategy === 'MINIMAL_EXCERPT_CANDIDATE' || (r.strategy === 'ENGINEERING_BLOCKED' && r.strategyIfUnblocked === 'MINIMAL_EXCERPT_CANDIDATE'),
  'OPT-LOCATOR-HASH-PRESERVES': (r) => r.locatorPlusHashPreserves === 'YES' || r.locatorPlusHashPreserves === 'YES_HASH_STORED',
  'OPT-LOCATOR-HASH-PARTIAL': (r) => r.locatorPlusHashPreserves.startsWith('PARTIAL'),
  'OPT-LOCATOR-HASH-NOT-PRESERVED': (r) => r.locatorPlusHashPreserves.startsWith('NO_'),
  'OPT-CONSOLIDATE-NONCANONICAL-COPIES': nonCanonCopy,
  'OPT-REMOVE-CANDIDATES': (r) => !isEng(r) && nonCanonCopy(r) && r.essentialToClaim === 'ILLUSTRATIVE',
  'OPT-PERMISSION': () => true,
};
// Owner-decision reach: rows whose migration planning a decision set makes plannable.
export const REACH = {
  'MVD-PLANNABLE': (r) => !isEng(r) && ACTIONABLE.has(r.strategy),
  'MVD-PLANNABLE-PLUS-H1-DEFAULT': (r) => !isEng(r) && (ACTIONABLE.has(r.strategy) || r.source === 'H1'),
  'WAITS-ON-RP-05-ENGINEERING': (r) => isEng(r),
  'WAITS-ON-RP-06-TERMS': (r) => !isEng(r) && r.strategy === 'RETAIN_PENDING_RIGHTS_REVIEW',
  'WAITS-ON-RP-07-COLLATION': (r) => !isEng(r) && r.strategy === 'REQUIRED_FOR_TEXTUAL_COLLATION',
  'WAITS-ON-RP-08-EDITORIAL': (r) => !isEng(r) && r.strategy === 'HUMAN_EDITORIAL_REVIEW',
};

export function aggregate(rows, pred) {
  const sel = rows.filter(pred);
  const bySource = Object.fromEntries(SOURCES.map((s) => [s, 0]));
  const byPriority = { P1: 0, P2: 0, P3: 0, P4: 0 };
  for (const r of sel) { bySource[r.source]++; byPriority['P' + r.priority]++; }
  return {
    occurrences: sel.length,
    bySource,
    byPriority,
    distinctCoreSha256: new Set(sel.map((r) => r.coreSha256)).size,
    distinctNfcSha256: new Set(sel.map((r) => r.sha256)).size,
    files: new Set(sel.map((r) => r.file)).size,
  };
}
export function aggregateBySource(rows, pred) {
  const out = {};
  for (const s of ['ALL', ...SOURCES]) out[s] = rows.filter((r) => (s === 'ALL' || r.source === s) && pred(r)).length;
  return out;
}

export const sha256Lf = (p) => crypto.createHash('sha256').update(fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n'), 'utf8').digest('hex');

const CONTRACT_STATES = new Set(['RESEARCH_PREPARED', 'OWNER_DECISION_PENDING', 'HUMAN_REVIEW_PENDING', 'PANEL_DECISION_PENDING', 'INDEPENDENT_CASE_DESIGN_PENDING', 'RIGHTS_PENDING', 'ENGINEERING_PENDING']);
const FORBIDDEN_STATES = ['SOURCE_VERIFIED', 'HUMAN_VERIFIED', 'EXPERT_APPROVED', 'RELEASE_AUTHORIZED', 'ENGINEERING_READY'];
const OWNERS = new Set(['OWNER', 'LEGAL_ADVISOR', 'DOMAIN_REVIEWER', 'ENGINEERING_OWNER']);

function main() {
  const problems = [];
  const warn = [];
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, MATRIX), 'utf8'));
  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, RIGHTS), 'utf8'));
  const o = JSON.parse(fs.readFileSync(OPTIONS, 'utf8'));
  const rows = m.rows;
  const ids = new Set(rows.map((r) => r.id));
  if (rows.length !== 1982 || ids.size !== 1982) problems.push(`matrix rows ${rows.length}, distinct ids ${ids.size}; expected 1982`);

  // 1. Input pins (research inputs only; no CI tooling is pinned).
  for (const inp of o.inputs || []) {
    if (!inp.pinChecked) continue;
    const got = sha256Lf(path.join(ROOT, inp.path));
    if (got !== inp.sha256Lf) problems.push(`input drift: ${inp.path}`);
  }

  // 2. Groups.
  const checkTable = (label, table, recorded) => {
    for (const [gid, pred] of Object.entries(table)) {
      const rec = recorded?.[gid];
      if (!rec) { problems.push(`${label} ${gid} missing from JSON`); continue; }
      const got = aggregate(rows, pred);
      for (const k of Object.keys(got)) {
        if (JSON.stringify(got[k]) !== JSON.stringify(rec.counts?.[k])) problems.push(`${label} ${gid}.${k}: JSON ${JSON.stringify(rec.counts?.[k])} vs recomputed ${JSON.stringify(got[k])}`);
      }
    }
    for (const gid of Object.keys(recorded || {})) if (!table[gid]) problems.push(`${label} ${gid} in JSON has no predicate`);
  };
  checkTable('partition', PARTITION, o.decisionPartition?.groups);
  checkTable('risk', RISK, o.highRiskGroups?.groups);
  checkTable('reach', REACH, o.decisionReach?.groups);

  // 3. Partition is disjoint and complete.
  for (const r of rows) {
    const hits = Object.entries(PARTITION).filter(([, p]) => p(r)).length;
    if (hits !== 1) problems.push(`partition: ${r.id} in ${hits} groups`);
  }

  // 4. Engineering-bound totals carried from C1.
  const eng = rows.filter(isEng);
  const engBlocked = eng.filter((r) => r.strategy === 'ENGINEERING_BLOCKED').length;
  const engRetain = eng.filter((r) => r.strategy === 'RETAIN_PENDING_RIGHTS_REVIEW').length;
  if (eng.length !== 308 || engBlocked !== 140 || engRetain !== 168) problems.push(`engineering-bound ${eng.length}/${engBlocked}/${engRetain}; expected 308/140/168`);
  const eb = o.engineeringBound || {};
  if (eb.occurrences !== eng.length || eb.engineeringBlocked !== engBlocked || eb.retain !== engRetain) problems.push('engineeringBound totals in JSON do not match');

  // 5. Option applicability per source.
  for (const [oid, pred] of Object.entries(APPLICABILITY)) {
    const got = aggregateBySource(rows, pred);
    const rec = o.optionApplicability?.[oid];
    if (JSON.stringify(got) !== JSON.stringify(rec?.occurrences)) problems.push(`applicability ${oid}: JSON ${JSON.stringify(rec?.occurrences)} vs ${JSON.stringify(got)}`);
  }
  for (const oid of Object.keys(o.optionApplicability || {})) if (!APPLICABILITY[oid]) problems.push(`applicability ${oid} has no predicate`);

  // 6. Totals.
  const t = o.totals || {};
  const exp = { occurrences: 1982, distinctCoreSha256: new Set(rows.map((r) => r.coreSha256)).size, distinctNfcSha256: new Set(rows.map((r) => r.sha256)).size, bySource: aggregate(rows, () => true).bySource };
  if (JSON.stringify(t) !== JSON.stringify(exp)) problems.push(`totals: JSON ${JSON.stringify(t)} vs ${JSON.stringify(exp)}`);

  // 7. Decisions, states, owners.
  const decIds = (o.decisions || []).map((d) => d.decisionId);
  if (new Set(decIds).size !== decIds.length) problems.push('duplicate decision ids');
  for (const d of o.decisions || []) {
    if (!/^RP-\d\d$/.test(d.decisionId)) problems.push(`bad decision id ${d.decisionId}`);
    if (!d.states?.length) problems.push(`${d.decisionId}: no states`);
    for (const s of d.states || []) if (!CONTRACT_STATES.has(s)) problems.push(`${d.decisionId}: state ${s} not in contract`);
    for (const w of [].concat(d.decisionOwner || [])) if (!OWNERS.has(w)) problems.push(`${d.decisionId}: decisionOwner ${w}`);
    if (!d.decisionOwner || [].concat(d.decisionOwner).length === 0) problems.push(`${d.decisionId}: no decisionOwner`);
    for (const dep of d.dependsOn || []) if (!decIds.includes(dep)) problems.push(`${d.decisionId}: dependsOn ${dep} unknown`);
  }
  for (const id of o.minimumViableDecision?.decisionIds || []) if (!decIds.includes(id)) problems.push(`MVD id ${id} unknown`);
  const seq = (o.approvalSequence || []).flatMap((s) => s.decisionIds);
  if (seq.length !== decIds.length || new Set(seq).size !== decIds.length || !decIds.every((id) => seq.includes(id))) problems.push('approvalSequence must list every decision exactly once');
  // Each decision must come after the decisions it depends on.
  const pos = Object.fromEntries((o.approvalSequence || []).flatMap((s) => s.decisionIds.map((id) => [id, s.step])));
  for (const d of o.decisions || []) for (const dep of d.dependsOn || []) if (pos[dep] > pos[d.decisionId]) problems.push(`${d.decisionId} sequenced before its dependency ${dep}`);

  // 8. Layers come from RIGHTS_MATRIX entries; rights holders stay UNKNOWN for T1/V1/H1.
  const rEntries = new Map(rights.entries.map((e) => [e.entryId, e]));
  for (const L of o.sourceLayers || []) {
    const e = rEntries.get(L.rightsEntryId);
    if (!e) { problems.push(`layer ${L.rightsEntryId} not in RIGHTS_MATRIX`); continue; }
    if (L.rightsHolder !== 'UNKNOWN' || e.rightsHolder !== 'UNKNOWN') problems.push(`layer ${L.rightsEntryId}: rightsHolder must stay UNKNOWN`);
    for (const s of L.states || []) if (!CONTRACT_STATES.has(s)) problems.push(`layer ${L.rightsEntryId}: state ${s}`);
  }
  for (const want of ['T1-WORK', 'T1-ED2012', 'T1-PDF2014', 'T1-IA2017', 'V1-TRANSLATION', 'V1-ED1973', 'V1-PDF', 'H1-WORK', 'H1-WEB']) {
    if (!(o.sourceLayers || []).some((L) => L.rightsEntryId === want)) problems.push(`layer ${want} missing`);
  }

  // 9. Referenced QR ids exist.
  const raw = fs.readFileSync(OPTIONS, 'utf8');
  for (const q of raw.match(/QR-[0-9a-f]{12}/g) || []) if (!ids.has(q)) problems.push(`unknown ${q}`);

  // 10. Packet hygiene: no forbidden state values, release NO, LF + trailing newline, no long CJK runs, no excluded file names.
  const walk = (v) => { if (typeof v === 'string') { if (FORBIDDEN_STATES.includes(v)) problems.push(`forbidden state value ${v}`); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(o.decisions); walk(o.sourceLayers); walk(o.options);
  if (o.releaseAuthorized !== 'NO') problems.push('releaseAuthorized must be NO');
  for (const f of fs.readdirSync(HERE)) {
    if (/^validate.*\.mjs$/.test(f) || /\.test\.mjs$/.test(f)) problems.push(`forbidden file name ${f}`);
    const s = fs.readFileSync(path.join(HERE, f), 'utf8');
    if (s.includes('\r')) problems.push(`${f}: CR found`);
    if (!s.endsWith('\n')) problems.push(`${f}: no trailing newline`);
    if (/[㐀-鿿豈-﫿]{5,}/u.test(s)) problems.push(`${f}: CJK run of 5+ characters`);
  }

  const report = { problems, warnings: warn, rows: rows.length, partitionGroups: Object.keys(PARTITION).length, riskGroups: Object.keys(RISK).length, decisions: decIds.length };
  console.log(JSON.stringify(report, null, 1));
  process.exit(problems.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
