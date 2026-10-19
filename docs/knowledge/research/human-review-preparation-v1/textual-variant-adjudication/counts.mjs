// R5 read-only self-check for TEXTUAL_VARIANT_DECISIONS.json.
// Writes nothing. Exits 1 on any mismatch. Paths are resolved from import.meta.url.
// Optional: B3_SCRATCH=<session scratch root containing sv2/D/net/rev*.wikitext> re-hashes qingLineHashes.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const research = join(here, '..', '..');
const repo = join(research, '..', '..', '..');
let failures = 0;
let checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { failures++; console.error('FAIL ' + msg); } };
const lf = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const lines = (p) => lf(p).split('\n');
const R = (p) => join(research, p);

// 1. Own files: UTF-8 without BOM, LF only, trailing newline, no Han run longer than 4.
const own = readdirSync(here).filter((f) => !f.startsWith('.'));
for (const f of own) {
  const buf = readFileSync(join(here, f));
  ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `${f}: no BOM`);
  ok(!buf.includes(0x0d), `${f}: LF only`);
  ok(buf[buf.length - 1] === 0x0a, `${f}: trailing newline`);
  const t = buf.toString('utf8');
  const long = t.match(/[㐀-䶿一-鿿豈-﫿]{5,}/g) || [];
  ok(long.length === 0, `${f}: no Han run > 4 (found ${long.slice(0, 3).join(', ')})`);
  ok(!/^(validate.*\.mjs|.*\.test\.mjs)$/.test(f), `${f}: forbidden file name`);
}

// 2. JSON structure.
const doc = JSON.parse(readFileSync(join(here, 'TEXTUAL_VARIANT_DECISIONS.json'), 'utf8'));
const V = doc.variants;
const STATES = ['RESEARCH_PREPARED', 'OWNER_DECISION_PENDING', 'HUMAN_REVIEW_PENDING', 'PANEL_DECISION_PENDING',
  'INDEPENDENT_CASE_DESIGN_PENDING', 'RIGHTS_PENDING', 'ENGINEERING_PENDING'];
ok(JSON.stringify(doc.stateVocabulary) === JSON.stringify(STATES), 'state vocabulary equals the contract');
ok(V.length === 30, `30 variants (got ${V.length})`);
V.forEach((v, i) => ok(v.id === `TXV-${String(i + 1).padStart(2, '0')}`, `id order at ${i} (${v.id})`));
const req = ['id', 'mapsTo', 'title', 'tier', 'canChangeInterpretation', 'canChangeRuleIdentity', 'differingCharacters',
  'witnesses', 'independence', 'classificationOptions', 'affected', 'reviewerQuestion', 'consequences', 'state',
  'secondaryStates', 'evidenceGaps', 'outcomeSelected', 'releaseAuthorized', 'b3ExposureNow', 'decisionOwner', 'secondaryDecisionOwners'];
