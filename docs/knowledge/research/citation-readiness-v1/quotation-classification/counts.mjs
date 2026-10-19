#!/usr/bin/env node
// Read-only coverage and reproduction check for REMEDIATION_MATRIX.json (citation-readiness-v1, Agent C1). Writes nothing.
// Usage (repo root): node docs/knowledge/research/citation-readiness-v1/quotation-classification/counts.mjs
// Set C1_MATRIX=<file> to check another copy of the matrix (mutation tests). Exit 1 on any disagreement. The strategy ladder below is a second, independent implementation of CLASSIFICATION.md.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, '../../../../..');
const RS = 'docs/knowledge/research';
const INV = `${RS}/source-reproducibility-v3/quotation-rights/QUOTATION_INVENTORY.json`;
const { jsonStrings, coreMap } = await import(pathToFileURL(path.join(REPO, RS, 'source-reproducibility-v3/quotation-rights/counts.mjs')).href);
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const lfSha = (p) => sha(fs.readFileSync(path.join(REPO, p), 'utf8').replace(/\r\n/g, '\n'));
const J = (p) => JSON.parse(fs.readFileSync(path.join(REPO, p), 'utf8'));
const coreOf = (s) => coreMap(s).c.join('');
const problems = []; const P = (m) => problems.push(m);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const M = JSON.parse(fs.readFileSync(process.env.C1_MATRIX ?? path.join(here, 'REMEDIATION_MATRIX.json'), 'utf8')); // C1_MATRIX: optional path, for mutation tests only
const inv = J(INV); const occ = inv.occurrences;
const STRATS = ['RETAIN_PENDING_RIGHTS_REVIEW', 'LOCATOR_AND_HASH_CANDIDATE', 'MINIMAL_EXCERPT_CANDIDATE', 'CANONICAL_REFERENCE_CANDIDATE', 'REQUIRED_FOR_TEXTUAL_COLLATION', 'HUMAN_EDITORIAL_REVIEW', 'ENGINEERING_BLOCKED'];

// 1. inputs unchanged
// Research CI tooling pins record the version read; drift there is reported, not fatal (CI fixtures swap the validator).
const TOOLING = new Set(['validateResearch', 'researchReadme']); const warnings = [];
for (const [k, v] of Object.entries(M.inputs)) if (lfSha(v.path) !== v.sha256Lf) (TOOLING.has(k) ? warnings.push.bind(warnings) : P)(`input ${k} changed: ${v.path}`);
if (M.inventory.sha256Lf !== lfSha(INV)) P('inventory changed since the matrix was built');

// 2. one-to-one coverage of the inventory ids
const rowIds = M.rows.map((r) => r.id);
if (new Set(rowIds).size !== rowIds.length) P('duplicate row id in the matrix');
const invIds = new Set(occ.map((o) => o.id));
for (const id of rowIds) if (!invIds.has(id)) P(`${id}: not an inventory occurrence`);
for (const id of invIds) if (!rowIds.includes(id)) P(`${id}: inventory occurrence missing from the matrix`);
if (M.rows.length !== occ.length || M.counts.occurrences !== occ.length) P(`row count ${M.rows.length} / counts ${M.counts.occurrences} vs inventory ${occ.length}`);
const byId = new Map(occ.map((o) => [o.id, o]));
for (const r of M.rows) { const o = byId.get(r.id); if (!o) continue; for (const k of ['file', 'loc', 'line', 'range', 'sha256', 'coreSha256', 'source']) if (!eq(r[k], o[k])) P(`${r.id}: ${k} differs from the inventory`); }

