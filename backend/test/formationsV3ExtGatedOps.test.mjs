import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3 } from '../src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { evaluateFormationTree } from '../src/knowledge/semantics/formationsV3/leaves.js';
import { resolveDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/authority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';

import {
    TARGET_IDS_EXT,
    V1_LEAF_OPS,
    GATED_EXT_LEAF_OPS,
    TEMPORAL_SCOPES_EXT,
    INACTIVE_EXT_GATES,
    LAYER2_SCHOOL_ISOLATION,
    createSpecProbeGates,
    resolveExtGates,
    evaluateTuHoaOnStarLeaf,
    evaluateTemporalLimitLeaf,
    evaluateV1LeafInExtContext,
    verifyExt01ThanAnchorIntegration,
} from '../private/formationsV3Ext/operatorsGatedExt.js';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const backendDir = join(repoRoot, 'backend');
const moduleFile = join(backendDir, 'private', 'formationsV3Ext', 'operatorsGatedExt.js');
const specsPath = join(
    repoRoot,
    'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json',
);
const witnessesPath = join(
    repoRoot,
    'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/boundary-negative-witnesses-and-histograms.json',
);

const specsJson = JSON.parse(readFileSync(specsPath, 'utf8'));
const witnessesJson = JSON.parse(readFileSync(witnessesPath, 'utf8'));
const cwRegistry = new Map(witnessesJson.chartRegistry.map((entry) => [entry.chartWitnessId, entry]));

const FORBIDDEN_EVALUATIVE_TOKENS = new Set([
    'score', 'scores',
    'weight', 'weights', 'weighting',
    'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings',
    'ratio', 'ratios',
    'pct', 'percent', 'percentage', 'percentages',
    'point', 'points',
    'prob', 'probability',
    'confidence', 'strength',
    'fortune', 'meaning', 'prose', 'advice',
]);

function splitKeyTokens(key) {
    return String(key)
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean)
        .map((t) => t.toLowerCase());
}

function assertDeepFrozenAndClean(value, pathStr = '$', seen = new WeakSet()) {
    if (value === null || typeof value !== 'object') return;
    assert.equal(Object.isFrozen(value), true, `Expected frozen object at ${pathStr}`);
    if (seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
        value.forEach((item, idx) => assertDeepFrozenAndClean(item, `${pathStr}[${idx}]`, seen));
        return;
    }
    for (const key of Object.keys(value)) {
        assert.notEqual(key, 'netPolarity', `Forbidden key netPolarity at ${pathStr}`);
        for (const tok of splitKeyTokens(key)) {
            assert.equal(
                FORBIDDEN_EVALUATIVE_TOKENS.has(tok),
                false,
                `Forbidden evaluative token "${tok}" in key "${key}" at ${pathStr}`,
            );
        }
        if (key === 'interpretationAllowed') {
            assert.equal(value[key], false, `Expected interpretationAllowed=false at ${pathStr}`);
        }
        if (key === 'publication') {
            assert.equal(value[key], 'WITHHELD', `Expected publication='WITHHELD' at ${pathStr}`);
        }
        assertDeepFrozenAndClean(value[key], `${pathStr}.${key}`, seen);
    }
}

const castCache = new Map();
function getWitnessCast(cwIdOrInput) {
    const cacheKey = typeof cwIdOrInput === 'string' ? cwIdOrInput : JSON.stringify(cwIdOrInput);
    if (castCache.has(cacheKey)) return castCache.get(cacheKey);
    const birth = typeof cwIdOrInput === 'string' ? cwRegistry.get(cwIdOrInput)?.birthInput : cwIdOrInput;
    assert.ok(birth, `Missing witness birthInput for ${cacheKey}`);
    const b3 = convertB3({ year: birth.year, month: birth.month, day: birth.day });
    assert.equal(b3.ok, true);
    assert.equal(b3.calendar.certainty, 'COMPUTED');
    const hb = hourBranchIndex(birth.hour);
    const tuviInfo = calculateTuVi(
        b3.lunar.canIndex,
        b3.lunar.chiIndex,
        b3.lunar.lunarDay,
        b3.lunar.lunarMonth,
        hb,
        birth.gender,
        b3.lunar.isLeapMonth,
    );
    const chart = normalizeChart({
        tuviInfo,
        lunarInfo: b3.lunar,
        input: { name: '', year: birth.year, month: birth.month, day: birth.day, hour: birth.hour, gender: birth.gender },
    });
    const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(prepared.valid, true);
    const chartData = {
        chart,
        known: (id) => Boolean(chart.byStarId[id]),
        markersKnown: true,
        provenance: { kind: 'ENGINE_CAST' },
    };
    const entry = { birth, chart, handle: prepared.handle, chartData };
    castCache.set(cacheKey, entry);
    return entry;
}

function walkFiles(dir) {
    return readdirSync(dir).flatMap((name) => {
        if (name === 'node_modules') return [];
        const full = join(dir, name);
        return statSync(full).isDirectory() ? walkFiles(full) : [full];
    });
}

// ---------- 1. Module Isolation, Purity & Frozen Constants ----------

