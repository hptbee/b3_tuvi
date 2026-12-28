import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { CUNG_CHUC, DIA_CHI, THIEN_CAN } from '../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { listCatalogStars, resolveStar } from '../src/engine/starCatalog.js';
import { normalizeChi, wrapIndex } from '../src/engine/starNames.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { kleeneAnd, kleeneOr, kleeneNot } from '../src/knowledge/semantics/formationsV3/status.js';
import { classifyApplicability } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { evaluateFormationTree } from '../src/knowledge/semantics/formationsV3/leaves.js';

import {
    DEFAULT_SCHOOL_PROFILE_ID,
    KNOWN_SCHOOL_PROFILES_V3_EXT,
    FORBIDDEN_SCHOOL_PROFILES_V3_EXT,
    TARGET_IDS_V3_EXT,
    BASIC_EXT_LEAF_OPS,
    ALLOWED_BASIC_EXT_LEAF_KEYS,
    prepareFormationChartV3Ext,
    inspectFormationChartV3Ext,
    formationChartRecordV3Ext,
    resolveTargetPalaceV3Ext,
    evaluateSoleMajorLeaf,
    evaluateCoHostAnyPalaceLeaf,
    evaluateBirthStemLeaf,
    evaluateBirthTimeLeaf,
    evaluateGenderLeaf,
    evaluateRelativeOffsetBranchLeaf,
    evaluatePalaceCoResidenceLeaf,
    evaluateBasicExtLeaf
} from '../private/formationsV3Ext/operatorsBasicExt.js';

const MODULE_PATH = fileURLToPath(new URL('../private/formationsV3Ext/operatorsBasicExt.js', import.meta.url));
const TEST_PATH = fileURLToPath(import.meta.url);
const SPECS_JSON_PATH = fileURLToPath(new URL(
    '../../docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json',
    import.meta.url
));
const WITNESSES_JSON_PATH = fileURLToPath(new URL(
    '../../docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/boundary-negative-witnesses-and-histograms.json',
    import.meta.url
));

const SPECS_ARTIFACT = JSON.parse(readFileSync(SPECS_JSON_PATH, 'utf8'));
const WITNESSES_ARTIFACT = JSON.parse(readFileSync(WITNESSES_JSON_PATH, 'utf8'));
const CHART_REGISTRY_BY_ID = new Map(
    WITNESSES_ARTIFACT.chartRegistry.map(entry => [entry.chartWitnessId, entry])
);

const ENGINE_PROVENANCE = Object.freeze({ kind: 'ENGINE_CAST' });

const FORBIDDEN_EVALUATIVE_TOKENS = new Set([
    'advice', 'bad', 'confidence', 'fortune', 'good', 'meaning', 'netpolarity',
    'pct', 'percent', 'percentage', 'percentages', 'point', 'points', 'polarity',
    'prob', 'probability', 'prose', 'rank', 'ranking', 'ranks', 'rate', 'rates',
    'rating', 'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength',
    'summary', 'text', 'valence', 'weight', 'weighting', 'weights'
]);

function isDeepFrozen(value, seen = new Set()) {
    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return true;
    if (seen.has(value)) return true;
    seen.add(value);
    if (!Object.isFrozen(value)) return false;
    for (const key of Object.keys(value)) {
        if (!isDeepFrozen(value[key], seen)) return false;
    }
    return true;
}

function findForbiddenKeys(value, path = '$', seen = new Set()) {
    if (!value || typeof value !== 'object' || seen.has(value)) return [];
    seen.add(value);
    if (Array.isArray(value)) {
        return value.flatMap((item, idx) => findForbiddenKeys(item, `${path}[${idx}]`, seen));
    }
    const hits = [];
    for (const [k, v] of Object.entries(value)) {
        const tokens = k
            .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean);
        if (tokens.some(t => FORBIDDEN_EVALUATIVE_TOKENS.has(t))) {
            hits.push(`${path}.${k}`);
        }
        hits.push(...findForbiddenKeys(v, `${path}.${k}`, seen));
    }
    return hits;
}

const castCache = new Map();

function castBirthInput(input) {
    const cacheKey = JSON.stringify(input);
    if (castCache.has(cacheKey)) return castCache.get(cacheKey);
    const b3 = convertB3({ year: input.year, month: input.month, day: input.day });
    assert.equal(b3.ok, true);
    assert.equal(b3.calendar?.certainty, 'COMPUTED');
    const hb = hourBranchIndex(input.hour);
    const tuviInfo = calculateTuVi(
        b3.lunar.canIndex,
        b3.lunar.chiIndex,
        b3.lunar.lunarDay,
        b3.lunar.lunarMonth,
        hb,
        input.gender,
        b3.lunar.isLeapMonth
    );
    const chart = normalizeChart({ tuviInfo, lunarInfo: b3.lunar, input });
    assert.equal(chart.ok, true);
    const prepared = prepareFormationChartV3Ext({ chart, provenance: ENGINE_PROVENANCE });
    assert.equal(prepared.valid, true);
    const entry = { chart, tuviInfo, lunar: b3.lunar, prepared, handle: prepared.handle };
    castCache.set(cacheKey, entry);
    return entry;
}

function castWitness(cwId) {
    const spec = CHART_REGISTRY_BY_ID.get(cwId);
    assert.ok(spec, `Unknown chartWitnessId ${cwId}`);
    return castBirthInput(spec.birthInput);
}

function buildSyntheticChart({
    menh = 1,
    than = null,
    stars = {},
    castStarIds,
    omitFunctions = [],
    labels = {},
    lunarInfo,
    input
} = {}) {
    const boxes = {};
    for (let branch = 1; branch <= 12; branch += 1) {
        const index = ((branch - menh) % 12 + 12) % 12;
        const spec = stars[branch] || {};
        boxes[branch] = {
            cungName: omitFunctions.includes(index) ? '' : (labels[branch] ?? CUNG_CHUC[index]),
            chiName: DIA_CHI[branch],
            majorStars: [...(spec.major || [])],
            goodStars: [...(spec.good || [])],
            badStars: [...(spec.bad || [])],
            minorStars: [...(spec.minor || [])],
            isTuan: false,
            isTriet: false
        };
    }
    const placedIds = Object.values(boxes)
        .flatMap(b => [...b.majorStars, ...b.goodStars, ...b.badStars, ...b.minorStars])
        .map(raw => resolveStar(raw).starId)
        .filter(Boolean);
    const tuviInfo = than == null ? { boxes, menh } : { boxes, menh, than };
    const chart = normalizeChart({ tuviInfo, lunarInfo, input });
    const provenance = {
        kind: 'SYNTHETIC_PARTIAL',
        castStarIds: castStarIds ?? placedIds
    };
    return { chart, provenance };
}

