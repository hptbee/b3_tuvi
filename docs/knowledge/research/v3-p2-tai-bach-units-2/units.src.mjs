// Tài Bạch batch 2 (solo openings with a fully mappable six-malefic exclusion), J2:634, 636, 640, 646. AI domain research by Claude
// (claude-opus-5-5) following the independent shortlist audit; not a human, expert or owner decision; not a release. New immutable
// packet: the batch-1 packet (v3-p2-tai-bach-units) is frozen and untouched.
//
// Condition (SCOPE-1, R-P2-1; owner D-8a): a generic entry opening is solo-scoped where the host entry lists a variant for the co-host
// (the pair clause governs that pair: REPLACE, the SPECS practice). Where a main star can co-host and the host entry lists NO variant
// for it, the opening's reach is open: that pair is UNRESOLVED, never DOES_NOT_APPLY (Tử Vi + Tham Lang; Thiên Đồng + Thái Âm).
// The recorded alternative ADD (opening also applies beside a co-host) is computable; DIRECTIONAL is disclosed as not computable.
//
// Exclusion = own malefic qualifier or tail (host-gated, B3-ADJ-v1-016) OR the CO-1 supporting-star arms of J2:653-656 (lib.mjs):
//  - Tử Vi J2:634: 加羊陀火鈴空劫不旺 directly follows the opening 紫微豐足倉箱 and qualifies it (SOURCE_STATED; same reading as the
//    released P2:tu_vi:tai_bach:1, whose exclusion notice records it).
//  - Thiên Cơ J2:636, Thiên Đồng J2:640, Cự Môn J2:647: an end-of-entry tail, attached entry-level (EX-1; PAIR_LEVEL alternative).
//  - Thiên Đồng's tail 加四殺空劫或九流人生財成家 states a different verdict for that case; its reading is not encoded as a unit, so the
//    clause is withheld where it fires (四殺 = 羊陀火鈴, in-edition J2:580; 空劫 = Địa Không + Địa Kiếp, as the P2 corpus encodes it).
//  - 羊陀火鈴 halves of J2:654-660 are subsumed by the six-malefic exclusion; J2:653 文昌 陷地 and the 家忌 / 耗忌 arms withhold
//    (UNRESOLVED) whenever Văn Xương, Văn Khúc, Tả Phù, Hữu Bật or Lộc Tồn is in Tài Bạch.
import { MAIN, SAT6, PALACE, m, sp, or, and, unresolved, clean, withChild, hostPlusOpposite, ARM_A, ARM_B, ARM_C, ARM_D, ARM_NOTES, NOT_COMPUTABLE } from '../v3-p2-tai-bach-units-2/lib.mjs';

// Main stars that can co-host each host in a palace, and the co-hosts its own Tài Bạch entry names (J2:634-652).
const COHOSTS = { tu_vi: ['thien_phu', 'tham_lang', 'thien_tuong', 'that_sat', 'pha_quan'], thien_co: ['cu_mon', 'thien_luong', 'thai_am'],
    thien_dong: ['cu_mon', 'thien_luong', 'thai_am'], cu_mon: ['thai_duong', 'thien_co', 'thien_dong'] };
const LISTED = { tu_vi: ['pha_quan', 'thien_tuong', 'thien_phu', 'that_sat'], thien_co: ['cu_mon', 'thien_luong', 'thai_am'],
    thien_dong: ['cu_mon', 'thien_luong'], cu_mon: ['thai_duong', 'thien_co', 'thien_dong'] };