test('isolation & purity: operatorsGatedExt.js has LF-only endings, zero banned APIs, zero quarantined refs, and no src/frontend imports', () => {
    const sourceText = readFileSync(moduleFile, 'utf8');
    assert.equal(sourceText.includes('\r'), false, 'CRLF forbidden');
    for (const [idx, line] of sourceText.split('\n').entries()) {
        assert.equal(/[ \t]+$/.test(line), false, `Trailing whitespace on line ${idx + 1}`);
    }

    const bannedPatterns = [
        /\bexpress\b/,
        /\bfetch\s*\(/,
        /process\.env/,
        /console\./,
        /localStorage/,
        /sessionStorage/,
        /from\s+['"](node:)?(fs|http|https|net|child_process)['"]/,
        /\brequire\s*\(/,
        /\bimport\s*\(/,
        /\bcreateRequire\b/,
        /\beval\s*\(/,
        /new\s+Function\s*\(/,
        /lib\/nihai|docs\/tianji-ziwei|lib\/classics\/data|ni_quote|9789888317127/,
    ];
    for (const pat of bannedPatterns) {
        assert.equal(pat.test(sourceText), false, `operatorsGatedExt.js matched banned pattern ${pat}`);
    }

    const appFiles = [...walkFiles(join(backendDir, 'src')), ...walkFiles(join(repoRoot, 'frontend', 'src'))];
    assert.ok(appFiles.length > 100);
    // Defensive blocklist entry `'formationsV3Ext',` in structuralSynthesisRoutes.js FORBIDDEN_PUBLIC_LEAK_KEYS is permitted; operatorsGatedExt stays strictly 0 hits.
    const synthRoute = join(backendDir, 'src', 'routes', 'structuralSynthesisRoutes.js');
    const leaks = appFiles.filter((f) => {
        const lines = readFileSync(f, 'utf8').split('\n');
        if (lines.some((l) => l.includes('operatorsGatedExt'))) return true;
        const hits = lines.filter((l) => l.includes('formationsV3Ext'));
        if (!hits.length) return false;
        return f !== synthRoute || !hits.every((l) => /^\s*'formationsV3Ext',?\s*$/.test(l));
    });
    assert.deepEqual(leaks, []);

    assertDeepFrozenAndClean(TARGET_IDS_EXT, 'TARGET_IDS_EXT');
    assertDeepFrozenAndClean(V1_LEAF_OPS, 'V1_LEAF_OPS');
    assertDeepFrozenAndClean(GATED_EXT_LEAF_OPS, 'GATED_EXT_LEAF_OPS');
    assertDeepFrozenAndClean(TEMPORAL_SCOPES_EXT, 'TEMPORAL_SCOPES_EXT');
    assertDeepFrozenAndClean(INACTIVE_EXT_GATES, 'INACTIVE_EXT_GATES');

    assert.equal(PALACE_FUNCTION_ORDER.length, 12);
    assert.deepEqual([...TARGET_IDS_EXT], [...PALACE_FUNCTION_ORDER, 'than']);
    assert.equal(V1_LEAF_OPS.length, 12);
    assert.deepEqual([...GATED_EXT_LEAF_OPS], ['tu_hoa_on_star', 'temporal_limit']);
});

// ---------- 2. Gate Security & Anti-Spoofing ----------

test('gate security: raw caller booleans, simulated capabilities, non-boolean truthy flags, and spoof keys never mint authority', () => {
    const spoofAttempts = [
        undefined,
        null,
        true,
        'd3TuHoaActive',
        [],
        { approved: true, d3TuHoaActive: true, d7TemporalAdopted: true, d1BrightnessActive: true, sp01MarkerActive: true },
        { d3TuHoaActive: true },
        { d7TemporalAdopted: true },
        { d1BrightnessActive: true },
        { sp01MarkerActive: true },
        { __probeVerified: 'true', d3TuHoaActive: true },
        { __probeVerified: 1, d3TuHoaActive: true },
        { __probeVerified: new Boolean(true), d3TuHoaActive: true },
        Object.create({ __probeVerified: true, d3TuHoaActive: true, d7TemporalAdopted: true }),
        { __probeVerified: true, approved: true, d3TuHoaActive: true },
        { __probeVerified: true, d7Adopted: true, d7TemporalAdopted: true },
        { __probeVerified: true, simulated: true, d7TemporalAdopted: true },
        { __probeVerified: true, runtimeActivated: true, d3TuHoaActive: true },
        { __probeVerified: true, proseAllowed: true, d1BrightnessActive: true },
    ];

    for (const attempt of spoofAttempts) {
        const resolved = resolveExtGates(attempt);
        assertDeepFrozenAndClean(resolved);
        assert.equal(resolved.d1BrightnessActive, false);
        assert.equal(resolved.d3TuHoaActive, false);
        assert.equal(resolved.sp01MarkerActive, false);
        assert.equal(resolved.d7TemporalAdopted, false);
        assert.equal(resolved.probeVerified, false);
    }

    // Simulated domainContracts capability MUST NOT mint formation gate authority.
    const simCap = createSimulatedAdoption({ decisions: [DK.D1, DK.L10, DK.D2_STRUCT, DK.D7_LN1], profileApproval: true });
    for (const input of [simCap, { capability: simCap }]) {
        const resolved = resolveExtGates(input);
        assert.equal(resolved.d1BrightnessActive, false);
        assert.equal(resolved.d3TuHoaActive, false);
        assert.equal(resolved.d7TemporalAdopted, false);
    }

    // Genuine minted owner capability + published domain authority on current main stay closed for formations.
    const { capability: closedOwnerCap } = resolveDomainContractAuthority();
    const resolvedClosed = resolveExtGates({ capability: closedOwnerCap });
    assertDeepFrozenAndClean(resolvedClosed);
    assert.equal(resolvedClosed.authoritySource, 'VERIFIED_OWNER_CAPABILITY');
    assert.equal(resolvedClosed.d1BrightnessActive, false);
    assert.equal(resolvedClosed.d3TuHoaActive, false);
    assert.equal(resolvedClosed.sp01MarkerActive, false);
    assert.equal(resolvedClosed.d7TemporalAdopted, false);

    const realCap = loadPublishedDomainAuthority(repoRoot);
    const resolvedReal = resolveExtGates({ capability: realCap });
    assertDeepFrozenAndClean(resolvedReal);
    assert.equal(
        resolvedReal.authoritySource,
        realCap !== null ? 'VERIFIED_OWNER_CAPABILITY' : 'CLOSED_DEFAULT',
    );
    assert.equal(resolvedReal.d1BrightnessActive, realCap !== null);
    assert.equal(resolvedReal.d3TuHoaActive, realCap !== null);
    assert.equal(resolvedReal.sp01MarkerActive, false);
    assert.equal(resolvedReal.d7TemporalAdopted, false);
    assert.equal(resolvedReal.publication, 'WITHHELD');
    assert.equal(resolvedReal.interpretationAllowed, false);

    // createSpecProbeGates rejects spoofed authority flags and coerces non-boolean values strictly to false.
    assert.throws(() => createSpecProbeGates({ approved: true, d3TuHoaActive: true }), /SPOOFED_AUTHORITY_FORBIDDEN/);
    assert.throws(() => createSpecProbeGates({ d7Adopted: true, d7TemporalAdopted: true }), /SPOOFED_AUTHORITY_FORBIDDEN/);
    const nonBoolProbe = createSpecProbeGates({
        d1BrightnessActive: 'true',
        d3TuHoaActive: 1,
        sp01MarkerActive: {},
        d7TemporalAdopted: [true],
    });
    assertDeepFrozenAndClean(nonBoolProbe);
    assert.equal(nonBoolProbe.d1BrightnessActive, false);
    assert.equal(nonBoolProbe.d3TuHoaActive, false);
    assert.equal(nonBoolProbe.sp01MarkerActive, false);
    assert.equal(nonBoolProbe.d7TemporalAdopted, false);
});

// ---------- 3. EXT-08: evaluateTuHoaOnStarLeaf ----------

test('EXT-08 tu_hoa_on_star: fail-closed when D-3 gate is inactive or caller booleans are unverified', () => {
    const cw28 = getWitnessCast('CW-28');
    const leaf = { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: 'tu_vi', target: 'menh' };

    for (const gates of [
        undefined,
        null,
        {},
        { d3TuHoaActive: true },
        { approved: true, d3TuHoaActive: true },
        createSpecProbeGates({ d3TuHoaActive: false }),
    ]) {
        const res = evaluateTuHoaOnStarLeaf(leaf, cw28.chartData, {}, gates, '$.items[1]');
        assertDeepFrozenAndClean(res);
        assert.equal(res.status, 'UNRESOLVED');
        assert.equal(res.reasonCode, 'BLOCKED_OPERAND:tu_hoa_on_star');
        assert.deepEqual(res.blocked, [
            { leafPath: '$.items[1]', operand: 'tu_hoa_on_star', reasonCode: 'BLOCKED_OPERAND:tu_hoa_on_star' },
        ]);
        assert.deepEqual(res.anchors, { matched: [], anyUnresolved: ['menh'] });
    }
});

test('EXT-08 tu_hoa_on_star: disputed stems (Canh, Tân, Nhâm) fail closed with TU_HOA_PROFILE_DEPENDENT unless isolated profile probe is specified', () => {
    const d3Gates = createSpecProbeGates({ d3TuHoaActive: true });

    // Canh (CW-44): hoa_khoa (thien_dong vs thai_am) and hoa_ky (thien_tuong vs thien_dong) are disputed.
    const cw44 = getWitnessCast('CW-44');
    assert.equal(cw44.chart.lunar.canName, 'Canh');
    for (const slot of ['hoa_khoa', 'hoa_ky']) {
        const res = evaluateTuHoaOnStarLeaf(
            { op: 'tu_hoa_on_star', huaId: slot, sourceStarId: null, target: 'menh' },
            cw44.chartData,
            {},
            d3Gates,
            '$.canh',
        );
        assertDeepFrozenAndClean(res);
        assert.equal(res.status, 'UNRESOLVED');
        assert.equal(res.reasonCode, 'TU_HOA_PROFILE_DEPENDENT');
        assert.equal(res.profileScoped, false);
        assert.equal(res.disputedCell?.disputed, true);
        assert.equal(res.disputedCell?.stem, 'Canh');
        assert.equal(res.disputedCell?.slot, slot);
    }

    // Tân (CW-64): hoa_quyen (thai_duong vs thien_luong) is disputed.
    const cw64 = getWitnessCast('CW-64');
    assert.equal(cw64.chart.lunar.canName, 'Tân');
    const resTan = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: null, target: 'menh', at: 'tam_phuong_tu_chinh' },
        cw64.chartData,
        {},
        d3Gates,
        '$.tan',
    );
    assertDeepFrozenAndClean(resTan);
    assert.equal(resTan.status, 'UNRESOLVED');
    assert.equal(resTan.reasonCode, 'TU_HOA_PROFILE_DEPENDENT');
    assert.equal(resTan.disputedCell?.stem, 'Tân');

    // Nhâm (CW-28): hoa_khoa (thien_phu@Thiên Di vs ta_phu@Mệnh) splits both carrier and outcome!
    const cw28 = getWitnessCast('CW-28');
    assert.equal(cw28.chart.lunar.canName, 'Nhâm');
    const resNham = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', sourceStarId: null, target: 'menh' },
        cw28.chartData,
        {},
        d3Gates,
        '$.nham',
    );
    assertDeepFrozenAndClean(resNham);
    assert.equal(resNham.status, 'UNRESOLVED');
    assert.equal(resNham.reasonCode, 'TU_HOA_PROFILE_DEPENDENT');
    assert.ok(resNham.reasonCodes.includes('TU_HOA_PROFILE_DEPENDENT'));
    assert.ok(resNham.reasonCodes.includes('TU_HOA_PROFILE_DISPUTED'));

    // Isolated Layer-2 school-profile comparison mode on CW-28 discloses profileScoped: true and schoolProfileIsolation.
    const t1Gates = createSpecProbeGates({ d3TuHoaActive: true, tuHoaProfileId: 't1-tan-bien-8-23' });
    const w1Gates = createSpecProbeGates({ d3TuHoaActive: true, tuHoaProfileId: 'quanshu-ming-w1-ai' });
    const badProfGates = createSpecProbeGates({ d3TuHoaActive: true, tuHoaProfileId: 'non_existent_profile' });

    const resT1 = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', sourceStarId: null, target: 'menh' },
        cw28.chartData,
        {},
        t1Gates,
    );
    assertDeepFrozenAndClean(resT1);
    assert.equal(resT1.status, 'MATCH');
    assert.equal(resT1.profileScoped, true);
    assert.equal(resT1.tuHoaProfileId, 't1-tan-bien-8-23');
    assert.equal(resT1.schoolProfileIsolation, LAYER2_SCHOOL_ISOLATION);
    assert.equal(resT1.carrierStarId, 'ta_phu');

    const resW1 = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', sourceStarId: null, target: 'menh' },
        cw28.chartData,
        {},
        w1Gates,
    );
    assertDeepFrozenAndClean(resW1);
    assert.equal(resW1.status, 'NO_MATCH');
    assert.equal(resW1.profileScoped, true);
    assert.equal(resW1.carrierStarId, 'thien_phu');

    const resBadProf = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', sourceStarId: null, target: 'menh' },
        cw28.chartData,
        {},
        badProfGates,
    );
    assertDeepFrozenAndClean(resBadProf);
    assert.equal(resBadProf.status, 'UNRESOLVED');
    assert.equal(resBadProf.reasonCode, 'TU_HOA_PROFILE_UNKNOWN');
});