// Helper to evaluate composite trees mixing V1 pure geometry leaves and V3-ext basic leaves for spec vector parity.
function evalHybridTree(node, handle, pathStr = '$') {
    if (node.op === 'and' || node.op === 'or') {
        const kids = node.items.map((item, idx) => evalHybridTree(item, handle, `${pathStr}.items[${idx}]`));
        const status = node.op === 'and'
            ? kleeneAnd(kids.map(k => k.status))
            : kleeneOr(kids.map(k => k.status));
        return {
            status,
            reasonCodes: status === 'UNRESOLVED'
                ? [...new Set(kids.filter(k => k.status === 'UNRESOLVED').flatMap(k => k.reasonCodes))]
                : []
        };
    }
    if (node.op === 'not') {
        const inner = evalHybridTree(node.item, handle, `${pathStr}.item`);
        const status = kleeneNot(inner.status);
        return {
            status,
            reasonCodes: status === 'UNRESOLVED' ? inner.reasonCodes : []
        };
    }
    if (BASIC_EXT_LEAF_OPS.includes(node.op)) {
        const res = evaluateBasicExtLeaf(node, handle, pathStr);
        const codes = [
            ...(res.reasonCode ? [res.reasonCode] : []),
            ...res.missing.map(m => m.reasonCode),
            ...res.blocked.map(b => b.reasonCode)
        ].filter(Boolean);
        return { status: res.status, reasonCodes: [...new Set(codes)] };
    }
    // V1 geometry leaf: support 'than' target for hybrid spec checks by resolving V1 record or mapping target.
    const rec = formationChartRecordV3Ext(handle);
    if (node.target === 'than') {
        const thanP = resolveTargetPalaceV3Ext(handle, 'than');
        if (!thanP) return { status: 'UNRESOLVED', reasonCodes: ['THAN_ANCHOR_INVALID', 'FUNCTION_PALACE_UNKNOWN'] };
        const mappedNode = { ...node, target: thanP.functionId };
        const v1Out = evaluateFormationTree(mappedNode, { chart: rec.chart, known: rec.known, markersKnown: rec.markersKnown }, {}, pathStr);
        return {
            status: v1Out.status,
            reasonCodes: [...v1Out.missing.map(m => m.reasonCode), ...v1Out.blocked.map(b => b.reasonCode)]
        };
    }
    const v1Out = evaluateFormationTree(node, { chart: rec.chart, known: rec.known, markersKnown: rec.markersKnown }, {}, pathStr);
    return {
        status: v1Out.status,
        reasonCodes: [...v1Out.missing.map(m => m.reasonCode), ...v1Out.blocked.map(b => b.reasonCode)]
    };
}

// ---------- 1. Module Hygiene, Purity & Exported Constants ----------

