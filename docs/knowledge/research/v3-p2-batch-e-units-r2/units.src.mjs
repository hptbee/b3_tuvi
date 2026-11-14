// Batch E r2: same-ID source successors of five batch-E palace units whose digests were REJECTED by independent AI editorial review
// (reports recorded in the v3 AI ledger, 2026-11-13). AI domain research by Claude (claude-opus-5-5); not a human, expert or owner
// decision; not a release. The frozen batch-E packets (../v3-p2-batch-e-units) are never edited: each unit here keeps the base unit's
// identity, condition, polarity and decision keys, carries `supersedes` (the base unit digest) and changes only what the report found.
//  (a) P2:liem_trinh:huynh_de:3, P2:vu_khuc:dien_trach:3, P2:thien_dong:no_boc:3: the end tail directly follows this very pair clause,
//      so under the EX-1 PAIR_LEVEL reading it still attaches here. The EX-1 alternative now keeps the host-malefic exclusion (the
//      alternative is non-decisive) instead of dropping it.
//  (b) P2:vu_khuc:no_boc:1: the co-host Thiên Phủ end tail (J2:719) follows the Thiên Phủ entry's own 武曲同奴仆有 clause, so whether it
//      reaches the Vũ Khúc clause 天府同多奴多婢 is a real EX-1 question. The primary tree (entry-level, the tail excludes) is unchanged;
//      the PAIR_LEVEL alternative is relabelled exactly and the cohort text now discloses it instead of presenting the attachment as settled.
//  (c) P2:thien_dong:no_boc:2: new UNRESOLVED arm $.items[3] for the co-host Thái Âm entry's grade-keyed adverse limb 陷地全無 (J2:720,
//      R-GRADE). No brightness leaf (D1 does not reach palace units): the arm is branch-keyed. Thiên Đồng and Thái Âm share a palace only
//      at Tý or Ngọ; every registered brightness profile (rt-engine-convention, w2-iztro-juan2, wqc-qing-ws2) grades Thái Âm at Tý as
//      旺 / 廟 and at Ngọ as 陷 / 不得地, so Thái Âm can be 陷 only at Ngọ: the arm withholds the unit at Ngọ (branch Ngọ + unresolved).
//  (d) P2:vu_khuc:dien_trach:3: new UNRESOLVED arm $.items[3] for the list reading of J2:769 破軍大耗同破蕩家產 (Phá Quân, or the literal
//      star 大耗 = Đại Hao, P2-HAO wording "J2:769 is the literal star 大耗"): Đại Hao in Điền Trạch with Vũ Khúc is UNRESOLVED. The
//      compound reading (both together) needs Phá Quân, which cannot share the palace with this pair. No 耗-set operand is added.
// LOWs fixed in the cohort text only (definition unaffected).
import { m, trees, clean, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';
import { UNITS as BASE } from '../v3-p2-batch-e-units/units.src.mjs';

export const ADJ = 'B3-ADJ-v1-016';
const W = ['CO-1'], TAIL = ['EX-1'];
export const FIX = {
    'P2:vu_khuc:no_boc:1': 'b', 'P2:thien_dong:no_boc:2': 'c', 'P2:thien_dong:no_boc:3': 'a', 'P2:vu_khuc:dien_trach:3': 'ad', 'P2:liem_trinh:huynh_de:3': 'a',
};
export const PALACES = {
    no_boc: { file: 'no-boc-units-e-r2.json', base: 'docs/knowledge/research/v3-p2-batch-e-units/no-boc-units-e.json', family: 'noboce' },
    dien_trach: { file: 'dien-trach-units-e-r2.json', base: 'docs/knowledge/research/v3-p2-batch-e-units/dien-trach-units-e.json', family: 'dientrache' },
    huynh_de: { file: 'huynh-de-units-e-r2.json', base: 'docs/knowledge/research/v3-p2-batch-e-units/huynh-de-units-e.json', family: 'huynhdee' },
};
function extraArm(u) {
    const { sp, and, unresolved } = trees(u.palace);
    if (u.id === 'P2:thien_dong:no_boc:2') return and([sp('thai_am', ['R-GRADE']), m({ op: 'branch', target: u.palace, branchIds: [7] }, 'PROJECT_CONVENTION', [], ['R-GRADE']), unresolved(['R-GRADE'], ['R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE']);
    if (u.id === 'P2:vu_khuc:dien_trach:3') return and([sp('dai_hao'), unresolved(['RU.READING_OPEN'])], 'SOURCE_STATED');
    return null;
}
function exclusion(u, drop = null) {
    const { sp, or, and, unresolved } = trees(u.palace);
    const items = [];
    if (drop !== 'tail') items.push(or(u.tailIn.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL));
    if (drop !== 'opp') items.push(and([or(SAT6.map(s => m({ op: 'opposite', target: u.palace, starIds: [s] }, 'SOURCE_STATED', [], [ADJ])), 'SOURCE_STATED', [], [ADJ]), unresolved([], [ADJ])], 'PROJECT_CONVENTION', [ADJ]));
    if (drop !== 'co1') {
        const arms = [and([or(u.support.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W)];
        if (u.palace === 'dien_trach') {
            if (!u.tailIn.includes('da_la')) arms.push(sp('da_la', W));
            if (!u.tailIn.includes('kinh_duong')) arms.push(and([sp('kinh_duong', W), unresolved(['R-GRADE'], W)], 'SOURCE_STATED', [], W));
        }
        items.push(or(arms, 'PROJECT_CONVENTION', W));
    }
    const x = extraArm(u);
    if (x) items.push(x);
    return items.length === 1 ? items[0] : or(items);
}
const ALT_EX1 = {
    a: u => ({ convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tail ${u.tailText} directly follows this clause, so it attaches here under both readings; exclusion unchanged, EX-1 not decisive)`, path: '$.items[0]', exclusion: clean(exclusion(u)) }),
    b: u => ({ convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: the co-host Thiên Phủ tail ${u.tailText} binds only the Thiên Phủ entry's own 武曲同奴仆有 clause and does not reach this Vũ Khúc clause; disclosed in the reader text)`, path: '$.items[0]', exclusion: clean(exclusion(u, 'tail')) }),
    c: u => ({ convention: 'EX-1', alternative: `PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tail ${u.tailText} binds only the Thiên Lương clause it follows and does not reach this clause)`, path: '$.items[0]', exclusion: clean(exclusion(u, 'tail')) }),
};
function alternatives(u) {
    const kind = FIX[u.id].includes('a') ? 'a' : FIX[u.id];
    return [ALT_EX1[kind](u),
        { convention: ADJ, alternative: 'HOST_ONLY (the opposite-palace arm removed: a malefic only in the opposite palace is not evaluated)', path: '$.items[1]', exclusion: clean(exclusion(u, 'opp')) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star and own-entry arms)', path: '$.items[2]', exclusion: clean(exclusion(u, 'co1')) }];
}
const EXTRA_ARM = {
    'P2:thien_dong:no_boc:2': { path: '$.items[3]', lines: [720], rule: 'Co-host Thái Âm entry grade-keyed adverse limb 陷地全無 (J2:720, R-GRADE): Thái Âm can be 陷 at this pair\'s seats only at Ngọ on every registered brightness profile (Tý: 旺 / 廟; Ngọ: 陷 / 不得地); brightness is not evaluated, so the unit is UNRESOLVED at Ngọ (branch-keyed, no brightness leaf).' },
    'P2:vu_khuc:dien_trach:3': { path: '$.items[3]', lines: [769], rule: 'List reading of J2:769 破軍大耗同破蕩家產，有也不耐久 (with Phá Quân, or with the literal star 大耗): Đại Hao in Điền Trạch with Vũ Khúc is UNRESOLVED (RU.READING_OPEN; the compound reading needs Phá Quân, which cannot share this pair\'s palace).' },
};
export const UNITS = BASE.filter(b => Object.hasOwn(FIX, b.id)).map(b => {
    const u = { ...b };
    u.exclusion = exclusion(u); u.alternatives = alternatives(u);
    u.arms = [...b.arms, ...(EXTRA_ARM[u.id] ? [EXTRA_ARM[u.id]] : [])];
    if (u.id === 'P2:vu_khuc:dien_trach:3') u.notComputable = [...b.notComputable, 'RU.READING_OPEN (J2:769 破軍大耗同: compound or list reading; Đại Hao with Vũ Khúc UNRESOLVED)'];
    u.notes = `${b.notes} Same-ID source successor (r2) of the rejected batch-E digest: ${{ a: 'EX-1 PAIR_LEVEL alternative keeps the host-malefic exclusion (the tail follows this clause).', b: 'EX-1 PAIR_LEVEL alternative relabelled (co-host tail binds the Thiên Phủ clause only); disclosed.', c: 'UNRESOLVED arm for the co-host Thái Âm grade-keyed 陷地全無 at Ngọ (branch-keyed).', ad: 'EX-1 PAIR_LEVEL alternative keeps the host tail; UNRESOLVED arm for Đại Hao (J2:769 list reading).' }[FIX[u.id]]}`;
    return u;
});
export const NOT_AUTHORED = [];

// ---- witness roles: the base roles, adjusted for the new arms.
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const r = Object.fromEntries(Object.entries(BASE.find(b => b.id === u.id).roles).map(([k, [p, e]]) => [k, [p, e]]));
    if (u.id === 'P2:thien_dong:no_boc:2') {
        const [pos] = r.positive; r.positive = [(f, ms) => pos(f, ms) && f.branchId === 1, 'APPLIES'];
        r.ngo_seat_grade_arm = [(f, ms) => pos(f, ms) && f.branchId === 7, 'UNRESOLVED'];
    }
    if (u.id === 'P2:vu_khuc:dien_trach:3') {
        for (const k of Object.keys(r)) if (k !== 'wrong_host' && k !== 'other_seat') { const [p, e] = r[k]; r[k] = [(f, ms) => p(f, ms) && !f.stars.includes('dai_hao'), e]; }
        // No dai_hao witness: on the engine's placement Đại Hao never sits in Điền Trạch with Vũ Khúc + Tham Lang (Sửu/Mùi); a full
        // 1960-2010 grid (both genders) finds no such chart. The arm is kept for fidelity and is unreachable in practice (disclosed).
    }
    u.roles = r;
}
export const ROLE_WHY = (u, role) => ({
    ngo_seat_grade_arm: 'Thiên Đồng + Thái Âm at Ngọ, otherwise clear: the co-host Thái Âm 陷地全無 limb may apply (Ngọ is 陷 / 不得地 on every registered profile): UNRESOLVED.',
    dai_hao_list_reading: 'The pair holds with Đại Hao in Điền Trạch and no excluding star: the J2:769 list reading of 破軍大耗同 may apply: UNRESOLVED.',
}[role] ?? `Base role ${role} of the batch-E unit, re-cast on the successor trees.`);
