// Test-only, independently stated selection contracts. No runtime condition tree
// or Claude reproducer computes an expected value. Counts are compared separately.
import { predicateContracts, expectedEligibility } from './independentContracts.mjs';

export const SCENARIO_VERSION = 'b3.independent-semantic-scenario/1';
export const SCENARIO_STATES = Object.freeze(['CURRENT_APPROVED_BEHAVIOR', 'EXPERIMENTAL_READING',
    'REQUIRES_OWNER_DECISION', 'UNRESOLVED_SOURCE']);
const FOUR = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const SIX = [...FOUR, 'dia_khong', 'dia_kiep'];
const groups = { FOUR, SIX, SKY: [...FOUR, 'thien_khong', 'dia_kiep'], SEVEN: [...SIX, 'thien_khong'], SAT: ['that_sat'] };
const disputed = [1, 2, 7, 9, 12, 13, 14];
const sourceFor = n => n <= 7 ? 'docs/engineering/quality/adjudication/claims_01_02_07.json'
    : 'docs/engineering/quality/adjudication/claims_09_12_13_14.json';
const currentIds = new Set(['I1-A', 'I2-A', 'I7-A', '9A', '12A', '13A', '14A']);
const majorIds = new Set(['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
    'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan']);
const freeze = v => {
    if (v && typeof v === 'object') { Object.values(v).forEach(freeze); Object.freeze(v); }
    return v;
};

function scenario(id, claimNumber, selection = {}) {
    return { schemaVersion: SCENARIO_VERSION, id, claimNumber,
        state: currentIds.has(id) ? 'CURRENT_APPROVED_BEHAVIOR' : 'EXPERIMENTAL_READING',
        oracleClass: 'RULE_DERIVED_ORACLE', productionActivated: false,
        decisionRequired: !currentIds.has(id),
        provenance: { source: sourceFor(claimNumber), readingId: id,
            basis: 'literal selection mathematics relative to observed placements; not source adjudication or expert verification' },
        selection };
}

// Axes are independent literal star sets, branch arithmetic and owner-sex filters.
// These do not execute the source brightness sentence; L/T are explicit assumptions.
const definitions = [
    scenario('I1-A', 1),
    scenario('I1-B4', 1, { excludeGroup: 'FOUR' }), scenario('I1-B6', 1, { excludeGroup: 'SIX' }),
    scenario('I1-C4', 1, { excludeGroup: 'FOUR', zone: 'related' }), scenario('I1-C6', 1, { excludeGroup: 'SIX', zone: 'related' }),
    scenario('I1-D4', 1, { excludeGroup: 'FOUR', zone: 'related-and-flanks' }), scenario('I1-D6', 1, { excludeGroup: 'SIX', zone: 'related-and-flanks' }),
    scenario('I1-X', 1, { excludeGroup: 'SAT', zone: 'related' }),
    scenario('I2-A', 2, { requireGroup: 'FOUR' }), scenario('I2-B', 2, { requireGroup: 'SIX' }),
    scenario('I2-C', 2, { requireGroup: 'SKY' }), scenario('I2-C2', 2, { requireGroup: 'SEVEN' }),
    scenario('I2-D4', 2, { requireGroup: 'FOUR', excludeMajors: ['pha_quan', 'thien_tuong', 'thien_phu', 'that_sat'] }),
    scenario('I2-D6', 2, { requireGroup: 'SIX', excludeMajors: ['pha_quan', 'thien_tuong', 'thien_phu', 'that_sat'] }),
    scenario('I2-E4', 2, { requireGroup: 'FOUR', soleMajor: true }), scenario('I2-E6', 2, { requireGroup: 'SIX', soleMajor: true }),
    scenario('I2-Z6', 2, { requireGroup: 'SIX', zone: 'related' }),
    scenario('I7-A', 7), scenario('I7-B6', 7, { excludeGroup: 'SIX' }), scenario('I7-B4', 7, { excludeGroup: 'FOUR' }),
    scenario('I7-Bz', 7, { excludeGroup: 'SIX', zone: 'related' }), scenario('I7-G', 7, { excludeGiapKinh: true }),
    scenario('9A', 9), scenario('9B', 9, { excludeMajors: ['thien_co'] }),
    scenario('9C', 9, { noteMajor: 'thien_co' }), scenario('9D', 9, { excludeMajors: ['thien_co', 'thien_dong'] })
];
for (const n of [12, 13, 14]) {
    definitions.push(scenario(`${n}A`, n));
    for (const [suffix, group, zone] of [['host', 'SIX', 'host'], ['hostTK', 'SEVEN', 'host'], ['tptc', 'SIX', 'related']]) {
        definitions.push(scenario(`${n}B-${suffix}`, n, { excludeGroup: group, zone }));
        definitions.push(scenario(`${n}C-${suffix}`, n, { noteGroup: group, zone }));
    }
    if (n !== 12) {
        definitions.push(scenario(`${n}G-male`, n, { ownerGender: 1 }), scenario(`${n}G-neutral`, n), scenario(`${n}G-keep`, n),
            scenario(`${n}G-male+B-host`, n, { ownerGender: 1, excludeGroup: 'SIX' }));
    }
}
definitions.push(scenario('14V', 14, { excludeMajors: ['vu_khuc'] }), scenario('14L', 14, { excludeMajors: ['liem_trinh'] }),
    scenario('14T', 14), scenario('14P-T', 14, { excludeGroup: 'SIX', excludeMajors: ['vu_khuc'] }),
    scenario('14P-L', 14, { excludeGroup: 'SIX', excludeMajors: ['vu_khuc', 'liem_trinh'] }),
    scenario('14P-T+male', 14, { excludeGroup: 'SIX', excludeMajors: ['vu_khuc'], ownerGender: 1 }));