test('module hygiene: pure ESM, zero forbidden imports/literals/evaluative keys, clean UTF-8 LF, frozen exports', () => {
    for (const filePath of [MODULE_PATH, TEST_PATH]) {
        const raw = readFileSync(filePath, 'utf8');
        assert.equal(raw.includes('\r'), false, `CRLF found in ${filePath}`);
        assert.equal(raw.endsWith('\n'), true, `Missing final LF in ${filePath}`);
        const lines = raw.slice(0, -1).split('\n');
        lines.forEach((line, idx) => {
            assert.equal(/[ \t]+$/.test(line), false, `Trailing whitespace at ${filePath}:${idx + 1}`);
        });
    }

    const moduleSrc = readFileSync(MODULE_PATH, 'utf8');

    // Check raw text (including comments) so no banned token appears anywhere in the private module.
    assert.equal(/\b(node:)?(fs|http|https|net|child_process)\b/.test(moduleSrc), false);
    assert.equal(/\bexpress\b|\bfetch\s*\(|\bprocess\.env\b|\bconsole\./.test(moduleSrc), false);
    assert.equal(/\brequire\s*\(|\bimport\s*\(|\bcreateRequire\b|\beval\s*\(|new\s+Function\b/.test(moduleSrc), false);
    assert.equal(/\blocalStorage\b|\bsessionStorage\b/.test(moduleSrc), false);
    assert.equal(/\b(app|router)\.(get|post|put|delete|patch|use|all)\s*\(/.test(moduleSrc), false);

    // Public-surface isolation: nothing under backend/src or frontend/src imports formationsV3Ext.
    const backendDir = fileURLToPath(new URL('..', import.meta.url));
    const walkFiles = dir => readdirSync(dir).flatMap(name => {
        if (name === 'node_modules') return [];
        const full = join(dir, name);
        return statSync(full).isDirectory() ? walkFiles(full) : [full];
    });
    const publicFiles = [
        ...walkFiles(join(backendDir, 'src')),
        ...walkFiles(join(backendDir, '..', 'frontend', 'src'))
    ];
    assert.ok(publicFiles.length > 100);
    // Defensive blocklist entry `'formationsV3Ext',` in structuralSynthesisRoutes.js FORBIDDEN_PUBLIC_LEAK_KEYS is permitted (zero private imports).
    const synthRoute = join(backendDir, 'src', 'routes', 'structuralSynthesisRoutes.js');
    const leakedRefs = publicFiles.filter(f => {
        const lines = readFileSync(f, 'utf8').split('\n').filter(l => l.includes('formationsV3Ext'));
        if (!lines.length) return false;
        return f !== synthRoute || !lines.every(l => /^\s*'formationsV3Ext',?\s*$/.test(l));
    });
    assert.deepEqual(leakedRefs, []);

    // Quarantined external commentary/commercial patterns
    const quarantined = [
        /lib\/nihai/i,
        /docs\/tianji-ziwei/i,
        /lib\/classics\/data/i,
        /ni_quote/i,
        /\bniHaixia\b/i,
        /9789888317127/,
        /\.jsonl\.zst/i,
        /file:\/\//i
    ];
    for (const re of quarantined) {
        assert.equal(re.test(moduleSrc), false, `Quarantined pattern ${re} matched`);
    }

    assert.equal(DEFAULT_SCHOOL_PROFILE_ID, 'vn-tam-hop-default');
    assert.deepEqual(KNOWN_SCHOOL_PROFILES_V3_EXT, [
        'vn-tam-hop-default',
        'W1_QUANSHU',
        'T1_TAN_BIEN',
        'TRUNG_CHAU',
        'TRUNG_CHAU_LUC',
        'TRUNG_CHAU_VUONG'
    ]);
    assert.deepEqual(FORBIDDEN_SCHOOL_PROFILES_V3_EXT, ['MODERN_HEURISTIC_DO_NOT_ADOPT']);
    assert.deepEqual(TARGET_IDS_V3_EXT, [...PALACE_FUNCTION_ORDER, 'than']);
    assert.equal(TARGET_IDS_V3_EXT.length, 13);
    assert.deepEqual(BASIC_EXT_LEAF_OPS, [
        'sole_major',
        'co_host_any_palace',
        'birth_stem',
        'birth_time',
        'gender',
        'relative_offset_branch',
        'palace_co_residence'
    ]);

    assert.equal(isDeepFrozen(KNOWN_SCHOOL_PROFILES_V3_EXT), true);
    assert.equal(isDeepFrozen(FORBIDDEN_SCHOOL_PROFILES_V3_EXT), true);
    assert.equal(isDeepFrozen(TARGET_IDS_V3_EXT), true);
    assert.equal(isDeepFrozen(BASIC_EXT_LEAF_OPS), true);
    assert.equal(isDeepFrozen(ALLOWED_BASIC_EXT_LEAF_KEYS), true);
});

// ---------- 2. prepareFormationChartV3Ext, V1 Parity, School Profiles & Defensive Cloning ----------

test('prepareFormationChartV3Ext: V1 structural corruption parity (FACT_CONFLICT, INCOMPLETE_ENGINE_CAST, UNPREPARED_CHART)', () => {
    const base = castWitness('CW-01');
    const corruptions = [
        c => { c.palaces[1] = structuredClone(c.palaces[0]); },
        c => { c.palaces[1].id = '1'; },
        c => { c.palaces[2].branchName = 'Tí'; },
        c => { c.palaces[1].functionId = 'menh'; },
        c => { c.menhPalaceId = '2'; },
        c => { c.byStarId.tu_vi[0].palaceId = '2'; },
        c => { c.byStarId.tu_vi[0].brightness = 'H'; },
        c => { delete c.byStarId.thien_phu; },
        c => { c.palaces[1].stars.push(structuredClone(base.chart.palaces[2].stars[0])); },
        c => { c.palaces[2].stars = null; }
    ];

    corruptions.forEach((mutate, idx) => {
        const corrupted = structuredClone(base.chart);
        mutate(corrupted);
        const v1 = prepareFormationChart({ chart: corrupted, provenance: ENGINE_PROVENANCE });
        const ext = prepareFormationChartV3Ext({ chart: corrupted, provenance: ENGINE_PROVENANCE });
        assert.equal(ext.valid, false, `corruption ${idx}`);
        assert.deepEqual(ext.errors, v1.errors, `corruption ${idx} error parity`);
        assert.ok(ext.errors.some(e => e.code === 'FACT_CONFLICT'));
        assert.equal(ext.publication, 'WITHHELD');
        assert.equal(ext.interpretationAllowed, false);
        assert.equal(isDeepFrozen(ext), true);
        assert.equal(inspectFormationChartV3Ext(ext.handle), null);

        // Leaf evaluation on corrupted handle fails closed with FACT_CONFLICT
        const leaf = evaluateBasicExtLeaf({ op: 'gender', allow: 'male' }, ext.handle);
        assert.equal(leaf.status, 'UNRESOLVED');
        assert.equal(leaf.reasonCode, 'FACT_CONFLICT');
        assert.equal(isDeepFrozen(leaf), true);
    });

    // Incomplete engine cast parity
    const partial = buildSyntheticChart({ menh: 3, stars: { 3: { major: ['Tử Vi (M)'] } } });
    const v1Inc = prepareFormationChart({ chart: partial.chart, provenance: ENGINE_PROVENANCE });
    const extInc = prepareFormationChartV3Ext({ chart: partial.chart, provenance: ENGINE_PROVENANCE });
    assert.equal(extInc.valid, false);
    assert.deepEqual(extInc.errors, v1Inc.errors);
    assert.ok(extInc.errors.some(e => e.code === 'INCOMPLETE_ENGINE_CAST'));

    // Unprepared provenance parity
    for (const badReq of [
        undefined,
        null,
        42,
        [],
        { chart: base.chart },
        { chart: base.chart, provenance: { kind: 'BOGUS' } },
        { chart: base.chart, provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds: [123] } }
    ]) {
        const res = prepareFormationChartV3Ext(badReq);
        assert.equal(res.valid, false);
        assert.ok(res.errors.some(e => e.code === 'UNPREPARED_CHART'));
        assert.equal(inspectFormationChartV3Ext(res.handle), null);
    }
});

test('prepareFormationChartV3Ext: schoolProfileId validation, default isolation, and forbidden profile rejection', () => {
    const base = castWitness('CW-01');

    // Default when omitted -> vn-tam-hop-default
    const defPrep = prepareFormationChartV3Ext({ chart: base.chart, provenance: ENGINE_PROVENANCE });
    assert.equal(defPrep.valid, true);
    assert.equal(defPrep.schoolProfileId, 'vn-tam-hop-default');
    const defInspected = inspectFormationChartV3Ext(defPrep.handle);
    assert.equal(defInspected.schoolProfileId, 'vn-tam-hop-default');
    assert.equal(defInspected.schoolProfileIsolation, 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI');
    assert.equal(defInspected.publication, 'WITHHELD');
    assert.equal(defInspected.interpretationAllowed, false);
    assert.deepEqual(findForbiddenKeys(defInspected), []);

    // All 6 known school profiles accepted
    for (const profileId of KNOWN_SCHOOL_PROFILES_V3_EXT) {
        const p = prepareFormationChartV3Ext({
            chart: base.chart,
            provenance: ENGINE_PROVENANCE,
            schoolProfileId: profileId
        });
        assert.equal(p.valid, true, profileId);
        assert.equal(p.schoolProfileId, profileId);
        assert.equal(inspectFormationChartV3Ext(p.handle).schoolProfileId, profileId);
    }

    // Forbidden and unknown school profiles rejected with UNKNOWN_OR_FORBIDDEN_SCHOOL_PROFILE
    for (const badProfile of [
        'MODERN_HEURISTIC_DO_NOT_ADOPT',
        'UNKNOWN_SCHOOL_X',
        '',
        null,
        123,
        false
    ]) {
        const bad = prepareFormationChartV3Ext({
            chart: base.chart,
            provenance: ENGINE_PROVENANCE,
            schoolProfileId: badProfile
        });
        assert.equal(bad.valid, false, String(badProfile));
        assert.ok(bad.errors.some(e => e.code === 'UNKNOWN_OR_FORBIDDEN_SCHOOL_PROFILE'));
        assert.equal(inspectFormationChartV3Ext(bad.handle), null);

        const blockedLeaf = evaluateBasicExtLeaf({ op: 'gender', allow: 'male' }, bad.handle);
        assert.equal(blockedLeaf.status, 'UNRESOLVED');
        assert.equal(blockedLeaf.reasonCode, 'UNKNOWN_OR_FORBIDDEN_SCHOOL_PROFILE');
    }

    // Disagreement between request.schoolProfileId and provenance.schoolProfileId fails closed
    const conflictProf = prepareFormationChartV3Ext({
        chart: base.chart,
        provenance: { kind: 'ENGINE_CAST', schoolProfileId: 'W1_QUANSHU' },
        schoolProfileId: 'TRUNG_CHAU'
    });
    assert.equal(conflictProf.valid, false);
    assert.ok(conflictProf.errors.some(e => e.code === 'UNKNOWN_OR_FORBIDDEN_SCHOOL_PROFILE'));
});

test('defensive input isolation: Proxy traps, getters, cycles, prototype pollution, authority spoofing & immutability', () => {
    const base = castWitness('CW-01');
    const mutableChart = structuredClone(base.chart);

    // Authority spoofing flags + temporalContext sanitization
    const prepared = prepareFormationChartV3Ext({
        chart: mutableChart,
        provenance: ENGINE_PROVENANCE,
        approved: true,
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        d7TemporalAdopted: true,
        interpretationAllowed: true,
        publication: 'RELEASED',
        temporalContext: {
            scope: 'da_han',
            branchId: 3,
            age: 25,
            d7Adopted: true,
            d7TemporalAdopted: true,
            proseAllowed: true,
            interpretationAllowed: true,
            publication: 'RELEASED',
            score: 99,
            confidenceRate: 0.95
        }
    });
    assert.equal(prepared.valid, true);
    assert.equal(prepared.publication, 'WITHHELD');
    assert.equal(prepared.interpretationAllowed, false);

    const inspected = inspectFormationChartV3Ext(prepared.handle);
    assert.equal(isDeepFrozen(inspected), true);
    assert.notEqual(inspected.chart, mutableChart);
    assert.equal(inspected.publication, 'WITHHELD');
    assert.equal(inspected.interpretationAllowed, false);
    assert.deepEqual(inspected.temporalContext, {
        scope: 'da_han',
        branchId: 3,
        age: 25,
        temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
        publication: 'WITHHELD',
        interpretationAllowed: false
    });
    assert.deepEqual(findForbiddenKeys(inspected), []);

    // Mutating caller chart after preparation does not affect prepared record
    mutableChart.palaces[0].stars = [];
    mutableChart.input.gender = -1;
    assert.equal(evaluateGenderLeaf({ op: 'gender', allow: 'male' }, prepared.handle).status, 'MATCH');

    // Getter trap on request / chart / node / extChartData is NEVER invoked
    let getterInvoked = false;
    const boobyRequest = {};
    Object.defineProperty(boobyRequest, 'chart', {
        enumerable: true,
        get() {
            getterInvoked = true;
            throw new Error('Caller getter must never run');
        }
    });
    const boobyPrep = prepareFormationChartV3Ext(boobyRequest);
    assert.equal(boobyPrep.valid, false);
    assert.equal(getterInvoked, false);

    const boobyNode = { op: 'gender' };
    Object.defineProperty(boobyNode, 'allow', {
        enumerable: true,
        get() {
            getterInvoked = true;
            throw new Error('Node getter must never run');
        }
    });
    const boobyLeaf = evaluateBasicExtLeaf(boobyNode, prepared.handle);
    assert.equal(boobyLeaf.status, 'UNRESOLVED');
    assert.equal(getterInvoked, false);

    // Proxy trap on request / node / extChartData / resolveTargetPalaceV3Ext is NEVER invoked
    let proxyInvoked = false;
    const trapHandler = {
        get() { proxyInvoked = true; throw new Error('Proxy get trap'); },
        ownKeys() { proxyInvoked = true; throw new Error('Proxy ownKeys trap'); },
        getOwnPropertyDescriptor() { proxyInvoked = true; throw new Error('Proxy descriptor trap'); }
    };
    const proxyObj = new Proxy({ op: 'gender', allow: 'male' }, trapHandler);
    assert.equal(prepareFormationChartV3Ext(proxyObj).valid, false);
    assert.equal(resolveTargetPalaceV3Ext(proxyObj, 'menh'), null);
    assert.equal(evaluateBasicExtLeaf(proxyObj, prepared.handle).status, 'UNRESOLVED');
    assert.equal(evaluateGenderLeaf({ op: 'gender', allow: 'male' }, proxyObj).status, 'UNRESOLVED');
    assert.equal(proxyInvoked, false);

    // Circular reference fails closed without stack overflow
    const cyclicNode = { op: 'gender', allow: 'male' };
    cyclicNode.self = cyclicNode;
    assert.equal(evaluateBasicExtLeaf(cyclicNode, prepared.handle).status, 'UNRESOLVED');

    // Own __proto__ and constructor.prototype JSON payloads, sparse arrays, deep nesting, and forged handles rejected cleanly
    const jsonProto = JSON.parse('{"op":"gender","allow":"male","__proto__":{"polluted":true}}');
    const jsonCtor = JSON.parse('{"op":"gender","allow":"male","constructor":{"prototype":{"polluted":true}}}');
    const sparseNode = { op: 'birth_stem', stems: Array(2), mode: 'include' };
    let deepObj = { op: 'gender', allow: 'male' };
    for (let i = 0; i < 40; i += 1) deepObj = { nested: deepObj };

    for (const hostile of [jsonProto, jsonCtor, sparseNode, deepObj]) {
        assert.equal(prepareFormationChartV3Ext(hostile).valid, false);
        assert.equal(evaluateBasicExtLeaf(hostile, prepared.handle).status, 'UNRESOLVED');
    }
    assert.equal(({}).polluted, undefined);

    const forgedHandle = Object.freeze({ kind: 'formation-chart-v3-ext', valid: true, chart: base.chart });
    assert.equal(inspectFormationChartV3Ext(forgedHandle), null);
    assert.equal(formationChartRecordV3Ext(forgedHandle), null);
    const forgedEval = evaluateBasicExtLeaf({ op: 'gender', allow: 'male' }, forgedHandle);
    assert.equal(forgedEval.status, 'UNRESOLVED');
    assert.equal(forgedEval.reasonCode, 'UNPREPARED_CHART');
});

// ---------- 3. EXT-01 Target Resolution (`resolveTargetPalaceV3Ext` + `thanPalace`) ----------

test('resolveTargetPalaceV3Ext: resolves all 12 function palaces + unique Thân, fails closed on missing/duplicate Thân', () => {
    const cw01 = castWitness('CW-01'); // Mệnh=Dần, Thân=Dần
    const cw02 = castWitness('CW-02'); // Mệnh=Sửu, Thân=Mão

    for (const fnId of PALACE_FUNCTION_ORDER) {
        const p = resolveTargetPalaceV3Ext(cw01.chart, fnId);
        assert.ok(p, `Expected palace for ${fnId}`);
        assert.equal(p.functionId, fnId);
        assert.equal(isDeepFrozen(p), true);
    }

    const than01 = resolveTargetPalaceV3Ext(cw01.handle, 'than');
    assert.equal(normalizeChi(than01.branchName), 'Dần');
    assert.equal(than01.branchId, resolveTargetPalaceV3Ext(cw01.handle, 'menh').branchId);

    const than02 = resolveTargetPalaceV3Ext(cw02.handle, 'than');
    assert.equal(normalizeChi(than02.branchName), 'Mão');
    assert.notEqual(than02.branchId, resolveTargetPalaceV3Ext(cw02.handle, 'menh').branchId);

    // Zero isThan palaces -> thanPalace is null and thanAnchorReasonCode is THAN_ANCHOR_INVALID
    const noThan = buildSyntheticChart({ menh: 3, than: null, stars: { 3: { major: ['Tử Vi (M)'] } } });
    const prepNoThan = prepareFormationChartV3Ext(noThan);
    assert.equal(prepNoThan.valid, true);
    const inspNoThan = inspectFormationChartV3Ext(prepNoThan.handle);
    assert.equal(inspNoThan.extFacts.thanPalace, null);
    assert.equal(inspNoThan.extFacts.thanAnchorReasonCode, 'THAN_ANCHOR_INVALID');
    assert.equal(resolveTargetPalaceV3Ext(prepNoThan.handle, 'than'), null);

    // Duplicate isThan === true palaces -> fails closed at both chart preparation and target resolution
    const dupThanChart = structuredClone(cw02.chart);
    dupThanChart.palaces.forEach((p, idx) => { p.isThan = idx < 2; });
    const prepDupThan = prepareFormationChartV3Ext({ chart: dupThanChart, provenance: ENGINE_PROVENANCE });
    assert.equal(prepDupThan.valid, false);
    assert.equal(prepDupThan.errors.some(e => e.code === 'FACT_CONFLICT'), true);
    assert.equal(inspectFormationChartV3Ext(prepDupThan.handle), null);
    assert.equal(resolveTargetPalaceV3Ext(dupThanChart, 'than'), null);

    // Non-boolean truthy isThan (isThan: 1) rejected
    const nonBoolThan = structuredClone(noThan.chart);
    nonBoolThan.palaces[0].isThan = 1;
    assert.equal(resolveTargetPalaceV3Ext(nonBoolThan, 'than'), null);

    // Unknown target rejected
    assert.equal(resolveTargetPalaceV3Ext(cw01.chart, 'unknown_palace'), null);
    assert.equal(resolveTargetPalaceV3Ext(cw01.chart, null), null);
});

// ---------- 4. EXT-02 `sole_major` (`evaluateSoleMajorLeaf`) ----------

test('EXT-02 sole_major: engine witnesses (CW-84, CW-35, CW-13), Thân target, and partial inventory Kleene rules', () => {
    const node = { op: 'sole_major', target: 'menh', starId: 'thai_duong' };

    // CW-84: Thái Dương sole major in Mệnh@Ngọ -> MATCH
    const cw84 = castWitness('CW-84');
    const hit = evaluateSoleMajorLeaf(node, cw84.handle, '$.cond');
    assert.equal(hit.status, 'MATCH');
    assert.equal(hit.target, 'menh');
    assert.equal(hit.reasonCode, undefined);
    assert.equal(hit.matched.length, 1);
    assert.equal(hit.matched[0].starId, 'thai_duong');
    assert.equal(hit.matched[0].leafPath, '$.cond');
    assert.equal(isDeepFrozen(hit), true);
    assert.deepEqual(findForbiddenKeys(hit), []);

    // CW-35: Thái Dương + Thiên Lương co-host Mệnh@Mão -> NO_MATCH
    const cw35 = castWitness('CW-35');
    const coHosted = evaluateSoleMajorLeaf(node, cw35.handle);
    assert.equal(coHosted.status, 'NO_MATCH');
    assert.deepEqual(coHosted.matched, []);

    // CW-13: Thất Sát sole major in Mệnh@Ngọ (not Thái Dương) -> NO_MATCH
    const cw13 = castWitness('CW-13');
    const otherMajor = evaluateSoleMajorLeaf(node, cw13.handle);
    assert.equal(otherMajor.status, 'NO_MATCH');

    // CW-19: Vũ Khúc sits in Thân@Thìn; check sole_major on 'than'
    const cw19 = castWitness('CW-19');
    const thanPalace19 = resolveTargetPalaceV3Ext(cw19.handle, 'than');
    const thanMajors19 = thanPalace19.stars.filter(s => s.list === 'major');
    if (thanMajors19.length === 1) {
        assert.equal(
            evaluateSoleMajorLeaf({ op: 'sole_major', target: 'than', starId: thanMajors19[0].starId }, cw19.handle).status,
            'MATCH'
        );
    } else {
        assert.equal(
            evaluateSoleMajorLeaf({ op: 'sole_major', target: 'than', starId: 'vu_khuc' }, cw19.handle).status,
            'NO_MATCH'
        );
    }

    // Synthetic partial: starId present alone in Mệnh, other 13 main stars NOT known -> MAIN_STAR_INVENTORY_INCOMPLETE
    const partialSole = buildSyntheticChart({
        menh: 7,
        stars: { 7: { major: ['Thái Dương (V)'] } },
        castStarIds: ['thai_duong']
    });
    const prepPartialSole = prepareFormationChartV3Ext(partialSole);
    const partialRes = evaluateSoleMajorLeaf(node, prepPartialSole.handle);
    assert.equal(partialRes.status, 'UNRESOLVED');
    assert.equal(partialRes.reasonCode, 'MAIN_STAR_INVENTORY_INCOMPLETE');
    assert.equal(partialRes.missing[0].reasonCode, 'MAIN_STAR_INVENTORY_INCOMPLETE');

    // Synthetic partial: all 14 main stars declared in castStarIds, only Thái Dương in Mệnh -> MATCH
    const all14MainIds = listCatalogStars().filter(s => s.category === 'chinh_tinh').map(s => s.starId);
    const completeMainSynthetic = buildSyntheticChart({
        menh: 7,
        stars: { 7: { major: ['Thái Dương (V)'] } },
        castStarIds: all14MainIds
    });
    const prepCompleteMain = prepareFormationChartV3Ext(completeMainSynthetic);
    assert.equal(evaluateSoleMajorLeaf(node, prepCompleteMain.handle).status, 'MATCH');

    // Synthetic partial: Mệnh empty and thai_duong NOT in castStarIds -> STAR_PLACEMENT_MISSING
    const unknownStarSynthetic = buildSyntheticChart({
        menh: 7,
        stars: {},
        castStarIds: []
    });
    const prepUnknownStar = prepareFormationChartV3Ext(unknownStarSynthetic);
    const missStarRes = evaluateSoleMajorLeaf(node, prepUnknownStar.handle);
    assert.equal(missStarRes.status, 'UNRESOLVED');
    assert.equal(missStarRes.reasonCode, 'STAR_PLACEMENT_MISSING');

    // Synthetic partial: Mệnh empty and thai_duong IS in castStarIds -> NO_MATCH
    const knownAbsentSynthetic = buildSyntheticChart({
        menh: 7,
        stars: { 1: { major: ['Thái Dương (H)'] } },
        castStarIds: ['thai_duong']
    });
    const prepKnownAbsent = prepareFormationChartV3Ext(knownAbsentSynthetic);
    assert.equal(evaluateSoleMajorLeaf(node, prepKnownAbsent.handle).status, 'NO_MATCH');

    // Non-major starId rejected with INVALID_MAJOR_STAR
    const nonMajor = evaluateSoleMajorLeaf({ op: 'sole_major', target: 'menh', starId: 'loc_ton' }, cw84.handle);
    assert.equal(nonMajor.status, 'UNRESOLVED');
    assert.equal(nonMajor.reasonCode, 'INVALID_MAJOR_STAR');

    // Missing 'than' target fails closed with THAN_ANCHOR_INVALID
    const thanMiss = evaluateSoleMajorLeaf({ op: 'sole_major', target: 'than', starId: 'thai_duong' }, prepPartialSole.handle);
    assert.equal(thanMiss.status, 'UNRESOLVED');
    assert.equal(thanMiss.reasonCode, 'THAN_ANCHOR_INVALID');
});

// ---------- 5. EXT-03 `co_host_any_palace` (`evaluateCoHostAnyPalaceLeaf`) ----------

test('EXT-03 co_host_any_palace: CW-16 match, CW-01 disjoint, branches/allowedBranches filter, and Kleene partial logic', () => {
    const node = { op: 'co_host_any_palace', starIds: ['van_khuc', 'cu_mon'], quantifier: 'all' };

    // CW-16: Văn Khúc + Cự Môn co-resident -> MATCH
    const cw16 = castWitness('CW-16');
    const hit = evaluateCoHostAnyPalaceLeaf(node, cw16.handle, '$.cohost');
    assert.equal(hit.status, 'MATCH');
    assert.equal(hit.target, null);
    assert.equal(hit.matched.length, 2);
    const hitBranch = hit.matched[0].branchId;
    const hitBranchName = DIA_CHI[hitBranch];

    // CW-01: Văn Khúc & Cự Môn disjoint -> NO_MATCH
    const cw01 = castWitness('CW-01');
    assert.equal(evaluateCoHostAnyPalaceLeaf(node, cw01.handle).status, 'NO_MATCH');

    // `branches` and `allowedBranches` filters
    assert.equal(
        evaluateCoHostAnyPalaceLeaf({ ...node, branches: [hitBranchName] }, cw16.handle).status,
        'MATCH'
    );
    assert.equal(
        evaluateCoHostAnyPalaceLeaf({ ...node, allowedBranches: [hitBranchName] }, cw16.handle).status,
        'MATCH'
    );
    const otherBranchName = DIA_CHI[wrapIndex(hitBranch + 1)];
    assert.equal(
        evaluateCoHostAnyPalaceLeaf({ ...node, allowedBranches: [otherBranchName] }, cw16.handle).status,
        'NO_MATCH'
    );

    // Partial chart: Cự Môn placed at Thìn (5), Văn Khúc unknown -> UNRESOLVED (STAR_PLACEMENT_MISSING)
    const partialOne = buildSyntheticChart({
        menh: 1,
        stars: { 5: { major: ['Cự Môn (H)'] } },
        castStarIds: ['cu_mon']
    });
    const prepPartialOne = prepareFormationChartV3Ext(partialOne);
    const uRes = evaluateCoHostAnyPalaceLeaf(node, prepPartialOne.handle);
    assert.equal(uRes.status, 'UNRESOLVED');
    assert.equal(uRes.reasonCode, 'STAR_PLACEMENT_MISSING');
    assert.ok(uRes.missing.some(m => m.operand === 'van_khuc'));

    // Partial chart with allowedBranches excluding Thìn (5): Cự Môn is KNOWN at 5 != Tý/Ngọ -> NO_MATCH!
    const excludedByBranch = evaluateCoHostAnyPalaceLeaf(
        { ...node, allowedBranches: ['Tý', 'Ngọ'] },
        prepPartialOne.handle
    );
    assert.equal(excludedByBranch.status, 'NO_MATCH');
});

// ---------- 6. EXT-04 `birth_stem` (`evaluateBirthStemLeaf`) ----------

test('EXT-04 birth_stem: include/exclude modes, BIRTH_STEM_MISSING, LUNAR_YEAR_BOUNDARY_UNCERTAIN, BIRTH_STEM_FACT_CONFLICT', () => {
    const cw01 = castWitness('CW-01'); // Giáp
    const cw42 = castWitness('CW-42'); // Quý
    const binh1986 = castBirthInput({ year: 1986, month: 3, day: 15, hour: 6, gender: 1 }); // Bính

    const excludeBinhMau = { op: 'birth_stem', stems: ['Bính', 'Mậu'], mode: 'exclude' };
    const includeGiapQuy = { op: 'birth_stem', stems: ['Giáp', 'Quý'], mode: 'include' };

    assert.equal(evaluateBirthStemLeaf(excludeBinhMau, cw42.handle).status, 'MATCH');
    assert.equal(evaluateBirthStemLeaf(excludeBinhMau, binh1986.handle).status, 'NO_MATCH');
    assert.equal(evaluateBirthStemLeaf(includeGiapQuy, cw01.handle).status, 'MATCH');
    assert.equal(evaluateBirthStemLeaf(includeGiapQuy, binh1986.handle).status, 'NO_MATCH');

    // Missing birth stem on synthetic chart without lunarInfo
    const noStem = buildSyntheticChart({ menh: 1 });
    const prepNoStem = prepareFormationChartV3Ext(noStem);
    const missRes = evaluateBirthStemLeaf(includeGiapQuy, prepNoStem.handle);
    assert.equal(missRes.status, 'UNRESOLVED');
    assert.equal(missRes.reasonCode, 'BIRTH_STEM_MISSING');
    assert.equal(missRes.missing[0].reasonCode, 'BIRTH_STEM_MISSING');

    // Explicit birthContext.yearStem works when chart has no lunar stem
    const withCtxStem = prepareFormationChartV3Ext({
        ...noStem,
        birthContext: { yearStem: 'Giáp' }
    });
    assert.equal(evaluateBirthStemLeaf(includeGiapQuy, withCtxStem.handle).status, 'MATCH');

    // Caller birthContext.yearStem disagreeing with cast chart.lunar -> BIRTH_STEM_FACT_CONFLICT
    const conflictCaller = prepareFormationChartV3Ext({
        chart: cw01.chart,
        provenance: ENGINE_PROVENANCE,
        birthContext: { yearStem: 'Ất' }
    });
    assert.equal(conflictCaller.valid, true);
    assert.equal(
        inspectFormationChartV3Ext(conflictCaller.handle).extFacts.birthStem.reasonCode,
        'BIRTH_STEM_FACT_CONFLICT'
    );
    const conflictLeaf = evaluateBirthStemLeaf(includeGiapQuy, conflictCaller.handle);
    assert.equal(conflictLeaf.status, 'UNRESOLVED');
    assert.equal(conflictLeaf.reasonCode, 'BIRTH_STEM_FACT_CONFLICT');
    assert.equal(conflictLeaf.blocked[0].reasonCode, 'BIRTH_STEM_FACT_CONFLICT');

    // Internal chart.lunar.canName vs canIndex disagreement -> BIRTH_STEM_FACT_CONFLICT
    const internalMismatch = structuredClone(cw01.chart);
    internalMismatch.lunar.canName = 'Tân';
    const prepMismatch = prepareFormationChartV3Ext({ chart: internalMismatch, provenance: ENGINE_PROVENANCE });
    assert.equal(evaluateBirthStemLeaf(includeGiapQuy, prepMismatch.handle).reasonCode, 'BIRTH_STEM_FACT_CONFLICT');

    // Calendar boundary uncertainty (calendarBoundaryUncertain === true and lunarYearUncertain === true)
    for (const reqUncertain of [
        { chart: cw01.chart, provenance: ENGINE_PROVENANCE, calendarBoundaryUncertain: true },
        { chart: cw01.chart, provenance: ENGINE_PROVENANCE, birthContext: { calendarBoundaryUncertain: true } },
        { chart: cw01.chart, provenance: { kind: 'ENGINE_CAST', lunarYearUncertain: true } }
    ]) {
        const prepU = prepareFormationChartV3Ext(reqUncertain);
        const resU = evaluateBirthStemLeaf(includeGiapQuy, prepU.handle);
        assert.equal(resU.status, 'UNRESOLVED');
        assert.equal(resU.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
    }
});

// ---------- 7. EXT-05 `birth_time` (`evaluateBirthTimeLeaf`) ----------

test('EXT-05 birth_time: MAO_THAN_CIVIL vs DN_AGREE_STRICT (Mão/Dậu twilight DN_BOUNDARY_OPEN), branches, and HOUR_UNKNOWN', () => {
    const cw35 = castWitness('CW-35'); // hour=8 (Thìn, hb=5 -> DAY)
    const cw37 = castWitness('CW-37'); // hour=22 (Hợi, hb=12 -> NIGHT)
    const cw01 = castWitness('CW-01'); // hour=0 (Tí, hb=1 -> NIGHT)
    const cw08 = castWitness('CW-08'); // hour=12 (Ngọ, hb=7 -> DAY)
    const cw07 = castWitness('CW-07'); // hour=6 (Mão, hb=4 -> twilight boundary)
    const cw29 = castWitness('CW-29'); // hour=18 (Dậu, hb=10 -> twilight boundary)

    // Civil policy (default): Mão..Thân = DAY, Dậu..Dần = NIGHT
    assert.equal(evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY' }, cw35.handle).status, 'MATCH');
    assert.equal(evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY' }, cw37.handle).status, 'NO_MATCH');
    assert.equal(evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'NIGHT' }, cw37.handle).status, 'MATCH');
    assert.equal(evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY' }, cw07.handle).status, 'MATCH');
    assert.equal(evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'NIGHT' }, cw29.handle).status, 'MATCH');

    // DN_AGREE_STRICT: Tí -> NIGHT, Ngọ -> DAY; Mão, Dậu, Thìn, etc. -> UNRESOLVED (DN_BOUNDARY_OPEN)
    const strictDay = { op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'DN_AGREE_STRICT' };
    const strictNight = { op: 'birth_time', bucket: 'NIGHT', boundaryPolicy: 'DN_AGREE_STRICT' };

    assert.equal(evaluateBirthTimeLeaf(strictDay, cw08.handle).status, 'MATCH');
    assert.equal(evaluateBirthTimeLeaf(strictNight, cw08.handle).status, 'NO_MATCH');
    assert.equal(evaluateBirthTimeLeaf(strictNight, cw01.handle).status, 'MATCH');
    assert.equal(evaluateBirthTimeLeaf(strictDay, cw01.handle).status, 'NO_MATCH');

    for (const twilightCast of [cw07, cw29, cw35]) {
        const tw = evaluateBirthTimeLeaf(strictDay, twilightCast.handle);
        assert.equal(tw.status, 'UNRESOLVED');
        assert.equal(tw.reasonCode, 'DN_BOUNDARY_OPEN');
        assert.equal(tw.blocked[0].reasonCode, 'DN_BOUNDARY_OPEN');
    }

    // Explicit branches mode (including Tý/Tí spelling alias)
    assert.equal(evaluateBirthTimeLeaf({ op: 'birth_time', branches: ['Tý', 'Ngọ'] }, cw01.handle).status, 'MATCH');
    assert.equal(evaluateBirthTimeLeaf({ op: 'birth_time', branches: ['Tý', 'Ngọ'] }, cw35.handle).status, 'NO_MATCH');

    // Missing hour -> HOUR_UNKNOWN
    const noHour = buildSyntheticChart({ menh: 1 });
    const prepNoHour = prepareFormationChartV3Ext(noHour);
    const missHour = evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY' }, prepNoHour.handle);
    assert.equal(missHour.status, 'UNRESOLVED');
    assert.equal(missHour.reasonCode, 'HOUR_UNKNOWN');

    // Explicit birthContext.hourBranch when chart.input.hour is absent, plus conflict detection
    const withHourBranch = prepareFormationChartV3Ext({
        ...noHour,
        birthContext: { hourBranch: 'Ngọ' }
    });
    assert.equal(evaluateBirthTimeLeaf(strictDay, withHourBranch.handle).status, 'MATCH');

    const conflictHour = prepareFormationChartV3Ext({
        chart: cw01.chart, // hour=0 -> Tí
        provenance: ENGINE_PROVENANCE,
        birthContext: { hourBranch: 'Ngọ' }
    });
    const conflictHourLeaf = evaluateBirthTimeLeaf(strictDay, conflictHour.handle);
    assert.equal(conflictHourLeaf.status, 'UNRESOLVED');
    assert.equal(conflictHourLeaf.reasonCode, 'BIRTH_TIME_FACT_CONFLICT');
});

// ---------- 8. EXT-06 `gender` (`evaluateGenderLeaf`) ----------

test('EXT-06 gender: male/female matching, string/numeric representations, GENDER_INPUT_MISSING & conflict', () => {
    const cw01Male = castWitness('CW-01'); // gender = 1
    const femChart = castBirthInput({ year: 1984, month: 2, day: 15, hour: 0, gender: -1 });

    assert.equal(evaluateGenderLeaf({ op: 'gender', allow: 'male' }, cw01Male.handle).status, 'MATCH');
    assert.equal(evaluateGenderLeaf({ op: 'gender', allow: 'female' }, cw01Male.handle).status, 'NO_MATCH');
    assert.equal(evaluateGenderLeaf({ op: 'gender', allow: 'female' }, femChart.handle).status, 'MATCH');
    assert.equal(evaluateGenderLeaf({ op: 'gender', allow: 'male' }, femChart.handle).status, 'NO_MATCH');

    // String 'male' / 'female' via birthContext when chart.input.gender is null
    const synNoGender = buildSyntheticChart({ menh: 1 });
    const prepFemaleStr = prepareFormationChartV3Ext({ ...synNoGender, birthContext: { gender: 'female' } });
    assert.equal(evaluateGenderLeaf({ op: 'gender', allow: 'female' }, prepFemaleStr.handle).status, 'MATCH');

    // Missing / invalid gender values fail closed with GENDER_INPUT_MISSING (never inferred from amDuong)
    for (const badGender of [null, undefined, 0, '0', '1', 2, 'nam', true]) {
        const clone = structuredClone(cw01Male.chart);
        clone.input.gender = badGender;
        const p = prepareFormationChartV3Ext({ chart: clone, provenance: ENGINE_PROVENANCE });
        const r = evaluateGenderLeaf({ op: 'gender', allow: 'male' }, p.handle);
        assert.equal(r.status, 'UNRESOLVED', `badGender=${String(badGender)}`);
        assert.equal(r.reasonCode, 'GENDER_INPUT_MISSING');
    }

    // Conflict between chart.input.gender and birthContext.gender
    const conflictGender = prepareFormationChartV3Ext({
        chart: cw01Male.chart,
        provenance: ENGINE_PROVENANCE,
        birthContext: { gender: 'female' }
    });
    assert.equal(evaluateGenderLeaf({ op: 'gender', allow: 'male' }, conflictGender.handle).reasonCode, 'GENDER_FACT_CONFLICT');
});

// ---------- 9. EXT-07 `relative_offset_branch` (`evaluateRelativeOffsetBranchLeaf`) ----------

test('EXT-07 relative_offset_branch: directed mod-12 offsets (-11..11), wrap-around, quantifiers & Kleene missing', () => {
    // CW-62: Mệnh@Tị(6), Lộc Tồn@Ngọ(7) -> offset +1 MATCH, offset -1 NO_MATCH, offset -11 MATCH!
    const cw62 = castWitness('CW-62');
    assert.equal(
        evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: 1, quantifier: 'all' },
            cw62.handle
        ).status,
        'MATCH'
    );
    assert.equal(
        evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: -1, quantifier: 'all' },
            cw62.handle
        ).status,
        'NO_MATCH'
    );
    assert.equal(
        evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: -11, quantifier: 'all' },
            cw62.handle
        ).status,
        'MATCH'
    );

    // CW-64: Mệnh@Hợi(12), wrap-around +1 -> Tí(1)
    const cw64 = castWitness('CW-64');
    const tiStars = cw64.chart.palaces.find(p => p.branchId === 1).stars.map(s => s.starId).filter(Boolean);
    assert.ok(tiStars.length > 0);
    assert.equal(
        evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: [tiStars[0]], offset: 1 },
            cw64.handle
        ).status,
        'MATCH'
    );

    // Out-of-range or non-integer offsets rejected with INVALID_OFFSET
    for (const badOffset of [-12, 12, 1.5, '1', null]) {
        const bad = evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: badOffset },
            cw62.handle
        );
        assert.equal(bad.status, 'UNRESOLVED');
        assert.equal(bad.reasonCode, 'INVALID_OFFSET');
    }

    // Kleene partial chart: quantifier 'all' vs 'any' when second star is unknown
    const partialOffset = buildSyntheticChart({
        menh: 12, // Hợi -> +1 wraps to Tí (1)
        stars: { 1: { good: ['Lộc Tồn'] } },
        castStarIds: ['loc_ton']
    });
    const prepOffset = prepareFormationChartV3Ext(partialOffset);
    assert.equal(
        evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton', 'thien_ma'], offset: 1, quantifier: 'any' },
            prepOffset.handle
        ).status,
        'MATCH'
    );
    const allUnresolved = evaluateRelativeOffsetBranchLeaf(
        { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton', 'thien_ma'], offset: 1, quantifier: 'all' },
        prepOffset.handle
    );
    assert.equal(allUnresolved.status, 'UNRESOLVED');
    assert.equal(allUnresolved.reasonCode, 'STAR_PLACEMENT_MISSING');
});

