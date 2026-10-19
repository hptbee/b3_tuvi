// A7 self-check (read-only). Writes nothing. Exit 1 on any research-side failure.
// Backend checks are drift-guarded: strict only while the backend file's LF sha256 equals the
// value recorded below; otherwise skipped with a WARN (exit code unaffected).
// Optional: B3_SCRATCH=<dir holding rev7913704/rev1963110/rev2268626.wikitext> re-hashes WS lines.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const RESEARCH = resolve(HERE, '../..');
const REPO = resolve(RESEARCH, '../../..');
const BACKEND = process.env.B3_BACKEND_ROOT ? resolve(process.env.B3_BACKEND_ROOT) : REPO;
let checks = 0, failures = 0, warns = 0;
const ok = (c, m) => { checks++; if (!c) { failures++; console.error('FAIL', m); } };
const warn = (m) => { warns++; console.error('WARN', m); };
const lf = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');

// 1. own files
const own = readdirSync(HERE);
ok(!own.some((f) => /^validate.*\.mjs$|\.test\.mjs$/.test(f)), 'no validate*.mjs / *.test.mjs');
for (const f of own) {
  const b = readFileSync(join(HERE, f));
  const t = b.toString('utf8');
  ok(!(b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf), `${f} no BOM`);
  ok(!t.includes('\r'), `${f} LF only`);
  ok(t.endsWith('\n'), `${f} trailing newline`);
  ok(!/[㐀-鿿豈-﫿]{5,}/.test(t), `${f} no Han run longer than 4`);
}

