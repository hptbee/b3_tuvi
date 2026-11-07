// Tài Bạch batch 5: the Thiên Phủ solo opening, J2:643. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner
// decision; not a release. New immutable packet; earlier Tài Bạch packets are frozen and untouched. Helpers come unchanged from
// ../v3-p2-tai-bach-units-2/lib.mjs, and the encoding is the batch-2 solo-opening encoding (same as P2:tu_vi:tai_bach:2).
//
// Why now: the shortlist audit (J, finding M3) rejected this unit only because the zone of the bare 見 in 見羊陀火鈴空劫有成敗 was
// unresolved. That zone is B3-ADJ-v1-016 (bare 加 / 見 tails: host presence is a sufficient gate), one of the 11 D8-REG ids adopted
// by the owner in M3-DFR-D8/1 S1 (docs/planning/adoption/M3-D8.adoption.json, #430). Its only registered alternative,
// HOST_PLUS_OPPOSITE, is computable and is generated below; an opposite-only malefic therefore gives APPLIES_UNDER_CONVENTION
// (never served). The D8-REG registry records no tam phương alternative for B3-ADJ-v1-016 ("tam phương ... rejected"), so under
// D8-AM2 none is evaluated. No other D-8 question (吉 / 貴 / 四殺 sets, RU.UNDEFINED_SET) is touched by this unit.
//
// Condition (SCOPE-1, REPLACE; owner D-8a): Thiên Phủ can co-host only Tử Vi, Vũ Khúc and Liêm Trinh, and the Thiên Phủ entry has its
// own clause for each (紫微同巨積; 廉貞武曲同加權祿為富奢翁), so the opening is solo-scoped with no UNRESOLVED pair arm.
// Exclusion: mid-line qualifier 見羊陀火鈴空劫有成敗, directly after the opening (SOURCE_STATED, host-gated B3-ADJ-v1-016), plus the
// CO-1 supporting-star arms of J2:653-656 (lib.mjs). The Thiên Phủ entry has no grade-keyed (廟 / 陷) clause, so R-GRADE / D-1 do not reach it.
// 空劫 = Địa Không + Địa Kiếp in the exclusion, as the P2 corpus encodes it (fail-closed: either one withholds the favourable reading).
import { SAT6, PALACE, m, or, sp, ARM_A, ARM_B, ARM_C, ARM_D, ARM_NOTES, NOT_COMPUTABLE, clean, withChild, hostPlusOpposite } from '../v3-p2-tai-bach-units-2/lib.mjs';

const S1 = ['SCOPE-1'];
const co1 = () => or([ARM_A(), ARM_B(), ARM_C(), ARM_D()], 'PROJECT_CONVENTION', ['CO-1']);
const exclusion = or([or(SAT6.map(s => sp(s, ['B3-ADJ-v1-016'])), 'SOURCE_STATED', ['B3-ADJ-v1-016']), co1()]);
const ex = clean(exclusion), co = ex.items[1];

export const UNITS = [{
    id: 'P2:thien_phu:tai_bach:2', host: 'thien_phu', cohost: null, line: 643, clause: '天府富足',
    gloss: 'Thiên Phủ (alone): rich and well supplied.', valence: 'FAVOURABLE', domains: ['WEALTH'], kind: 'SOLO_OPENING',
    condition: m({ op: 'host_stars', target: PALACE, stars: ['thien_phu'], mode: 'exact' }, 'PROJECT_CONVENTION', S1),
    exclusion,
    alternatives: [
        { convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: 'thien_phu' } },
        { convention: 'B3-ADJ-v1-016', alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: withChild(ex, 0, hostPlusOpposite(SAT6)) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1]', exclusion: withChild(ex, 1, null) },
        { convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1].items[0]', exclusion: withChild(ex, 1, withChild(co, 0, null)) },
    ],
    notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE],
    branches: [2, 4, 6, 8, 10, 12],
    arms: [{ path: '$.items[0]', lines: [643], rule: 'Mid-line qualifier 見羊陀火鈴空劫有成敗 directly following the opening (SOURCE_STATED; bare 見, host gate B3-ADJ-v1-016, adopted D8-REG S1)' },
        { path: '$.items[1]', lines: [653, 654, 655, 656], rule: `CO-1 supporting-star arms: ${['A', 'B', 'C', 'D'].map(k => ARM_NOTES[k]).join('; ')}. J2:657-660 subsumed by the six-malefic exclusion.` }],
    notes: 'Opening of the Thiên Phủ entry. 見羊陀火鈴空劫有成敗 qualifies it (meeting any of the six malefics: success and failure alternate); that verdict is not encoded as a unit, so the opening is withheld where it fires. Thiên Phủ is alone among main stars at Sửu, Mão, Tỵ, Mùi, Dậu, Hợi. Solo-scoped (SCOPE-1 REPLACE): the entry\'s own pair clauses govern tu_vi, vu_khuc, liem_trinh.',
}];

/** Clauses of the Thiên Phủ entry read and deliberately NOT authored here. */
export const NOT_AUTHORED = [
    { line: 643, clause: '見羊陀火鈴空劫有成敗', reason: 'Adverse qualifier: encoded as the exclusion of the opening (never dropped). Not authored as its own served unit in this batch: a solo adverse-tail unit needs a condition shape (host gate AND malefic) that the solo cohort anchor does not accept yet, and its 空劫 identity (D-04) is open for a positive condition.' },
    { line: 643, clause: '廉貞武曲同加權祿為富奢翁', reason: '權祿 needs D-3 (Tứ Hóa) and DSP-65; pair configurations Thiên Phủ + Liêm Trinh / Vũ Khúc stay BLOCKED (D-3).' },
];

export const WITNESS_PLAN = { 'P2:thien_phu:tai_bach:2': { exclusionStars: SAT6, openCohosts: [] } };
