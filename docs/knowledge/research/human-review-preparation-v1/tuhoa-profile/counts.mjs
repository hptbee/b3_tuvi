#!/usr/bin/env node
// Read-only self-check for tuhoa-profile/ (R6). Writes nothing.
// Exit 0 when every check passes, 1 otherwise.
// Research-file checks are strict. Runtime-derived checks (tuHoaMap.json) run only while
// the file's LF sha256 equals the hash recorded in TUHOA_PROFILE_DECISIONS.json; on drift
// or absence they are skipped with a warning and do not affect the exit code.
// Drift simulation: set TUHOA_PROFILE_RUNTIME_PATH to another file (read instead of the
// backend table); the backend file itself is never touched.
// Usage (repo root): node docs/knowledge/research/human-review-preparation-v1/tuhoa-profile/counts.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RES = path.resolve(HERE, '..', '..');
const REPO = path.resolve(RES, '..', '..', '..');
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };
const lf = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

// 1. Own files: UTF-8, LF, trailing newline, no long CJK runs (no passages).
const own = ['TUHOA_PROFILE_DECISIONS.json', 'TUHOA_PROFILE_DECISIONS.md', 'README.md', 'counts.mjs'];
for (const f of own) {
  const p = path.join(HERE, f);
  if (!fs.existsSync(p)) { problems.push(`missing ${f}`); continue; }
  const raw = fs.readFileSync(p, 'utf8');
  check(!raw.includes('\r'), `${f}: CR found (must be LF)`);
  check(raw.endsWith('\n'), `${f}: no trailing newline`);
  if (f !== 'counts.mjs') {
    const runs = raw.match(/[㐀-鿿豈-﫿]{5,}/g) || [];
    check(runs.length === 0, `${f}: CJK run of 5+ characters (${runs.slice(0, 3).join(', ')})`);
  }
}
const names = fs.readdirSync(HERE);
check(!names.some((n) => /^validate.*\.mjs$/.test(n) || /\.test\.mjs$/.test(n)), 'forbidden validate*/test file present');

const J = JSON.parse(fs.readFileSync(path.join(HERE, 'TUHOA_PROFILE_DECISIONS.json'), 'utf8'));

// 2. Nothing selected or chosen anywhere.
(function walk(node, trail) {
  if (Array.isArray(node)) { node.forEach((v, i) => walk(v, `${trail}[${i}]`)); return; }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (/selected|chosen/i.test(k)) check(v === false || v === null, `${trail}.${k} must be false or null`);
      walk(v, `${trail}.${k}`);
    }
  }
})(J, '$');

// 3. Decisions: ids, owners, states, counts.
const vocab = new Set(J.stateVocabulary);
const never = new Set(J.neverClaimed);
const ids = J.decisions.map((d) => d.decisionId);
check(new Set(ids).size === ids.length, 'duplicate decisionId');
for (const req of ['HW-01', 'HW-10', 'SA-12', 'SA-13', 'SA-14', 'SA-15']) check(ids.includes(req), `missing decision ${req}`);
const parts = J.decisions.flatMap((d) => (d.parts || []).map((p) => p.partId));
const byOwner = {}; const byState = {};
for (const d of J.decisions) {
  check(['OWNER', 'DOMAIN_REVIEWER', 'PANEL'].includes(d.decisionOwner), `${d.decisionId}: bad owner`);
  check(vocab.has(d.state) && !never.has(d.state), `${d.decisionId}: bad state ${d.state}`);
  check(Array.isArray(d.evidence) && d.evidence.length > 0, `${d.decisionId}: no evidence`);
  check(Array.isArray(d.unblocks) && d.unblocks.length > 0, `${d.decisionId}: no unblocks`);
  check(d.why && d.why.length > 0, `${d.decisionId}: no why`);
  byOwner[d.decisionOwner] = (byOwner[d.decisionOwner] || 0) + 1;
  byState[d.state] = (byState[d.state] || 0) + 1;
  const known = new Set([...ids, ...parts, 'HW31-A-02', 'HW3-C-10', 'HQ-02']);
  for (const dep of d.dependsOn || []) {
    const tok = dep.split(' ')[0];
    check(known.has(tok), `${d.decisionId}: unknown dependency ${tok}`);
  }
}
const C = J.counts;
check(C.decisions === J.decisions.length, `counts.decisions ${C.decisions} != ${J.decisions.length}`);
check(JSON.stringify(sortObj(C.decisionsByOwner)) === JSON.stringify(sortObj(byOwner)), 'counts.decisionsByOwner mismatch');
check(JSON.stringify(sortObj(C.decisionsByState)) === JSON.stringify(sortObj(byState)), 'counts.decisionsByState mismatch');
check(C.hw10Parts === parts.filter((p) => p.startsWith('HW-10.')).length, 'counts.hw10Parts mismatch');
check(C.newQuestions === J.decisions.filter((d) => d.newQuestion === true).length, 'counts.newQuestions mismatch');