test('EXT-08 tu_hoa_on_star: unanimous stems (Mậu Hữu Bật=Hóa Khoa, Giáp Liêm Trinh=Hóa Lộc, Nhâm Tử Vi=Hóa Quyền) & wrong carrier NO_MATCH', () => {
    const d3Gates = createSpecProbeGates({ d3TuHoaActive: true });

    // Mậu (CW-85): classical Hữu Bật = Hóa Khoa across all 5 B3 profiles (NOT Thái Dương!).
    const cw85 = getWitnessCast('CW-85');
    assert.equal(cw85.chart.lunar.canName, 'Mậu');
    const mauMatch = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', sourceStarId: 'huu_bat', target: 'menh', at: 'tam_phuong_tu_chinh' },
        cw85.chartData,
        {},
        d3Gates,
    );
    assertDeepFrozenAndClean(mauMatch);
    assert.equal(mauMatch.status, 'MATCH');
    assert.equal(mauMatch.carrierStarId, 'huu_bat');
    assert.equal(mauMatch.profileScoped, false);

    const mauWrongStar = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', sourceStarId: 'thai_duong', target: 'menh', at: 'tam_phuong_tu_chinh' },
        cw85.chartData,
        {},
        d3Gates,
    );
    assertDeepFrozenAndClean(mauWrongStar);
    assert.equal(mauWrongStar.status, 'NO_MATCH');
    assert.equal(mauWrongStar.carrierStarId, 'huu_bat');

    // Giáp (CW-60): Liêm Trinh = Hóa Lộc in Mệnh (supports alias keys hoa / starId as well).
    const cw60 = getWitnessCast('CW-60');
    assert.equal(cw60.chart.lunar.canName, 'Giáp');
    const giapMatch = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', hoa: 'hoa_loc', starId: 'liem_trinh', target: 'menh' },
        cw60.chartData,
        {},
        d3Gates,
    );
    assertDeepFrozenAndClean(giapMatch);
    assert.equal(giapMatch.status, 'MATCH');
    assert.equal(giapMatch.carrierStarId, 'liem_trinh');

    // CW-28 (Nhâm, combo_44): Tử Vi carries Hóa Quyền in Mệnh -> MATCH.
    const cw28 = getWitnessCast('CW-28');
    const c44Pos = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: 'tu_vi', target: 'menh' },
        cw28.chartData,
        {},
        d3Gates,
    );
    assertDeepFrozenAndClean(c44Pos);
    assert.equal(c44Pos.status, 'MATCH');

    // CW-26 (Giáp, combo_44 negative): Hóa Quyền is on co-resident Phá Quân, NOT Tử Vi -> NO_MATCH.
    const cw26 = getWitnessCast('CW-26');
    const c44Neg = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: 'tu_vi', target: 'menh' },
        cw26.chartData,
        {},
        d3Gates,
    );
    assertDeepFrozenAndClean(c44Neg);
    assert.equal(c44Neg.status, 'NO_MATCH');
    assert.equal(c44Neg.carrierStarId, 'pha_quan');
});

