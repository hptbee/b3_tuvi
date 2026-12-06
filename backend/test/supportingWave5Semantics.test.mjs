import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    DK,
    SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import {
    checkSupCtxGate,
    evalSupZoneTail,
    evalSupSolo,
    evalSupXiangSheng,
} from '../src/knowledge/semantics/domainContracts/supCtx.js';
import {
    SUPSET_DECISION_KEYS,
    checkSupSetGate,
    evalSupSetMatch,
} from '../src/knowledge/semantics/domainContracts/supSet.js';
import {
    SUPBR_CONTRACT_STARS,
    KINH_DUONG_IMPOSSIBLE_BRANCHES,
    DA_LA_IMPOSSIBLE_BRANCHES,
    loadSupportingBrightnessProfile,
    evaluateSupBrLeaf,
} from '../src/knowledge/semantics/domainContracts/supBr.js';
import {
    SUPGRP_DECISION_KEY,
    SUPGRP_NEVER_COHOST_PAIRS,
    evalSupGrpCohost,
} from '../src/knowledge/semantics/domainContracts/supGrp.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { SUP_JI, SUP_SISHA, SUP_SHA } = SUPSET_DECISION_KEYS;
const ALL_SIMULATED_ACTIVE = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const FORBIDDEN_BRIGHTNESS_5 = Object.freeze(['hoa_tinh', 'linh_tinh', 'ta_phu', 'huu_bat', 'van_xuong']);

const LIVE_CAP = loadPublishedDomainAuthority(ROOT);
const LIVE_ACTIVE = activeDecisions(LIVE_CAP);
const SUPBR_PROFILE = loadSupportingBrightnessProfile();

function makeZoneChart({ target = 'menh', branchId = 1, host = [], opp = [], tri1 = [], tri2 = [], gender = undefined }) {
    const oppBranch = ((branchId - 1 + 6) % 12) + 1;
    const tri1Branch = ((branchId - 1 + 4) % 12) + 1;
    const tri2Branch = ((branchId - 1 + 8) % 12) + 1;
    const otherFuncs = ['thien_di', 'tai_bach', 'quan_loc', 'dien_trach'].filter((f) => f !== target);
    return {
        ...(gender !== undefined ? { input: { gender } } : {}),
        palaces: [
            { functionId: target, branchId, stars: host.map((starId) => ({ starId })) },
            { functionId: otherFuncs[0], branchId: oppBranch, stars: opp.map((starId) => ({ starId })) },
            { functionId: otherFuncs[1], branchId: tri1Branch, stars: tri1.map((starId) => ({ starId })) },
            { functionId: otherFuncs[2], branchId: tri2Branch, stars: tri2.map((starId) => ({ starId })) },
        ],
    };
}

function assertDeepFrozen(value, seen = new Set()) {
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    assert.equal(Object.isFrozen(value), true, `expected frozen object/array: ${JSON.stringify(value)}`);
    if (Array.isArray(value)) {
        for (const item of value) assertDeepFrozen(item, seen);
    } else if (!(value instanceof Set) && !(value instanceof Map)) {
        for (const key of Object.keys(value)) assertDeepFrozen(value[key], seen);
    }
}

test('W5-SEM-01: Live AUTHORITY_V2 activates SUPCTX S1-S3 + 5 Tier-1 keys while keeping SUP-XIANGSHENG INERT (failing closed UNRESOLVED)', () => {
    assert.equal(SUPPORTING_REACHABLE_DECISION_KEYS.length, 20);
    const activeSup = new Set([
        DK.SUP_EX1,
        DK.SUP_ZONE,
        DK.SUP_SOLO,
        DK.SUP_BR,
        DK.SUP_JI,
        DK.SUP_SISHA,
        DK.SUP_SHA,
        DK.SUP_GRP,
    ]);
    for (const key of SUPPORTING_REACHABLE_DECISION_KEYS) {
        assert.equal(LIVE_ACTIVE.has(key), activeSup.has(key), `${key} live AUTHORITY_V2 mismatch`);
    }

    const cast = normalizedChartCastOf({ name: 'w5', day: 15, month: 5, year: 1984, hour: 4, gender: 1 }).chart;
    const menhPalace = cast.palaces.find((p) => p.functionId === 'menh');
    assert.ok(menhPalace);

    for (const key of SUPPORTING_REACHABLE_DECISION_KEYS) {
        const res = evaluateSupportingPendingUnit({
            p2Unit: {
                unitId: `P2:test:${key}`,
                starId: 'loc_ton',
                requiredDecisions: [key],
                predicate: { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: 'loc_ton' }] },
            },
            chart: cast,
            active: LIVE_ACTIVE,
        });
        if (activeSup.has(key)) {
            assert.equal(res.reasons?.some((r) => r.startsWith('P2_DECISION_NOT_ACTIVE:')), false);
            assert.notEqual(res.status, 'UNRESOLVED');
        } else {
            assert.equal(res.status, 'UNRESOLVED');
            assert.ok(res.reasons.some((r) => r.startsWith('P2_DECISION_NOT_ACTIVE:')));
        }
        assertDeepFrozen(res);
    }
});

