// Tài Bạch batch 4 (Cự Môn pairs, six-malefic exclusion), J2:636, 647, 640. AI domain research by Claude (claude-opus-5-5) following
// the independent shortlist audit; not a human, expert or owner decision; not a release. New immutable packet; helpers are imported
// unchanged from v3-p2-tai-bach-units-2/lib.mjs.
//
// Attachment (re-read against J2:636, 640, 646-647):
//  - J2:636 巨門同鬧中求取: own pair clause of the Thiên Cơ entry (Thiên Cơ + Cự Môn, Mão/Dậu). The entry tail 加羊陀火鈴空劫一生有成有敗
//    attaches entry-level (EX-1); the co-host Cự Môn entry tail 加羊陀火鈴空劫破財多端 (J2:647) runs against it too (CO-1). Same six stars.
//  - J2:647 天機同財氣生身，所作不一: own pair clause of the Cự Môn entry (same pair, read from the Cự Môn side). Own tail (EX-1) and the
//    co-host Thiên Cơ tail (CO-1): the same six stars.
//  - J2:640 巨門同財氣進退: own pair clause of the Thiên Đồng entry (Thiên Đồng + Cự Môn, Sửu/Mùi). Own tail 加四殺空劫或九流人生財成家
//    (EX-1; 四殺 = 羊陀火鈴, J2:580; its own verdict is not encoded, so the clause is withheld where it fires) and the co-host Cự Môn tail.
//  - J2:647 天同同白手成家: own pair clause of the Cự Môn entry (same Đồng–Cự pair). The words that follow, 九流人吉, are a note about the
//    person's walk of life (NOT_CHART_FACT): not encoded as a gate, disclosed. Own tail (EX-1) and the co-host Thiên Đồng tail (CO-1).
//  - EX-1 PAIR_LEVEL is not offered as a computable alternative: wherever it would drop the own tail, the co-host tail (CO-1) lists the
//    same six stars, so it never changes a result. Disclosed in notComputable.
import { SAT6, PALACE, m, sp, or, and, clean, withChild, hostPlusOpposite, ARM_A, ARM_B, ARM_C, ARM_D, ARM_NOTES, NOT_COMPUTABLE } from '../v3-p2-tai-bach-units-2/lib.mjs';

const co1 = () => or([ARM_A(), ARM_B(), ARM_C(), ARM_D()], 'PROJECT_CONVENTION', ['CO-1']);
const within = ['EX-1', 'CO-1', 'B3-ADJ-v1-016'];
const exclusion = () => or([or(SAT6.map(s => sp(s, within)), 'PROJECT_CONVENTION', within), co1()]);
function alternativesFor(ex0) {
    const ex = clean(ex0), co = ex.items[1];
    return [
        { convention: 'B3-ADJ-v1-016', alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: withChild(ex, 0, hostPlusOpposite(SAT6)) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1]', exclusion: withChild(ex, 1, null) },
        { convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1].items[0]', exclusion: withChild(ex, 1, withChild(co, 0, null)) },
    ];
}
const pair = (host, cohost) => and([sp(host), m({ op: 'same_palace', target: PALACE, starIds: [host, cohost] })]);
const unit = ({ id, host, cohost, line, clause, gloss, valence, ownLine, ownTail, coLine, coTail, branches, notes }) => {
    const ex = exclusion();
    return { id, host, cohost, line, clause, gloss, valence, domains: ['WEALTH'], kind: 'CO_HOST_VARIANT', condition: pair(host, cohost), exclusion: ex,
        alternatives: alternativesFor(ex), branches,
        notComputable: ['EX-1 (PAIR_LEVEL: never decisive here, the co-host entry tail lists the same six stars under CO-1)', ...NOT_COMPUTABLE],
        arms: [{ path: '$.items[0]', lines: [ownLine, coLine], rule: `EX-1 own end tail ${ownTail} (J2:${ownLine}) and CO-1 co-host end tail ${coTail} (J2:${coLine}); host gate B3-ADJ-v1-016` },
            { path: '$.items[1]', lines: [653, 654, 655, 656], rule: `CO-1 supporting-star arms: ${['A', 'B', 'C', 'D'].map(k => ARM_NOTES[k]).join('; ')}. J2:657-660 subsumed by the six-malefic exclusion.` }],
        notes };
};
const CO_TAIL = '加羊陀火鈴空劫破財多端', CO_TAIL_LINE = 647, TC_TAIL = '加羊陀火鈴空劫一生有成有敗', TD_TAIL = '加四殺空劫或九流人生財成家';
export const UNITS = [
    unit({ id: 'P2:thien_co:tai_bach:2', host: 'thien_co', cohost: 'cu_mon', line: 636, clause: '巨門同鬧中求取', gloss: 'With Cự Môn: wealth sought amid bustle and contention.', valence: 'MIXED',
        ownLine: 636, ownTail: TC_TAIL, coLine: CO_TAIL_LINE, coTail: CO_TAIL, branches: [4, 10],
        notes: 'Own pair clause of the Thiên Cơ entry. The Cự Môn entry reads the same pair as 天機同財氣生身，所作不一 (P2:cu_mon:tai_bach:2): shown separately per selected star, never netted.' }),
    unit({ id: 'P2:cu_mon:tai_bach:2', host: 'cu_mon', cohost: 'thien_co', line: 647, clause: '天機同財氣生身，所作不一', gloss: 'With Thiên Cơ: wealth comes to the person, but undertakings are not constant.', valence: 'MIXED',
        ownLine: 647, ownTail: CO_TAIL, coLine: 636, coTail: TC_TAIL, branches: [4, 10],
        notes: 'Own pair clause of the Cự Môn entry, kept whole with its limb 所作不一. The Thiên Cơ entry reads the same pair as 巨門同鬧中求取 (P2:thien_co:tai_bach:2): shown separately, never netted.' }),
    unit({ id: 'P2:thien_dong:tai_bach:2', host: 'thien_dong', cohost: 'cu_mon', line: 640, clause: '巨門同財氣進退', gloss: 'With Cự Môn: wealth advances and retreats.', valence: 'MIXED',
        ownLine: 640, ownTail: TD_TAIL, coLine: CO_TAIL_LINE, coTail: CO_TAIL, branches: [2, 8],
        notes: 'Own pair clause of the Thiên Đồng entry. The own tail 加四殺空劫或九流人生財成家 states its own verdict for that case, not encoded as a unit, so the clause is withheld where it fires (EX-1; 四殺 = 羊陀火鈴, J2:580). The Cự Môn entry reads the same pair as 天同同白手成家 (P2:cu_mon:tai_bach:3): shown separately, never netted.' }),
    unit({ id: 'P2:cu_mon:tai_bach:3', host: 'cu_mon', cohost: 'thien_dong', line: 647, clause: '天同同白手成家', gloss: 'With Thiên Đồng: a household built from empty hands.', valence: 'FAVOURABLE',
        ownLine: 647, ownTail: CO_TAIL, coLine: 640, coTail: TD_TAIL, branches: [2, 8],
        notes: 'Own pair clause of the Cự Môn entry. The words that follow, 九流人吉, are a note about the person’s walk of life (NOT_CHART_FACT): not encoded as a gate and disclosed. The Thiên Đồng entry reads the same pair as 巨門同財氣進退 (P2:thien_dong:tai_bach:2): shown separately, never netted.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { exclusionStars: SAT6, openCohosts: [] }]));
