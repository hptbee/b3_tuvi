import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
    TRUSTED_FORMATION_DEFINITIONS,
} from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import {
    evaluateFormation,
    evaluateFormationBatch,
} from '../src/knowledge/semantics/formationsV3/evaluate.js';

import {
    SCHEMA_ID_V3_EXT,
    QUARANTINED_SCHOOL_PROFILE_ID,
    FORBIDDEN_EVALUATIVE_TOKENS,
    createInertSpecProbeToken,
    prepareFormationChartV3Ext,
    createSpecProbeGates,
    loadFormationsAstExtCorpus,
    castWitnessChart,
    verifyMinimalPerturbationPairs,
    evaluateOnePerPalaceLeaf,
    evaluateTreeV3Ext,
    evaluateFormationV3Ext,
    evaluateFormationBatchV3Ext,
    evaluateFormationV3ExtSpecProbe,
    createMinimalPerturbationEvaluatorV3Ext,
} from '../private/formationsV3Ext/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXT_DIR = path.resolve(__dirname, '../private/formationsV3Ext');
const ENGINE_PROVENANCE = Object.freeze({ kind: 'ENGINE_CAST' });

function assertDeepFrozen(val, visited = new WeakSet()) {
    if (val === null || typeof val !== 'object' || visited.has(val)) return;
    visited.add(val);
    assert.equal(Object.isFrozen(val), true, 'expected deep-frozen output object');
    for (const k of Object.keys(val)) {
        assertDeepFrozen(val[k], visited);
    }
}

function assertNoForbiddenKeys(val, visited = new WeakSet()) {
    if (val === null || typeof val !== 'object' || visited.has(val)) return;
    visited.add(val);
    const forbidden = new Set([
        ...FORBIDDEN_EVALUATIVE_TOKENS,
        'meaning',
        'text',
        'polarity',
        'valence',
        'fortune',
        'prose',
        'summary',
        'advice',
    ]);
    for (const k of Object.keys(val)) {
        assert.equal(forbidden.has(k), false, `forbidden evaluative/prose key found: ${k}`);
        assertNoForbiddenKeys(val[k], visited);
    }
}

function getWitnessSpec(corpus, wid) {
    return corpus.chartByWitnessId?.[wid] ?? corpus.chartRegistry.find((w) => w.chartWitnessId === wid);
}

test('module hygiene: evaluateExt.js and index.js obey pure ESM, LF-only, and zero banned/quarantined constructs', () => {
    for (const filename of ['evaluateExt.js', 'index.js']) {
        const fullPath = path.join(EXT_DIR, filename);
        const src = readFileSync(fullPath, 'utf8');
        assert.equal(src.includes('\r'), false, `${filename} must use LF-only line endings`);
        for (const banned of [
            'express',
            'fetch(',
            'process.env',
            'console.',
            'localStorage',
            'sessionStorage',
            'require(',
            'createRequire',
            'eval(',
            'new Function(',
            'lib/nihai',
            'docs/tianji-ziwei',
            'lib/classics/data',
            'ni_quote',
            '9789888317127',
        ]) {
            assert.equal(src.includes(banned), false, `${filename} contains banned construct: ${banned}`);
        }
    }
});