const S1 = ['SCOPE-1'];
export function soloCondition(host) {
    const gate = m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    const open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    if (!open.length) return m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
    return or([gate, ...open.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
const co1 = () => or([ARM_A(), ARM_B(), ARM_C(), ARM_D()], 'PROJECT_CONVENTION', ['CO-1']);
function sat6Exclusion(tail) {
    const within = tail ? ['EX-1', 'B3-ADJ-v1-016'] : ['B3-ADJ-v1-016'];
    return or([or(SAT6.map(s => sp(s, within)), tail ? 'PROJECT_CONVENTION' : 'SOURCE_STATED', within), co1()]);
}
function alternativesFor(host, exclusion, tail) {
    const ex = clean(exclusion), co = ex.items[1];
    const alts = [{ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } }];
    if (tail) alts.push({ convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail does not reach the opening)', path: '$.items[0]', exclusion: withChild(ex, 0, null) });
    alts.push({ convention: 'B3-ADJ-v1-016', alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: withChild(ex, 0, hostPlusOpposite(SAT6)) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1]', exclusion: withChild(ex, 1, null) });
    alts.push({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1].items[0]', exclusion: withChild(ex, 1, withChild(co, 0, null)) });
    return alts;
}
const ARMS = (ownLine, ownRule) => [{ path: '$.items[0]', lines: [ownLine], rule: ownRule }, { path: '$.items[1]', lines: [653, 654, 655, 656], rule: `CO-1 supporting-star arms: ${['A', 'B', 'C', 'D'].map(k => ARM_NOTES[k]).join('; ')}. J2:657-660 subsumed by the six-malefic exclusion.` }];
const unit = ({ id, host, line, clause, gloss, valence, tail, ownLine, ownRule, branches, notes }) => {
    const exclusion = sat6Exclusion(tail);
    const open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    return { id, host, cohost: null, line, clause, gloss, valence, domains: ['WEALTH'], kind: 'SOLO_OPENING', condition: soloCondition(host), exclusion,
        alternatives: alternativesFor(host, exclusion, tail), notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE],
        branches, arms: ARMS(ownLine, ownRule),
        notes: `${notes} Solo-scoped (SCOPE-1 REPLACE): the entry's own pair clauses govern ${LISTED[host].join(', ')}.${open.length ? ` No variant for ${open.join(', ')}: that pair is UNRESOLVED.` : ''}` };
};

export const UNITS = [
    unit({ id: 'P2:tu_vi:tai_bach:2', host: 'tu_vi', line: 634, clause: '紫微豐足倉箱', gloss: 'Tử Vi (alone): ample wealth, full granaries and chests.', valence: 'FAVOURABLE',
        tail: false, ownLine: 634, ownRule: 'Mid-line qualifier 加羊陀火鈴空劫不旺 directly following the opening (SOURCE_STATED; host gate B3-ADJ-v1-016)', branches: [1, 7],
        notes: 'Opening of the Tử Vi entry. 加羊陀火鈴空劫不旺 qualifies it (with any of the six malefics: not prosperous). Tử Vi is alone among main stars only at Tý/Ngọ.' }),
    unit({ id: 'P2:thien_co:tai_bach:1', host: 'thien_co', line: 636, clause: '天機勞心費力生財', gloss: 'Thiên Cơ (alone): wealth made through toil of mind and strength.', valence: 'MIXED',
        tail: true, ownLine: 636, ownRule: 'EX-1 end-of-entry tail 加羊陀火鈴空劫一生有成有敗 (entry-level; host gate B3-ADJ-v1-016)', branches: [1, 2, 6, 7, 8, 12],
        notes: 'Opening of the Thiên Cơ entry: wealth is produced, but by labour of mind and strength (勞心費力). The end tail 加羊陀火鈴空劫一生有成有敗 attaches entry-level (EX-1).' }),
    unit({ id: 'P2:thien_dong:tai_bach:1', host: 'thien_dong', line: 640, clause: '天同白手生財晚發', gloss: 'Thiên Đồng (alone): wealth made from empty hands, flourishing late.', valence: 'MIXED',
        tail: true, ownLine: 640, ownRule: 'EX-1 end-of-entry tail 加四殺空劫或九流人生財成家 (四殺 = 羊陀火鈴, J2:580; 空劫 = Địa Không + Địa Kiếp; a different verdict for that case, not encoded as a unit)', branches: [4, 5, 6, 10, 11, 12],
        notes: 'Opening of the Thiên Đồng entry: self-made (白手) and late (晚發). The end tail 加四殺空劫或九流人生財成家 gives that case its own verdict; it is not encoded as a unit, so the opening is withheld where the tail fires (EX-1).' }),
    unit({ id: 'P2:cu_mon:tai_bach:1', host: 'cu_mon', line: 646, clause: '巨門白手生財成家，宜鬧中取，氣高之人橫破', gloss: 'Cự Môn (alone): self-made wealth and household; best sought amid bustle and contention; the haughty suffer sudden ruin.', valence: 'MIXED',
        tail: true, ownLine: 647, ownRule: 'EX-1 end-of-entry tail 加羊陀火鈴空劫破財多端 (J2:647; entry-level; host gate B3-ADJ-v1-016)', branches: [1, 5, 6, 7, 11, 12],
        notes: 'Opening of the Cự Môn entry, kept whole: its adverse limb 氣高之人橫破 is part of the clause and is never dropped (it is a statement about the person, not a chart condition, so it is not encoded as a gate). The end tail 加羊陀火鈴空劫破財多端 (J2:647) attaches entry-level (EX-1). Cự Môn is alone among main stars at Tý, Ngọ, Thìn, Tuất, Tỵ, Hợi.' }),
];

/** Shortlisted clauses read against the exact characters and deliberately NOT authored here (none dropped in this batch). */
export const NOT_AUTHORED = [];

/** Witness search plan (tools/search-witnesses.mjs): the unit's own exclusion stars and the co-hosts whose pair is UNRESOLVED. */
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { exclusionStars: SAT6, openCohosts: COHOSTS[u.host].filter(s => !LISTED[u.host].includes(s)) }]));