const ROLE = { HUMAN_REVIEW_PENDING: 'DOMAIN_REVIEWER', OWNER_DECISION_PENDING: 'OWNER', RESEARCH_PREPARED: 'none' };
const CV = ['YES', 'CONDITIONAL', 'NO'];
for (const v of V) {
  for (const k of req) ok(k in v, `${v.id}: field ${k}`);
  ok(STATES.includes(v.state), `${v.id}: state in vocabulary`);
  for (const s of v.secondaryStates) ok(STATES.includes(s), `${v.id}: secondary state ${s}`);
  ok(ROLE[v.state] === v.decisionOwner, `${v.id}: decisionOwner ${v.decisionOwner} for ${v.state}`);
  ok(v.outcomeSelected === false, `${v.id}: outcomeSelected false`);
  ok(v.releaseAuthorized === 'NO', `${v.id}: releaseAuthorized NO`);
  const ci = v.canChangeInterpretation.value.split(' ')[0];
  const cr = v.canChangeRuleIdentity.value.split(' ')[0];
  ok(CV.includes(ci) && CV.includes(cr), `${v.id}: canChange values`);
  const tier = (ci !== 'NO' || cr !== 'NO') ? 'P1' : (['TXV-05', 'TXV-07'].includes(v.id) ? 'P2' : 'P3');
  ok(v.tier === tier, `${v.id}: tier ${v.tier} expected ${tier}`);
  for (const o of v.classificationOptions) ok(o.option in doc.classificationVocabulary, `${v.id}: option ${o.option}`);
  ok(v.witnesses.length >= 1 && v.consequences.length >= 1, `${v.id}: witnesses and consequences present`);
}
// no selected/chosen flag set anywhere
const walk = (o, path) => {
  if (o && typeof o === 'object') {
    for (const [k, val] of Object.entries(o)) {
      if (/^(selected|chosen|isSelected|isChosen|canonical)$/i.test(k)) ok(val !== true, `${path}.${k} is not true`);
      walk(val, `${path}.${k}`);
    }
  }
};
walk(doc, '$');
const raw = readFileSync(join(here, 'TEXTUAL_VARIANT_DECISIONS.json'), 'utf8');
ok(!/"state":\s*"(SOURCE_VERIFIED|HUMAN_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED)"/.test(raw), 'no forbidden state value');

// summary recount
const cnt = (f) => V.reduce((m, v) => { const k = f(v); m[k] = (m[k] || 0) + 1; return m; }, {});
ok(JSON.stringify(cnt((v) => v.tier)) === JSON.stringify(doc.summary.byTier), 'summary.byTier');
ok(JSON.stringify(cnt((v) => v.state)) === JSON.stringify(doc.summary.byPrimaryState), 'summary.byPrimaryState');
ok(doc.summary.outcomesSelected === 0, 'summary.outcomesSelected 0');

// every TC item mapped
const tc = JSON.parse(readFileSync(R('citation-readiness-v1/textual-conflicts/TEXTUAL_CONFLICTS.json'), 'utf8'));
const mapped = new Set(V.flatMap((v) => v.mapsTo.map((m) => m.split(' ')[0])));
for (const c of tc.conflicts) ok(mapped.has(c.id), `${c.id} mapped`);
ok(tc.conflicts.length === 15, 'TC has 15 conflicts');