test('EXT-08 tu_hoa_on_star: brightnessGrades gating (BLOCKED_OPERAND:brightness when D-1 inactive) and D-1+D-3 evaluation on dinggui-22', () => {
    const cw66 = getWitnessCast('CW-66');
    const cw60 = getWitnessCast('CW-60');
    const d3Only = createSpecProbeGates({ d3TuHoaActive: true, d1BrightnessActive: false });
    const d1AndD3 = createSpecProbeGates({ d3TuHoaActive: true, d1BrightnessActive: true });

    const quyenMvLeaf = {
        op: 'tu_hoa_on_star',
        huaId: 'hoa_quyen',
        sourceStarId: null,
        target: 'menh',
        brightnessGrades: ['M', 'V'],
    };
    const locMvLeaf = {
        op: 'tu_hoa_on_star',
        huaId: 'hoa_loc',
        sourceStarId: null,
        target: 'menh',
        brightnessGrades: ['M', 'V'],
    };

    // Placement matches on CW-66 (Ất), but D-1 is inactive -> BLOCKED_OPERAND:brightness.
    const blockedBr = evaluateTuHoaOnStarLeaf(quyenMvLeaf, cw66.chartData, {}, d3Only, '$.items[0]');
    assertDeepFrozenAndClean(blockedBr);
    assert.equal(blockedBr.status, 'UNRESOLVED');
    assert.equal(blockedBr.reasonCode, 'BLOCKED_OPERAND:brightness');
    assert.equal(blockedBr.blocked[0]?.reasonCode, 'BLOCKED_OPERAND:brightness');

    // Both D-1 and D-3 probe gates active on CW-66 -> MATCH (Thiên Lương M & Thiên Cơ M).
    const cw66Quyen = evaluateTuHoaOnStarLeaf(quyenMvLeaf, cw66.chartData, {}, d1AndD3);
    const cw66Loc = evaluateTuHoaOnStarLeaf(locMvLeaf, cw66.chartData, {}, d1AndD3);
    assertDeepFrozenAndClean(cw66Quyen);
    assertDeepFrozenAndClean(cw66Loc);
    assert.equal(cw66Quyen.status, 'MATCH');
    assert.equal(cw66Loc.status, 'MATCH');
    assert.equal(cw66Quyen.matched[0]?.grade, 'M');
    assert.equal(cw66Loc.matched[0]?.grade, 'M');

    // CW-60 (Giáp): Liêm Trinh(H) Hóa Lộc & Phá Quân(H) Hóa Quyền in Mệnh -> NO_MATCH against ['M', 'V'].
    assert.equal(evaluateTuHoaOnStarLeaf(quyenMvLeaf, cw60.chartData, {}, d1AndD3).status, 'NO_MATCH');
    assert.equal(evaluateTuHoaOnStarLeaf(locMvLeaf, cw60.chartData, {}, d1AndD3).status, 'NO_MATCH');

    // Partial chart with unknown carrier placement + brightnessGrades + D-1 inactive -> BLOCKED_OPERAND:brightness.
    const partialCopy = structuredClone(cw66.chart);
    delete partialCopy.byStarId.thien_luong;
    partialCopy.palaces = partialCopy.palaces.map((p) => ({
        ...p,
        stars: p.stars.filter((s) => s.starId !== 'thien_luong'),
    }));
    const prepPartial = prepareFormationChart({
        chart: partialCopy,
        provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds: ['tu_vi'], markersCast: true },
    });
    assert.equal(prepPartial.valid, true);
    const partialResD3Only = evaluateTuHoaOnStarLeaf(quyenMvLeaf, prepPartial.handle, {}, d3Only);
    assertDeepFrozenAndClean(partialResD3Only);
    assert.equal(partialResD3Only.status, 'UNRESOLVED');
    assert.equal(partialResD3Only.reasonCode, 'BLOCKED_OPERAND:brightness');

    const partialResD1D3 = evaluateTuHoaOnStarLeaf(quyenMvLeaf, prepPartial.handle, {}, d1AndD3);
    assertDeepFrozenAndClean(partialResD1D3);
    assert.equal(partialResD1D3.status, 'UNRESOLVED');
    assert.equal(partialResD1D3.reasonCode, 'STAR_PLACEMENT_MISSING');

    // Boundary: lunarYearUncertain, stem fact conflict, and invalid prose brightnessGrades.
    const uncertainData = {
        ...cw66.chartData,
        provenance: { kind: 'ENGINE_CAST', lunarYearUncertain: true },
    };
    const resUncertain = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_loc', sourceStarId: null, target: 'menh' },
        uncertainData,
        {},
        d1AndD3,
    );
    assertDeepFrozenAndClean(resUncertain);
    assert.equal(resUncertain.status, 'UNRESOLVED');
    assert.equal(resUncertain.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    const badStemChart = structuredClone(cw66.chart);
    badStemChart.lunar.canName = 'Giáp'; // conflicts with canIndex=1 (Ất)
    const resConflict = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_loc', sourceStarId: null, target: 'menh' },
        { ...cw66.chartData, chart: badStemChart },
        {},
        d1AndD3,
    );
    assertDeepFrozenAndClean(resConflict);
    assert.equal(resConflict.status, 'UNRESOLVED');
    assert.equal(resConflict.reasonCode, 'BIRTH_STEM_FACT_CONFLICT');

    const badGrades = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_loc', sourceStarId: null, target: 'menh', brightnessGrades: ['sáng sủa'] },
        cw66.chartData,
        {},
        d1AndD3,
    );
    assertDeepFrozenAndClean(badGrades);
    assert.equal(badGrades.status, 'UNRESOLVED');
    assert.equal(badGrades.reasonCode, 'BRIGHTNESS_GRADE_UNSPECIFIED');
});