// 4. Matrix.
const wit = new Map(J.witnesses.map((w) => [w.witnessId, w]));
check(C.witnesses === J.witnesses.length, 'counts.witnesses mismatch');
for (const w of J.witnesses) check(w.humanVerified === false, `${w.witnessId}: humanVerified must be false`);
for (const w of J.witnesses.filter((x) => x.era === 'Ming')) check(w.aiOnly === true, `${w.witnessId}: Ming witness must be aiOnly`);
const rows = J.matrixRows;
check(C.matrixRows === rows.length, `counts.matrixRows ${C.matrixRows} != ${rows.length}`);
check(new Set(rows.map((r) => r.rowId)).size === rows.length, 'duplicate rowId');
const byCell = {};
for (const r of rows) {
  byCell[r.cell] = (byCell[r.cell] || 0) + 1;
  check(wit.has(r.witnessId), `${r.rowId}: unknown witness ${r.witnessId}`);
  check(r.locator && r.reading, `${r.rowId}: missing locator or reading`);
  if (r.witnessId.startsWith('MING_')) check(r.aiOnly === true, `${r.rowId}: Ming row must be aiOnly`);
  if (r.witnessId === 'RUNTIME') check(r.kind === 'COMPARISON_NOT_WITNESS', `${r.rowId}: runtime row must be COMPARISON_NOT_WITNESS`);
}
check(JSON.stringify(sortObj(C.matrixRowsByCell)) === JSON.stringify(sortObj(byCell)), 'counts.matrixRowsByCell mismatch');
check(C.matrixRowsAiOnly === rows.filter((r) => r.aiOnly).length, 'counts.matrixRowsAiOnly mismatch');
check(C.matrixRowsRuntimeComparison === rows.filter((r) => r.witnessId === 'RUNTIME').length, 'counts.matrixRowsRuntimeComparison mismatch');
check(C.otherDivergences === J.otherDivergences.length, 'counts.otherDivergences mismatch');
check(C.profileOptions === J.profileOptions.length, 'counts.profileOptions mismatch');
check(C.conditionsNeedingProfileDecision === J.conditionsNeedingProfileDecision.length, 'counts.conditionsNeedingProfileDecision mismatch');
check(C.testRequirementsGeneral === J.testRequirements.general.length, 'counts.testRequirementsGeneral mismatch');
check(C.testRequirementsPerOption === J.testRequirements.perOption.length, 'counts.testRequirementsPerOption mismatch');

// 5. Differing cells agree with the wave-3 matrix (read only).
const W3 = JSON.parse(lf(path.join(RES, 'knowledge-wave-3/supporting/TU_HOA_VARIANT_MATRIX.json')));
const w3cells = W3.differingCells.map((c) => c.stem + c.slot).sort();
check(JSON.stringify(w3cells) === JSON.stringify([...J.agreementSummary.differingCells].sort()), 'differingCells differ from wave-3 matrix');
check(JSON.stringify(Object.keys(byCell).sort()) === JSON.stringify(w3cells), 'matrix cells differ from wave-3 differingCells');

