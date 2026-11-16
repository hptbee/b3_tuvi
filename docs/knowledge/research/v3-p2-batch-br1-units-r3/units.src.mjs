// Batch BR1 r3: same-ID SOURCE successor of P2:thien_co:huynh_de:1 in ../v3-p2-batch-br1-units-r2 (registered in
// palace-registry-pins.v1.json family huynhdebr1r2; not edited). AI domain research by Claude (claude-opus-5-5); not a human, expert or
// owner decision; not a review; not a release.
//
// Why. The recorded independent rejection of the r2 record a1a30448 (2026-11-16, MEDIUM conditional_applicability) found that the
// negated grade arm $.items[3] of the exclusion is brightness [V, Đ, B, H] ("not 廟"), so a vượng-graded Thiên Cơ would be EXCLUDED.
// The clause J2:555 is 天機廟旺有二人: 廟旺 = 廟 or 旺, so its negation is "neither 廟 nor 旺". On today's solo seats the two agree
// (no admitted solo seat is graded 旺), but the SCOPE-1 alternative (the clause read for every seat of the host) keeps this negated arm
// and would wrongly exclude the W2 旺地 seats Mão / Dậu.
//
// What changes, and nothing else. The unit is rebuilt from the frozen BR1 unit exactly as r2 builds it (rekey + restructure), with one
// difference: the negated grade arm $.items[3] is not(or([M], [V])), the encoding the registered wave-G2 successor packets already use
// for 廟旺 (../v3-p2-wave-g2-br-successor/units.src.mjs notArm; Kleene `not` keeps an UNRESOLVED leaf UNRESOLVED). It is exact on every
// W2 seat of Thiên Cơ, including 得地 / 利益 seats. Two alternatives were rejected: a three-letter leaf [Đ, B, H] is not decodable
// (sourceBrightness.js decodeWave1Letters accepts one letter or exactly [V, Đ, B, H]; anything else is UNSUPPORTED_LEAF_ENCODING, which
// would leave the unit UNRESOLVED everywhere), and or([Đ], [B], [H]) would NOT exclude a 利益 seat (Thìn / Tuất) under SCOPE-1, since
// 利益 has no Wave 1 letter. The same arm is carried into every alternative that restates the exclusion.
// validate-batch-br1-r3.mjs proves that every other field equals the r2 unit, and tools/equivalence.mjs that the witness results are unchanged.
import { UNITS as FROZEN } from '../v3-p2-batch-br1-units/units.src.mjs';
import { rekey, NOT_AUTHORED as R2_NOT_AUTHORED } from '../v3-p2-batch-br1-units-r2/units.src.mjs';
import { m, trees } from '../v3-p2-palace-units-lib/lib.mjs';
import { cleanTree } from '../v3-p2-wave-g2-br-successor/units.src.mjs';

export const R2_DIR = 'docs/knowledge/research/v3-p2-batch-br1-units-r2/';
export const R2_PACKET = R2_DIR + 'huynh-de-units-br1r2.json';
export const BASE_FAMILY = 'huynhdebr1r2';
export const UNIT_ID = 'P2:thien_co:huynh_de:1';
export const PACKETS = { 'huynh-de-units-br1r3.json': { palace: 'huynh_de', ids: [UNIT_ID] } };
const S1 = ['SCOPE-1'], BR = ['SCH.BRIGHTNESS'];
// 廟旺 = or(廟, 旺); its negation is not(or([M], [V])) (W2 letters M = 廟, V = 旺).
export const NEGATION = { [UNIT_ID]: { of: ['M', 'V'], form: 'NOT_OR' } };
export const R3_NOTE = ' r3 (same-ID source successor of the r2 unit): the negated grade arm $.items[3] is not(or(廟, 旺)), i.e. neither 廟 nor 旺, replacing the r2 arm [V, Đ, B, H] (not 廟), which excluded a 旺 seat that the clause 廟旺 admits.';
function negArm(u) {
    const { or } = trees(u.palace), leaf = g => m({ op: 'brightness', target: u.palace, star: u.host, grades: g }, 'SCHOOL_RULE', BR);
    return m({ op: 'not', item: or(NEGATION[u.id].of.map(l => leaf([l])), 'SCHOOL_RULE', BR) }, 'SCHOOL_RULE', BR);
}
// Same as ../v3-p2-batch-br1-units-r2/units.src.mjs restructure (not exported there), with the r3 negation.
function restructure(u) {
    const { or } = trees(u.palace);
    const gate = m({ op: 'host_stars', target: u.palace, stars: [u.host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    const neg = negArm(u), negClean = cleanTree(neg);
    const alternatives = u.alternatives.map(a => a.convention === 'SCOPE-1'
        ? { ...a, alternative: 'ADD (SOLO_GATE_REMOVE: the grade clause read for every seat of the host; the negated brightness arm of the exclusion kept)', condition: { op: 'star_present', target: u.palace, starId: u.host } }
        : { ...a, exclusion: { op: 'or', items: [...a.exclusion.items, negClean] } });
    return { condition: or([gate], 'PROJECT_CONVENTION', S1), exclusion: or([...u.exclusion.items, neg]), alternatives,
        arms: [...u.arms, { path: '$.items[3]', lines: [u.line], rule: `Grade requirement of the clause (${u.grades.join(' or ')}), moved from the condition and negated (MDC-P2BR/1#P2-BR): the host graded otherwise at its own function palace EXCLUDES; an undecided leaf (閑 seat, fold, inactive contract, unknown cell) is UNRESOLVED.` }] };
}
export const UNITS = FROZEN.filter(u => u.id === UNIT_ID).map(u => { const r = rekey(u.notComputable, u.notes); return { ...u, ...r, notes: r.notes + R3_NOTE, ...restructure(u) }; });
export const NOT_AUTHORED = R2_NOT_AUTHORED;