test('W5-SEM-02: Non-Set active authority (plain object, array, boolean, primitive) fails closed INVALID_ACTIVE_AUTHORITY_SET', () => {
    const chart = makeZoneChart({ target: 'menh', host: ['loc_ton', 'ta_phu'] });
    const unit = {
        unitId: 'P2:loc_ton:menh:nonset',
        starId: 'loc_ton',
        requiredDecisions: [DK.SUP_ZONE],
        predicate: { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: 'loc_ton' }] },
    };

    const bogusActives = [
        { [DK.SUP_ZONE]: true, [SUP_JI]: true },
        [DK.SUP_ZONE, SUP_JI],
        true,
        false,
        'MDC-SUPCTX/1#SUP-ZONE',
        1,
    ];

    for (const bogus of bogusActives) {
        const evalRes = evaluateSupportingPendingUnit({ p2Unit: unit, chart, active: bogus });
        assert.deepEqual(evalRes, { status: 'UNRESOLVED', reasons: ['INVALID_ACTIVE_AUTHORITY_SET'] });
        assertDeepFrozen(evalRes);

        const ctxGate = checkSupCtxGate([DK.SUP_ZONE], bogus);
        assert.deepEqual(ctxGate, { ok: false, reasons: ['INVALID_ACTIVE_AUTHORITY_SET'] });
        assertDeepFrozen(ctxGate);

        const setGate = checkSupSetGate([SUP_JI], bogus);
        assert.deepEqual(setGate, { ok: false, reasons: ['INVALID_ACTIVE_AUTHORITY_SET'] });
        assertDeepFrozen(setGate);

        const setMatch = evalSupSetMatch({
            kind: 'ji',
            hostStarId: 'loc_ton',
            hostStars: new Set(['loc_ton', 'ta_phu']),
            active: bogus,
        });
        assert.deepEqual(setMatch, { result: 'UNRESOLVED', reason: 'INVALID_ACTIVE_AUTHORITY_SET', matchedStars: [] });
        assertDeepFrozen(setMatch);
    }

    // null and undefined safely default to empty Set and fail closed on required decisions
    for (const emptyLike of [undefined, null]) {
        const res = evaluateSupportingPendingUnit({ p2Unit: unit, chart, active: emptyLike });
        assert.deepEqual(res, { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`] });
    }
});

test('W5-SEM-03: Malformed opts, non-array requiredDecisions, and missing/blank predicate fail closed cleanly', () => {
    for (const badOpts of [null, 'bad', 123, []]) {
        const res = evaluateSupportingPendingUnit(badOpts);
        assert.deepEqual(res, { status: 'UNRESOLVED', reasons: ['INVALID_EVAL_INPUT'] });
        assertDeepFrozen(res);
    }

    const chart = makeZoneChart({ host: ['loc_ton'] });
    for (const badReq of ['MDC-SUPCTX/1#SUP-ZONE', {}, 42, true]) {
        const res = evaluateSupportingPendingUnit({
            p2Unit: { requiredDecisions: badReq, predicate: { op: 'star_present', target: 'menh', starId: 'loc_ton' } },
            chart,
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.deepEqual(res, { status: 'UNRESOLVED', reasons: ['INVALID_REQUIRED_DECISIONS'] });
    }

    for (const badPred of [undefined, null, [], 'and', {}, { op: '' }, { op: '   ' }, { op: 123 }]) {
        const res = evaluateSupportingPendingUnit({
            p2Unit: { requiredDecisions: [], predicate: badPred },
            chart,
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.deepEqual(res, { status: 'UNRESOLVED', reasons: ['MISSING_PREDICATE'] });
    }
});

test('W5-SEM-04: Empty nested and inside or NEVER returns vacuous MATCH — fails closed EMPTY_PREDICATE', () => {
    const chart = makeZoneChart({ target: 'menh', host: ['loc_ton', 'ta_phu'] });

    // Direct { op: 'or', items: [{ op: 'and', items: [] }] }
    const directOrEmptyAnd = evaluateSupportingPendingUnit({
        p2Unit: {
            requiredDecisions: [],
            predicate: { op: 'or', items: [{ op: 'and', items: [] }] },
        },
        chart,
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.deepEqual(directOrEmptyAnd, { status: 'UNRESOLVED', reasons: ['EMPTY_PREDICATE'] });
    assertDeepFrozen(directOrEmptyAnd);

    // Wrapped inside outer 'and' alongside a matching leaf
    const wrappedOrEmptyAnd = evaluateSupportingPendingUnit({
        p2Unit: {
            requiredDecisions: [],
            predicate: {
                op: 'and',
                items: [
                    { op: 'star_present', target: 'menh', starId: 'loc_ton' },
                    {
                        op: 'or',
                        items: [
                            { op: 'star_present', target: 'menh', starId: 'ta_phu' },
                            { op: 'and', items: [] },
                        ],
                    },
                ],
            },
        },
        chart,
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.deepEqual(wrappedOrEmptyAnd, { status: 'UNRESOLVED', reasons: ['EMPTY_PREDICATE'] });

    // Top-level empty 'or' fails closed EMPTY_OR_PREDICATE
    const emptyOr = evaluateSupportingPendingUnit({
        p2Unit: { requiredDecisions: [], predicate: { op: 'or', items: [] } },
        chart,
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.deepEqual(emptyOr, { status: 'UNRESOLVED', reasons: ['EMPTY_OR_PREDICATE'] });
});

test('W5-SEM-05: Nested { op: "and", items: [...] } inside and/or evaluates cleanly across MATCH, NO_MATCH, and EXCLUDED', () => {
    const nestedUnit = {
        unitId: 'P2:da_la:no_boc:nested',
        starId: 'da_la',
        source: 'J2',
        requiredDecisions: [DK.SUP_BR, SUP_JI, DK.SUP_ZONE],
        predicate: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'no_boc', starId: 'da_la' },
                {
                    op: 'and',
                    items: [
                        {
                            op: 'or',
                            items: [
                                {
                                    op: 'and',
                                    items: [
                                        { op: 'brightness', target: 'no_boc', star: 'da_la', grades: ['陷地'] },
                                    ],
                                },
                                {
                                    op: 'and',
                                    items: [
                                        { op: 'brightness', target: 'no_boc', star: 'da_la', grades: ['入廟'] },
                                        { op: 'supset_ji', target: 'no_boc', verb: 'gia', mode: 'softening' },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    };

    // Branch 3 (寅) is 陷地 for da_la -> first nested arm matches
    const matchXian = evaluateSupportingPendingUnit({
        p2Unit: nestedUnit,
        chart: makeZoneChart({ target: 'no_boc', branchId: 3, host: ['da_la'] }),
        active: ALL_SIMULATED_ACTIVE,
        profile: SUPBR_PROFILE,
    });
    assert.equal(matchXian.status, 'MATCH');
    assertDeepFrozen(matchXian);

    // Branch 2 (丑) is 入廟 for da_la without JI -> second nested arm matches
    const matchMiaoUnsoftened = evaluateSupportingPendingUnit({
        p2Unit: nestedUnit,
        chart: makeZoneChart({ target: 'no_boc', branchId: 2, host: ['da_la'] }),
        active: ALL_SIMULATED_ACTIVE,
        profile: SUPBR_PROFILE,
    });
    assert.equal(matchMiaoUnsoftened.status, 'MATCH');
    assertDeepFrozen(matchMiaoUnsoftened);

    // Branch 2 (丑) 入廟 WITH ta_phu in host -> first arm NO_MATCH, second arm triggered EXCLUDED (leaves.length === 2 > 1) -> EXCLUDED
    const softenedMiao = evaluateSupportingPendingUnit({
        p2Unit: nestedUnit,
        chart: makeZoneChart({ target: 'no_boc', branchId: 2, host: ['da_la', 'ta_phu'] }),
        active: ALL_SIMULATED_ACTIVE,
        profile: SUPBR_PROFILE,
    });
    assert.equal(softenedMiao.status, 'EXCLUDED');
    assert.deepEqual(softenedMiao.reasons, ['SUPSET_SOFTENING_TAIL_IN_HOST']);
    assertDeepFrozen(softenedMiao);

    // Nested 'and' that triggers EXCLUDED after an outer sibling leaf preserves outer sibling leaves
    const nestedExclusionRes = evaluateSupportingPendingUnit({
        p2Unit: {
            starId: 'van_xuong',
            requiredDecisions: [SUP_SISHA, DK.SUP_ZONE],
            predicate: {
                op: 'and',
                items: [
                    { op: 'star_present', target: 'menh', starId: 'van_xuong' },
                    {
                        op: 'and',
                        items: [{ op: 'supset_sisha', target: 'menh', mode: 'exclusion' }],
                    },
                ],
            },
        },
        chart: makeZoneChart({ target: 'menh', host: ['van_xuong', 'hoa_tinh'] }),
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.equal(nestedExclusionRes.status, 'EXCLUDED');
    assert.equal(nestedExclusionRes.leaves.length, 2);
    assertDeepFrozen(nestedExclusionRes);
});

test('W5-SEM-06: Null, primitive, array, and op-less leaves fail closed INVALID_PREDICATE_LEAF; unknown ops fail UNSUPPORTED_OP', () => {
    const chart = makeZoneChart({ host: ['loc_ton'] });
    const badLeaves = [null, undefined, true, false, 0, 99, 'star_present', [], {}, { target: 'menh' }, { op: '' }, { op: '  ' }, { op: null }];

    for (const badLeaf of badLeaves) {
        const inAnd = evaluateSupportingPendingUnit({
            p2Unit: {
                requiredDecisions: [],
                predicate: { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: 'loc_ton' }, badLeaf] },
            },
            chart,
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.deepEqual(inAnd, { status: 'UNRESOLVED', reasons: ['INVALID_PREDICATE_LEAF'] });

        const inOr = evaluateSupportingPendingUnit({
            p2Unit: {
                requiredDecisions: [],
                predicate: { op: 'or', items: [{ op: 'star_present', target: 'menh', starId: 'loc_ton' }, badLeaf] },
            },
            chart,
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.deepEqual(inOr, { status: 'UNRESOLVED', reasons: ['INVALID_PREDICATE_LEAF'] });
    }

    const unknownOp = evaluateSupportingPendingUnit({
        p2Unit: {
            requiredDecisions: [],
            predicate: { op: 'and', items: [{ op: 'synthetic_unregistered_op', target: 'menh' }] },
        },
        chart,
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.deepEqual(unknownOp, { status: 'UNRESOLVED', reasons: ['UNSUPPORTED_OP:synthetic_unregistered_op'] });
});

test('W5-SEM-07: Null/malformed chart.palaces and null palace/star entries fail closed without throwing', () => {
    const unit = {
        requiredDecisions: [],
        predicate: { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: 'ta_phu' }] },
    };

    const malformedCharts = [
        undefined,
        null,
        false,
        'chart',
        [],
        {},
        { palaces: null },
        { palaces: 'none' },
        { palaces: [] },
        { palaces: [null, undefined, [], 'bad'] },
    ];

    for (const badChart of malformedCharts) {
        const res = evaluateSupportingPendingUnit({ p2Unit: unit, chart: badChart, active: ALL_SIMULATED_ACTIVE });
        assert.deepEqual(res, { status: 'UNRESOLVED', reasons: ['INVALID_CHART_PALACES'] });
        assertDeepFrozen(res);
    }

    // Chart containing mixed null/malformed palaces and null/blank star entries evaluates cleanly without throwing
    const noisyChart = {
        palaces: [
            null,
            undefined,
            [],
            { functionId: null, branchId: 'bad', stars: null },
            {
                functionId: 'menh',
                branchId: 1,
                stars: [null, undefined, {}, { starId: null }, { starId: 42 }, { starId: '   ' }, { starId: 'ta_phu' }],
            },
        ],
    };
    const okRes = evaluateSupportingPendingUnit({ p2Unit: unit, chart: noisyChart, active: ALL_SIMULATED_ACTIVE });
    assert.equal(okRes.status, 'MATCH');
    assertDeepFrozen(okRes);
});

test('W5-SEM-08: star_present rejects missing/blank leaf.starId (INVALID_STAR_ID) and invalid target palace', () => {
    const chart = makeZoneChart({ target: 'menh', host: ['ta_phu'] });

    for (const badStarId of [undefined, null, '', '   ', 123, {}, []]) {
        const res = evaluateSupportingPendingUnit({
            p2Unit: {
                requiredDecisions: [],
                predicate: { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: badStarId }] },
            },
            chart,
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.deepEqual(res, { status: 'UNRESOLVED', reasons: ['INVALID_STAR_ID'] });
    }

    const badPalace = evaluateSupportingPendingUnit({
        p2Unit: {
            requiredDecisions: [],
            predicate: { op: 'and', items: [{ op: 'star_present', target: 'than_palace', starId: 'ta_phu' }] },
        },
        chart,
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.deepEqual(badPalace, { status: 'UNRESOLVED', reasons: ['INVALID_TARGET_PALACE:than_palace'] });
});

test('W5-SEM-09: native_sex rejects invalid leaf.sex and normalizes male/female across input/root/meta gender encodings', () => {
    const basePalaces = [{ functionId: 'menh', branchId: 1, stars: [{ starId: 'tuong_quan' }] }];
    const sexUnit = (sex) => ({
        requiredDecisions: [],
        predicate: { op: 'and', items: [{ op: 'native_sex', sex }] },
    });

    for (const badSex of [undefined, null, '', 'nam', 'nu', 'nữ', 1, 0, 'both']) {
        const res = evaluateSupportingPendingUnit({
            p2Unit: sexUnit(badSex),
            chart: { input: { gender: 1 }, palaces: basePalaces },
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.deepEqual(res, { status: 'UNRESOLVED', reasons: [`INVALID_NATIVE_SEX:${String(badSex)}`] });
    }

    const maleTokens = [1, '1', 'nam', ' NAM ', 'male', 'Male'];
    const femaleTokens = [0, '0', -1, '-1', 'nu', 'nữ', 'n\u01b0\u0303', ' FEMALE '];

    const carriers = [
        (g) => ({ input: { gender: g }, palaces: basePalaces }),
        (g) => ({ gender: g, palaces: basePalaces }),
        (g) => ({ meta: { gender: g }, palaces: basePalaces }),
    ];

    for (const makeCarrier of carriers) {
        for (const tok of maleTokens) {
            assert.equal(
                evaluateSupportingPendingUnit({ p2Unit: sexUnit('male'), chart: makeCarrier(tok), active: ALL_SIMULATED_ACTIVE }).status,
                'MATCH',
                `expected MATCH for male token ${String(tok)}`,
            );
            assert.deepEqual(
                evaluateSupportingPendingUnit({ p2Unit: sexUnit('female'), chart: makeCarrier(tok), active: ALL_SIMULATED_ACTIVE }),
                { status: 'NO_MATCH', reasons: ['GENDER_MISMATCH:male'] },
            );
        }
        for (const tok of femaleTokens) {
            assert.equal(
                evaluateSupportingPendingUnit({ p2Unit: sexUnit('female'), chart: makeCarrier(tok), active: ALL_SIMULATED_ACTIVE }).status,
                'MATCH',
                `expected MATCH for female token ${String(tok)}`,
            );
            assert.deepEqual(
                evaluateSupportingPendingUnit({ p2Unit: sexUnit('male'), chart: makeCarrier(tok), active: ALL_SIMULATED_ACTIVE }),
                { status: 'NO_MATCH', reasons: ['GENDER_MISMATCH:female'] },
            );
        }
    }

    for (const unknownGender of [undefined, null, '', 'unknown', 2, {}]) {
        const res = evaluateSupportingPendingUnit({
            p2Unit: sexUnit('male'),
            chart: { input: { gender: unknownGender }, palaces: basePalaces },
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.deepEqual(res, { status: 'UNRESOLVED', reasons: ['GENDER_UNKNOWN'] });
    }
});

test('W5-SEM-10: evalSupZoneTail enforces cohostStarIds self-exclusion while preserving solo SELF_REFERENTIAL_TAIL', () => {
    // Solo self-referential tail -> UNRESOLVED (SELF_REFERENTIAL_TAIL)
    assert.deepEqual(
        evalSupZoneTail({
            verb: 'gia',
            tailStars: ['linh_tinh'],
            hostStarId: 'linh_tinh',
            hostStars: new Set(['linh_tinh']),
            oppositeStars: new Set(),
            tamPhuongStars: new Set(['linh_tinh']),
        }),
        { result: 'UNRESOLVED', reason: 'SELF_REFERENTIAL_TAIL' },
    );

    // Co-host self-exclusion when tail names only host/co-host -> NO_MATCH (SELF_EXCLUDED_TAIL)
    for (const tailStars of [['hoa_tinh'], ['hoa_tinh', 'linh_tinh'], ['linh_tinh']]) {
        const res = evalSupZoneTail({
            verb: 'gia',
            tailStars,
            hostStarId: 'linh_tinh',
            cohostStarIds: ['hoa_tinh'],
            hostStars: new Set(['hoa_tinh', 'linh_tinh']),
            oppositeStars: new Set(),
            tamPhuongStars: new Set(['hoa_tinh', 'linh_tinh']),
        });
        assert.deepEqual(res, { result: 'NO_MATCH', reason: 'SELF_EXCLUDED_TAIL' });
        assertDeepFrozen(res);
    }

    // Mixed tail: co-host hoa_tinh in host is ignored; third malefic kinh_duong decides MATCH vs NO_MATCH
    const withoutThird = evalSupZoneTail({
        verb: 'gia',
        tailStars: ['hoa_tinh', 'kinh_duong'],
        hostStarId: 'linh_tinh',
        cohostStarIds: ['hoa_tinh'],
        hostStars: new Set(['hoa_tinh', 'linh_tinh']),
        oppositeStars: new Set(),
        tamPhuongStars: new Set(['hoa_tinh', 'linh_tinh']),
    });
    assert.deepEqual(withoutThird, { result: 'NO_MATCH', reason: null });

    const withThird = evalSupZoneTail({
        verb: 'gia',
        tailStars: ['hoa_tinh', 'kinh_duong'],
        hostStarId: 'linh_tinh',
        cohostStarIds: ['hoa_tinh'],
        hostStars: new Set(['hoa_tinh', 'linh_tinh', 'kinh_duong']),
        oppositeStars: new Set(),
        tamPhuongStars: new Set(['hoa_tinh', 'linh_tinh', 'kinh_duong']),
    });
    assert.deepEqual(withThird, { result: 'MATCH', reason: null });

    // Malformed cohostStarIds fails closed INVALID_COHOST_STARS
    for (const badCohosts of ['hoa_tinh', [null], [''], ['   '], [123]]) {
        assert.deepEqual(
            evalSupZoneTail({
                verb: 'gia',
                tailStars: ['kinh_duong'],
                hostStarId: 'linh_tinh',
                cohostStarIds: badCohosts,
                hostStars: new Set(['kinh_duong']),
                oppositeStars: new Set(),
                tamPhuongStars: new Set(['kinh_duong']),
            }),
            { result: 'UNRESOLVED', reason: 'INVALID_COHOST_STARS' },
        );
    }
});

test('W5-SEM-11: supportingPendingEval falls back to p2Unit.starId when leaf.hostStarId is undefined, never when null/blank', () => {
    const chart = makeZoneChart({ target: 'menh', branchId: 3, host: ['ta_phu', 'huu_bat', 'hoa_tinh'] });

    // 1. supset_ji omits leaf.hostStarId -> inherits p2Unit.starId ('ta_phu') and self-excludes ta_phu
    const jiFallbackSelfEx = evaluateSupportingPendingUnit({
        p2Unit: {
            starId: 'ta_phu',
            requiredDecisions: [SUP_JI, DK.SUP_ZONE],
            predicate: {
                op: 'and',
                items: [{ op: 'supset_ji', target: 'menh', verb: 'gia', mode: 'condition' }],
            },
        },
        chart: makeZoneChart({ target: 'menh', host: ['ta_phu'] }),
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.equal(jiFallbackSelfEx.status, 'NO_MATCH');
    assert.deepEqual(jiFallbackSelfEx.reasons, ['SELF_EXCLUDED']);

    // Explicit leaf.hostStarId: null or '' is NOT masked by p2Unit.starId -> fails closed UNRESOLVED
    for (const badHost of [null, '', '   ']) {
        const badJi = evaluateSupportingPendingUnit({
            p2Unit: {
                starId: 'ta_phu',
                requiredDecisions: [SUP_JI, DK.SUP_ZONE],
                predicate: { op: 'and', items: [{ op: 'supset_ji', target: 'menh', hostStarId: badHost, verb: 'gia', mode: 'condition' }] },
            },
            chart,
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.deepEqual(badJi, { status: 'UNRESOLVED', reasons: ['INVALID_HOST_STAR'] });

        const badZone = evaluateSupportingPendingUnit({
            p2Unit: {
                starId: 'ta_phu',
                requiredDecisions: [DK.SUP_ZONE, DK.SUP_EX1],
                predicate: { op: 'and', items: [{ op: 'supctx_zone_tail', target: 'menh', hostStarId: badHost, verb: 'gia', tailStars: ['hoa_tinh'] }] },
            },
            chart,
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.deepEqual(badZone, { status: 'UNRESOLVED', reasons: ['INVALID_HOST_STAR'] });

        const badGrp = evaluateSupportingPendingUnit({
            p2Unit: {
                starId: 'loc_ton',
                requiredDecisions: [SUPGRP_DECISION_KEY],
                predicate: { op: 'and', items: [{ op: 'supgrp_cohost', target: 'menh', hostStarId: badHost, stars: ['ta_phu', 'huu_bat'] }] },
            },
            chart,
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.deepEqual(badGrp, { status: 'UNRESOLVED', reasons: ['HOST_NOT_IN_GROUP_PAIR'] });
    }

    // 2. supctx_solo and supctx_xiangsheng also inherit p2Unit.starId when omitted
    const soloFallback = evaluateSupportingPendingUnit({
        p2Unit: {
            starId: 'ta_phu',
            requiredDecisions: [DK.SUP_SOLO],
            predicate: { op: 'and', items: [{ op: 'supctx_solo', target: 'menh' }] },
        },
        chart: makeZoneChart({ target: 'menh', host: ['ta_phu'] }),
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.equal(soloFallback.status, 'MATCH');

    const xsFallback = evaluateSupportingPendingUnit({
        p2Unit: {
            starId: 'hoa_tinh',
            requiredDecisions: [DK.SUP_XIANGSHENG],
            predicate: { op: 'and', items: [{ op: 'supctx_xiangsheng', target: 'menh' }] },
        },
        chart,
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.equal(xsFallback.status, 'MATCH');
});

test('W5-SEM-12: Returned evaluation objects, reasons, leaves, matchedStars, and disclosedWiderArm are deeply frozen', () => {
    const matchRes = evaluateSupportingPendingUnit({
        p2Unit: {
            starId: 'loc_ton',
            requiredDecisions: [SUP_JI, DK.SUP_ZONE],
            predicate: {
                op: 'and',
                items: [
                    { op: 'star_present', target: 'menh', starId: 'loc_ton' },
                    {
                        op: 'or',
                        items: [
                            { op: 'and', items: [{ op: 'supset_ji', target: 'menh', verb: 'hoi', mode: 'condition' }] },
                        ],
                    },
                ],
            },
        },
        chart: makeZoneChart({ target: 'menh', host: ['loc_ton', 'ta_phu', 'tu_vi'] }),
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.equal(matchRes.status, 'MATCH');
    assertDeepFrozen(matchRes);
    assert.throws(() => { matchRes.status = 'NO_MATCH'; }, TypeError);
    assert.throws(() => { matchRes.reasons.push('MUTATED'); }, TypeError);
    assert.throws(() => { matchRes.leaves.push({}); }, TypeError);
    assert.throws(() => { matchRes.leaves[1].leaves[0].matchedStars.push('van_xuong'); }, TypeError);
    assert.throws(() => { matchRes.leaves[1].leaves[0].disclosedWiderArm.push('thai_duong'); }, TypeError);

    const exclRes = evaluateSupportingPendingUnit({
        p2Unit: {
            starId: 'van_xuong',
            requiredDecisions: [SUP_SHA, SUP_SISHA, DK.SUP_ZONE],
            predicate: {
                op: 'and',
                items: [
                    { op: 'star_present', target: 'menh', starId: 'van_xuong' },
                    { op: 'supset_sha', target: 'menh', mode: 'exclusion' },
                ],
            },
        },
        chart: makeZoneChart({ target: 'menh', host: ['van_xuong', 'kinh_duong', 'that_sat'] }),
        active: ALL_SIMULATED_ACTIVE,
    });
    assert.equal(exclRes.status, 'EXCLUDED');
    assertDeepFrozen(exclRes);
    assert.throws(() => { exclRes.disclosedWiderArm.push('dia_khong'); }, TypeError);

    assertDeepFrozen(evalSupSolo({ hostStarId: 'ta_phu', hostStars: new Set(['ta_phu']) }));
    assertDeepFrozen(evalSupXiangSheng({ starId: 'hoa_tinh', branchId: 3 }));
});

test('W5-SEM-13: hoi/hui vs gia/jia & kien/jian zone semantics stay aligned between supCtx and supSet', () => {
    for (const [hoiVerb, giaVerbs] of [['hoi', ['gia', 'kien']], ['hui', ['jia', 'jian']]]) {
        // Trine-only star: hoi -> UNRESOLVED (HOI_OUTSIDE_HOST), gia/kien -> NO_MATCH (SAN_FANG_DISCLOSED)
        const ctxHoiTrine = evalSupZoneTail({
            verb: hoiVerb,
            tailStars: ['ta_phu'],
            hostStarId: 'loc_ton',
            hostStars: new Set(['loc_ton']),
            oppositeStars: new Set(),
            tamPhuongStars: new Set(['loc_ton', 'ta_phu']),
        });
        assert.deepEqual(ctxHoiTrine, { result: 'UNRESOLVED', reason: 'HOI_OUTSIDE_HOST' });

        const setHoiTrine = evalSupSetMatch({
            kind: 'ji',
            verb: hoiVerb,
            hostStarId: 'loc_ton',
            hostStars: new Set(['loc_ton']),
            oppositeStars: new Set(),
            tamPhuongStars: new Set(['loc_ton', 'ta_phu']),
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.equal(setHoiTrine.result, 'UNRESOLVED');
        assert.equal(setHoiTrine.reason, 'HOI_OUTSIDE_HOST');

        for (const v of giaVerbs) {
            const ctxGiaTrine = evalSupZoneTail({
                verb: v,
                tailStars: ['ta_phu'],
                hostStarId: 'loc_ton',
                hostStars: new Set(['loc_ton']),
                oppositeStars: new Set(),
                tamPhuongStars: new Set(['loc_ton', 'ta_phu']),
            });
            assert.deepEqual(ctxGiaTrine, { result: 'NO_MATCH', reason: 'SAN_FANG_DISCLOSED' });

            const ctxGiaOpp = evalSupZoneTail({
                verb: v,
                tailStars: ['ta_phu'],
                hostStarId: 'loc_ton',
                hostStars: new Set(['loc_ton']),
                oppositeStars: new Set(['ta_phu']),
                tamPhuongStars: new Set(['loc_ton', 'ta_phu']),
            });
            assert.deepEqual(ctxGiaOpp, { result: 'UNRESOLVED', reason: 'OPPOSITE_ONLY' });

            const setGiaTrine = evalSupSetMatch({
                kind: 'ji',
                verb: v,
                hostStarId: 'loc_ton',
                hostStars: new Set(['loc_ton']),
                oppositeStars: new Set(),
                tamPhuongStars: new Set(['loc_ton', 'ta_phu']),
                active: ALL_SIMULATED_ACTIVE,
            });
            assert.equal(setGiaTrine.result, 'NO_MATCH');
            assert.equal(setGiaTrine.reason, 'SAN_FANG_DISCLOSED');

            const setGiaOpp = evalSupSetMatch({
                kind: 'ji',
                verb: v,
                hostStarId: 'loc_ton',
                hostStars: new Set(['loc_ton']),
                oppositeStars: new Set(['ta_phu']),
                tamPhuongStars: new Set(['loc_ton', 'ta_phu']),
                active: ALL_SIMULATED_ACTIVE,
            });
            assert.equal(setGiaOpp.result, 'UNRESOLVED');
            assert.equal(setGiaOpp.reason, 'OPPOSITE_ONLY');
        }
    }
});

test('W5-SEM-14: Cat / Sat / Giai interactions separate favourable exclusion, adverse softening, and adverse_only limbs', () => {
    // 1. Favourable Cát base (van_xuong) with Sát contrary tail (SUP-EX1 + SUP-SISHA):
    const favBaseUnit = {
        starId: 'van_xuong',
        requiredDecisions: [DK.SUP_ZONE, DK.SUP_EX1, SUP_SISHA],
        predicate: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'quan_loc', starId: 'van_xuong' },
                { op: 'supset_sisha', target: 'quan_loc', mode: 'exclusion' },
                { op: 'supctx_zone_tail', target: 'quan_loc', verb: 'gia', tailStars: ['dia_khong', 'dia_kiep'], mode: 'exclusion' },
            ],
        },
    };
    assert.equal(
        evaluateSupportingPendingUnit({ p2Unit: favBaseUnit, chart: makeZoneChart({ target: 'quan_loc', host: ['van_xuong'] }), active: ALL_SIMULATED_ACTIVE }).status,
        'MATCH',
    );
    assert.deepEqual(
        evaluateSupportingPendingUnit({ p2Unit: favBaseUnit, chart: makeZoneChart({ target: 'quan_loc', host: ['van_xuong', 'kinh_duong'] }), active: ALL_SIMULATED_ACTIVE }).reasons,
        ['SUPSET_EXCLUSION_IN_HOST'],
    );
    assert.deepEqual(
        evaluateSupportingPendingUnit({ p2Unit: favBaseUnit, chart: makeZoneChart({ target: 'quan_loc', host: ['van_xuong', 'dia_kiep'] }), active: ALL_SIMULATED_ACTIVE }).reasons,
        ['SUP_EX1_ADVERSE_TAIL_IN_HOST'],
    );

    // 2. Adverse Sát base (kinh_duong) with Cát Giải softening tail (mode: 'softening') vs mitigated limb (mode: 'condition'):
    const unsoftenedAdverseUnit = {
        starId: 'kinh_duong',
        requiredDecisions: [SUP_JI, DK.SUP_ZONE],
        predicate: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'tat_ach', starId: 'kinh_duong' },
                { op: 'supset_ji', target: 'tat_ach', verb: 'gia', mode: 'softening' },
            ],
        },
    };
    const mitigatedGiaiUnit = {
        starId: 'kinh_duong',
        requiredDecisions: [SUP_JI, DK.SUP_ZONE],
        predicate: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'tat_ach', starId: 'kinh_duong' },
                { op: 'supset_ji', target: 'tat_ach', verb: 'gia', mode: 'condition' },
            ],
        },
    };

    const pureSatChart = makeZoneChart({ target: 'tat_ach', host: ['kinh_duong'] });
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: unsoftenedAdverseUnit, chart: pureSatChart, active: ALL_SIMULATED_ACTIVE }).status, 'MATCH');
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: mitigatedGiaiUnit, chart: pureSatChart, active: ALL_SIMULATED_ACTIVE }).status, 'NO_MATCH');

    const catGiaiChart = makeZoneChart({ target: 'tat_ach', host: ['kinh_duong', 'thien_khoi'] });
    const softenedOut = evaluateSupportingPendingUnit({ p2Unit: unsoftenedAdverseUnit, chart: catGiaiChart, active: ALL_SIMULATED_ACTIVE });
    assert.equal(softenedOut.status, 'EXCLUDED');
    assert.deepEqual(softenedOut.reasons, ['SUPSET_SOFTENING_TAIL_IN_HOST']);
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: mitigatedGiaiUnit, chart: catGiaiChart, active: ALL_SIMULATED_ACTIVE }).status, 'MATCH');

    // Wider-arm Cát (tu_vi) holds both limbs UNRESOLVED with disclosedWiderArm instead of guessing
    const widerCatChart = makeZoneChart({ target: 'tat_ach', host: ['kinh_duong', 'tu_vi'] });
    for (const u of [unsoftenedAdverseUnit, mitigatedGiaiUnit]) {
        const r = evaluateSupportingPendingUnit({ p2Unit: u, chart: widerCatChart, active: ALL_SIMULATED_ACTIVE });
        assert.equal(r.status, 'UNRESOLVED');
        assert.deepEqual(r.reasons, ['JI_WIDER_ARM_UNRESOLVED']);
        assert.deepEqual(r.disclosedWiderArm, ['tu_vi']);
    }
});

test('W5-SEM-15: SUP-SISHA vs SUP-SHA boundary keeps Khong/Kiep/ThatSat/KiepSat NO_MATCH in SISHA and host-UNRESOLVED in SHA', () => {
    for (const widerMalefic of ['that_sat', 'dia_khong', 'dia_kiep', 'kiep_sat']) {
        const chart = makeZoneChart({ target: 'tai_bach', host: ['loc_ton', widerMalefic] });
        const sishaRes = evaluateSupportingPendingUnit({
            p2Unit: {
                starId: 'loc_ton',
                requiredDecisions: [SUP_SISHA, DK.SUP_ZONE],
                predicate: { op: 'and', items: [{ op: 'supset_sisha', target: 'tai_bach', mode: 'adverse_only' }] },
            },
            chart,
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.equal(sishaRes.status, 'NO_MATCH');

        const shaRes = evaluateSupportingPendingUnit({
            p2Unit: {
                starId: 'loc_ton',
                requiredDecisions: [SUP_SHA, SUP_SISHA, DK.SUP_ZONE],
                predicate: { op: 'and', items: [{ op: 'supset_sha', target: 'tai_bach', mode: 'adverse_only' }] },
            },
            chart,
            active: ALL_SIMULATED_ACTIVE,
        });
        assert.equal(shaRes.status, 'UNRESOLVED');
        assert.deepEqual(shaRes.reasons, ['SHA_WIDER_ARM_UNRESOLVED']);
        assert.deepEqual(shaRes.disclosedWiderArm, [widerMalefic]);
    }
});

test('W5-SEM-16: FORBIDDEN_BRIGHTNESS_5 stars always fail closed STAR_NOT_IN_SUPBR_CONTRACT even when SUP-BR is active', () => {
    assert.deepEqual(SUPBR_CONTRACT_STARS, ['van_khuc', 'kinh_duong', 'da_la']);
    for (const starId of FORBIDDEN_BRIGHTNESS_5) {
        assert.equal(SUPBR_CONTRACT_STARS.includes(starId), false);

        const direct = evaluateSupBrLeaf({
            starId,
            branchId: 3,
            grades: ['入廟', '旺', '得地', '平和', '陷'],
            profile: SUPBR_PROFILE,
            active: ALL_SIMULATED_ACTIVE,
            unit: { source: 'J2' },
            starPresentAtTarget: true,
        });
        assert.equal(direct.status, 'UNRESOLVED');
        assert.deepEqual(direct.detail.reasons, ['STAR_NOT_IN_SUPBR_CONTRACT']);

        const pending = evaluateSupportingPendingUnit({
            p2Unit: {
                starId,
                source: 'J2',
                requiredDecisions: [DK.SUP_BR],
                predicate: {
                    op: 'and',
                    items: [
                        { op: 'star_present', target: 'menh', starId },
                        { op: 'brightness', target: 'menh', star: starId, grades: ['入廟'] },
                    ],
                },
            },
            chart: makeZoneChart({ target: 'menh', branchId: 3, host: [starId] }),
            active: ALL_SIMULATED_ACTIVE,
            profile: SUPBR_PROFILE,
        });
        assert.deepEqual(pending, { status: 'UNRESOLVED', reasons: ['STAR_NOT_IN_SUPBR_CONTRACT'] });
    }
});

test('W5-SEM-17: MDC-SUPBR/1 enforces impossible Kình/Đà branches, J2 source binding, and MDC-P2BR/1 isolation', () => {
    for (const branchId of KINH_DUONG_IMPOSSIBLE_BRANCHES) {
        const res = evaluateSupportingPendingUnit({
            p2Unit: {
                starId: 'kinh_duong',
                source: 'J2',
                requiredDecisions: [DK.SUP_BR],
                predicate: { op: 'and', items: [{ op: 'brightness', target: 'menh', star: 'kinh_duong', grades: ['入廟', '陷地'] }] },
            },
            chart: makeZoneChart({ target: 'menh', branchId, host: ['kinh_duong'] }),
            active: ALL_SIMULATED_ACTIVE,
            profile: SUPBR_PROFILE,
        });
        assert.deepEqual(res, { status: 'UNRESOLVED', reasons: ['IMPOSSIBLE_CHART_GEOMETRY:KINH_DUONG_FOUR_SHENG'] });
    }

    for (const branchId of DA_LA_IMPOSSIBLE_BRANCHES) {
        const res = evaluateSupportingPendingUnit({
            p2Unit: {
                starId: 'da_la',
                source: 'J2',
                requiredDecisions: [DK.SUP_BR],
                predicate: { op: 'and', items: [{ op: 'brightness', target: 'menh', star: 'da_la', grades: ['入廟', '陷地'] }] },
            },
            chart: makeZoneChart({ target: 'menh', branchId, host: ['da_la'] }),
            active: ALL_SIMULATED_ACTIVE,
            profile: SUPBR_PROFILE,
        });
        assert.deepEqual(res, { status: 'UNRESOLVED', reasons: ['IMPOSSIBLE_CHART_GEOMETRY:DA_LA_FOUR_ZHENG'] });
    }

    // Major-star P2_BR never unlocks SUP_BR
    const p2BrOnly = evaluateSupportingPendingUnit({
        p2Unit: {
            starId: 'van_khuc',
            source: 'J2',
            requiredDecisions: [],
            predicate: { op: 'and', items: [{ op: 'brightness', target: 'menh', star: 'van_khuc', grades: ['入廟'] }] },
        },
        chart: makeZoneChart({ target: 'menh', branchId: 6, host: ['van_khuc'] }),
        active: new Set([DK.P2_BR]),
        profile: SUPBR_PROFILE,
    });
    assert.deepEqual(p2BrOnly, { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_BR}`] });
});