test('100% V1/V2 backward-compatibility parity across all TRUSTED_FORMATION_DEFINITIONS on witness charts', () => {
    const corpus = loadFormationsAstExtCorpus();
    const witnessIds = ['CW-01', 'CW-05', 'CW-13', 'CW-16', 'CW-19', 'CW-35', 'CW-84'];
    const allIds = TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId);
    assert.ok(allIds.length >= 46);

    const v1ComparableKeys = [
        'definitionId',
        'formationId',
        'usage',
        'status',
        'intrinsicResult',
        'reasonCodes',
        'matchedAnchors',
        'readings',
        'conventions',
        'alternativeChecks',
        'matchedFacts',
        'missingFacts',
        'blockedOperands',
        'evidence',
        'grades',
        'unencodedClauses',
        'formulaParity',
        'peers',
        'interpretationAllowed',
    ];

    for (const wid of witnessIds) {
        const wSpec = getWitnessSpec(corpus, wid);
        assert.ok(wSpec, `missing witness ${wid}`);
        const bundle = castWitnessChart(wSpec.birthInput);

        const v1Batch = evaluateFormationBatch(allIds, bundle.handle);
        const extBatch = evaluateFormationBatchV3Ext(allIds, bundle.handle);
        assert.equal(v1Batch.valid, true);
        assert.equal(extBatch.valid, true);
        assert.equal(extBatch.publication, 'WITHHELD');
        assert.equal(extBatch.interpretationAllowed, false);
        assertDeepFrozen(extBatch);
        assertNoForbiddenKeys(extBatch);

        for (let i = 0; i < allIds.length; i += 1) {
            const r1 = v1Batch.results[i];
            const rExt = extBatch.results[i];
            for (const k of v1ComparableKeys) {
                assert.deepEqual(rExt[k], r1[k], `${wid} ${r1.definitionId} mismatch on field ${k}`);
            }
            if ('variantHold' in r1 || 'variantHold' in rExt) {
                assert.deepEqual(rExt.variantHold, r1.variantHold, `${wid} ${r1.definitionId} variantHold mismatch`);
            }
            assert.equal(rExt.schemaVersion, SCHEMA_ID_V3_EXT);
            assert.equal(rExt.publication, 'WITHHELD');
            assert.equal(rExt.editorialRelease, 'WITHHELD');
            assert.equal(rExt.promotedToCatalog, false);
        }

        const single1 = evaluateFormation('FD-01', bundle.handle);
        const singleExt = evaluateFormationV3Ext('FD-01', bundle.handle);
        assert.equal(singleExt.status, single1.status);
        assert.deepEqual(singleExt.reasonCodes, single1.reasonCodes);
    }
});

test('one_per_palace leaf: regular-star bijection, co-resident Than/Menh rejection, and D-3 Tu Hoa gating', () => {
    const corpus = loadFormationsAstExtCorpus();
    const cw01Spec = getWitnessSpec(corpus, 'CW-01');
    const cw01 = castWitnessChart(cw01Spec.birthInput);
    const extCw01 = prepareFormationChartV3Ext({
        chart: cw01.chart,
        provenance: ENGINE_PROVENANCE,
        birthContext: cw01Spec.birthInput,
    }).handle;

    // Co-residing 'menh' and 'than' cannot split 2 stars 1-per-physical-palace -> NO_MATCH.
    const coResSplit = evaluateOnePerPalaceLeaf(
        { op: 'one_per_palace', palaces: ['menh', 'than'], starIds: ['tu_vi', 'thien_phu'] },
        extCw01,
    );
    assert.equal(coResSplit.status, 'NO_MATCH');
    assertDeepFrozen(coResSplit);

    // Tứ Hóa starIds with inactive D-3 -> UNRESOLVED (BLOCKED_OPERAND:tu_hoa).
    const blockedHoa = evaluateOnePerPalaceLeaf(
        { op: 'one_per_palace', palaces: ['menh', 'tai_bach', 'quan_loc'], starIds: ['hoa_loc', 'hoa_quyen', 'hoa_khoa'] },
        extCw01,
    );
    assert.equal(blockedHoa.status, 'UNRESOLVED');
    assert.equal(blockedHoa.reasonCode, 'BLOCKED_OPERAND:tu_hoa');

    // Regular stars distributed 1 per palace on CW-01: pick 1 actual star from each of 2 distinct non-empty palaces.
    const nonEmpty = cw01.chart.palaces.filter((p) => p.stars.length > 0 && p.functionId);
    assert.ok(nonEmpty.length >= 2);
    const pA = nonEmpty[0];
    const pB = nonEmpty.find((p) => p.branchId !== pA.branchId && p.stars.every((s) => s.starId !== pA.stars[0].starId));
    assert.ok(pB);
    const sA = pA.stars[0].starId;
    const sB = pB.stars[0].starId;

    const matchBijection = evaluateOnePerPalaceLeaf(
        { op: 'one_per_palace', palaces: [pA.functionId, pB.functionId], starIds: [sA, sB] },
        extCw01,
    );
    assert.equal(matchBijection.status, 'MATCH');

    // Asking for two stars that BOTH sit in multiStarPal across [multiStarPal, otherPal] -> NO_MATCH (stacked).
    const multiStarPal = cw01.chart.palaces.find((p) => p.stars.length >= 2 && p.functionId);
    if (multiStarPal) {
        const otherPal = cw01.chart.palaces.find((p) => p.branchId !== multiStarPal.branchId && p.functionId);
        const stacked = evaluateOnePerPalaceLeaf(
            {
                op: 'one_per_palace',
                palaces: [multiStarPal.functionId, otherPal.functionId],
                starIds: [multiStarPal.stars[0].starId, multiStarPal.stars[1].starId],
            },
            extCw01,
        );
        assert.equal(stacked.status, 'NO_MATCH');
    }

    // D-3 active probe on Canh stem
    const d3Gates = createSpecProbeGates({ d3TuHoaActive: true });
    const canhInput = { year: 1990, month: 6, day: 15, hour: 12, gender: 1 };
    const canhChart = castWitnessChart(canhInput);
    const extCanh = prepareFormationChartV3Ext({
        chart: canhChart.chart,
        provenance: ENGINE_PROVENANCE,
        birthContext: canhInput,
    }).handle;
    const canhRes = evaluateOnePerPalaceLeaf(
        { op: 'one_per_palace', palaces: ['menh', 'tai_bach', 'quan_loc'], starIds: ['hoa_loc', 'hoa_quyen', 'hoa_khoa'] },
        extCanh,
        {},
        d3Gates,
    );
    assert.ok(['NO_MATCH', 'UNRESOLVED', 'MATCH'].includes(canhRes.status));
});