// 2. decisions
const D = JSON.parse(lf(join(HERE, 'DECISIONS.json')));
const S = JSON.parse(lf(join(HERE, 'SOURCE_VARIANT_RESOLUTIONS.json')));
const E = JSON.parse(lf(join(HERE, 'ESCALATIONS.json')));
const B = JSON.parse(lf(join(HERE, '../BACKLOG_ASSIGNMENT.json')));
const mine = B.rows.filter((r) => r.assignedTo === 'A7').map((r) => r.id).sort();
const DISP = ['VN_EDITORIAL_CHOICE', 'SOURCE_SPECIFIC_CHOICE', 'VALID_ALTERNATIVE', 'UNRESOLVED_EVIDENCE', 'RIGHTS_OR_POLICY_BLOCKER', 'LOW_PRIORITY_NO_PRODUCT_IMPACT'];
const STATES = ['AI_RECOMMENDED_FOR_VN_PROFILE', 'AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'TEXTUALLY_SUPPORTED', 'INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT', 'ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE'];
const FORBIDDEN = /SOURCE_VERIFIED|HUMAN_VERIFIED|EXPERT_APPROVED|RELEASE_AUTHORIZED/;
ok(mine.length === 30, 'backlog has 30 A7 rows');
ok(JSON.stringify(D.dispositions.map((d) => d.id).sort()) === JSON.stringify(mine), 'dispositions = A7 backlog rows exactly');
ok(new Set(D.dispositions.map((d) => d.id)).size === D.dispositions.length, 'dispositions unique');
const recount = {};
for (const d of D.dispositions) {
  ok(DISP.includes(d.disposition), `${d.id} disposition class`);
  ok(Array.isArray(d.states) && d.states.length > 0 && d.states.every((s) => STATES.includes(s)), `${d.id} states`);
  ok(d.humanGateUnchanged === true, `${d.id} humanGateUnchanged`);
  ok(typeof d.rationale === 'string' && d.rationale.length > 20 && Array.isArray(d.evidence) && d.evidence.length > 0, `${d.id} rationale + evidence`);
  recount[d.disposition] = (recount[d.disposition] || 0) + 1;
}
ok(JSON.stringify(Object.entries(recount).sort()) === JSON.stringify(Object.entries(D.counts.byDisposition).sort()), 'byDisposition recount');
const FIELDS = ['id', 'topic', 'question', 'questionKind', 'selected', 'alternatives', 'evidence', 'sourceFamily', 'edition', 'whyFitsVietnameseUsage', 'strongestCounterargument', 'confidence', 'uncertainty', 'runtimeImpact', 'chartOutputImpact', 'compatibilityStrategy', 'implementationPermittedNow', 'states'];
ok(D.records.length === D.counts.records, 'record count');
for (const r of D.records) {
  for (const f of FIELDS) ok(f in r, `${r.id} field ${f}`);
  ok(['HISTORICAL_READING', 'VN_PRODUCT_CONVENTION', 'METHODOLOGY'].includes(r.questionKind), `${r.id} questionKind`);
  ok(['HIGH', 'MEDIUM', 'LOW'].includes(r.confidence?.level) && typeof r.confidence?.prose === 'string', `${r.id} confidence`);
  ok(!/\d+(\.\d+)?\s*%|0\.\d+/.test(JSON.stringify(r.confidence)), `${r.id} confidence has no numbers`);
  ok(['NONE', 'INTERNAL_OPT_IN_ONLY', 'SEPARATE_PR_REQUIRED'].includes(r.implementationPermittedNow), `${r.id} implementationPermittedNow`);
  ok(r.states.every((s) => STATES.includes(s)), `${r.id} states`);
  if (r.selected !== null && r.states.some((s) => s === 'INSUFFICIENT_EVIDENCE' || s === 'UNRESOLVED_CONFLICT')) {
    ok(r.statesScope && r.states.every((s) => /^(HISTORICAL_READING|VN_PRODUCT_CONVENTION)\b/.test(r.statesScope[s] || '')), `${r.id} statesScope maps every state (V4-10)`);
  }
  if (r.selected === null) ok(r.states.some((s) => s === 'INSUFFICIENT_EVIDENCE' || s === 'UNRESOLVED_CONFLICT'), `${r.id} null selected needs state`);
}
ok(!FORBIDDEN.test(JSON.stringify(D.records.map((r) => r.states)) + JSON.stringify(D.dispositions.map((d) => d.states))), 'no forbidden state');
ok(Array.isArray(E), 'ESCALATIONS is an array');
ok(S.variants.length === 30 && JSON.stringify(S.variants.map((v) => v.id).sort()) === JSON.stringify(mine), 'resolutions cover the 30 rows');

// 3. witness line hashes (repo strict; WS optional)
const scratch = process.env.B3_SCRATCH ? resolve(process.env.B3_SCRATCH) : null;
const WSFILE = { WS1: 'rev7913704.wikitext', WS2: 'rev1963110.wikitext', WS3: 'rev2268626.wikitext' };
let ws = 0;
for (const v of S.variants) for (const w of v.witnesses) {
  ok(w.recheck === 'MATCH', `${v.id} ${w.locator} recorded MATCH`);
  const m = /^(WS[123]) L(\d+)/.exec(w.locator);
  if (m) {
    if (!scratch) continue;
    const p = join(scratch, WSFILE[m[1]]);
    if (!existsSync(p)) { warn(`B3_SCRATCH lacks ${WSFILE[m[1]]}`); continue; }
    ok(sha(lf(p).split('\n')[+m[2] - 1]) === w.lineSha256, `${v.id} ${m[1]} L${m[2]} hash`); ws++;
    continue;
  }
  const n = /^([^\s:]+):(\d+)/.exec(w.locator);
  ok(n, `${v.id} locator parse ${w.locator}`);
  if (!n) continue;
  const p = join(RESEARCH, n[1]);
  ok(existsSync(p), `${v.id} file ${n[1]}`);
  if (existsSync(p)) ok(sha(lf(p).split('\n')[+n[2] - 1]) === w.lineSha256, `${v.id} ${n[1]}:${n[2]} hash`);
}
if (scratch) ok(ws > 0, 'WS lines re-hashed');

// 4. backend observations (drift-guarded)
const OBS = {
  'backend/src/engine/tuviRules.mjs': ['99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1', (t) => [
    [t.includes('let huuBat = fixChi(11 - anSaoMonth + 1);'), 'Hữu Bật by birth month (TXV-11)'],
    [t.split('else { hoaStart = 10; linhStart = 11; }').length === 3, 'Hỏa start Dậu for Hợi/Mão/Mùi in both branches (TXV-25)'],
    [t.includes('let diaKhong = fixChi(12 - hour + 1);'), 'Địa Không by hour (TXV-03)'],
    [t.includes('addBad(fixChi(thaiTuePos + 1), "Thiên Không");'), 'Thiên Không at Thái Tuế + 1 (TXV-03)']]],
  'backend/src/data/vietMap.json': ['f8a2727d255a3a5bb7a481bf698001819cd5660553adeba6ee351e3e4d4f0b26', (t) => { const j = JSON.parse(t); return [[j['2'] === 10 && j['3'] === 10, 'Thiên Việt Dậu for Bính/Đinh (TXV-09)'], [j['7'] === 3, 'Thiên Việt Dần for Tân (TXV-10)']]; }],
  'backend/src/data/khoiMap.json': ['4f8aca679c2fb977a64dad35e64a348815a7f68918482a6ec0e14c0a6ead96e7', (t) => { const j = JSON.parse(t); return [[j['2'] === 12 && j['3'] === 12, 'Thiên Khôi Hợi for Bính/Đinh'], [j['7'] === 7, 'Thiên Khôi Ngọ for Tân (TXV-10)']]; }],
  'backend/src/data/formulaV1.mjs': ['615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90', (t) => {
    const blk = (id) => { const i = t.indexOf(`id: '${id}',`); return i < 0 ? '' : t.slice(i, t.indexOf('row({', i) > 0 ? t.indexOf('row({', i) : i + 3000); };
    return [
      [blk('cu_hoa_kinh_duong').includes("clause(['Đà La'], 'tam_phuong_tu_chinh')"), 'combo_27 requires Đà La (TXV-16)'],
      [blk('ta_huu_dong_cung').includes("branches: ['Sửu', 'Mùi']"), 'combo_36 at Sửu/Mùi (TXV-17)'],
      [blk('nhat_nguyet_tang_huy').includes("defaultProfile: 'sprint9c-span'"), 'combo_30 default sprint9c-span (TXV-30)'],
      [blk('kinh_duong_nhap_mieu').includes("branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất']") && !/Bính|Mậu/.test(blk('kinh_duong_nhap_mieu')), 'combo_41 has no stem condition (TXV-12/14)'],
      [!/Bính|Mậu/.test(blk('anh_tinh_nhap_mieu')), 'combo_40 has no stem condition (TXV-12)'],
      [blk('menh_vcd_tam_khong').includes("clause(['Thiên Không'], 'aspect')"), 'combo_63 uses Thiên Không (TXV-03)']
    ];
  }]
};
for (const [p, [h, fn]] of Object.entries(OBS)) {
  const full = join(BACKEND, p);
  const cur = existsSync(full) ? sha(lf(full)) : 'MISSING';
  if (cur !== h) { warn(`${p} drifted (recorded ${h.slice(0, 12)}…, current ${cur === 'MISSING' ? cur : cur.slice(0, 12) + '…'}); its checks are skipped`); continue; }
  for (const [c, m] of fn(lf(full))) ok(c, `backend ${m}`);
}

console.log(`${checks} checks, ${failures} failures, ${warns} warnings`);
process.exit(failures ? 1 : 0);