// 3. Repository facts used by the packet.
const IZ3 = lines(R('juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt'));
const W2 = lines(R('juan2-palace/foundational-single-star-packet/derived-juan2.txt'));
const occ = (L, s) => L.flatMap((l, i) => Array(l.split(s).length - 1).fill(i + 1));
ok(JSON.stringify(occ(IZ3, '叠')) === JSON.stringify([154, 155, 161, 365, 475, 475]), 'IZ3 叠 positions');
ok(occ(IZ3, '迭').length === 0 && occ(IZ3, '疊').length === 0, 'IZ3 has no 迭 or 疊');
ok(JSON.stringify(occ(IZ3, '雕')) === JSON.stringify([541]) && occ(IZ3, '凋').length === 0, 'IZ3 雕 at 541 only, no 凋');
const tham = lines(R('knowledge-first-batch-11/qa-tham_lang-excerpt.txt'));
const that = lines(R('knowledge-first-batch-12/qa-that_sat-excerpt.txt'));
ok(occ(tham, '叠').join() === '3' && occ(that, '叠').join() === '3,3', 'qa copies 叠 at L3 (1 + 2)');
const zh = V.find((v) => v.id === 'TXV-05').affected.counts;
ok(zh.repoPositionsZhTwForm === 6 + 1 + 2, 'TXV-05 repo position count');
ok(JSON.stringify([...new Set(occ(W2, '地空'))]) === JSON.stringify([505, 506, 508, 509, 510, 512]), 'W2 地空 lines');
ok(JSON.stringify([...new Set(occ(W2, '天空'))]) === JSON.stringify([92, 506, 511, 536, 642]), 'W2 天空 lines');
ok(W2[50].includes('日上起') && !W2[50].includes('月上起時'), 'W2 L51 reads 日 before 上起時');
const zw = lines(R('knowledge-first-batch-9/qa-ziwei-excerpt.txt'));
ok(occ(zw, '諸兇').join() === '3', 'qa-ziwei 諸兇 at L3 once');
const has = (p, n, ...subs) => { const l = lines(R(p))[n - 1] || ''; for (const s of subs) ok(l.includes(s), `${p}:${n} contains ${s}`); };
const W1 = 'knowledge-wave-2/w1-transcriptions/';
const FR = 'knowledge-wave-3-1/source-conflicts/w1_frames_75_76R_B.txt';
has(FR, 27, '生月'); has(FR, 32, '馬虎'); has(FR, 33, '鷄');
has(W1 + 'w1_juan3_K.txt', 61, '天空', '回'); has(W1 + 'w1_juan3_K.txt', 50, '人酉戌');
has(W1 + 'w1_tongyuan_E.txt', 77, '主困'); has(W1 + 'w1_tongyuan_E.txt', 119, '丙戊');
has(W1 + 'w1_tongyuan_E.txt', 91, '防[?]', '惡限'); has(W1 + 'w1_tongyuan_E.txt', 170, '緋', '十[?]');
has(W1 + 'w1_tongyuan_E.txt', 184, '重逢'); has(W1 + 'w1_tongyuan_E.txt', 132, '帶劍'); has(W1 + 'w1_tongyuan_E.txt', 151, '寅宮');
has(W1 + 'w1_tongyuan_D.txt', 88, '丙戊', '[貪/會]', '帶劍'); has(W1 + 'w1_tongyuan_D.txt', 104, '酉宮逢');
has(W1 + 'w1_dingju_C.txt', 39, '帶劍'); has(W1 + 'w1_dingju_C.txt', 108, '帶箭'); has(W1 + 'w1_dingju_C.txt', 109, '丙[戊/戌]');
has(W1 + 'w1_gusui_G.txt', 79, '帶劍'); has(W1 + 'w1_gusui_G.txt', 210, '帶箭');
has(W1 + 'w1_gusui_F.txt', 14, '次看惡星'); has(W1 + 'w1_gusui_F.txt', 158, '美登科'); has(W1 + 'w1_gusui_F.txt', 163, '威壓');
has(W1 + 'w1_juan5a_I.txt', 9, '命主'); has(W1 + 'w1_juan5a_I.txt', 71, '七宮為陷');
has('juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', 303, '丙戌', '帶箭');
has('juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', 460, '丙戌', '主困', '丁巳');
has('juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', 427, '丁己');
has(W1 + 'w1_tongyuan_E.txt', 119, '丁[己/巳]'); has(W1 + 'w1_tongyuan_E.txt', 77, '丁[己/巳]');
ok(createHash('sha256').update(lines(R('knowledge-first-batch-9/qa-ziwei-excerpt.txt'))[2], 'utf8').digest('hex').startsWith('1961cd786f1a4c99') && raw.includes('1961cd786f1a4c9967e5ae8ad819aaf4f3b2248636f1f4a443cdb54c33472da4'), 'qa-ziwei L3 line hash');
has('juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', 427, '主男');
has('juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', 439, '陀', '惡曜');
has('juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', 501, '披羅');
has('juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', 512, '重返');
has('juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', 486, '安寅申');
has('juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt', 471, '帶劍');
has('juan2-palace/foundational-single-star-packet/derived-juan2.txt', 367, '丙戊');
const QX = 'source-reproducibility-v3/qing-excerpts/excerpts/';
has(QX + 'ws2-1963110.txt', 7, '至正月'); has(QX + 'ws2-1963110.txt', 9, '虎马', '猪狗');
has(QX + 'ws2-1963110.txt', 19, '人酉戌'); has(QX + 'ws2-1963110.txt', 33, '逆向', '天空');
has(QX + 'ws1-7913704.txt', 10, '更迭');
// Backend observations are guarded by the LF sha256 observed when this packet was prepared.
// Matching hash -> strict check. Different or missing file -> WARN (file, observed and current hash), check skipped,
// exit code unaffected: later backend changes must not fail this frozen research packet.
// B3_BACKEND_ROOT=<dir containing backend/...> reads the backend files from another root (used only to test both paths).
const backendRoot = process.env.B3_BACKEND_ROOT || repo;
const BACKEND_OBSERVED = {
  'backend/src/knowledge/sprint9cBaseline.js': '9c3ae11256b397194b1756c2507777e3c3e1db511e6da9ad5184d0e7104b417b',
  'backend/src/engine/tuviRules.mjs': '99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1',
  'backend/src/data/vietMap.json': 'f8a2727d255a3a5bb7a481bf698001819cd5660553adeba6ee351e3e4d4f0b26',
  'backend/src/data/khoiMap.json': '4f8aca679c2fb977a64dad35e64a348815a7f68918482a6ec0e14c0a6ead96e7',
  'backend/src/data/combinations.json': 'b4851dbd49ad7f51512277fa0580e2d3ccd58c32c92604a79d3489278477a96f',
};
let backendWarnings = 0;
const backend = (p, fn) => {
  const full = join(backendRoot, p);
  const cur = existsSync(full) ? createHash('sha256').update(lf(full), 'utf8').digest('hex') : 'MISSING';
  if (cur !== BACKEND_OBSERVED[p]) {
    backendWarnings++;
    console.warn(`WARN ${p}: observed ${BACKEND_OBSERVED[p]}, current ${cur}; backend checks for this file skipped`);
    return;
  }
  fn(lf(full));
};
backend('backend/src/knowledge/sprint9cBaseline.js', (t) => {
  const L = t.split('\n');
  ok(L[49].includes('兇') && L[49].includes('aphorism_only'), 'sprint9cBaseline.js:50');
});
backend('backend/src/engine/tuviRules.mjs', (t) => {
  const L = t.split('\n');
  ok(L[163].includes('Địa Không'), 'tuviRules.mjs:164 Địa Không');
  ok(L[225].includes('Thiên Không'), 'tuviRules.mjs:226 Thiên Không');
  ok(L[156].includes('huuBat'), 'tuviRules.mjs:157 huuBat');
});
backend('backend/src/data/vietMap.json', (t) => {
  const viet = JSON.parse(t);
  ok(viet['2'] === 10 && viet['3'] === 10 && viet['7'] === 3, 'vietMap values cited');
});
backend('backend/src/data/khoiMap.json', (t) => ok(JSON.parse(t)['7'] === 7, 'khoiMap value cited'));
backend('backend/src/data/combinations.json', (t) => {
  const combos = JSON.parse(t);
  ok(combos.length === 63 && /Tiễn/.test(combos[40].name), 'combinations.json: 63 entries; combo_41 name uses Tiễn');
});