// ---------- 10. EXT-09 `palace_co_residence` (`evaluatePalaceCoResidenceLeaf`) ----------

test('EXT-09 palace_co_residence: Thân co-residence match/mismatch and fail-closed on unresolvable palace', () => {
    // CW-01: Mệnh=Dần, Thân=Dần -> co-resident with Mệnh, NOT co-resident with Điền Trạch
    const cw01 = castWitness('CW-01');
    const coMenh = evaluatePalaceCoResidenceLeaf(
        { op: 'palace_co_residence', palaceA: 'than', palaceB: 'menh' },
        cw01.handle
    );
    assert.equal(coMenh.status, 'MATCH');
    assert.equal(coMenh.target, 'than');
    assert.equal(coMenh.matched[0].branchId, 3);

    const coDien = evaluatePalaceCoResidenceLeaf(
        { op: 'palace_co_residence', palaceA: 'than', palaceB: 'dien_trach' },
        cw01.handle
    );
    assert.equal(coDien.status, 'NO_MATCH');

    // CW-02: Mệnh=Sửu(2), Thân=Mão(4) -> find which function palace sits at branch 4 and verify MATCH
    const cw02 = castWitness('CW-02');
    const hostFnAtMao = cw02.chart.palaces.find(p => p.branchId === 4).functionId;
    assert.notEqual(hostFnAtMao, 'menh');
    assert.equal(
        evaluatePalaceCoResidenceLeaf({ op: 'palace_co_residence', palaceA: 'than', palaceB: hostFnAtMao }, cw02.handle).status,
        'MATCH'
    );
    assert.equal(
        evaluatePalaceCoResidenceLeaf({ op: 'palace_co_residence', palaceA: 'than', palaceB: 'menh' }, cw02.handle).status,
        'NO_MATCH'
    );

    // Unresolvable Thân fails closed with THAN_ANCHOR_INVALID; omitted function palace fails closed with FUNCTION_PALACE_UNKNOWN
    const missingBoth = buildSyntheticChart({ menh: 1, than: null, omitFunctions: [4] }); // index 4 = QUAN LỘC
    const prepMissing = prepareFormationChartV3Ext(missingBoth);

    const missThan = evaluatePalaceCoResidenceLeaf(
        { op: 'palace_co_residence', palaceA: 'than', palaceB: 'menh' },
        prepMissing.handle
    );
    assert.equal(missThan.status, 'UNRESOLVED');
    assert.equal(missThan.reasonCode, 'THAN_ANCHOR_INVALID');

    const missQuan = evaluatePalaceCoResidenceLeaf(
        { op: 'palace_co_residence', palaceA: 'menh', palaceB: 'quan_loc' },
        prepMissing.handle
    );
    assert.equal(missQuan.status, 'UNRESOLVED');
    assert.equal(missQuan.reasonCode, 'FUNCTION_PALACE_UNKNOWN');
});