// ---------- 4. EXT-10: evaluateTemporalLimitLeaf ----------

test('EXT-10 temporal_limit: strict D-7 fail-closed across all 8 dingza-01..08 specs, forged flags, missing/mismatched context, and probe vectors', () => {
    const cw01 = getWitnessCast('CW-01');
    const probeD7 = createSpecProbeGates({ d7TemporalAdopted: true });

    // Every committed dingza-01..08 spec stays UNRESOLVED across inactive, forged, missing-context, AND active-probe modes.
    assert.equal(specsJson.temporalGatedSpecs8.length, 8);
    for (const spec of specsJson.temporalGatedSpecs8) {
        const node = spec.astV3Ext;
        for (const [gates, ctx] of [
            [undefined, undefined],
            [{ d7TemporalAdopted: true, approved: true }, { scope: 'da_han', branchId: 3, age: 45 }],
            [{ __probeVerified: true, d7TemporalAdopted: 'true' }, { scope: 'da_han', branchId: 3, age: 45 }],
            [{ __probeVerified: true, d7TemporalAdopted: 1 }, { scope: 'da_han', branchId: 3, age: 45 }],
            [{ __probeVerified: true, d7TemporalAdopted: {} }, { scope: 'da_han', branchId: 3, age: 45 }],
            [probeD7, undefined],
            [probeD7, { scope: 'da_han', branchId: 3, age: 45 }],
            [probeD7, { scope: 'luu_nien', branchId: 3, age: 45 }],
        ]) {
            const chartPayload = ctx ? { ...cw01.chartData, temporalContext: ctx } : cw01.chartData;
            const res = evaluateTemporalLimitLeaf(node, chartPayload, gates, `$.${spec.formationId}`);
            assertDeepFrozenAndClean(res);
            assert.equal(res.status, 'UNRESOLVED', `${spec.formationId} must stay UNRESOLVED`);
            assert.equal(res.reasonCode, 'BLOCKED_OPERAND:temporal_limit');
            assert.deepEqual(res.blocked, [
                { leafPath: `$.${spec.formationId}`, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' },
            ]);
        }
    }

    // Executable probe W3-EXTSUP-07-DINGZA-01 (er_xian, starIds: ['loc_ton', 'thien_ma'], at: 'target') on CW-01.
    const dingza01Exec = specsJson.supportingExtensionSpecs7.find((s) => s.formationId === 'dingza-01').astV3ExtCondition;

    const rInactive = evaluateTemporalLimitLeaf(dingza01Exec, cw01.chartData, undefined);
    assertDeepFrozenAndClean(rInactive);
    assert.equal(rInactive.status, 'UNRESOLVED');
    assert.equal(rInactive.reasonCode, 'BLOCKED_OPERAND:temporal_limit');

    const rNoCtx = evaluateTemporalLimitLeaf(dingza01Exec, cw01.chartData, probeD7);
    assertDeepFrozenAndClean(rNoCtx);
    assert.equal(rNoCtx.status, 'UNRESOLVED');
    assert.equal(rNoCtx.reasonCode, 'BLOCKED_OPERAND:temporal_limit');
    assert.ok(rNoCtx.reasonCodes.includes('TEMPORAL_CONTEXT_MISSING'));

    const rWrongScope = evaluateTemporalLimitLeaf(
        dingza01Exec,
        { ...cw01.chartData, temporalContext: { scope: 'da_han', branchId: 3 } },
        probeD7,
    );
    assertDeepFrozenAndClean(rWrongScope);
    assert.equal(rWrongScope.status, 'UNRESOLVED');
    assert.equal(rWrongScope.reasonCode, 'BLOCKED_OPERAND:temporal_limit');

    const rBadBranch = evaluateTemporalLimitLeaf(
        dingza01Exec,
        { ...cw01.chartData, temporalContext: { scope: 'er_xian', branchId: 13 } },
        probeD7,
    );
    assertDeepFrozenAndClean(rBadBranch);
    assert.equal(rBadBranch.status, 'UNRESOLVED');

    // Positive probe at Dần (branchId=3 on CW-01 where Lộc Tồn & Thiên Mã sit), also testing periodKind alias.
    const rPos = evaluateTemporalLimitLeaf(
        { op: 'temporal_limit', periodKind: 'er_xian', starIds: ['loc_ton', 'thien_ma'], at: 'target' },
        { ...cw01.chartData, temporalContext: { periodKind: 'er_xian', branchId: 3 } },
        probeD7,
    );
    assertDeepFrozenAndClean(rPos);
    assert.equal(rPos.status, 'MATCH');
    assert.equal(rPos.interpretationAllowed, false);
    assert.equal(rPos.publication, 'WITHHELD');

    // Negative probe at Sửu (branchId=2 on CW-01 where Lộc/Mã are absent).
    const rNeg = evaluateTemporalLimitLeaf(
        dingza01Exec,
        { ...cw01.chartData, temporalContext: { scope: 'er_xian', branchId: 2 } },
        probeD7,
    );
    assertDeepFrozenAndClean(rNeg);
    assert.equal(rNeg.status, 'NO_MATCH');

    // Nested starCondition (combo_04 W1_QUANSHU) and ageMin / branches checks under probeD7.
    const c04Temporal = specsJson.disputedDualProfileSpecs24.find((d) => d.formationId === 'combo_04')
        .schoolProfiles.W1_QUANSHU.astV3Ext.items[1];
    const rNestedMatch = evaluateTemporalLimitLeaf(
        c04Temporal,
        { ...cw01.chartData, temporalContext: { scope: 'da_han', branchId: 12 } },
        probeD7,
    );
    assertDeepFrozenAndClean(rNestedMatch);
    assert.equal(rNestedMatch.status, 'MATCH');

    const rAgeTooYoung = evaluateTemporalLimitLeaf(
        { op: 'temporal_limit', scope: 'da_han', ageMin: 40, branches: ['Thìn', 'Tuất', 'Sửu', 'Mùi'] },
        { ...cw01.chartData, temporalContext: { scope: 'da_han', branchId: 5, age: 32 } },
        probeD7,
    );
    assertDeepFrozenAndClean(rAgeTooYoung);
    assert.equal(rAgeTooYoung.status, 'NO_MATCH');

    const rAgeMatch = evaluateTemporalLimitLeaf(
        { op: 'temporal_limit', scope: 'da_han', ageMin: 40, branches: ['Thìn', 'Tuất', 'Sửu', 'Mùi'] },
        { ...cw01.chartData, temporalContext: { scope: 'da_han', branchId: 5, age: 44 } },
        probeD7,
    );
    assertDeepFrozenAndClean(rAgeMatch);
    assert.equal(rAgeMatch.status, 'MATCH');
});

// ---------- 5. evaluateV1LeafInExtContext: 100% V1 Parity + Spec-Probe Gates ----------

test('evaluateV1LeafInExtContext: 100% bit-for-bit parity with formationsV3/leaves.js across all 12 V1 leaf ops when gates are inactive', () => {
    const cw01 = getWitnessCast('CW-01');
    const cw53 = getWitnessCast('CW-53');
    const cw72 = getWitnessCast('CW-72');

    const sampleV1Leaves = [
        { op: 'branch', target: 'menh', branches: ['Hợi'] },
        { op: 'branch', target: 'menh', branches: ['Tý'] },
        { op: 'stars_in_zone', target: 'menh', starIds: ['that_sat', 'pha_quan', 'tham_lang'], at: 'tam_hop', quantifier: 'all' },
        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: { convention: 'CONV-Z' }, quantifier: 'any' },
        { op: 'no_major', target: 'phu_mau' },
        { op: 'flank_split', target: 'menh', starIds: ['ta_phu', 'huu_bat'] },
        { op: 'flank_any', target: 'menh', starIds: ['ta_phu', 'huu_bat', 'van_xuong'] },
        { op: 'cluster', target: 'menh', starIds: ['that_sat', 'pha_quan', 'tham_lang'], at: 'tam_hop', min: 2 },
        { op: 'star_on_branch', starIds: ['loc_ton'], branches: ['Dần'] },
        { op: 'brightness', target: 'menh', starId: 'pha_quan', grade: 'H' },
        { op: 'marker', markers: ['tuan', 'triet'], scope: 'target', target: 'tat_ach' },
        { op: 'tu_hoa', starIds: ['hoa_loc'], target: 'menh', at: 'target' },
        { op: 'undefined_set', target: 'menh', label: 'cát tinh' },
        { op: 'unresolved', target: 'menh', reasonCode: 'OPEN_CLAUSE_TEST' },
    ];

    const seenOps = new Set(sampleV1Leaves.map((l) => l.op));
    assert.equal(seenOps.size, 12, 'All 12 V1 leaf ops must be covered');

    for (const cast of [cw01, cw53, cw72]) {
        for (const assign of [{}, { 'CONV-Z': 'tam_phuong_tu_chinh' }]) {
            for (const leaf of sampleV1Leaves) {
                const expected = evaluateFormationTree(leaf, cast.chartData, assign, '$.leaf');
                // Test both undefined gates AND spoofed raw caller booleans — both must match V1 bit-for-bit!
                for (const gates of [undefined, { d1BrightnessActive: true, d3TuHoaActive: true, sp01MarkerActive: true, approved: true }]) {
                    const actual = evaluateV1LeafInExtContext(leaf, cast.chartData, assign, gates, '$.leaf');
                    assertDeepFrozenAndClean(actual);
                    assert.equal(actual.status, expected.status);
                    assert.deepEqual(actual.matched, expected.matched);
                    assert.deepEqual(actual.missing, expected.missing);
                    assert.deepEqual(actual.blocked, expected.blocked);
                    assert.deepEqual(actual.trace, expected.trace);
                    assert.deepEqual(actual.anchors, expected.anchors);
                }
            }
        }
    }
});