test('W5-SEM-18: SUPGRP rejects barred pairs (kinh_duong+da_la, thien_khoi+thien_viet) and verifies 0 co-occupancy across 10 stems', () => {
    assert.deepEqual(SUPGRP_NEVER_COHOST_PAIRS, [
        ['kinh_duong', 'da_la'],
        ['thien_khoi', 'thien_viet'],
    ]);

    for (const [a, b] of SUPGRP_NEVER_COHOST_PAIRS) {
        for (const pair of [[a, b], [b, a]]) {
            const direct = evalSupGrpCohost({
                stars: pair,
                hostStars: new Set([a, b]),
                target: 'menh',
                hostStarId: a,
                active: ALL_SIMULATED_ACTIVE,
            });
            assert.deepEqual(direct, { result: 'UNRESOLVED', reason: 'BARRED_COHOST_PAIR' });

            const pending = evaluateSupportingPendingUnit({
                p2Unit: {
                    starId: a,
                    requiredDecisions: [SUPGRP_DECISION_KEY],
                    predicate: { op: 'and', items: [{ op: 'supgrp_cohost', target: 'menh', stars: pair }] },
                },
                chart: makeZoneChart({ target: 'menh', host: [a, b] }),
                active: ALL_SIMULATED_ACTIVE,
            });
            assert.deepEqual(pending, { status: 'UNRESOLVED', reasons: ['BARRED_COHOST_PAIR'] });
        }
    }

    // Empirically verify across 10 heavenly stems (years 1984..1993) via normalizedChartCastOf that barred pairs never co-occupy
    for (let year = 1984; year <= 1993; year += 1) {
        const { chart } = normalizedChartCastOf({ name: `stem_${year}`, day: 15, month: 6, year, hour: 0, gender: 1 });
        for (const p of chart.palaces) {
            const ids = new Set((p.stars ?? []).map((s) => s.starId));
            assert.equal(ids.has('kinh_duong') && ids.has('da_la'), false, `kinh_duong+da_la cannot co-occupy in ${year}`);
            assert.equal(ids.has('thien_khoi') && ids.has('thien_viet'), false, `thien_khoi+thien_viet cannot co-occupy in ${year}`);
        }
    }
});