// 4. Knowledge-record ranges covering disputed lines (same rule as the scratch recs.py).
const DIS = {
  'qa-ziwei-excerpt.txt': { 3: ['TXV-01', 'TXV-28'] }, 'qa-tham_lang-excerpt.txt': { 3: ['TXV-05'] },
  'qa-that_sat-excerpt.txt': { 3: ['TXV-05'] }, 'qa-duong-excerpt.txt': { 5: ['TXV-28'] }, 'qa-phu-excerpt.txt': { 7: ['TXV-28'] },
  'qa-pha_quan-excerpt.txt': { 3: ['TXV-28'] }, 'qa-pojun-excerpt.txt': { 3: ['TXV-28'] },
  'derived-juan3.txt': { 154: ['TXV-05'], 155: ['TXV-05'], 161: ['TXV-05'], 365: ['TXV-05'], 475: ['TXV-05'], 541: ['TXV-06'], 303: ['TXV-12'], 460: ['TXV-12'] },
  'derived-juan2.txt': { 50: ['TXV-08'], 51: ['TXV-08'], 505: ['TXV-02'], 506: ['TXV-02'], 508: ['TXV-02'], 509: ['TXV-02'], 510: ['TXV-02'], 512: ['TXV-02'] },
};
const hit = {};
for (const d of readdirSync(research).filter((x) => x.startsWith('knowledge-first-batch-'))) {
  const p = join(research, d, 'knowledge-records.json');
  if (!existsSync(p)) continue;
  const j = JSON.parse(readFileSync(p, 'utf8'));
  for (const r of (Array.isArray(j) ? j : j.records)) {
    for (const sr of r.sourceReferences || []) {
      const loc = sr.location || {};
      const base = (loc.path || '').split('/').pop();
      if (!DIS[base] || loc.startLine == null) continue;
      for (const [ln, tags] of Object.entries(DIS[base])) {
        if (loc.startLine <= +ln && +ln <= loc.endLine) for (const t of tags) (hit[t] ||= new Set()).add(r.recordId);
      }
    }
  }
}
const n = (t) => (hit[t] ? hit[t].size : 0);
const get = (id) => V.find((v) => v.id === id);
ok(n('TXV-01') === get('TXV-01').affected.counts.knowledgeRecords, `TXV-01 records ${n('TXV-01')}`);
ok(n('TXV-05') === get('TXV-05').affected.counts.knowledgeRecords, `TXV-05 records ${n('TXV-05')}`);
ok(JSON.stringify([...(hit['TXV-05'] || [])].sort()) === JSON.stringify([...get('TXV-05').affected.knowledgeRecords].sort()), 'TXV-05 record list');
ok(n('TXV-28') === get('TXV-28').affected.counts.knowledgeRecords, `TXV-28 records ${n('TXV-28')}`);
ok(n('TXV-02') === 0 && n('TXV-06') === 0 && n('TXV-08') === 0 && n('TXV-12') === 0, 'no records cover W2 505-512, IZ3 541, W2 50-51, IZ3 303/460');