test('evaluateV1LeafInExtContext: inert spec-probe gates (d1BrightnessActive, d3TuHoaActive, sp01MarkerActive) when minted via createSpecProbeGates', () => {
    const probeAll = createSpecProbeGates({
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
    });
    const unmintedPlainProbe = Object.freeze({
        __probeVerified: true,
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
    });

    // Brightness: CW-72 Phá Quân@Dần Hãm -> MATCH; CW-70 Phá Quân@Thìn Đắc -> NO_MATCH; unminted plain object -> UNRESOLVED.
    const cw72 = getWitnessCast('CW-72');
    const cw70 = getWitnessCast('CW-70');
    const brLeaf = { op: 'brightness', target: 'menh', starId: 'pha_quan', grade: 'H' };
    assert.equal(evaluateV1LeafInExtContext(brLeaf, cw72.chartData, {}, unmintedPlainProbe).status, 'UNRESOLVED');
    assert.equal(evaluateV1LeafInExtContext(brLeaf, cw72.chartData, {}, probeAll).status, 'MATCH');
    assert.equal(evaluateV1LeafInExtContext(brLeaf, cw70.chartData, {}, probeAll).status, 'NO_MATCH');
    const brProse = evaluateV1LeafInExtContext(
        { op: 'brightness', target: 'menh', starId: 'tu_vi', grade: 'sáng sủa' },
        cw72.chartData,
        {},
        probeAll,
    );
    assertDeepFrozenAndClean(brProse);
    assert.equal(brProse.status, 'UNRESOLVED');
    assert.equal(brProse.reasonCode, 'BRIGHTNESS_GRADE_UNSPECIFIED');

    // Marker: CW-01 Thái Âm@Tật Ách + Triệt -> MATCH; CW-13 -> NO_MATCH; scope UNSPECIFIED -> BLOCKED_OPERAND:marker.
    const cw01 = getWitnessCast('CW-01');
    const cw13 = getWitnessCast('CW-13');
    const mkLeaf = { op: 'marker', markers: ['tuan', 'triet'], scope: 'target', target: 'tat_ach' };
    assert.equal(evaluateV1LeafInExtContext(mkLeaf, cw01.chartData, {}, probeAll).status, 'MATCH');
    assert.equal(evaluateV1LeafInExtContext(mkLeaf, cw13.chartData, {}, probeAll).status, 'NO_MATCH');
    const mkUnspec = evaluateV1LeafInExtContext(
        { op: 'marker', markers: ['tuan'], scope: 'UNSPECIFIED', target: 'menh' },
        cw01.chartData,
        {},
        probeAll,
    );
    assert.equal(mkUnspec.status, 'UNRESOLVED');
    assert.equal(mkUnspec.reasonCode, 'BLOCKED_OPERAND:marker');

    // Tu Hoa: CW-42 Quý -> MATCH; CW-44 Canh hoa_loc (unanimous) -> MATCH; CW-44 Canh hoa_ky (disputed) -> TU_HOA_PROFILE_DEPENDENT.
    const cw42 = getWitnessCast('CW-42');
    const cw44 = getWitnessCast('CW-44');
    assert.equal(
        evaluateV1LeafInExtContext(
            { op: 'tu_hoa', starIds: ['hoa_quyen'], target: 'menh', at: 'tam_hop' },
            cw42.chartData,
            {},
            probeAll,
        ).status,
        'MATCH',
    );
    assert.equal(
        evaluateV1LeafInExtContext(
            { op: 'tu_hoa', starIds: ['hoa_loc'], target: 'menh', at: 'target' },
            cw44.chartData,
            {},
            probeAll,
        ).status,
        'MATCH',
    );
    const canhDisputed = evaluateV1LeafInExtContext(
        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
        cw44.chartData,
        {},
        probeAll,
    );
    assertDeepFrozenAndClean(canhDisputed);
    assert.equal(canhDisputed.status, 'UNRESOLVED');
    assert.equal(canhDisputed.reasonCode, 'TU_HOA_PROFILE_DEPENDENT');
});