test('W5-SEM-19: Real normalizedChartCastOf witness exercises SUPBR + native_sex + SUPSET fail-closed & simulated semantics', () => {
    const maleCast = normalizedChartCastOf({ name: 'm', day: 1, month: 1, year: 1984, hour: 2, gender: 'nam' }).chart;
    const femaleCast = normalizedChartCastOf({ name: 'f', day: 1, month: 1, year: 1984, hour: 2, gender: 'nữ' }).chart;

    // In 1984-01-01 h=2, van_khuc is at thien_di (branchId 6 = Tỵ -> 入廟) with thien_viet & thien_ma in host,
    // while da_la & linh_tinh sit in opposite menh (branchId 12 = Hợi).
    const thienDi = maleCast.palaces.find((p) => p.functionId === 'thien_di');
    assert.ok(thienDi);
    assert.equal(thienDi.branchId, 6);
    assert.equal(thienDi.stars.some((s) => s.starId === 'van_khuc'), true);

    const jiBrUnit = {
        unitId: 'P2:van_khuc:thien_di:w5_real',
        starId: 'van_khuc',
        source: 'J2',
        requiredDecisions: [DK.SUP_BR, SUP_JI, DK.SUP_ZONE],
        predicate: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'thien_di', starId: 'van_khuc' },
                { op: 'native_sex', sex: 'male' },
                { op: 'brightness', target: 'thien_di', star: 'van_khuc', grades: ['入廟'] },
                { op: 'supset_ji', target: 'thien_di', verb: 'gia', mode: 'condition' },
            ],
        },
    };

    // Closed pre-Tier-1 authority (without Tier-1 keys) fails closed UNRESOLVED; live AUTHORITY_V2 matches male cast
    const closedPreTier1 = new Set([...LIVE_ACTIVE].filter((k) => ![DK.SUP_BR, SUP_JI].includes(k)));
    const closedRes = evaluateSupportingPendingUnit({ p2Unit: jiBrUnit, chart: maleCast, active: closedPreTier1, profile: SUPBR_PROFILE });
    assert.equal(closedRes.status, 'UNRESOLVED');
    assertDeepFrozen(closedRes);
    const liveRes = evaluateSupportingPendingUnit({ p2Unit: jiBrUnit, chart: maleCast, active: LIVE_ACTIVE, profile: SUPBR_PROFILE });
    assert.equal(liveRes.status, 'MATCH');
    assertDeepFrozen(liveRes);

    // Simulated authority matches male cast via thien_viet + thien_ma (excluding host van_khuc!) and rejects female cast
    const simMale = evaluateSupportingPendingUnit({ p2Unit: jiBrUnit, chart: maleCast, active: ALL_SIMULATED_ACTIVE, profile: SUPBR_PROFILE });
    assert.equal(simMale.status, 'MATCH');
    assert.deepEqual(simMale.leaves[3].matchedStars, ['thien_viet', 'thien_ma']);
    assertDeepFrozen(simMale);

    const simFemale = evaluateSupportingPendingUnit({ p2Unit: jiBrUnit, chart: femaleCast, active: ALL_SIMULATED_ACTIVE, profile: SUPBR_PROFILE });
    assert.deepEqual(simFemale, { status: 'NO_MATCH', reasons: ['GENDER_MISMATCH:female'] });
    assertDeepFrozen(simFemale);

    // Opposite-palace da_la/linh_tinh in menh (branchId 12) triggers OUTSIDE_HOST_PALACE_UNRESOLVED on supset_sisha
    const oppSishaUnit = {
        unitId: 'P2:van_khuc:thien_di:w5_opp_sisha',
        starId: 'van_khuc',
        requiredDecisions: [SUP_SISHA, DK.SUP_ZONE],
        predicate: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'thien_di', starId: 'van_khuc' },
                { op: 'supset_sisha', target: 'thien_di', mode: 'exclusion' },
            ],
        },
    };
    const oppSishaRes = evaluateSupportingPendingUnit({ p2Unit: oppSishaUnit, chart: maleCast, active: ALL_SIMULATED_ACTIVE });
    assert.deepEqual(oppSishaRes, { status: 'UNRESOLVED', reasons: ['OUTSIDE_HOST_PALACE_UNRESOLVED'] });
    assertDeepFrozen(oppSishaRes);
});