// 3. independent re-derivation of strategy, rule and priority
const idx = J(`${RS}/KNOWLEDGE_RECORD_INDEX.json`);
const W3 = `${RS}/knowledge-wave-3`, W2 = `${RS}/knowledge-wave-2`;
const PROJ = new Set([...idx.recordFiles, ...['supporting/SUPPORTING_STAR_SEMANTICS', 'supporting/PROFILE_COMPATIBILITY', 'supporting/BRIGHTNESS_PROVENANCE', 'supporting/TU_HOA_VARIANT_MATRIX', 'formation/FORMATION_ADJUDICATION', 'formation/OBSERVATION_TRIAGE', 'formation/PREDICATE_SPECIFICATIONS'].map((f) => `${W3}/${f}.json`), `${W2}/BRIGHTNESS_SOURCE_MATRIX.json`, `${W2}/TU_HOA_STEM_TABLE.json`]);
const slugs = new Set(J(`${RS}/sprint-9c/review-manifest.json`).map((x) => x.slug));
const s9 = (o) => { const a = o.file.match(/sprint-9c\/passages\/([^/]+)\.txt$/); const b = o.file.match(/sprint-9c\/reviews\/([^/]+)\/review-[ab]\.json$/); return (a && slugs.has(a[1])) || (b && slugs.has(b[1]) && o.loc === '$.quotation'); };
const SUPP = `${RS}/full-knowledge-audit/formation-evidence-supplement.json`;
const blocked = (o) => PROJ.has(o.file) || o.file === SUPP || s9(o);
const units = {}; const unit = (o) => { const m = (units[o.file] ??= (() => { const raw = fs.readFileSync(path.join(REPO, o.file), 'utf8'); if (o.file.endsWith('.json')) { try { JSON.parse(raw); return new Map(jsonStrings(raw).map((u) => [u.path, u.value])); } catch { /* lines */ } } return new Map(raw.split(/\r?\n/).map((v, n) => [`L${n + 1}`, v])); })()); return m.get(o.loc); };
const textOf = new Map();
for (const o of occ) { const v = unit(o); const t = typeof v === 'string' ? v.normalize('NFC').slice(o.range[0], o.range[1]) : null; if (t === null || sha(t) !== o.sha256) P(`${o.id}: text no longer at its location`); else textOf.set(o.id, t); }
const spanCores = fs.readdirSync(path.join(REPO, 'docs/knowledge/passages')).map((d) => path.join(REPO, 'docs/knowledge/passages', d, 'span.txt')).filter((f) => fs.existsSync(f)).map((f) => coreOf(fs.readFileSync(f, 'utf8').normalize('NFC')));
const inSpan = (o) => { const c = coreOf(textOf.get(o.id) ?? ''); return c.length >= 20 && spanCores.some((s) => s.includes(c)); };
const AR = { STRUCTURED_FIELD: 0, NAMED_IN_CONTEXT: 1, SOURCE_NAMED_ELSEWHERE_IN_FILE: 2, OTHER_SOURCE_NAMED_IN_CONTEXT: 3, NONE: 4 };
const key = (o) => [o.dependents.length ? 0 : 1, o.detection === 'STRUCTURED_SOURCE_FIELD' ? 0 : 1, o.sourceLocator?.contiguousInSource ? 0 : 1, o.locatorPresent ? 0 : 1, AR[o.attribution], o.file, o.loc, o.range[0]];
const canon = new Map();
for (const o of occ) { const c = canon.get(o.coreSha256); if (!c) { canon.set(o.coreSha256, o); continue; } const a = key(o), b = key(c); const i = a.findIndex((x, n) => x !== b[n]); if (i >= 0 && a[i] < b[i]) canon.set(o.coreSha256, o); }
const N = (o, v) => o.necessity === v;
const LADDER = [
  ['R1', 'RETAIN_PENDING_RIGHTS_REVIEW', (o) => N(o, 'TERMS_ONLY_NOT_A_PASSAGE')],
  ['R2', 'ENGINEERING_BLOCKED', blocked],
  ['R3', 'HUMAN_EDITORIAL_REVIEW', (o) => N(o, 'CODE_LITERAL_REVIEW_INDIVIDUALLY') || N(o, 'LOCATOR_MISSING_TEXT_IS_THE_ONLY_ANCHOR') || !o.sourceLocator],
  ['R4', 'HUMAN_EDITORIAL_REVIEW', (o) => N(o, 'NOT_A_QUOTATION_PARAPHRASE_OR_LOCATOR_POSSIBLE')],
  ['R5', 'LOCATOR_AND_HASH_CANDIDATE', (o) => o.dependents.length > 0 && o.sourceLocator.contiguousInSource],
  ['R6', 'REQUIRED_FOR_TEXTUAL_COLLATION', (o) => N(o, 'WORDING_COMPARED_SHORTEN_TO_COMPARED_SEGMENT_OR_HASH_PLUS_DIFF')],
  ['R7', 'CANONICAL_REFERENCE_CANDIDATE', (o) => canon.get(o.coreSha256) !== o || inSpan(o)],
  ['R8', 'HUMAN_EDITORIAL_REVIEW', (o) => !o.sourceLocator.contiguousInSource],
  ['R9', 'LOCATOR_AND_HASH_CANDIDATE', (o) => N(o, 'LOCATOR_PLUS_HASH_WOULD_SERVE')],
  ['R10a', 'MINIMAL_EXCERPT_CANDIDATE', (o) => N(o, 'SHORTEN_OR_LOCATOR_PLUS_HASH') && o.nfcCodePoints > 40],
  ['R10b', 'LOCATOR_AND_HASH_CANDIDATE', (o) => N(o, 'SHORTEN_OR_LOCATOR_PLUS_HASH')],
  ['R11', 'HUMAN_EDITORIAL_REVIEW', () => true],
];
if (!eq(M.rules.map((r) => [r.id, r.strategy]), LADDER.map(([id, s]) => [id, s]))) P('rule list differs from this check\'s ladder');
const ACT = new Set(STRATS.slice(1, 4)); const WEAK = new Set(['NONE', 'SOURCE_NAMED_ELSEWHERE_IN_FILE', 'OTHER_SOURCE_NAMED_IN_CONTEXT']);
const prio = (s, o) => (s === 'RETAIN_PENDING_RIGHTS_REVIEW' || s === 'ENGINEERING_BLOCKED' ? 4
  : ACT.has(s) && o.textKind === 'PROSE_OR_VERSE' && (o.nfcCodePoints > 80 || WEAK.has(o.attribution)) ? 1
    : (ACT.has(s) && o.textKind !== 'TERM_OR_NAME_SEQUENCE' && o.nfcCodePoints > 40) || (o.textKind === 'PROSE_OR_VERSE' && o.nfcCodePoints > 40) ? 2 : 3);