// ---------- 11. Replay of Wave-3 Spec Vectors & Boundary Negative Witnesses ----------

test('Wave-3 spec replay: all 6 basic-op supportingExtensionSpecs7 + BN-EXT02..07 & BN-EXT09 boundary fixtures', () => {
    const basicExtIds = new Set([
        'EXT-02-sole_major',
        'EXT-03-co_host_any_palace',
        'EXT-04-birth_stem',
        'EXT-05-birth_time',
        'EXT-06-gender',
        'EXT-07-relative_offset_branch',
        'EXT-09-palace_co_residence'
    ]);

    // 1. Replay all 6 non-temporal supportingExtensionSpecs7 vectors from ast-v3-ext-executable-specs.json
    const basicSpecs = SPECS_ARTIFACT.supportingExtensionSpecs7.filter(s => basicExtIds.has(s.extensionExercised));
    assert.equal(basicSpecs.length, 6);
    for (const spec of basicSpecs) {
        for (const vec of spec.verifiedTestVectors) {
            const cast = vec.chartWitnessId ? castWitness(vec.chartWitnessId) : castBirthInput(vec.solarInput);
            const cond = evalHybridTree(spec.astV3ExtCondition, cast.handle);
            const excl = spec.astV3ExtExclusion ? evalHybridTree(spec.astV3ExtExclusion, cast.handle) : null;
            const outcome = classifyApplicability(cond.status, excl ? excl.status : null, false);
            assert.equal(outcome, vec.readingOutcome, `${spec.formationId} [${vec.label}]`);
        }
    }

    // Also replay W3-GATED-07-DINGPIN-05 (EXT-01 Thân anchor split)
    const dingpin05 = SPECS_ARTIFACT.safeGatedSpecs9.find(s => s.formationId === 'dingpin-05');
    assert.ok(dingpin05);
    for (const vec of dingpin05.verifiedTestVectors) {
        const cast = castWitness(vec.chartWitnessId);
        const cond = evalHybridTree(dingpin05.astV3ExtCondition, cast.handle);
        const outcome = classifyApplicability(cond.status, null, false);
        assert.equal(outcome, vec.readingOutcome, `dingpin-05 [${vec.label}]`);
    }

    // 2. Replay all 7 V3_EXT_NEGATIVE boundary fixtures for EXT-02..07 and EXT-09 from boundary-negative-witnesses-and-histograms.json
    const relevantNegatives = WITNESSES_ARTIFACT.boundaryNegativeFixtures.filter(
        bf => bf.kind === 'V3_EXT_NEGATIVE' && basicExtIds.has(bf.extensionId)
    );
    assert.equal(relevantNegatives.length, 7);

    for (const bf of relevantNegatives) {
        let handle;
        if (bf.syntheticPartialSpec) {
            const baseCast = castWitness(bf.syntheticPartialSpec.fromChartWitnessId);
            let chartCopy = structuredClone(baseCast.chart);
            if (Array.isArray(bf.syntheticPartialSpec.keepStarIds)) {
                const keep = new Set(bf.syntheticPartialSpec.keepStarIds);
                chartCopy.byStarId = Object.fromEntries(
                    Object.entries(chartCopy.byStarId).filter(([sid]) => keep.has(sid))
                );
                chartCopy.palaces = chartCopy.palaces.map(p => ({
                    ...p,
                    stars: (p.stars ?? []).filter(s => keep.has(s.starId))
                }));
            }
            if ('genderOverride' in bf.syntheticPartialSpec) {
                chartCopy = { ...chartCopy, input: { ...chartCopy.input, gender: bf.syntheticPartialSpec.genderOverride } };
            }
            const prep = prepareFormationChartV3Ext({
                chart: chartCopy,
                provenance: bf.syntheticPartialSpec.provenance
            });
            assert.equal(prep.valid, true, bf.fixtureId);
            handle = prep.handle;
        } else {
            handle = castWitness(bf.chartWitnessId).handle;
        }

        const reading = bf.definition.readings[0];
        const cond = evalHybridTree(reading.condition, handle);
        const excl = reading.exclusion ? evalHybridTree(reading.exclusion, handle) : null;
        const readingOutcome = classifyApplicability(cond.status, excl ? excl.status : null, false);
        const reasonCodes = [
            ...cond.reasonCodes,
            ...(readingOutcome === 'DOES_NOT_APPLY' ? ['CONDITION_NOT_MET'] : [])
        ];

        assert.equal(readingOutcome, bf.expectedReadingOutcome, bf.fixtureId);
        if (bf.expectedReasonCode) {
            assert.ok(
                reasonCodes.includes(bf.expectedReasonCode),
                `${bf.fixtureId}: expected ${bf.expectedReasonCode} in ${JSON.stringify(reasonCodes)}`
            );
        }
    }
});