test('W5-SEM-20: Real normalizedChartCastOf co-host pair witnesses enforce SUPGRP + cohostStarIds self-exclusion in SUPSET & SUPCTX', () => {
    // Witness A: 1961-11-10 h=11 -> tai_bach at Sửu (branchId 2) has ta_phu + huu_bat and NO other JI-B' stars
    const selfExChart = normalizedChartCastOf({ name: 'c_self', day: 10, month: 11, year: 1961, hour: 11, gender: 1 }).chart;
    const taiBachSelf = selfExChart.palaces.find((p) => p.functionId === 'tai_bach');
    assert.equal(taiBachSelf.branchId, 2);
    assert.equal(taiBachSelf.stars.some((s) => s.starId === 'ta_phu'), true);
    assert.equal(taiBachSelf.stars.some((s) => s.starId === 'huu_bat'), true);

    const cohostZoneUnit = {
        unitId: 'P2:ta_phu:tai_bach:w5_cohost_zone',
        starId: 'ta_phu',
        requiredDecisions: [SUPGRP_DECISION_KEY, DK.SUP_ZONE, DK.SUP_EX1],
        predicate: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'tai_bach', starId: 'ta_phu' },
                { op: 'supgrp_cohost', target: 'tai_bach', stars: ['ta_phu', 'huu_bat'] },
                { op: 'supctx_zone_tail', target: 'tai_bach', cohostStarIds: ['huu_bat'], verb: 'gia', tailStars: ['huu_bat'], mode: 'exclusion' },
            ],
        },
    };
    const closedWithoutSupGrp = new Set([...LIVE_ACTIVE].filter((k) => k !== SUPGRP_DECISION_KEY));
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: cohostZoneUnit, chart: selfExChart, active: closedWithoutSupGrp }).status, 'UNRESOLVED');
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: cohostZoneUnit, chart: selfExChart, active: LIVE_ACTIVE }).status, 'MATCH');
    const simZoneRes = evaluateSupportingPendingUnit({ p2Unit: cohostZoneUnit, chart: selfExChart, active: ALL_SIMULATED_ACTIVE });
    assert.equal(simZoneRes.status, 'MATCH');
    assert.equal(simZoneRes.leaves[2].reason, 'SELF_EXCLUDED_TAIL');
    assertDeepFrozen(simZoneRes);

    const cohostJiUnit = {
        unitId: 'P2:ta_phu:tai_bach:w5_cohost_ji',
        starId: 'ta_phu',
        requiredDecisions: [SUPGRP_DECISION_KEY, SUP_JI, DK.SUP_ZONE],
        predicate: {
            op: 'and',
            items: [
                { op: 'supgrp_cohost', target: 'tai_bach', stars: ['ta_phu', 'huu_bat'] },
                { op: 'supset_ji', target: 'tai_bach', cohostStarIds: ['huu_bat'], verb: 'gia', mode: 'condition' },
            ],
        },
    };
    const simJiSelfRes = evaluateSupportingPendingUnit({ p2Unit: cohostJiUnit, chart: selfExChart, active: ALL_SIMULATED_ACTIVE });
    assert.deepEqual(simJiSelfRes, { status: 'NO_MATCH', reasons: ['SELF_EXCLUDED'], disclosedWiderArm: ['loc_ton'] });
    assertDeepFrozen(simJiSelfRes);

    // Witness B: 1988-05-16 h=11 -> tai_bach at Mùi (branchId 8) has ta_phu + huu_bat + thien_viet -> matches ONLY thien_viet!
    const thirdJiChart = normalizedChartCastOf({ name: 'c_third', day: 16, month: 5, year: 1988, hour: 11, gender: 1 }).chart;
    const simJiThirdRes = evaluateSupportingPendingUnit({ p2Unit: cohostJiUnit, chart: thirdJiChart, active: ALL_SIMULATED_ACTIVE });
    assert.equal(simJiThirdRes.status, 'MATCH');
    assert.deepEqual(simJiThirdRes.leaves[1].matchedStars, ['thien_viet']);
    assertDeepFrozen(simJiThirdRes);
});