test('all 55 Wave-3 executable specs evaluate deterministically under closed authority and inert spec probe', () => {
    const corpus = loadFormationsAstExtCorpus();
    const specs = corpus.specs;
    const cw01Spec = corpus.chartRegistry[0];
    const cw01 = castWitnessChart(cw01Spec.birthInput);

    const probeClosed = createInertSpecProbeToken('INACTIVE_DEFAULT');
    const probeGated = createInertSpecProbeToken({
        d1BrightnessActive: true,
        d2StructAdopted: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
        d7TemporalAdopted: false,
        trustedSourceEvidence: true,
    });

    for (const group of [
        specs.pureGeometrySpecs7,
        specs.safeGatedSpecs9,
        specs.supportingExtensionSpecs7,
        specs.temporalGatedSpecs8,
    ]) {
        for (const s of group) {
            const specTree = s.astTree ?? s.astV3Ext;
            const treeClosed = evaluateTreeV3Ext(specTree, cw01.handle);
            assert.ok(['MATCH', 'NO_MATCH', 'UNRESOLVED'].includes(treeClosed.status));
            assert.equal(treeClosed.publication, 'WITHHELD');
            assert.equal(treeClosed.interpretationAllowed, false);
            assertDeepFrozen(treeClosed);
            assertNoForbiddenKeys(treeClosed);

            const probeRes = evaluateFormationV3ExtSpecProbe(s, cw01, { probeToken: probeGated });
            assert.equal(probeRes.isInertSpecProbe, true);
            assert.equal(probeRes.publication, 'WITHHELD');
            assert.equal(probeRes.interpretationAllowed, false);
            assertDeepFrozen(probeRes);
            assertNoForbiddenKeys(probeRes);

            if (group === specs.temporalGatedSpecs8) {
                // Under Kleene 3-valued logic, and(NO_MATCH_natal, UNRESOLVED_temporal) === NO_MATCH, never MATCH!
                assert.notEqual(treeClosed.status, 'MATCH');
                const findTemporal = (n) => {
                    if (!n || typeof n !== 'object') return null;
                    if (n.op === 'temporal_limit') return n;
                    for (const child of n.items ?? (n.item ? [n.item] : [])) {
                        const hit = findTemporal(child);
                        if (hit) return hit;
                    }
                    return null;
                };
                const tLeaf = findTemporal(specTree);
                assert.ok(tLeaf, `${s.formationId} must contain a temporal_limit leaf`);
                const leafClosed = evaluateTreeV3Ext(tLeaf, cw01.handle);
                assert.equal(leafClosed.status, 'UNRESOLVED');
                assert.equal(
                    leafClosed.blocked.some((b) => b.reasonCode === 'BLOCKED_OPERAND:temporal_limit'),
                    true,
                );
            }
        }
    }

    assert.equal(specs.disputedDualProfileSpecs24.length, 24);
    for (const item of specs.disputedDualProfileSpecs24) {
        const closedRes = evaluateFormationV3ExtSpecProbe(item, cw01, { probeToken: probeClosed });
        const gatedRes = evaluateFormationV3ExtSpecProbe(item, cw01, { probeToken: probeGated });
        assert.ok(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'EXCLUDED', 'UNRESOLVED'].includes(closedRes.status));
        assert.ok(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'EXCLUDED', 'UNRESOLVED'].includes(gatedRes.status));
        assert.equal(closedRes.publication, 'WITHHELD');
        assert.equal(gatedRes.interpretationAllowed, false);
        assertNoForbiddenKeys(gatedRes);
    }
});