for (const n of disputed) definitions.push({ ...scenario(`owner-unselected-${n}`, n), state: 'REQUIRES_OWNER_DECISION', selection: null });
definitions.push({ ...scenario('14-source-brightness-unbound', 14), state: 'UNRESOLVED_SOURCE', selection: null });
export const semanticScenarios = freeze(definitions);

export function validateScenario(value) {
    if (!value || value.schemaVersion !== SCENARIO_VERSION || !SCENARIO_STATES.includes(value.state)
        || !disputed.includes(value.claimNumber) || value.productionActivated !== false || typeof value.id !== 'string' || value.id.length === 0) return false;
    if (['REQUIRES_OWNER_DECISION', 'UNRESOLVED_SOURCE'].includes(value.state)) return value.selection === null;
    if (value.decisionRequired !== (value.state !== 'CURRENT_APPROVED_BEHAVIOR')) return false;
    if (value.state === 'CURRENT_APPROVED_BEHAVIOR') {
        const canonical = definitions.find(s => s.id === value.id && s.state === 'CURRENT_APPROVED_BEHAVIOR');
        if (!canonical || value.claimNumber !== canonical.claimNumber
            || !value.selection || Object.keys(value.selection).length !== Object.keys(canonical.selection).length
            || Object.entries(canonical.selection).some(([key, operand]) => value.selection[key] !== operand)) return false;
    } else if (currentIds.has(value.id)) return false;
    const s = value.selection;
    if (!s || typeof s !== 'object' || Array.isArray(s)) return false;
    const allowed = ['requireGroup', 'excludeGroup', 'zone', 'excludeMajors', 'soleMajor', 'excludeGiapKinh', 'noteMajor', 'noteGroup', 'ownerGender'];
    if (Object.keys(s).some(k => !allowed.includes(k))) return false;
    if (['requireGroup', 'excludeGroup', 'noteGroup'].some(k => s[k] !== undefined && !Object.hasOwn(groups, s[k]))) return false;
    if (s.zone !== undefined && !['host', 'related', 'related-and-flanks'].includes(s.zone)) return false;
    if (s.ownerGender !== undefined && s.ownerGender !== 1) return false;
    if (s.excludeMajors !== undefined && (!Array.isArray(s.excludeMajors) || s.excludeMajors.length === 0
        || Array.from(s.excludeMajors).some(x => !majorIds.has(x)))) return false;
    if (['soleMajor', 'excludeGiapKinh'].some(k => s[k] !== undefined && typeof s[k] !== 'boolean')) return false;
    if (s.noteMajor !== undefined && !majorIds.has(s.noteMajor)) return false;
    return true;
}

export function scenarioContext(chart, claimNumber, input) {
    const contract = predicateContracts[claimNumber - 1], host = chart.palaces.find(p => p.functionId === contract[1]);
    const at = offsets => new Set(chart.palaces.filter(p => offsets.some(o => ((host.branchId - 1 + o + 12) % 12) + 1 === p.branchId))
        .flatMap(p => p.stars.map(s => s.starId)));
    return { current: expectedEligibility(contract, chart), host: at([0]), related: at([0, 4, 6, 8]),
        expanded: at([0, 4, 6, 8, 1, 11]), majorCount: host.stars.filter(s => s.list === 'major').length,
        yearStem: chart.lunar.canName, input };
}

export function evaluateScenario(value, ctx) {
    if (!validateScenario(value)) return { outcome: 'UNRESOLVED', reason: 'INVALID_SCENARIO' };
    if (value.state === 'REQUIRES_OWNER_DECISION') return { outcome: 'UNRESOLVED', reason: 'OWNER_DECISION_REQUIRED' };
    if (value.state === 'UNRESOLVED_SOURCE') return { outcome: 'UNRESOLVED', reason: 'SOURCE_UNRESOLVED' };
    if (!ctx || !(ctx.host instanceof Set) || !(ctx.related instanceof Set) || !(ctx.expanded instanceof Set)
        || typeof ctx.current !== 'boolean' || !Number.isInteger(ctx.majorCount) || typeof ctx.yearStem !== 'string'
        || !ctx.input || ![1, -1].includes(ctx.input.gender))
        return { outcome: 'UNRESOLVED', reason: 'MISSING_FACTS' };
    const s = value.selection, zone = s.zone === 'related' ? ctx.related : s.zone === 'related-and-flanks' ? ctx.expanded : ctx.host;
    const any = names => names.some(id => zone.has(id));
    let selected = value.claimNumber === 2 ? ctx.host.has('tu_vi') : ctx.current;
    if (s.requireGroup) selected &&= any(groups[s.requireGroup]);
    if (s.excludeGroup) selected &&= !any(groups[s.excludeGroup]);
    if (s.excludeMajors) selected &&= !s.excludeMajors.some(id => ctx.host.has(id));
    if (s.soleMajor) selected &&= ctx.majorCount === 1;
    if (s.excludeGiapKinh) selected &&= !(ctx.yearStem === 'Giáp' && ctx.host.has('kinh_duong'));
    if (s.ownerGender) selected &&= ctx.input.gender === s.ownerGender;
    const noteSelected = selected && Boolean(s.noteMajor ? ctx.host.has(s.noteMajor) : s.noteGroup ? any(groups[s.noteGroup]) : false);
    return { outcome: selected ? 'MATCH' : 'NO_MATCH', noteSelected,
        classification: 'hypothetical selection only; not a semantic ruling', productionActivated: false };
}
