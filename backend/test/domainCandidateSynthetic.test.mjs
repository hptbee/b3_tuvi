// Synthetic differential: the internal candidate profile (runtime trees) against the independent literal oracle
// (`co1_fail_closed`) on host-palace configurations the cohort never reaches. For each prepared entry, every main-star
// set observed at a keyed branch in the cohort is combined with up to two further minor stars (physically impossible
// minor pairs left out; pairs only among stars the readings name, and the test asserts that the neutral ones are inert). One-sided like the cohort check: the profile must never MATCH where the oracle withholds.
// Expected values come from the oracle only; the profile is the code under test.
import assert from 'node:assert/strict';
import { solarToLunar } from '../src/engine/lunar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { DEFAULT_CANDIDATE_PROFILE, evaluateDomainCandidates, withEnabledEntries } from '../src/knowledge/semantics/candidateProfile.js';
import { BRANCHES, CANDIDATES, PALACE_LABELS, branchIndexOf, cohort, evaluateCandidate, starName } from '../scripts/domainCandidateOracle.mjs';

const MAINS = ['Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn',
    'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân'];
const MINORS = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Thiên Không', 'Đại Hao', 'Tiểu Hao', 'Kiếp Sát',
    'Tả Phù', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Lộc Tồn', 'Thiên Khôi', 'Thiên Việt', 'Hóa Kỵ', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa',
    'Thiên Mã', 'Thiên Hình'];
const NEUTRAL = ['Thiên Mã', 'Thiên Hình', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa'];
const IMPOSSIBLE = [['Kình Dương', 'Lộc Tồn'], ['Đà La', 'Lộc Tồn'], ['Kình Dương', 'Đà La']];
const FIELDS = ['majorStars', 'goodStars', 'badStars'];

const c = cohort();
const known = new Set();
for (const b of c.charts) for (const box of Object.values(b)) for (const f of FIELDS) for (const s of box[f] || []) known.add(starName(s));
for (const s of [...MAINS, ...MINORS]) assert.ok(known.has(s), `star name ${s} occurs in the cohort`);

const hostKey = (boxes, label) => Object.keys(boxes).find(k => (boxes[k].cungName || '').toUpperCase().split('/').map(p => p.trim()).includes(label));
const branchOf = box => BRANCHES[branchIndexOf(box.chiName)];
const mainsOf = box => (box.majorStars || []).map(starName).sort();

const entries = DEFAULT_CANDIDATE_PROFILE.entries;
const unsafe = [];
const totals = {};
for (const entry of entries) {
    const id = entry.candidateId;
    const spec = CANDIDATES[id];
    const label = PALACE_LABELS[spec.palace];
    const keyed = spec.branches || BRANCHES;
    const reqMain = spec.hostStars.filter(s => MAINS.includes(s)), reqMinor = spec.hostStars.filter(s => !MAINS.includes(s));
    const only = withEnabledEntries(DEFAULT_CANDIDATE_PROFILE, [entry.entryId]);
    // Every minor star alone; pairs only among stars either reading names (the neutral ones never change an outcome alone).
    const rest = MINORS.filter(s => !reqMinor.includes(s)), paired = rest.filter(s => !NEUTRAL.includes(s));
    const combos = [[], ...rest.map(a => [a])];
    paired.forEach((a, x) => paired.slice(x + 1).forEach(b => combos.push([a, b])));

    // One base chart per (keyed branch, observed main-star set) whose host palace already holds exactly that set.
    const bases = new Map();
    c.charts.forEach((b, i) => {
        const box = b[hostKey(b, label)];
        const m = mainsOf(box);
        if (keyed.includes(branchOf(box)) && reqMain.every(r => m.includes(r)) && !bases.has(`${branchOf(box)}|${m}`)) bases.set(`${branchOf(box)}|${m}`, i);
    });
    assert.ok(bases.size > 0, `${id}: a base chart exists`);
    let cases = 0, stricter = 0;
    for (const [key, i] of bases) {
        const input = c.inputs[i];
        const l = solarToLunar(input.day, input.month, input.year);
        const t = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth);
        const k = hostKey(t.boxes, label);
        const mains = mainsOf(t.boxes[k]);
        let baseline;
        for (const add of combos) {
            const stars = [...new Set([...mains, ...reqMinor, ...add])];
            if (IMPOSSIBLE.some(([a, b]) => stars.includes(a) && stars.includes(b))) continue;
            const boxes = structuredClone(t.boxes);
            boxes[k].majorStars = mains;
            boxes[k].goodStars = stars.filter(s => !MAINS.includes(s));
            boxes[k].badStars = [];
            for (const other of Object.keys(boxes)) if (other !== k) for (const f of ['goodStars', 'badStars'])
                boxes[other][f] = (boxes[other][f] || []).filter(s => !stars.includes(starName(s)));
            const oracle = evaluateCandidate(boxes, id, 'co1_fail_closed').outcome;
            const res = evaluateDomainCandidates(normalizeChart({ input: {}, lunarInfo: l, tuviInfo: { ...t, boxes } }), { enabled: true, profile: only });
            assert.equal(res.ok, true, `${id} ${key}: evaluation ok`);
            const got = res.entries.find(r => r.entryId === entry.entryId).result;
            cases++;
            if (got === 'MATCH' && oracle !== 'POSITIVE') unsafe.push(`${id} ${key.split('|')[0]} ${stars.join('+')}: profile MATCH, oracle ${oracle}`);
            if (oracle === 'POSITIVE' && got !== 'MATCH') stricter++;
            if (add.length === 0) baseline = { oracle, got };
            else if (add.length === 1 && NEUTRAL.includes(add[0]) && (oracle !== baseline.oracle || got !== baseline.got)) unsafe.push(`${id} ${key}: neutral ${add[0]} changed an outcome`);
        }
    }
    totals[id] = { bases: bases.size, cases, stricter };
}
assert.deepEqual(unsafe, [], 'profile matches where the independent oracle withholds');
// Cases where only the evaluation's reading withholds (the union side the oracle does not encode). Pinned so that
// dropping or adding a union-only leaf fails here too; update with the evaluation revision that changes them.
// DE-P2-04 20 -> 54 with board V3 (Không/Kiếp moved from intensifier to exclusion; the oracle reads them as a same-direction tail).
const STRICTER = { 'DE-P2-01': 12, 'DE-P2-02': 0, 'DE-P2-03': 2, 'DE-P2-04': 54, 'DE-P2-07': 10, 'DE-P2-05': 92 };
assert.deepEqual(Object.fromEntries(Object.entries(totals).map(([id, t]) => [id, t.stricter])), STRICTER, 'union-only withholding changed');
console.log(`domainCandidateSynthetic passed (no unsafe MATCH): ${JSON.stringify(totals)}`);