test('all 44 minimal-perturbation witness pairs pass end-to-end through evaluateFormationV3Ext', () => {
    const corpus = loadFormationsAstExtCorpus();
    const mpReport = verifyMinimalPerturbationPairs(corpus, createMinimalPerturbationEvaluatorV3Ext());
    assert.equal(mpReport.ok, true);
    assert.equal(mpReport.verifiedPairCount, 44);
    assert.equal(mpReport.dnaVerifiedCount, 28);
    assert.equal(mpReport.exclVerifiedCount, 16);
    assert.equal(mpReport.publication, 'WITHHELD');
    assert.equal(mpReport.interpretationAllowed, false);
});

test('security & isolation: spoofed authority, inert probe tokens in runtime API, quarantined profile, and profile mismatch fail closed', () => {
    const corpus = loadFormationsAstExtCorpus();
    const cw01Spec = corpus.chartRegistry[0];
    const cw01 = castWitnessChart(cw01Spec.birthInput);

    const probeAll = createInertSpecProbeToken({
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
        d7TemporalAdopted: true,
        trustedSourceEvidence: true,
    });

    const d3Def = {
        schemaVersion: SCHEMA_ID_V3_EXT,
        schoolProfileId: 'W1_QUANSHU',
        definitionId: 'SYN-D3-SPOOF',
        formationId: 'synthetic_d3_spoof',
        name: 'synthetic_d3_spoof',
        usage: 'synthetic_test_fixture',
        readings: [
            {
                readingId: 'R',
                origin: 'SYNTHETIC',
                evidenceRef: 'test',
                condition: { op: 'tu_hoa_on_star', huaId: 'hoa_loc', sourceStarId: null, target: 'menh' },
                exclusion: null,
            },
        ],
        readingRelation: null,
        qualifiers: [],
        grades: [],
        anchors: ['menh'],
        unencodedClauses: [],
    };

    const spoofWithToken = evaluateFormationV3Ext(d3Def, cw01.handle, { authority: probeAll });
    assert.equal(spoofWithToken.status, 'UNRESOLVED');
    assert.equal(spoofWithToken.authorityState.spoofAttemptRejected, true);
    assert.equal(spoofWithToken.reasonCodes.includes('BLOCKED_OPERAND:tu_hoa_on_star'), true);

    const spoofWithBooleans = evaluateFormationV3Ext(d3Def, cw01.handle, {
        authority: { d3TuHoaActive: true, d7TemporalAdopted: true, approved: true },
    });
    assert.equal(spoofWithBooleans.status, 'UNRESOLVED');
    assert.equal(spoofWithBooleans.authorityState.spoofAttemptRejected, true);

    const forgedProbe = evaluateFormationV3ExtSpecProbe(d3Def, cw01, {
        probeToken: { mode: 'CUSTOM_SPEC_PROBE', isInertSpecProbe: true },
    });
    assert.equal(forgedProbe.status, 'NOT_EVALUABLE');
    assert.deepEqual(forgedProbe.reasonCodes, ['PROBE_TOKEN_REQUIRED']);

    const quarantinedDef = { ...d3Def, definitionId: 'SYN-QUAR', schoolProfileId: QUARANTINED_SCHOOL_PROFILE_ID };
    const qRes = evaluateFormationV3Ext(quarantinedDef, cw01.handle);
    assert.equal(qRes.status, 'NOT_EVALUABLE');
    assert.deepEqual(qRes.reasonCodes, ['QUARANTINED_SCHOOL_PROFILE']);

    const w1Def = {
        ...d3Def,
        definitionId: 'SYN-W1-ONLY',
        schoolProfileId: 'W1_QUANSHU',
        readings: [
            {
                readingId: 'R',
                origin: 'SYNTHETIC',
                evidenceRef: 'test',
                condition: { op: 'no_major', target: 'menh' },
                exclusion: null,
            },
        ],
    };
    const tcHandle = prepareFormationChartV3Ext({
        chart: cw01.chart,
        provenance: ENGINE_PROVENANCE,
        birthContext: cw01Spec.birthInput,
        schoolProfileId: 'TRUNG_CHAU',
    }).handle;
    const mismatchRes = evaluateFormationV3Ext(w1Def, tcHandle);
    assert.equal(mismatchRes.status, 'UNRESOLVED');
    assert.deepEqual(mismatchRes.reasonCodes, ['SCHOOL_PROFILE_MISMATCH']);
});