// 6. Runtime comparison rows equal tuHoaMap.json (read only), guarded by the recorded hash.
const warnings = [];
const RT_REL = 'backend/src/data/tuHoaMap.json';
const rec = (J.runtimeObservation.observedBackendFiles || []).find((f) => f.path === RT_REL);
check(rec && /^[0-9a-f]{64}$/.test(rec.sha256Lf), `recorded sha256 for ${RT_REL} missing`);
const rtPath = process.env.TUHOA_PROFILE_RUNTIME_PATH ? path.resolve(process.env.TUHOA_PROFILE_RUNTIME_PATH) : path.join(REPO, RT_REL);
let rtText = null;
try { rtText = lf(rtPath); } catch { rtText = null; }
const rtHash = rtText === null ? 'MISSING' : crypto.createHash('sha256').update(rtText, 'utf8').digest('hex');
if (rec && rtHash === rec.sha256Lf) {
  const RT = JSON.parse(rtText);
  for (const r of rows.filter((x) => x.witnessId === 'RUNTIME')) {
    const m = r.locator.match(/key (\d) index (\d)/);
    check(m && RT[m[1]][Number(m[2])] === r.reading, `${r.rowId}: runtime reading does not match tuHoaMap.json`);
  }
} else {
  warnings.push(`runtime drift: ${RT_REL} (read from ${rtPath}) recorded sha256 ${rec ? rec.sha256Lf : 'NONE'}, current ${rtHash}; runtime-derived checks skipped (rows M-06, M-15, M-21, M-28 describe the observed table)`);
}
for (const w of warnings) console.warn(`WARN: ${w}`);

// 7. Qing excerpt line citations point at excerpt text lines with the expected WS2 line headers.
const ws2 = lf(path.join(RES, 'source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt')).split('\n');
const expect = { 21: 76, 23: 78, 25: 80, 27: 82, 29: 84 };
for (const [fileLine, wsLine] of Object.entries(expect)) {
  const header = ws2[Number(fileLine) - 2] || '';
  check(header.startsWith('@@ rev=1963110') && header.includes(`lines=${wsLine}-${wsLine}`), `ws2-1963110.txt:${fileLine} is not WS2:${wsLine}`);
}

// 8. TP-OP-01 operand list covers every star abbreviation in the committed Qing rows (WS2:78-82).
const op = J.decisions.find((d) => d.decisionId === 'TP-OP-01')?.operandList;
check(op && op.items.length === C.operandListItems, 'counts.operandListItems mismatch');
if (op) {
  const rowsText = [23, 25, 27].map((n) => ws2[n - 1]).join('');
  const stems = '甲乙丙丁戊己庚辛壬癸';
  const filler = '为伴交侵位寻主最平首至临宿是停';
  const fullTails = '贞门狼';
  const covered = new Set(op.items.flatMap((i) => i.abbr.split(' / ')));
  const used = new Set((rowsText.match(/[㐀-鿿]/g) || []).filter((ch) => !stems.includes(ch) && !filler.includes(ch) && !fullTails.includes(ch)));
  for (const ch of used) check(covered.has(ch), `TP-OP-01 operandList lacks abbreviation ${ch} (ws2-1963110.txt:23-27)`);
}

function sortObj(o) { return Object.fromEntries(Object.entries(o || {}).sort(([a], [b]) => (a < b ? -1 : 1))); }

if (problems.length) {
  console.error(`FAIL (${problems.length})`);
  for (const p of problems) console.error(` - ${p}`);
  process.exit(1);
}
console.log(`OK: ${J.decisions.length} decisions (${Object.entries(sortObj(byOwner)).map(([k, v]) => `${k} ${v}`).join(', ')}), ${rows.length} matrix rows (${Object.entries(sortObj(byCell)).map(([k, v]) => `${k} ${v}`).join(', ')}), nothing selected; runtime checks ${warnings.length ? 'SKIPPED (drift)' : 'run'}.`);