// 5. LEGACY_MEANING_AUDIT citations of qa-ziwei L3.
const lma = lines(R('knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json'));
ok(lma.filter((l) => l.includes('qa-ziwei-excerpt.txt:3')).length === get('TXV-01').affected.counts.auditStatements, 'TXV-01 audit statement count');

// 6. TC-15 rows: v2 MATERIAL cross-edition rows equal the tc15RowMap keys.
const v2 = JSON.parse(readFileSync(R('source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json'), 'utf8'));
const mat = v2.rows.filter((r) => r.repoReproducibility?.crossEditionRepoWitness?.comparison === 'MATERIAL_TEXT_DIFFERENCE').map((r) => r.rowId);
const keys = Object.keys(doc.tc15RowMap).filter((k) => !k.startsWith('_'));
ok(mat.length === 18, `v2 MATERIAL cross-edition rows = 18 (got ${mat.length})`);
ok(JSON.stringify([...mat].sort()) === JSON.stringify([...keys].sort()), 'tc15RowMap keys equal the v2 rows');
ok(keys.filter((k) => doc.tc15RowMap[k].includes('TXV-26')).length === get('TXV-26').affected.counts.v2Rows, 'TXV-26 row count');

// 7. Optional scratch re-hash of qingLineHashes.
if (process.env.B3_SCRATCH) {
  const rev = { WS1: '7913704', WS2: '1963110', WS3: '2268626' };
  for (const [k, id] of Object.entries(rev)) {
    const p = join(process.env.B3_SCRATCH, 'sv2', 'D', 'net', `rev${id}.wikitext`);
    if (!existsSync(p)) { ok(false, `scratch ${p} missing`); continue; }
    const L = lines(p);
    for (const [ln, h] of Object.entries(doc.qingLineHashes[k])) {
      ok(createHash('sha256').update(L[+ln - 1], 'utf8').digest('hex') === h, `${k} L${ln} hash`);
    }
  }
}

console.log(`${checks} checks, ${failures} failures, ${backendWarnings} backend warnings`);
process.exit(failures ? 1 : 0);