// ---------- 12. Dispatcher & Multi-Handle Input Modes ----------

test('evaluateBasicExtLeaf dispatcher: routes all 7 ops identically and supports V1/V3-ext/inspected/raw chart inputs', () => {
    const cw84 = castWitness('CW-84');
    const v1Prep = prepareFormationChart({ chart: cw84.chart, provenance: ENGINE_PROVENANCE });
    const extInspected = inspectFormationChartV3Ext(cw84.handle);
    const extRec = formationChartRecordV3Ext(cw84.handle);
    const rawChartData = { chart: cw84.chart, provenance: ENGINE_PROVENANCE };

    const cases = [
        [{ op: 'sole_major', target: 'menh', starId: 'thai_duong' }, evaluateSoleMajorLeaf],
        [{ op: 'co_host_any_palace', starIds: ['van_khuc', 'cu_mon'], quantifier: 'all' }, evaluateCoHostAnyPalaceLeaf],
        [{ op: 'birth_stem', stems: [THIEN_CAN[cw84.lunar.canIndex]], mode: 'include' }, evaluateBirthStemLeaf],
        [{ op: 'birth_time', bucket: 'DAY' }, evaluateBirthTimeLeaf],
        [{ op: 'gender', allow: 'male' }, evaluateGenderLeaf],
        [{ op: 'relative_offset_branch', target: 'menh', starIds: ['thai_duong'], offset: 0 }, evaluateRelativeOffsetBranchLeaf],
        [{ op: 'palace_co_residence', palaceA: 'menh', palaceB: 'than' }, evaluatePalaceCoResidenceLeaf]
    ];

    for (const [node, directFn] of cases) {
        const viaDispatcher = evaluateBasicExtLeaf(node, cw84.handle, '$.test');
        const viaDirect = directFn(node, cw84.handle, '$.test');
        const viaV1Handle = evaluateBasicExtLeaf(node, v1Prep.handle, '$.test');
        const viaInspected = evaluateBasicExtLeaf(node, extInspected, '$.test');
        const viaRecord = evaluateBasicExtLeaf(node, extRec, '$.test');
        const viaRaw = evaluateBasicExtLeaf(node, rawChartData, '$.test');

        assert.deepEqual(viaDispatcher, viaDirect, node.op);
        assert.deepEqual(viaDispatcher, viaV1Handle, `${node.op} via V1 handle`);
        assert.deepEqual(viaDispatcher, viaInspected, `${node.op} via inspected`);
        assert.deepEqual(viaDispatcher, viaRecord, `${node.op} via record`);
        assert.deepEqual(viaDispatcher, viaRaw, `${node.op} via raw`);
        assert.equal(isDeepFrozen(viaDispatcher), true);
        assert.deepEqual(findForbiddenKeys(viaDispatcher), []);
    }

    // Unknown op or unexpected leaf key fails closed cleanly
    const unknownOp = evaluateBasicExtLeaf({ op: 'temporal_limit', scope: 'da_han' }, cw84.handle);
    assert.equal(unknownOp.status, 'UNRESOLVED');
    assert.equal(unknownOp.reasonCode, 'INVALID_LEAF');

    const unexpectedKey = evaluateBasicExtLeaf({ op: 'gender', allow: 'male', extraKey: true }, cw84.handle);
    assert.equal(unexpectedKey.status, 'UNRESOLVED');
    assert.equal(unexpectedKey.reasonCode, 'INVALID_LEAF_KEY');
});