const rowById = new Map(M.rows.map((r) => [r.id, r]));
for (const o of occ) {
  const r = rowById.get(o.id); if (!r) continue;
  const [id, s] = LADDER.find(([, , t]) => t(o));
  if (r.rule !== id || r.strategy !== s) P(`${o.id}: matrix ${r.rule}/${r.strategy}, recomputed ${id}/${s}`);
  if (id === 'R2') { const [id2, s2] = LADDER.find(([i, , t]) => i !== 'R2' && t(o)); if (r.ruleIfUnblocked !== id2 || r.strategyIfUnblocked !== s2) P(`${o.id}: strategyIfUnblocked differs`); }
  if (r.priority !== prio(s, o)) P(`${o.id}: priority ${r.priority}, recomputed ${prio(s, o)}`);
  if (r.inFrozenProjectionInput !== PROJ.has(o.file)) P(`${o.id}: inFrozenProjectionInput differs`);
  if (r.releaseAuthorized !== 'NO' || r.states.includes('RELEASE_AUTHORIZED') || r.states.includes('ENGINEERING_READY')) P(`${o.id}: forbidden state`);
  if (!STRATS.includes(r.strategy)) P(`${o.id}: strategy outside the vocabulary`);
}
const ranks = M.rows.map((r) => r.rank).sort((a, b) => a - b);
if (!ranks.every((x, i) => x === i + 1)) P('ranks are not 1..n');
const sorted = [...M.rows].sort((a, b) => a.priority - b.priority || b.nfcCodePoints - a.nfcCodePoints || (a.id < b.id ? -1 : 1));
if (!sorted.every((r, i) => r.rank === i + 1)) P('rank order differs from rankOrder');

// 4. counts recomputed
const tally = (f) => { const t = {}; for (const r of M.rows) { const k = f(r); t[k] = (t[k] ?? 0) + 1; } return t; };
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort());
if (!eq(M.counts.byStrategy, Object.fromEntries(STRATS.map((s) => [s, M.rows.filter((r) => r.strategy === s).length])))) P('counts.byStrategy differs');
if (!eq(M.counts.byRule, sortObj(tally((r) => r.rule)))) P('counts.byRule differs');
if (!eq(M.counts.byPriority, sortObj(tally((r) => `P${r.priority}`)))) P('counts.byPriority differs');
if (Object.values(M.counts.byStrategy).reduce((a, b) => a + b, 0) !== occ.length) P('strategy counts do not sum to the inventory');

// 5. no text: allowed row keys only, and no 16-code-point window of any occurrence in this directory
const ROW_KEYS = new Set(['id', 'file', 'loc', 'line', 'range', 'sha256', 'coreSha256', 'source', 'strategy', 'rule', 'strategyIfUnblocked', 'ruleIfUnblocked', 'priority', 'rank', 'blockers', 'dependentChecks', 'nfcCodePoints', 'coreChars', 'textKind', 'detection', 'attribution', 'purpose', 'necessity', 'evidenceDependency', 'duplication', 'essentialToClaim', 'locatorPlusHashPreserves', 'exactTextForCollation', 'shorterSpan', 'sourceOffsets', 'sourceLocator', 'wholeField', 'inFrozenProjectionInput', 'replacementBreaksPriorCheck', 'states', 'releaseAuthorized']);
for (const r of M.rows) for (const k of Object.keys(r)) if (!ROW_KEYS.has(k)) P(`${r.id}: unexpected key ${k}`);
const TITLES = ['Tử Vi Đẩu Số Tân Biên', 'Tử Vi Đẩu Số Toàn Thư', 'Tử Vi Hàm Số', 'Vân Đằng Thái Thứ Lang', 'Thái Thứ Lang', 'Vũ Tài Lục', 'Nguyễn Phát Lộc', 'Tử Vi Đẩu Số'];
let own = fs.readdirSync(here).map((f) => fs.readFileSync(path.join(here, f), 'utf8').normalize('NFC')).join('\n');
for (const t of TITLES) own = own.split(t).join(' ');
let leaks = 0;
for (const [id, t] of textOf) { const cps = [...t]; for (let i = 0; i + 16 <= cps.length; i++) if (own.includes(cps.slice(i, i + 16).join(''))) { leaks++; P(`${id}: a 16-code-point window of the occurrence appears in quotation-classification/`); break; } }

const out = { occurrences: occ.length, matrixRows: M.rows.length, byStrategy: M.counts.byStrategy, byPriority: M.counts.byPriority, leaks, warnings, problems };
console.log(JSON.stringify(out, null, 1));
process.exit(problems.length ? 1 : 0);