// ---------- 6. EXT-01: verifyExt01ThanAnchorIntegration ----------

test('EXT-01 verifyExt01ThanAnchorIntegration: verifies PR #741 definitions.js support, Mệnh/Thân co-residence vs split, and palaceLinks behavior', () => {
    // CW-01 (hour=0 Tý): Thân co-resides with Mệnh at Hợi (branchId=12, thanFunctionId='menh').
    const cw01 = getWitnessCast('CW-01');
    const repCoResident = verifyExt01ThanAnchorIntegration(cw01.chart);
    assertDeepFrozenAndClean(repCoResident);
    assert.equal(repCoResident.valid, true);
    assert.equal(repCoResident.status, 'VERIFIED');
    assert.equal(repCoResident.definitionsAcceptsThanAnchor, true);
    assert.equal(repCoResident.definitionsAcceptsThanTarget, true);
    assert.equal(repCoResident.chartQueryMatchesIsThan, true);
    assert.equal(repCoResident.coResidesWithMenh, true);
    assert.equal(repCoResident.thanFunctionId, 'menh');
    assert.equal(repCoResident.thanBranchId, Number(cw01.chart.menhPalaceId));
    assert.equal(repCoResident.evaluation.thanOnlyStatusWithSource, 'APPLIES');
    assert.equal(repCoResident.evaluation.thanOnlyStatusWithoutSource, 'UNRESOLVED');
    assert.deepEqual(repCoResident.evaluation.thanOnlyMatchedAnchors, ['than']);
    assert.equal(repCoResident.evaluation.thanNegativeStatus, 'DOES_NOT_APPLY');
    assert.deepEqual(repCoResident.evaluation.menhThanMatchedAnchors, ['menh', 'than']);
    assert.equal(repCoResident.palaceLinksCoverage.hasThanKeyInPalaceLinks, false);
    assert.equal(repCoResident.palaceLinksCoverage.thanOnlyTotalPalaceLinksCount, 0);
    assert.equal(repCoResident.palaceLinksCoverage.thanHostPalaceLinkedForThanOnly, false);
    assert.deepEqual(repCoResident.palaceLinksCoverage.menhThanLinkedPalaceIds, ['menh']);
    assert.equal(repCoResident.palaceLinksCoverage.thanHostPalaceLinkedForMenhThan, true);

    // CW-19 (hour=4 Dần): Thân is separated from Mệnh (coResidesWithMenh=false, thanFunctionId !== 'menh').
    const cw19 = getWitnessCast('CW-19');
    const repSeparated = verifyExt01ThanAnchorIntegration(cw19.handle);
    assertDeepFrozenAndClean(repSeparated);
    assert.equal(repSeparated.valid, true);
    assert.equal(repSeparated.coResidesWithMenh, false);
    assert.notEqual(repSeparated.thanFunctionId, 'menh');
    assert.equal(repSeparated.palaceLinksCoverage.thanOnlyTotalPalaceLinksCount, 0);
    assert.deepEqual(repSeparated.palaceLinksCoverage.menhThanLinkedPalaceIds, ['menh']);
    assert.equal(repSeparated.palaceLinksCoverage.thanHostPalaceLinkedForMenhThan, false);

    // Fail-closed on missing/ambiguous Thân or malformed chart inputs.
    const noThanChart = structuredClone(cw01.chart);
    noThanChart.palaces.forEach((p) => { p.isThan = false; });
    const repNoThan = verifyExt01ThanAnchorIntegration(noThanChart);
    assertDeepFrozenAndClean(repNoThan);
    assert.equal(repNoThan.valid, false);
    assert.equal(repNoThan.status, 'UNRESOLVED');
    assert.equal(repNoThan.reasonCode, 'THAN_PALACE_MISSING');

    const twoThanChart = structuredClone(cw01.chart);
    twoThanChart.palaces[0].isThan = true;
    twoThanChart.palaces[1].isThan = true;
    const repTwoThan = verifyExt01ThanAnchorIntegration(twoThanChart);
    assertDeepFrozenAndClean(repTwoThan);
    assert.equal(repTwoThan.valid, false);
    assert.equal(repTwoThan.reasonCode, 'THAN_PALACE_AMBIGUOUS');

    for (const bad of [null, undefined, 'chart', [], {}]) {
        const repBad = verifyExt01ThanAnchorIntegration(bad);
        assertDeepFrozenAndClean(repBad);
        assert.equal(repBad.valid, false);
        assert.equal(repBad.status, 'NOT_EVALUABLE');
    }
});

