#!/usr/bin/env node
// A6 read-only self-check. Default mode needs only committed files.
// Optional: B3_SCRATCH=<dir holding sv2/D/net/ or the net dir itself> re-checks against the stored wikitexts.
// Exit 1 on any mismatch. Reads nothing under backend/.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PACKET = path.resolve(HERE, '..');
const RESEARCH = path.resolve(PACKET, '..');
const ROOT = path.resolve(RESEARCH, '..', '..', '..');
const errors = [];
const fail = (m) => errors.push(m);
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const readLF = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(readLF(p));
const cp = (s) => [...s];

const assign = json(path.join(PACKET, 'BACKLOG_ASSIGNMENT.json'));
const dec = json(path.join(HERE, 'DECISIONS.json'));
const rep = json(path.join(HERE, 'REPRODUCTION.json'));
const esc = json(path.join(HERE, 'ESCALATIONS.json'));
const map = json(path.join(RESEARCH, 'source-reproducibility-v3/repin-850734/REPIN_MAP.json'));
const r4 = json(path.join(RESEARCH, 'human-review-preparation-v1/repin-human-review/REPIN_REVIEW_CASES.json'));

const STATES = new Set(['AI_RECOMMENDED_FOR_VN_PROFILE', 'AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'TEXTUALLY_SUPPORTED', 'INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT', 'ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE']);
const CLASSES = new Set(['VN_EDITORIAL_CHOICE', 'SOURCE_SPECIFIC_CHOICE', 'VALID_ALTERNATIVE', 'UNRESOLVED_EVIDENCE', 'RIGHTS_OR_POLICY_BLOCKER', 'LOW_PRIORITY_NO_PRODUCT_IMPACT']);
const FORBIDDEN = ['SOURCE_VERIFIED', 'HUMAN_VERIFIED', 'EXPERT_APPROVED', 'RELEASE_AUTHORIZED'];
const FIELDS = ['id', 'topic', 'question', 'questionKind', 'selected', 'alternatives', 'evidence', 'sourceFamily', 'edition', 'whyFitsVietnameseUsage', 'strongestCounterargument', 'confidence', 'uncertainty', 'runtimeImpact', 'chartOutputImpact', 'compatibilityStrategy', 'implementationPermittedNow', 'states'];

// 1. dispositions cover exactly the A6 rows
const mine = assign.rows.filter((r) => r.assignedTo === 'A6').map((r) => r.id).sort();
const got = dec.dispositions.map((d) => d.id).sort();
if (JSON.stringify(mine) !== JSON.stringify(got)) fail(`disposition ids ${got} != A6 rows ${mine}`);
if (mine.length !== 13) fail(`A6 rows ${mine.length} != 13`);
const recIds = new Set(dec.records.map((r) => r.id));
for (const d of dec.dispositions) {
  if (!CLASSES.has(d.class)) fail(`${d.id}: bad class ${d.class}`);
  if (!d.states.length || d.states.some((s) => !STATES.has(s))) fail(`${d.id}: bad states`);
  if (d.humanGateUnchanged !== true) fail(`${d.id}: humanGateUnchanged`);
  if (!d.rationale) fail(`${d.id}: rationale`);
  for (const r of d.records) if (!recIds.has(r)) fail(`${d.id}: unknown record ${r}`);
  if (d.states.some((s) => s === 'INSUFFICIENT_EVIDENCE' || s === 'UNRESOLVED_CONFLICT') && d.states.length > 1 && !(d.statesScope && d.states.every((s) => d.statesScope[s]))) fail(`${d.id}: mixed states without statesScope`);
}
// 2. records carry contract fields
for (const r of dec.records) {
  for (const f of FIELDS) if (!(f in r)) fail(`${r.id}: missing ${f}`);
  if (!['HISTORICAL_READING', 'VN_PRODUCT_CONVENTION', 'METHODOLOGY'].includes(r.questionKind)) fail(`${r.id}: questionKind`);
  if (!['NONE', 'INTERNAL_OPT_IN_ONLY', 'SEPARATE_PR_REQUIRED'].includes(r.implementationPermittedNow)) fail(`${r.id}: implementationPermittedNow`);
  if (!['HIGH', 'MEDIUM', 'LOW'].includes(r.confidence && r.confidence.level)) fail(`${r.id}: confidence`);
  if (r.states.some((s) => !STATES.has(s))) fail(`${r.id}: bad state`);
  if (r.selected === null && !r.states.some((s) => s === 'INSUFFICIENT_EVIDENCE' || s === 'UNRESOLVED_CONFLICT')) fail(`${r.id}: null selection without INSUFFICIENT/UNRESOLVED`);
  if (/\d+(\.\d+)?\s*%/.test(JSON.stringify(r.confidence))) fail(`${r.id}: numeric confidence`);
  const unresolved = r.states.filter((s) => s === 'INSUFFICIENT_EVIDENCE' || s === 'UNRESOLVED_CONFLICT');
  if (r.selected !== null && unresolved.length && !(r.statesScope && r.states.every((s) => r.statesScope[s]))) fail(`${r.id}: selected + unresolved state without statesScope`);
}
const allStates = JSON.stringify([dec.records.map((r) => r.states), dec.dispositions.map((d) => d.states), esc.map((e) => e.state)]);
for (const f of FORBIDDEN) if (allStates.includes(f)) fail(`forbidden state ${f}`);

// 3. reproduction agrees with REPIN_MAP and R4, and citations re-check on committed files
const caseIds = r4.cases.map((c) => c.id).sort();
if (JSON.stringify(rep.cases.map((c) => c.id).sort()) !== JSON.stringify(caseIds)) fail('REPRODUCTION case ids != R4 case ids');
let spanChecks = 0;
for (const c of rep.cases) {
  const e = map.entries.find((x) => x.occurrenceId === c.id);
  const k = r4.cases.find((x) => x.id === c.id);
  const L = readLF(path.join(ROOT, e.file)).split('\n');
  const line = L[e.line - 1] || '';
  const i = line.indexOf(e.citationText);
  const j = i >= 0 ? line.indexOf('850734', i) : -1;
  if (j < 0 || cp(line.slice(0, j)).length + 1 !== e.column) fail(`${c.id}: citation not at ${e.file}:${e.line}:${e.column}`);
  if (c.citing.columnAgrees !== true) fail(`${c.id}: stored columnAgrees`);
  if (c.id === 'R850734-052') { if (c.spans.length) fail('052 spans'); continue; }
  if (c.spans.length !== e.spans.length) fail(`${c.id}: span count`);
  c.spans.forEach((s, n) => {
    spanChecks++;
    const t = e.spans[n].text;
    if (s.textSha256 !== sha(t) || s.textSha256 !== k.spans[n].textSha256) fail(`${c.id}/${n}: textSha256`);
    const inCiting = []; L.forEach((l, q) => { if (l.includes(t)) inCiting.push(q + 1); });
    if (JSON.stringify(inCiting) !== JSON.stringify(s.citingFileLinesContainingSpan)) fail(`${c.id}/${n}: citing lines`);
    if (c.id !== 'R850734-035' && !inCiting.length) fail(`${c.id}/${n}: span absent from citing file`);
    const nl = e.newLocator[n];
    if (!s.uniqueLocator || s.uniqueLocator.line !== nl.line || s.uniqueLocator.revision !== nl.revision) fail(`${c.id}/${n}: locator vs REPIN_MAP`);
    if (k.proposedLocator[n].line !== s.uniqueLocator.line) fail(`${c.id}/${n}: locator vs R4`);
  });
}
// 4. decisions use the reproduced locators
const sel = (id) => dec.records.find((r) => r.id === id).selected;
const repLines = (id) => rep.cases.find((c) => c.id === id).spans.map((s) => s.uniqueLocator.line);
const chk = (id, arr) => { if (JSON.stringify(arr.map((x) => x.line)) !== JSON.stringify(repLines(id))) fail(`${id}: DECISIONS locator != REPRODUCTION`); };
for (const id of ['R850734-002', 'R850734-004', 'R850734-020']) chk(id, sel('A6-R850734-G1-LOCATOR')[id]);
for (const id of ['R850734-013', 'R850734-029']) chk(id, sel('A6-R850734-G2-LOCATOR')[id]);
for (const id of ['R850734-014', 'R850734-030', 'R850734-035']) chk(id, sel('A6-R850734-G3-LOCATOR')[id]);
for (const id of ['R850734-009', 'R850734-025']) chk(id, sel('A6-R850734-G4-PRODUCT-CITATION').locatorForThe850734Occurrence);
chk('R850734-054', sel('A6-R850734-G6-WITNESS-LAYER').locator);
if (rep.g5.total !== 64 || rep.g5.linesContainingTerm['卷一'] !== 27 || rep.g5.linesContainingTerm['卷二'] !== 29 || rep.g5.linesContainingTerm['卷三'] !== 8) fail('g5 counts');
if (rep.g6.digestEqualsL45WithVariantSubstituted !== true || rep.g6.digestEqualsStoredL45 !== false) fail('g6 digest facts');
// frozen decision digests read from committed files
const d054 = json(path.join(RESEARCH, 'sprint-9c/decisions/de-ngo-hung-do.json'));
const d035 = json(path.join(RESEARCH, 'sprint-9c/decisions/thuy-trung-que-ngac.json'));
if (d054.sourceDigest !== rep.g6.sprint9cDecisionSourceDigest || d035.sourceDigest !== rep.g3.sprint9cThuyTrungSourceDigest) fail('9C digests');
if (sha(map.entries.find((x) => x.occurrenceId === 'R850734-035').spans[0].text) !== d035.sourceDigest) fail('035 inherited span digest');

// 5. no passage text: no 4-code-point window of any case span (or, in scratch mode, of any context line) in this folder
const files = fs.readdirSync(HERE).filter((f) => !fs.statSync(path.join(HERE, f)).isDirectory());
for (const f of files) if (/^validate.*\.mjs$|\.test\.mjs$/.test(f)) fail(`forbidden file name ${f}`);
const windows = new Set();
const addWin = (t) => { const a = cp(t); for (let q = 0; q + 4 <= a.length; q++) { const w = a.slice(q, q + 4).join(''); if (/^[\p{Script=Han}]{4}$/u.test(w)) windows.add(w); } };
for (const c of rep.cases) { const e = map.entries.find((x) => x.occurrenceId === c.id); for (const s of e.spans || []) addWin(s.text); }
// 6. format
const texts = {};
for (const f of files) {
  const buf = fs.readFileSync(path.join(HERE, f));
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) fail(`${f}: BOM`);
  const t = buf.toString('utf8');
  if (t.includes('\r')) fail(`${f}: CR`);
  if (!t.endsWith('\n')) fail(`${f}: no trailing newline`);
  if (Buffer.from(t, 'utf8').compare(buf) !== 0) fail(`${f}: not UTF-8`);
  texts[f] = t;
}
const leak = () => { for (const [f, t] of Object.entries(texts)) for (const w of windows) if (t.includes(w)) fail(`${f}: passage window found`); };

// scratch mode
let scratchChecks = 0;
const S = process.env.B3_SCRATCH;
if (S) {
  const net = fs.existsSync(path.join(S, 'sv2/D/net')) ? path.join(S, 'sv2/D/net') : S;
  const CH = { '卷一': 'rev7913704.wikitext', '卷二': 'rev1963110.wikitext', '卷三': 'rev2268626.wikitext' };
  for (const s of rep.scratchInputs) { scratchChecks++; if (sha(fs.readFileSync(path.join(net, s.file))) !== s.recordedPin) fail(`scratch ${s.file} hash`); }
  scratchChecks++; if (sha(fs.readFileSync(path.join(net, 'rendered_850734_zh-hant.html'))) !== rep.render.sha256Raw) fail('render hash');
  const lines = Object.fromEntries(Object.entries(CH).map(([j, f]) => [j, fs.readFileSync(path.join(net, f), 'utf8').split('\n')]));
  for (const c of rep.cases) for (const s of c.spans) {
    for (const h of s.literalHits) { scratchChecks++; if (sha(lines[h.juan][h.line - 1]) !== h.lineSha256) fail(`${c.id}: lineSha256 ${h.juan} L${h.line}`); }
    for (const h of s.nearHitsStrippedHammingLeqNover3) { scratchChecks++; if (sha(lines[h.juan][h.line - 1]) !== h.lineSha256) fail(`${c.id}: near lineSha256`); }
    const e = map.entries.find((x) => x.occurrenceId === c.id);
    const t = e.spans[s.spanIndex].text; let lit = 0;
    for (const L of Object.values(lines)) for (const l of L) lit += l.split(t).length - 1;
    scratchChecks++; if (lit !== s.literalHits.length) fail(`${c.id}/${s.spanIndex}: literal count`);
  }
  for (const g of Object.values(rep.contextLines)) for (const x of g) { scratchChecks++; const l = lines[x.juan][x.line - 1]; if (sha(l) !== x.lineSha256) fail(`context ${x.juan} L${x.line}`); addWin(l); }
  const wq = []; for (const [j, L] of Object.entries(lines)) L.forEach((l, q) => { if (l.includes('文曲')) wq.push({ juan: j, line: q + 1 }); });
  scratchChecks++; if (sha(JSON.stringify(wq)) !== rep.g5.candidateListSha256) fail('g5 candidate list');
  const l45 = lines['卷一'][44];
  scratchChecks++; if (sha(l45) !== rep.g6.storedL45Sha256 || sha(l45.replace(/凶/g, '兇')) !== d054.sourceDigest) fail('g6 L45');
  scratchChecks++; if (sha(cp(lines['卷一'][39]).slice(0, 23).join('')) !== d035.sourceDigest) fail('g3 L40 digest');
  // T1 locators cited in DECISIONS/CITATION_RESOLUTIONS (located only, never copied)
  const t1p = path.join(S, 'sv2/t1/tb_pypdf_regenerated.txt');
  if (fs.existsSync(t1p)) {
    const T = fs.readFileSync(t1p, 'utf8').replace(/\r\n/g, '\n').split('\n');
    const T1 = { 2455: 'af725bea', 2460: '70ef323b', 2461: 'ad6c510b', 2860: '16183661', 2861: '5e2d44d9', 2865: '8faed0c9', 3180: '74564da7', 3277: '44198fd8' };
    for (const [n, h] of Object.entries(T1)) { scratchChecks++; if (!sha(T[n - 1]).startsWith(h)) fail(`T1 L${n} hash`); }
    // no 16-code-point window of the cited T1 lines or their glosses appears in this folder
    const ranges = [[2453, 2468], [2858, 2870], [3178, 3184], [3275, 3282]];
    const tw = new Set();
    for (const [x, y] of ranges) for (let n = x; n <= y; n++) { const a2 = cp(T[n - 1].normalize('NFC').replace(/\s+/g, ' ').trim()); for (let q = 0; q + 16 <= a2.length; q++) tw.add(a2.slice(q, q + 16).join('')); }
    for (const [f, t] of Object.entries(texts)) { const tn = t.normalize('NFC').replace(/\s+/g, ' '); for (const w of tw) if (tn.includes(w)) fail(`${f}: T1 window found`); }
    // punctuation-insensitive variant: letters/digits only, lower case, 16 code points
    const strip = (x) => cp(x.normalize('NFC').toLowerCase()).filter((ch) => /[\p{L}\p{N}]/u.test(ch)).join('');
    const tw2 = new Set();
    for (const [x, y] of ranges) for (let n = x; n <= y; n++) { const a3 = cp(strip(T[n - 1])); for (let q = 0; q + 16 <= a3.length; q++) tw2.add(a3.slice(q, q + 16).join('')); }
    // catalog formation names are identifiers, not T1 prose
    const NAMES = ["Nhật Lệ Trung Thiên", "Thủy Trừng Quế Ngạc", "Thạch Trung Ẩn Ngọc", "Cự Nhật Đồng Cung"].map(strip);
    for (const w of [...tw2]) if (NAMES.some((nm) => nm.includes(w))) tw2.delete(w);
    for (const [f, t] of Object.entries(texts)) { const ts = strip(t); for (const w of tw2) if (ts.includes(w)) fail(`${f}: T1 window (punctuation-insensitive) found`); }
    scratchChecks++;
  }
}
leak();

const out = { mode: S ? 'scratch' : 'default', dispositions: dec.dispositions.length, records: dec.records.length, cases: rep.cases.length, spanChecks, passageWindows: windows.size, scratchChecks, errors };
console.log(JSON.stringify(out, null, 1));
process.exit(errors.length ? 1 : 0);
