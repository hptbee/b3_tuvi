// Research-only real-chart check for the chinhtinh D-1 package. Runs calculateTuVi on 36 charts (the same argument
// generator as backend/test/brightnessProfiles.test.mjs) and evaluates every major-star seat against grade words 廟, 旺, 陷:
//   A. committed bindings (adopted:false), committed unapproved W2 -> must be UNRESOLVED everywhere;
//   B. SYNTHETIC in-memory approval + adoption of the J2 binding -> what D1-B would decide;
//   C. the engine-displayed T1 letter -> what D1-C would decide.
// It reports disagreement between B and C on real seats. Exit code 1 if A ever decides. Nothing is written or served.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const imp = (p) => import(pathToFileURL(path.join(repo, p)).href);
const { calculateTuVi } = await imp('backend/src/engine/tuviRules.mjs');
const { loadSourceProfiles, evaluateSourceBoundCondition } = await imp('backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js');
const { profileContentSha256 } = await imp('backend/src/knowledge/semantics/brightnessProfiles.js');
const { PROPOSED_CLAUSE_BINDINGS } = await imp('backend/src/knowledge/semantics/sourceBrightness/bindings.js');
const { BR_CONTEST } = await imp('backend/src/knowledge/semantics/domainContracts/contracts.js');

const NAME = { 'Tử Vi': 'tu_vi', 'Thiên Cơ': 'thien_co', 'Thái Dương': 'thai_duong', 'Vũ Khúc': 'vu_khuc', 'Thiên Đồng': 'thien_dong',
    'Liêm Trinh': 'liem_trinh', 'Thiên Phủ': 'thien_phu', 'Thái Âm': 'thai_am', 'Tham Lang': 'tham_lang', 'Cự Môn': 'cu_mon',
    'Thiên Tướng': 'thien_tuong', 'Thiên Lương': 'thien_luong', 'Thất Sát': 'that_sat', 'Phá Quân': 'pha_quan' };
const T1 = { '廟': 'M', '旺': 'V', '陷': 'H' };
const WORDS = Object.keys(T1);

const committed = { profiles: loadSourceProfiles(), bindings: PROPOSED_CLAUSE_BINDINGS };
const c = structuredClone(committed.profiles['w2-iztro-juan2']);
c.approval = { status: 'approved', ref: 'synthetic-research', decisionRef: 'Q-BR-99', reviewers: ['synthetic-a', 'synthetic-b'],
    version: c.version, contentSha256: profileContentSha256(c), covers: ['INF-W2-FOLD-01'] };
const synthetic = { profiles: { [c.profileId]: c }, bindings: [{ ...PROPOSED_CLAUSE_BINDINGS[0], adopted: true }] };
const ev = (opts, starId, branch, w) => evaluateSourceBoundCondition({ clauseSource: 'J2', starId, branch, condition: { form: 'WORDS', words: [w] } }, opts);

const CHARTS = Array.from({ length: 36 }, (_, i) => [i % 10, (i * 5) % 12 + 1, (i * 7) % 28 + 1, i % 12 + 1, (i * 5) % 12 + 1, i % 2 ? 1 : -1, i % 9 === 0]);
const tally = { seats: 0, leaves: 0, committedDecided: 0, committedReasons: {}, b: {}, agree: 0, disagree: 0, bUndetermined: 0 };
const disagreements = new Map();
for (const a of CHARTS) {
    const res = calculateTuVi(...a);
    for (let br = 1; br <= 12; br++) for (const s of res.boxes[br].majorStars) {
        const m = /^(.*) \(([MVĐBH])\)$/.exec(s);
        const star = NAME[m[1]];
        tally.seats++;
        for (const w of WORDS) {
            tally.leaves++;
            const A = ev(committed, star, br, w);
            if (A.result === 'MATCH' || A.result === 'NO_MATCH') tally.committedDecided++;
            for (const r of A.reasons) tally.committedReasons[r] = (tally.committedReasons[r] ?? 0) + 1;
            const contested = BR_CONTEST.some((x) => x.star === star && x.branch === br);
            const B = contested ? 'CONTESTED' : ev(synthetic, star, br, w).result;
            tally.b[B] = (tally.b[B] ?? 0) + 1;
            const C = m[2] === T1[w] ? 'MATCH' : 'NO_MATCH';
            if (B !== 'MATCH' && B !== 'NO_MATCH') { tally.bUndetermined++; continue; }
            if (B === C) tally.agree++;
            else { tally.disagree++; const k = `${star}@${br} ${w}: W2 ${B} (${c.cells[star][br].rawLabel}), T1 ${C} (${m[2]})`; disagreements.set(k, (disagreements.get(k) ?? 0) + 1); }
        }
    }
}
console.log(JSON.stringify({ ...tally, disagreementCells: [...disagreements.entries()].map(([k, n]) => `${k} x${n}`) }, null, 1));
if (tally.committedDecided !== 0) { console.error('FAIL: committed (unadopted) state decided a grade leaf'); process.exit(1); }
