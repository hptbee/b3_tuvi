// TEST-ONLY counterfactual selection filters. None is an approved interpretation.
// No registry conditions, decisions, source-brightness or release grants are changed.
export const SIX = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const FOUR = SIX.slice(0, 4);
const ids = p => new Set(p.stars.map(s => s.starId));
const some = (set, names) => names.some(id => set.has(id));
export const candidates = [
    { id: 'c1-no-six-host', claim: 1, expectedLost: 0, keep: c => !some(c.host, SIX) },
    { id: 'c1-no-six-flanks', claim: 1, expectedLost: 2, keep: c => !some(c.flanks, SIX) },
    { id: 'c1-no-six-tam-phuong', claim: 1, expectedLost: 0, keep: c => !some(c.related, SIX) },
    { id: 'c2-six-host-alias-hypothesis', claim: 2, expectedGained: 6, include: c => c.host.has('tu_vi') && some(c.host, SIX) },
    { id: 'c2-sole-major-scope-hypothesis', claim: 2, expectedLost: 17, keep: c => c.majorCount === 1 },
    { id: 'c7-no-six-host', claim: 7, expectedLost: 4, keep: c => !some(c.host, SIX) },
    { id: 'c9-no-cohost-co', claim: 9, expectedLost: 18, keep: c => !c.host.has('thien_co') },
    { id: 'c12-no-six-host', claim: 12, expectedLost: 43, keep: c => !some(c.host, SIX) },
    { id: 'c12-no-six-plus-thien-khong', claim: 12, expectedLost: 50, keep: c => !some(c.host, [...SIX, 'thien_khong']) },
    { id: 'c12-no-six-tam-phuong', claim: 12, expectedLost: 73, keep: c => !some(c.related, SIX) },
    { id: 'c13-no-six-host', claim: 13, expectedLost: 40, keep: c => !some(c.host, SIX) },
    { id: 'c13-male-perspective-only', claim: 13, expectedLost: 48, keep: c => c.input.gender === 1 },
    { id: 'c14-no-six-host', claim: 14, expectedLost: 52, keep: c => !some(c.host, SIX) },
    { id: 'c14-no-six-or-vu-liem-exempt', claim: 14, expectedLost: 58, keep: c => !some(c.host, [...SIX, 'vu_khuc']) },
    { id: 'c14-no-six-or-vu-or-liem', claim: 14, expectedLost: 73, keep: c => !some(c.host, [...SIX, 'vu_khuc', 'liem_trinh']) },
    { id: 'c14-male-perspective-only', claim: 14, expectedLost: 57, keep: c => c.input.gender === 1 }
];
export function context(chart, target, input) {
    const palace = chart.palaces.find(p => p.functionId === target);
    const b = palace.branchId;
    const wrap = n => ((n - 1 + 12) % 12) + 1;
    const gather = branches => new Set(chart.palaces.filter(p => branches.includes(p.branchId)).flatMap(p => [...ids(p)]));
    return { input, branchId: b, host: ids(palace), majorCount: palace.stars.filter(s => s.list === 'major').length,
        flanks: gather([wrap(b - 1), wrap(b + 1)]), related: gather([b, wrap(b + 4), wrap(b + 6), wrap(b + 8)]) };
}
export const hasOriginalFour = set => some(set, FOUR);