// ---------- 7. Defensive Input Hardening: Getters, Proxies, Circularity & Prototype Pollution ----------

test('defensive input hardening: getter traps, Proxy traps, circular references, and prototype pollution fail closed without executing getters', () => {
    const cw28 = getWitnessCast('CW-28');
    const d3Gates = createSpecProbeGates({ d3TuHoaActive: true });
    let getterHits = 0;

    // 1. Getter trap on node property must NOT execute.
    const trappedNode = { op: 'tu_hoa_on_star', target: 'menh' };
    Object.defineProperty(trappedNode, 'huaId', {
        enumerable: true,
        get() {
            getterHits += 1;
            return 'hoa_quyen';
        },
    });
    const resGetterNode = evaluateTuHoaOnStarLeaf(trappedNode, cw28.chartData, {}, d3Gates);
    assertDeepFrozenAndClean(resGetterNode);
    assert.equal(getterHits, 0);
    assert.equal(resGetterNode.status, 'UNRESOLVED');
    assert.equal(resGetterNode.reasonCode, 'ACCESSOR_TRAP_REJECTED');

    // 2. Getter trap on gates must NOT execute and must fail closed.
    const trappedGates = { __probeVerified: true };
    Object.defineProperty(trappedGates, 'd3TuHoaActive', {
        enumerable: true,
        get() {
            getterHits += 1;
            return true;
        },
    });
    const resGetterGates = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: 'tu_vi', target: 'menh' },
        cw28.chartData,
        {},
        trappedGates,
    );
    assertDeepFrozenAndClean(resGetterGates);
    assert.equal(getterHits, 0);
    assert.equal(resGetterGates.status, 'UNRESOLVED');
    assert.equal(resGetterGates.reasonCode, 'BLOCKED_OPERAND:tu_hoa_on_star');

    // 3. Throwing Proxy traps across node, chartData, assignment, gates, and verifyExt01ThanAnchorIntegration.
    const throwingProxy = new Proxy({}, {
        get() { getterHits += 1; throw new Error('PROXY_GET_TRAP'); },
        getOwnPropertyDescriptor() { throw new Error('PROXY_DESC_TRAP'); },
        ownKeys() { throw new Error('PROXY_KEYS_TRAP'); },
    });
    const rProxy1 = evaluateTuHoaOnStarLeaf(throwingProxy, cw28.chartData, {}, d3Gates);
    const rProxy2 = evaluateTemporalLimitLeaf(throwingProxy, cw28.chartData, createSpecProbeGates({ d7TemporalAdopted: true }));
    const rProxy3 = evaluateV1LeafInExtContext(throwingProxy, cw28.chartData, {}, undefined);
    const rProxy4 = verifyExt01ThanAnchorIntegration(throwingProxy);
    assert.equal(getterHits, 0);
    assertDeepFrozenAndClean(rProxy1);
    assertDeepFrozenAndClean(rProxy2);
    assertDeepFrozenAndClean(rProxy3);
    assertDeepFrozenAndClean(rProxy4);
    assert.equal(rProxy1.status, 'UNRESOLVED');
    assert.equal(rProxy2.status, 'UNRESOLVED');
    assert.equal(rProxy3.status, 'UNRESOLVED');
    assert.equal(rProxy4.valid, false);

    // 4. Circular reference in AST node must fail closed without infinite recursion.
    const cyclicNode = { op: 'temporal_limit', scope: 'da_han' };
    cyclicNode.starCondition = cyclicNode;
    const rCyclic = evaluateTemporalLimitLeaf(
        cyclicNode,
        { ...cw28.chartData, temporalContext: { scope: 'da_han', branchId: 3 } },
        createSpecProbeGates({ d7TemporalAdopted: true }),
    );
    assertDeepFrozenAndClean(rCyclic);
    assert.equal(rCyclic.status, 'UNRESOLVED');
    assert.ok(rCyclic.reasonCodes.includes('CIRCULAR_INPUT'));

    // 5. Prototype pollution payloads (__proto__ / constructor) rejected cleanly without mutating Object.prototype.
    const protoNode = JSON.parse('{"op":"branch","target":"menh","branches":["Hợi"],"__proto__":{"pollutedFlag":true}}');
    const rProto = evaluateV1LeafInExtContext(protoNode, cw28.chartData, {}, undefined);
    assertDeepFrozenAndClean(rProto);
    assert.equal(rProto.status, 'UNRESOLVED');
    assert.equal(rProto.reasonCode, 'PROTOTYPE_POLLUTION_REJECTED');
    assert.equal(({}).pollutedFlag, undefined);

    // Assignment prototype lookup safety: convention='toString' must not resolve Object.prototype.toString.
    const rConvProto = evaluateV1LeafInExtContext(
        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: { convention: 'toString' }, quantifier: 'all' },
        cw28.chartData,
        {},
        undefined,
    );
    assertDeepFrozenAndClean(rConvProto);
    assert.equal(rConvProto.status, 'UNRESOLVED');
    assert.equal(rConvProto.reasonCode, 'CONVENTION_UNASSIGNED');
});
