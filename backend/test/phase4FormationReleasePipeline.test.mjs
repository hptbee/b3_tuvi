// Phase 4 WS-B: Formation Completion Readiness, 24 Candidate Pinning (Bucket A 3 + Bucket B 21),
// Wave-4 Contested/Multi-Axis Bucket C Prototype Readiness (5), and Governance/Boundary Hardening.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_DEFINITIONS_W1_PURE_7 } from '../src/knowledge/semantics/formationsV3/catalogW1.js';
import {
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_SAFE_GATED_9,
    FORMATION_DEFINITIONS_W1_EXT_33,
    evaluateExtAstTree,
} from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import { formationChartRecord, prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { evaluateFormationTree } from '../src/knowledge/semantics/formationsV3/leaves.js';
import {
    ALL_SCOPE006_FORMATION_IDS,
    BUCKET_A_FORMATION_IDS,
    BUCKET_B_FORMATION_IDS,
    BUCKET_C_WAVE4_FORMATION_IDS,
    FORMATION_READINESS_ROSTER,
    WAVE4_BUCKET_C_PROTOTYPE_ROSTER,
    SCOPE005_BLOCKING_HOLD_CODES,
    SCOPE006_GOVERNANCE_LOCKS,
    SCOPE006_READINESS_SCHEMA,
    evaluateScope006FormationReadiness,
    evaluateScope006ReadinessBatch,
    evaluateWave4BucketCPrototype,
    verifyCandidatePackageStructuralPinning,
} from '../src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import { definitionDigestV1 } from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { digestOf } from '../src/knowledge/v3Release/v3Content.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const CANDIDATES_ROOT = path.join(REPO_ROOT, 'docs/engineering/release-preparation/formation-completion-2026-12/candidates');
const READINESS_MODULE_PATH = path.join(REPO_ROOT, 'backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js');
const CATALOG_W1_EXT_PATH = path.join(REPO_ROOT, 'backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js');

const ALL_CATALOG_DEFS = new Map();
for (const d of [
    ...TRUSTED_FORMATION_DEFINITIONS,
    ...FORMATION_DEFINITIONS_W1_PURE_7,
    ...FORMATION_DEFINITIONS_W1_EXT_33,
    ...FORMATION_DEFINITIONS_PHASE5B_MING_W1,
]) {
    if (!ALL_CATALOG_DEFS.has(d.definitionId)) ALL_CATALOG_DEFS.set(d.definitionId, d);
    if (!ALL_CATALOG_DEFS.has(d.formationId)) ALL_CATALOG_DEFS.set(d.formationId, d);
}

const SIM_ALL_SCOPE006 = Object.freeze({
    d1Brightness: true,
    d3UnanimousLoc: true,
    d3AllTuHoa: true,
    sp01Marker: true,
    d2p7NonGatingPreface: true,
    d2p8CompleteEvidence: true,
    d2p3AllowedReadings: true,
    d2Struct: true,
    d5VcdBorrowing: true,
    ext07Direction: true,
    conventionAssignment: Object.freeze({
        'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh',
        'CONV-CHIEU-ZONE': 'aspect',
        'CONV-HOP-CHIEU-ZONE': 'tam_phuong_tu_chinh',
    }),
});

const PREDICTION_PATTERNS = [
    /chắc chắn\s+(sẽ\s+)?(chết|tử vong|chết yểu|yểu thọ|mắc bệnh|bệnh nặng|vô sinh|hiếm muộn|ly hôn|phá sản|tù tội)/iu,
    /\b(100%|guaranteed|certainly will die|definitely infertile|cancer diagnosis)\b/iu,
];

function assertLockedResult(res) {
    assert.equal(res.publication, 'WITHHELD');
    assert.equal(res.editorialRelease, 'WITHHELD');
    assert.equal(res.interpretationAllowed, false);
    assert.equal(res.scope005PublicServingAllowed, false);
    assert.equal(res.scoring, 'NONE');
    assert.equal(res.netting, false);
    assert.equal(res.winner, null);
    assert.equal(Object.isFrozen(res), true);
}

function loadCandidatePkg(slug) {
    return JSON.parse(fs.readFileSync(path.join(CANDIDATES_ROOT, slug, 'candidate.authored.json'), 'utf8'));
}

function loadCandidateWitnesses(slug) {
    return JSON.parse(fs.readFileSync(path.join(CANDIDATES_ROOT, slug, 'witnesses.engine-cast.json'), 'utf8'));
}

function verifySourceHashes(pkg) {
    const errors = [];
    for (const s of pkg.sources ?? []) {
        const abs = path.join(REPO_ROOT, s.path);
        if (!fs.existsSync(abs)) {
            errors.push(`MISSING:${s.path}`);
            continue;
        }
        const lf = fs.readFileSync(abs, 'utf8').replaceAll('\r\n', '\n');
        const fullSha = crypto.createHash('sha256').update(lf, 'utf8').digest('hex');
        if (s.hashMethod === 'FULL_FILE_BYTES') {
            if (s.sha256 !== fullSha) errors.push(`FULL_SHA_MISMATCH:${s.id}`);
        } else if (s.hashMethod === 'LF_SPAN_NO_TERMINAL_LF') {
            if (s.fullFileSha256 !== fullSha) errors.push(`FILE_SHA_MISMATCH:${s.id}`);
            const span = lf.split('\n').slice(s.startLine - 1, s.endLine).join('\n');
            const spanSha = crypto.createHash('sha256').update(span, 'utf8').digest('hex');
            if (spanSha !== s.sha256) errors.push(`SPAN_SHA_MISMATCH:${s.id}`);
            if (span !== s.original) errors.push(`ORIGINAL_SPAN_MISMATCH:${s.id}`);
        } else {
            errors.push(`UNSUPPORTED_HASH_METHOD:${s.hashMethod}`);
        }
    }
    return errors;
}

function canonicalCatalogDigest(def) {
    const { definitionDigestV1: _omit, ...core } = def;
    return definitionDigestV1(core);
}

// ============================================================================
// 1. Layer-3 Architecture & Module Purity
// ============================================================================

test('B1/Hygiene: scope006FormationReadiness.js imports ONLY pure formationsV3/* modules and keeps catalogW1Ext imports untouched', () => {
    const readinessSrc = fs.readFileSync(READINESS_MODULE_PATH, 'utf8');
    assert.equal(readinessSrc.includes('\r'), false, 'LF-only required');
    for (const [idx, line] of readinessSrc.split('\n').entries()) {
        assert.equal(/[ \t]+$/.test(line), false, `Trailing whitespace at line ${idx + 1}`);
    }
    const importSpecs = [...readinessSrc.matchAll(/^\s*import\s+[\s\S]*?from\s+['"]([^'"]+)['"];/gm)].map((m) => m[1]);
    assert.ok(importSpecs.length >= 6);
    for (const spec of importSpecs) {
        assert.match(spec, /^\.\/[A-Za-z0-9_]+\.js$/, `Forbidden non-formationsV3 import: ${spec}`);
    }
    for (const forbidden of [
        'private/',
        'domainContracts',
        'knowledge/tuHoa',
        'tuHoaProfiles',
        'node:fs',
        'express',
        'process.env',
        'console.',
        'fetch(',
    ]) {
        assert.equal(readinessSrc.includes(forbidden), false, `Forbidden token ${forbidden} in scope006FormationReadiness.js`);
    }

    const catalogW1ExtSrc = fs.readFileSync(CATALOG_W1_EXT_PATH, 'utf8');
    const extImports = [...catalogW1ExtSrc.matchAll(/^\s*import\s+[\s\S]*?from\s+['"]([^'"]+)['"];/gm)].map((m) => m[1]);
    assert.equal(extImports.some((s) => s.includes('node:fs') || s.includes('node:crypto')), false);
    assert.equal(SCOPE006_READINESS_SCHEMA, 'b3.formationsV3.scope006-readiness/1');
    assert.deepEqual(SCOPE005_BLOCKING_HOLD_CODES, ['D2P-7', 'D2P-8', 'D2P-3', 'D2P-5']);
    assert.equal(Object.isFrozen(SCOPE006_GOVERNANCE_LOCKS), true);
    assert.equal(FORMATION_READINESS_ROSTER.length, 29);
    assert.equal(BUCKET_A_FORMATION_IDS.length, 3);
    assert.equal(BUCKET_B_FORMATION_IDS.length, 21);
    assert.equal(BUCKET_C_WAVE4_FORMATION_IDS.length, 5);
    assert.equal(ALL_SCOPE006_FORMATION_IDS.length, 29);
});

// ============================================================================
// 2. B1 — Bucket A (combo_36, combo_33, dingpin-08) Digest Pin & Readiness
// ============================================================================

test('B1: W3-GATED-09-DINGPIN-08 carries deterministic non-null definitionDigestV1 & verified W1 span w1_dingju_C.txt:L55; candidate stays WITHHELD', () => {
    const d8 = FORMATION_DEFINITIONS_SAFE_GATED_9.find((d) => d.definitionId === 'W3-GATED-09-DINGPIN-08');
    assert.ok(d8, 'W3-GATED-09-DINGPIN-08 present in catalogW1Ext.js');
    assert.match(d8.definitionDigestV1, /^[0-9a-f]{64}$/);
    assert.equal(d8.definitionDigestV1, canonicalCatalogDigest(d8));
    assert.equal(d8.source?.locator, 'w1_dingju_C.txt:L55');
    assert.equal(d8.source?.spanFile, 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt');
    assert.equal(d8.source?.startLine, 55);
    assert.equal(d8.source?.endLine, 55);

    const w1Text = fs.readFileSync(path.join(REPO_ROOT, d8.source.spanFile), 'utf8').replaceAll('\r\n', '\n');
    const w1Line55 = w1Text.split('\n')[54];
    assert.equal(crypto.createHash('sha256').update(w1Text, 'utf8').digest('hex'), d8.source.fileLfSha256);
    assert.equal(crypto.createHash('sha256').update(w1Line55, 'utf8').digest('hex'), d8.source.passageDigest);
    assert.deepEqual(d8.source.literal, [w1Line55]);

    const pkg = loadCandidatePkg('luong-trung-hoa-cai');
    assert.equal(pkg.eligibilityBucket, 'BUCKET_A');
    assert.equal(pkg.publication, 'WITHHELD');
    assert.equal(pkg.reviewStatus, 'NOT_REVIEWED');
    assert.equal(pkg.interpretationAllowed, false);
    assert.equal(pkg.definitionRef.catalogPath, 'backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js');
    assert.equal(pkg.definitionRef.definitionDigestV1, d8.definitionDigestV1);
    assert.equal(pkg.candidates[0].definitionDigestV1, d8.definitionDigestV1);
    assert.equal(verifyCandidatePackageStructuralPinning(pkg).ok, true);
});

test('B1: Bucket A (combo_36, combo_33, dingpin-08) surfaces Scope-005 holds closed and proves ENGINE_CAST readiness under simulatedScope006Gates', () => {
    const bucketASlugs = [
        { slug: 'ta-huu-dong-cung', formationId: 'combo_36', expectedHolds: ['D2P-7'] },
        { slug: 'am-loc', formationId: 'combo_33', expectedHolds: ['D2P-7', 'D2P-8'] },
        { slug: 'luong-trung-hoa-cai', formationId: 'dingpin-08', expectedHolds: ['D2P-8'] },
    ];

    for (const { slug, formationId, expectedHolds } of bucketASlugs) {
        const wit = loadCandidateWitnesses(slug);
        for (const w of wit.witnesses) {
            const { normalizedChart } = castLocalChart(w.birthInput);
            const closed = evaluateScope006FormationReadiness(formationId, normalizedChart);
            assertLockedResult(closed);
            assert.equal(closed.ok, true);
            assert.equal(closed.simulated, false);
            assert.equal(closed.readinessStatus, 'BLOCKED_SCOPE005_HOLD');
            assert.deepEqual(closed.scope005BlockingHolds, expectedHolds);
            if (w.kind === 'POSITIVE' || (formationId === 'combo_33' && w.kind === 'NEAR_MISS')) {
                assert.equal(closed.structuralStatus, 'UNRESOLVED', `${formationId} closed ${w.kind} must be UNRESOLVED`);
            } else {
                assert.equal(closed.structuralStatus, 'DOES_NOT_APPLY', `${formationId} closed ${w.kind} must be DOES_NOT_APPLY`);
            }

            const sim = evaluateScope006FormationReadiness(formationId, normalizedChart, {
                simulatedScope006Gates: SIM_ALL_SCOPE006,
            });
            assertLockedResult(sim);
            assert.equal(sim.ok, true);
            assert.equal(sim.simulated, true);
            assert.equal(sim.structuralStatus, w.kind === 'POSITIVE' ? 'APPLIES' : 'DOES_NOT_APPLY', `${formationId} sim ${w.witnessId}`);
        }
    }

    // Disputed 1972 (Nham) witness for combo_15 fails closed UNRESOLVED under 5-profile D-3 unanimity even with EXT-01 active.
    const exclChart = castLocalChart({ year: 1972, month: 2, day: 15, hour: 16, gender: 1 }).normalizedChart;
    const exclRes = evaluateScope006FormationReadiness('combo_15', exclChart, {
        simulatedScope006Gates: SIM_ALL_SCOPE006,
    });
    assertLockedResult(exclRes);
    assert.equal(exclRes.structuralStatus, 'UNRESOLVED');
    assert.ok(exclRes.reasonCodes.includes('D3_PROFILE_DISAGREEMENT'));

    // 1971-11-15 h=16 (Tan, Cu Mon + unanimous Hoa Loc at Ngo [Than]) APPLIES when d2p8CompleteEvidence unlocks EXT-01 and fails closed on 'than' when locked.
    const thanTanChart = castLocalChart({ year: 1971, month: 11, day: 15, hour: 16, gender: 1 }).normalizedChart;
    const thanTanOpen = evaluateScope006FormationReadiness('combo_15', thanTanChart, {
        simulatedScope006Gates: SIM_ALL_SCOPE006,
    });
    assertLockedResult(thanTanOpen);
    assert.equal(thanTanOpen.structuralStatus, 'APPLIES');
    const thanTanLocked = evaluateScope006FormationReadiness('combo_15', thanTanChart, {
        simulatedScope006Gates: { ...SIM_ALL_SCOPE006, d2p8CompleteEvidence: false },
    });
    assertLockedResult(thanTanLocked);
    assert.equal(thanTanLocked.structuralStatus, 'UNRESOLVED');
    assert.ok(thanTanLocked.reasonCodes.includes('BLOCKED_OPERAND:than'));

    const dinggui01ExclChart = castLocalChart({ year: 1970, month: 11, day: 15, hour: 20, gender: 1 }).normalizedChart;
    const dg01Res = evaluateScope006FormationReadiness('dinggui-01', dinggui01ExclChart, {
        simulatedScope006Gates: SIM_ALL_SCOPE006,
    });
    assertLockedResult(dg01Res);
    assert.equal(dg01Res.structuralStatus, 'DOES_NOT_APPLY');

    const uncertainIso = b3LunarYearUncertainDates()[0];
    const [uYear, uMonth, uDay] = uncertainIso.split('-').map(Number);
    const uncertainDateChart = castLocalChart({ year: uYear, month: uMonth, day: uDay, hour: 10, gender: 1 }).normalizedChart;
    const dingpinPosChart = castLocalChart(loadCandidateWitnesses('luong-trung-hoa-cai').witnesses[0].birthInput).normalizedChart;
    const amLocPosChart = castLocalChart(loadCandidateWitnesses('am-loc').witnesses[0].birthInput).normalizedChart;
    for (const [fid, ch] of [['dingpin-08', dingpinPosChart], ['combo_33', amLocPosChart]]) {
        const calRes = evaluateScope006FormationReadiness(fid, ch, {
            calendarBoundaryUncertain: true,
            simulatedScope006Gates: SIM_ALL_SCOPE006,
        });
        assertLockedResult(calRes);
        assert.equal(calRes.calendarUncertain, true);
        assert.equal(calRes.structuralStatus, 'UNRESOLVED', `${fid} must fail closed on uncertain lunar-year boundary`);
        assert.equal(calRes.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN'), true);
    }
    const realUncertainRes = evaluateScope006FormationReadiness('dingpin-08', uncertainDateChart, {
        calendarBoundaryUncertain: true,
        simulatedScope006Gates: SIM_ALL_SCOPE006,
    });
    assertLockedResult(realUncertainRes);
    assert.equal(realUncertainRes.calendarUncertain, true);
    assert.notEqual(realUncertainRes.structuralStatus, 'APPLIES');
});

// ============================================================================
// 3. B2 — All 24 Candidates (Bucket A 3 + Bucket B 21) Pinning & Witness Audits
// ============================================================================

test('B2: all 24 candidates (Bucket A 3 + Bucket B 21) verify definitionDigestV1, source LF SHA-256, sentenceMap hashes, and 72 ENGINE_CAST witnesses', () => {
    const slugs = fs.readdirSync(CANDIDATES_ROOT).sort();
    assert.equal(slugs.length, 24);

    const seenBuckets = { BUCKET_A: 0, BUCKET_B: 0 };
    const seenFormationIds = new Set();
    let totalWitnesses = 0;

    for (const slug of slugs) {
        const pkg = loadCandidatePkg(slug);
        const wit = loadCandidateWitnesses(slug);
        seenBuckets[pkg.eligibilityBucket] = (seenBuckets[pkg.eligibilityBucket] ?? 0) + 1;
        seenFormationIds.add(pkg.definitionRef.formationId);

        assert.equal(pkg.publication, 'WITHHELD');
        assert.equal(pkg.reviewStatus, 'NOT_REVIEWED');
        assert.equal(pkg.interpretationAllowed, false);

        const pinCheck = verifyCandidatePackageStructuralPinning(pkg);
        assert.equal(pinCheck.ok, true, `${slug} pinning failed: ${JSON.stringify(pinCheck.reasonCodes)}`);
        assertLockedResult(pinCheck);

        const def = ALL_CATALOG_DEFS.get(pkg.definitionRef.definitionId);
        assert.ok(def, `${slug} missing catalog definition ${pkg.definitionRef.definitionId}`);
        const expectedDigest = canonicalCatalogDigest(def);
        assert.equal(pkg.definitionRef.definitionDigestV1, expectedDigest, `${slug} definitionRef.definitionDigestV1 mismatch`);
        assert.equal(pkg.candidates[0].definitionDigestV1, expectedDigest, `${slug} candidates[0].definitionDigestV1 mismatch`);

        const sourceErrs = verifySourceHashes(pkg);
        assert.deepEqual(sourceErrs, [], `${slug} source hash errors: ${JSON.stringify(sourceErrs)}`);

        const cand = pkg.candidates[0];
        assert.equal(cand.sentenceMap.length, 8, `${slug} must bind all 8 editorial fields`);
        for (const sm of cand.sentenceMap) {
            assert.equal(digestOf(cand.editorial[sm.field]), sm.sha256, `${slug} sentenceMap mismatch on ${sm.field}`);
            const text = Array.isArray(cand.editorial[sm.field]) ? cand.editorial[sm.field].join('\n') : String(cand.editorial[sm.field]);
            for (const rx of PREDICTION_PATTERNS) {
                assert.equal(rx.test(text), false, `${slug}.${sm.field} violated Rule G non-prediction`);
            }
        }

        assert.equal(wit.publication, 'WITHHELD');
        assert.equal(wit.interpretationAllowed, false);
        assert.equal(wit.definitionId, pkg.definitionRef.definitionId);
        assert.equal(wit.witnesses.length, 3);
        totalWitnesses += wit.witnesses.length;

        for (const w of wit.witnesses) {
            const { normalizedChart } = castLocalChart(w.birthInput);
            const prep = prepareFormationChart({ chart: normalizedChart, provenance: { kind: 'ENGINE_CAST' } });
            assert.equal(prep.valid, true, `${slug}:${w.witnessId} invalid ENGINE_CAST`);

            const closed = evaluateScope006FormationReadiness(pkg.definitionRef.formationId, prep.handle);
            assertLockedResult(closed);
            assert.equal(closed.ok, true);
            assert.equal(closed.scope005PublicServingAllowed, false);

            const sim = evaluateScope006FormationReadiness(pkg.definitionRef.formationId, prep.handle, {
                simulatedScope006Gates: SIM_ALL_SCOPE006,
            });
            assertLockedResult(sim);
            assert.equal(sim.ok, true);

            // Check simulated positive/negative readiness behavior per formation category:
            if (pkg.definitionRef.formationId === 'dinggui-08') {
                // DINGGUI-08 CW-62 seating & +1/-1 branches stay UNRESOLVED until Owner adjudication
                assert.ok(sim.witnessDivergenceNote?.includes('CANDIDATE_VS_CATALOG_SEATING_DIVERGENCE'));
                assert.equal(sim.structuralStatus, w.kind === 'POSITIVE' ? 'UNRESOLVED' : 'DOES_NOT_APPLY');
            } else if (pkg.definitionRef.formationId === 'dinggui-01') {
                // DINGGUI-01 keeps undefined_set 吉星 fail-closed UNRESOLVED (hardcoded 7-star substitution removed)
                assert.equal(sim.structuralStatus, w.kind === 'POSITIVE' ? 'UNRESOLVED' : 'DOES_NOT_APPLY', `${slug}:${w.witnessId}`);
            } else if (pkg.definitionRef.formationId === 'dingfu-02') {
                // Disputed dual-route formation: POSITIVE hits W1_QUANSHU (APPLIES) vs TRUNG_CHAU (DOES_NOT_APPLY) -> CONTESTED
                assert.equal(sim.structuralStatus, w.kind === 'POSITIVE' ? 'CONTESTED' : 'DOES_NOT_APPLY');
            } else if (['combo_01', 'combo_25', 'combo_27'].includes(pkg.definitionRef.formationId)) {
                // Formations with irreducible undefined_set (Sát / ác độc) or open R-LOC vs R-HOA-LOC reading disagreement
                if (w.kind !== 'POSITIVE') {
                    assert.equal(sim.structuralStatus, 'DOES_NOT_APPLY', `${slug}:${w.witnessId}`);
                } else {
                    assert.ok(['UNRESOLVED', 'CONTESTED'].includes(sim.structuralStatus), `${slug}:${w.witnessId} -> ${sim.structuralStatus}`);
                }
            } else if (['combo_06', 'combo_09'].includes(pkg.definitionRef.formationId)) {
                // Category-B S6-D2P7-PREFACE formations with non-gating Q-19.5 DIMINISHES qualifier:
                // APPLIES when d2p7NonGatingPreface === true, and strictly UNRESOLVED / QUALIFIER_UNRESOLVED when false.
                assert.equal(sim.structuralStatus, w.kind === 'POSITIVE' ? 'APPLIES' : 'DOES_NOT_APPLY', `${slug}:${w.witnessId}`);
                if (w.kind === 'POSITIVE') {
                    const simNoPreface = evaluateScope006FormationReadiness(pkg.definitionRef.formationId, prep.handle, {
                        simulatedScope006Gates: { ...SIM_ALL_SCOPE006, d2p7NonGatingPreface: false },
                    });
                    assertLockedResult(simNoPreface);
                    assert.equal(simNoPreface.structuralStatus, 'UNRESOLVED', `${slug}:${w.witnessId} without S6-D2P7-PREFACE`);
                    assert.ok(simNoPreface.reasonCodes.includes('QUALIFIER_UNRESOLVED'), `${slug}:${w.witnessId} missing QUALIFIER_UNRESOLVED`);
                }
            } else if (['patterns-21', 'patterns-27', 'dinggui-25'].includes(pkg.definitionRef.formationId)) {
                // Disputed 2-profile formations where all active profiles agree APPLIES -> APPLIES under d2Struct:true
                assert.equal(sim.structuralStatus, w.kind === 'POSITIVE' ? 'APPLIES' : 'DOES_NOT_APPLY', `${slug}:${w.witnessId}`);
            } else {
                assert.equal(sim.structuralStatus, w.kind === 'POSITIVE' ? 'APPLIES' : 'DOES_NOT_APPLY', `${slug}:${w.witnessId}`);
            }
        }
    }

    assert.equal(seenBuckets.BUCKET_A, 3);
    assert.equal(seenBuckets.BUCKET_B, 21);
    assert.equal(totalWitnesses, 72);
    for (const id of [...BUCKET_A_FORMATION_IDS, ...BUCKET_B_FORMATION_IDS]) {
        assert.equal(seenFormationIds.has(id), true, `Missing candidate directory for ${id}`);
    }

    // Verify dinggui-08 canonical catalog AST evaluates +1/-1 seating branches deterministically while holding CW-62 UNRESOLVED
    const cw62 = castLocalChart({ year: 1960, month: 1, day: 4, hour: 16, gender: 1 }).normalizedChart;
    const cw63 = castLocalChart({ year: 1994, month: 5, day: 15, hour: 18, gender: 1 }).normalizedChart;
    const dg08Pos = evaluateScope006FormationReadiness('dinggui-08', cw62, { simulatedScope006Gates: SIM_ALL_SCOPE006 });
    const dg08Neg = evaluateScope006FormationReadiness('dinggui-08', cw63, { simulatedScope006Gates: SIM_ALL_SCOPE006 });
    assert.equal(dg08Pos.schoolProfileStatuses.W1_QUANSHU_MA_AN_MENH_PLUS1, 'APPLIES');
    assert.equal(dg08Pos.schoolProfileStatuses.W1_QUANSHU_MA_AN_MENH_MINUS1, 'DOES_NOT_APPLY');
    assert.equal(dg08Pos.structuralStatus, 'UNRESOLVED');
    assert.equal(dg08Neg.structuralStatus, 'DOES_NOT_APPLY');

    // Keep tai_loc_giap_ma:1 (dingfu-03) strictly WITHHELD / AI_NO_DECISION
    const dingfu03Chart = castLocalChart(loadCandidateWitnesses('tai-loc-giap-ma').witnesses[0].birthInput).normalizedChart;
    const dingfu03Closed = evaluateScope006FormationReadiness('dingfu-03', dingfu03Chart);
    assertLockedResult(dingfu03Closed);
    assert.equal(dingfu03Closed.editorialReviewStatus, 'WITHHELD_AI_NO_DECISION');
    assert.ok(dingfu03Closed.blockingContracts.includes('AI_NO_DECISION'));
});

// ============================================================================
// 4. B3 — Wave-4 Contested/Multi-Axis Bucket C Prototypes (5 Formations)
// ============================================================================

test('B3: Wave-4 Bucket C prototypes (combo_32, combo_54, combo_59, combo_02, combo_16) preserve disagreements and never pick a silent winner', () => {
    const vcdPos = castLocalChart({ year: 1970, month: 1, day: 15, hour: 8, gender: 1 }).normalizedChart;
    const vcdNeg = castLocalChart({ year: 1984, month: 6, day: 7, hour: 1, gender: 1 }).normalizedChart;
    const c32Closed = evaluateWave4BucketCPrototype('combo_32', vcdPos);
    assertLockedResult(c32Closed);
    assert.equal(c32Closed.wave4Prototype, true);
    assert.deepEqual(c32Closed.scope005BlockingHolds, ['D2P-8']);
    assert.ok(c32Closed.blockingContracts.includes('MDC-D5/1'));
    assert.ok(c32Closed.blockingContracts.includes('D4-R7'));
    const c32Neg = evaluateWave4BucketCPrototype('combo_32', vcdNeg);
    assertLockedResult(c32Neg);
    assert.equal(c32Neg.structuralStatus, 'DOES_NOT_APPLY');

    const c54Pos = castLocalChart({ year: 1970, month: 1, day: 15, hour: 8, gender: 1 }).normalizedChart;
    const c54Neg = castLocalChart({ year: 1970, month: 1, day: 15, hour: 0, gender: 1 }).normalizedChart;
    const c54Closed = evaluateWave4BucketCPrototype('combo_54', c54Pos);
    assertLockedResult(c54Closed);
    assert.equal(c54Closed.structuralStatus, 'UNRESOLVED');
    assert.ok(c54Closed.reasonCodes.includes('BLOCKED_OPERAND:brightness'));
    assert.ok(c54Closed.reasonCodes.includes('CONVENTION_UNAPPROVED:CONV-CHIEU-ZONE'));
    assert.ok(c54Closed.reasonCodes.includes('QUALIFIER_UNRESOLVED'));
    assert.ok(c54Closed.blockingContracts.includes('D2-R2_FORMULA_COMPARISON_CONFLICT'));
    assert.equal(evaluateWave4BucketCPrototype('combo_54', c54Neg).structuralStatus, 'DOES_NOT_APPLY');

    const c59RealPartial = castLocalChart({ year: 1970, month: 10, day: 28, hour: 16, gender: 1 }).normalizedChart;
    const c59Closed = evaluateWave4BucketCPrototype('combo_59', c59RealPartial);
    assertLockedResult(c59Closed);
    assert.equal(c59Closed.structuralStatus, 'DOES_NOT_APPLY');
    assert.ok(c59Closed.blockingContracts.includes('CONV-HOP-CHIEU-ZONE'));
    assert.ok(c59Closed.blockingContracts.includes('CONV-HOI-HOP-ZONE'));
    assert.ok(c59Closed.blockingContracts.includes('Q-19.5'));

    // combo_02: multi-school disagreement preserved (W1 vs T1 vs TRUNG_CHAU)
    const c02TcMatch = castLocalChart({ year: 1970, month: 12, day: 15, hour: 12, gender: 1 }).normalizedChart;
    const c02Closed = evaluateWave4BucketCPrototype('combo_02', c02TcMatch);
    assertLockedResult(c02Closed);
    assert.equal(c02Closed.schoolDisagreementPreserved, true);
    assert.equal(c02Closed.schoolProfileStatuses.TRUNG_CHAU, 'APPLIES');
    assert.equal(c02Closed.schoolProfileStatuses.W1_QUANSHU, 'UNRESOLVED');
    assert.equal(c02Closed.schoolProfileStatuses.T1_TAN_BIEN, 'UNRESOLVED');
    const c02Sim = evaluateWave4BucketCPrototype('combo_02', c02TcMatch, { simulatedScope006Gates: SIM_ALL_SCOPE006 });
    assertLockedResult(c02Sim);
    assert.equal(c02Sim.structuralStatus, 'CONTESTED');
    assert.equal(c02Sim.schoolProfileStatuses.TRUNG_CHAU, 'APPLIES');
    assert.equal(c02Sim.schoolProfileStatuses.W1_QUANSHU, 'DOES_NOT_APPLY');
    assert.equal(c02Sim.schoolProfileStatuses.T1_TAN_BIEN, 'APPLIES');

    // combo_16: W1 strict 1-per-palace vs T1 tam_phuong_tu_chinh -> CONTESTED on 1971-02-15 h=14 (stacked), both match on CW-31 (1987-11-15 h=0)
    const c16Stacked = castLocalChart({ year: 1971, month: 2, day: 15, hour: 14, gender: 1 }).normalizedChart;
    const c16Split = castLocalChart({ year: 1987, month: 11, day: 15, hour: 0, gender: 1 }).normalizedChart;
    const c16Neg = castLocalChart({ year: 1970, month: 1, day: 15, hour: 0, gender: 1 }).normalizedChart;
    const c16Closed = evaluateWave4BucketCPrototype('combo_16', c16Stacked);
    assertLockedResult(c16Closed);
    assert.equal(c16Closed.structuralStatus, 'UNRESOLVED');
    assert.ok(c16Closed.reasonCodes.includes('BLOCKED_OPERAND:tu_hoa'));

    // c16Stacked (1971 Tan) has disputed Tan Hoa Quyen across the 5 D-3 profiles -> UNRESOLVED (D3_PROFILE_DISAGREEMENT)
    const c16SimStacked = evaluateWave4BucketCPrototype('combo_16', c16Stacked, { simulatedScope006Gates: SIM_ALL_SCOPE006 });
    assertLockedResult(c16SimStacked);
    assert.equal(c16SimStacked.structuralStatus, 'UNRESOLVED');
    assert.ok(c16SimStacked.reasonCodes.includes('D3_PROFILE_DISAGREEMENT'));
    assert.equal(c16SimStacked.schoolProfileStatuses.W1_QUANSHU, 'DOES_NOT_APPLY');
    assert.equal(c16SimStacked.schoolProfileStatuses.T1_TAN_BIEN, 'UNRESOLVED');

    const c16SimSplit = evaluateWave4BucketCPrototype('combo_16', c16Split, {
        simulatedScope006Gates: { ...SIM_ALL_SCOPE006, d2Struct: false },
    });
    assertLockedResult(c16SimSplit);
    assert.equal(c16SimSplit.schoolProfileStatuses.W1_QUANSHU, 'APPLIES');
    assert.equal(c16SimSplit.schoolProfileStatuses.T1_TAN_BIEN, 'APPLIES');
    assert.equal(c16SimSplit.structuralStatus, 'UNRESOLVED');

    const c16SimNeg = evaluateWave4BucketCPrototype('combo_16', c16Neg, { simulatedScope006Gates: SIM_ALL_SCOPE006 });
    assertLockedResult(c16SimNeg);
    assert.equal(c16SimNeg.structuralStatus, 'DOES_NOT_APPLY');
});

// ============================================================================
// 5. Batch Evaluation, Adversarial/Spoof Rejection & Live Runtime Isolation
// ============================================================================

test('Batch & Security: evaluateScope006ReadinessBatch covers all 29 formations, rejects spoofs/Proxies/getters, and defaultV3Release serves 0 unreleased Scope-005/006 formations', () => {
    const chart = castLocalChart({ year: 1984, month: 4, day: 18, hour: 1, gender: 1 }).normalizedChart;
    const batch = evaluateScope006ReadinessBatch(chart);
    assertLockedResult(batch);
    assert.equal(batch.ok, true);
    assert.deepEqual(batch.counts, { bucketA: 3, bucketB: 21, bucketCWave4: 5, total: 29 });
    assert.equal(batch.interactions.netting, false);
    assert.equal(batch.interactions.precedence, 'NONE');
    assert.equal(batch.interactions.interpretationAllowed, false);

    // Reject spoofed authority keys, Proxies, getter traps, and corrupted charts
    let getterRan = false;
    const getterOpts = {};
    Object.defineProperty(getterOpts, 'approved', {
        enumerable: true,
        get() { getterRan = true; return true; },
    });
    const rGetter = evaluateScope006FormationReadiness('combo_36', chart, getterOpts);
    assert.equal(rGetter.ok, false);
    assert.equal(getterRan, false);
    assertLockedResult(rGetter);

    for (const spoof of [
        { approved: true },
        { interpretationAllowed: true },
        { publication: 'RELEASED' },
        { scope005PublicServingAllowed: true },
        { bypassScope005: true },
        { winner: 'TRUNG_CHAU' },
        { simulatedScope006Gates: { d3AllTuHoa: true, approved: true } },
        { simulatedScope006Gates: { unknownFlag: true } },
    ]) {
        const res = evaluateScope006FormationReadiness('combo_36', chart, spoof);
        assert.equal(res.ok, false);
        assertLockedResult(res);
    }

    const badProxy = new Proxy({ approved: true }, {
        ownKeys() { throw new Error('proxy ownKeys trap'); },
        getOwnPropertyDescriptor() { throw new Error('proxy desc trap'); },
        get() { throw new Error('proxy get trap'); },
    });
    const rProxy = evaluateScope006FormationReadiness('combo_36', chart, badProxy);
    assert.equal(rProxy.ok, false);
    assertLockedResult(rProxy);
    const badDescProxy = new Proxy({ a: 1 }, {
        getOwnPropertyDescriptor() { throw new Error('proxy desc trap'); },
    });
    assert.equal(evaluateScope006FormationReadiness('combo_36', chart, badDescProxy).ok, false);

    const badBatch = evaluateScope006ReadinessBatch(null);
    assert.equal(badBatch.ok, false);
    assertLockedResult(badBatch);

    // Non-Wave4 formation rejected by evaluateWave4BucketCPrototype
    assert.equal(evaluateWave4BucketCPrototype('combo_36', chart).ok, false);

    // Public V3 runtime must NEVER expose any of the 24 Bucket A/B or 5 Wave-4 Bucket C candidates
    const leaked = [...BUCKET_A_FORMATION_IDS, ...BUCKET_B_FORMATION_IDS, ...BUCKET_C_WAVE4_FORMATION_IDS]
        .map((fid) => [...FORMATION_READINESS_ROSTER, ...WAVE4_BUCKET_C_PROTOTYPE_ROSTER].find((r) => r.formationId === fid).unitId)
        .filter((uid) => {
            const slug = uid.split(':')[2];
            const out = defaultV3Release.interpret({ day: 15, month: 1, year: 1970, hour: 8, gender: 1 }, { starId: slug, palaceId: 'menh' });
            return out.availability === 'released';
        });
    assert.deepEqual(leaked, []);
});

// ============================================================================
// 6. B2 & B3 Deliverables — Scope-006 Proposal & Bucket C Blocker Closure Plan
// ============================================================================

test('B2 & B3 Deliverables: scope-006-proposal and bucket-c-blocker-closure-plan match inventory, candidate files, 9 contract keys, and 58-formation partition with zero overlap', () => {
    const compDir = path.join(REPO_ROOT, 'docs/engineering/release-preparation/formation-completion-2026-12');
    const invPath = path.join(compDir, 'formation-master-inventory.v1.json');
    const proposalJsonPath = path.join(compDir, 'scope-006-proposal/scope-006-proposal.v1.json');
    const proposalMdPath = path.join(compDir, 'scope-006-proposal/README.md');
    const closureJsonPath = path.join(compDir, 'bucket-c-blocker-closure-plan/bucket-c-blocker-closure-plan.v1.json');
    const closureMdPath = path.join(compDir, 'bucket-c-blocker-closure-plan/README.md');

    for (const filePath of [proposalJsonPath, proposalMdPath, closureJsonPath, closureMdPath]) {
        const raw = fs.readFileSync(filePath, 'utf8');
        assert.equal(raw.includes('\r'), false, `CRLF found in ${filePath}`);
        for (const [idx, line] of raw.split('\n').entries()) {
            assert.equal(/[ \t]+$/.test(line), false, `Trailing whitespace at ${filePath}:${idx + 1}`);
        }
    }

    const inv = JSON.parse(fs.readFileSync(invPath, 'utf8'));
    const proposal = JSON.parse(fs.readFileSync(proposalJsonPath, 'utf8'));
    const closure = JSON.parse(fs.readFileSync(closureJsonPath, 'utf8'));
    const proposalMd = fs.readFileSync(proposalMdPath, 'utf8');
    const closureMd = fs.readFileSync(closureMdPath, 'utf8');

    // Governance & reconciliation locks
    assert.equal(proposal.schema, 'b3.scope-006-formation-proposal/1');
    assert.equal(closure.schema, 'b3.bucket-c-blocker-closure-plan/1');
    for (const doc of [proposal, closure]) {
        assert.equal(doc.governance.publication, 'WITHHELD');
        assert.equal(doc.governance.editorialRelease, 'WITHHELD');
        assert.equal(doc.governance.interpretationAllowed, false);
        assert.equal(doc.governance.sourceAuthentication, 'UNRESOLVED');
        assert.equal(doc.governance.rights, 'UNRESOLVED');
        assert.equal(doc.governance.expertVerified, false);
        assert.equal(doc.governance.claimedReleasedDelta, 0);
        assert.equal(doc.governance.noNewTanBienTextPolicy, 'OD-SRC-TB-01');
        assert.equal(doc.reconciliation.totalTrackedFormations, 92);
        assert.equal(doc.reconciliation.alreadyReleased, 10);
        assert.equal(doc.reconciliation.bucketACount, 3);
        assert.equal(doc.reconciliation.bucketBCount, 21);
        assert.equal(doc.reconciliation.bucketCCount, 58);
    }

    // Verify B2 9 contract keys & delegation classification
    const expectedKeys = ['D2P-3', 'D2P-5', 'D2P-7', 'D2P-8', 'D-1', 'D-3', 'D-5', 'SP-01', 'EXT-07'];
    assert.deepEqual(proposal.contractKeys.map((k) => k.key), expectedKeys);
    for (const k of proposal.contractKeys) {
        assert.ok(['DELEGABLE_UNDER_EXISTING_CHARTER', 'REQUIRES_OWNER_DECISION'].includes(k.classification));
        assert.ok(proposalMd.includes(`\`${k.key}\``));
    }
    assert.equal(proposal.contractKeys.find((k) => k.key === 'D-5').affectedFormationIds.length, 0);

    // Verify B2 24 candidates match disk packages & readiness roster
    assert.equal(proposal.candidates.length, 24);
    assert.equal(proposal.reconciliation.totalEngineCastWitnesses, 72);
    const seenPropIds = new Set();
    for (const c of proposal.candidates) {
        assert.equal(seenPropIds.has(c.formationId), false);
        seenPropIds.add(c.formationId);
        const pkgRaw = fs.readFileSync(path.join(REPO_ROOT, c.candidatePackagePath), 'utf8').replaceAll('\r\n', '\n');
        const witRaw = fs.readFileSync(path.join(REPO_ROOT, c.witnessesFilePath), 'utf8').replaceAll('\r\n', '\n');
        const pkg = JSON.parse(pkgRaw);
        const wit = JSON.parse(witRaw);
        assert.equal(c.candidatePackageSha256, crypto.createHash('sha256').update(pkgRaw, 'utf8').digest('hex'));
        assert.equal(c.witnessesFileSha256, crypto.createHash('sha256').update(witRaw, 'utf8').digest('hex'));
        assert.equal(c.definitionId, pkg.definitionRef.definitionId);
        assert.equal(c.catalogPath, pkg.definitionRef.catalogPath);
        assert.equal(c.definitionDigestV1, pkg.definitionRef.definitionDigestV1);
        assert.equal(c.passageDigest, pkg.candidates[0].passageDigest);
        assert.equal(c.candidateDigest, digestOf(pkg.candidates[0]));
        assert.equal(c.unitId, pkg.candidates[0].unitId);
        assert.equal(c.witnessCounts.total, wit.witnesses.length);
        assert.equal(c.mechanismOwnerGateRequired, true);
        if (c.formationId !== 'dingfu-03') {
            assert.equal(c.canonicalContentDigest, null);
        } else {
            assert.equal(c.existingRegisteredV3ReleaseEntry.registeredV1ContentDigest, '04cdbb2649440892720b08fcdf54470faf98d643a3e374c98c6f1d11199a9293');
        }
    }
    for (const id of [...BUCKET_A_FORMATION_IDS, ...BUCKET_B_FORMATION_IDS]) {
        assert.equal(seenPropIds.has(id), true, `Proposal missing ${id}`);
    }

    // Verify B3 58-formation Bucket C partition with zero overlaps & zero omissions
    const invBucketCIds = new Set(inv.formations.filter((f) => f.eligibilityBucket === 'BUCKET_C').map((f) => f.canonicalId));
    assert.equal(invBucketCIds.size, 58);
    const expectedFamilyIds = [
        'missing_primary_corpus',
        'class_d_print_verification',
        'd7_temporal_gated',
        'multi_axis_or_d5_disputes',
        'deprecated_or_astronomically_unreachable',
    ];
    assert.deepEqual(closure.families.map((f) => f.familyId), expectedFamilyIds);
    const seenBucketC = new Set();
    let familySum = 0;
    for (const fam of closure.families) {
        assert.equal(fam.count, fam.formations.length);
        familySum += fam.count;
        for (const item of fam.formations) {
            assert.equal(seenBucketC.has(item.canonicalId), false, `Overlap in Bucket C: ${item.canonicalId}`);
            seenBucketC.add(item.canonicalId);
            assert.equal(invBucketCIds.has(item.canonicalId), true, `Unexpected non-Bucket C ID: ${item.canonicalId}`);
            assert.ok(closureMd.includes(`\`${item.canonicalId}\``), `closure README missing ${item.canonicalId}`);
        }
    }
    assert.equal(familySum, 58);
    assert.equal(seenBucketC.size, 58);
    assert.equal(closure.reconciliation.doubleCountCount, 0);
    assert.equal(closure.reconciliation.omissionCount, 0);

    // Verify targeted forensic audits (combo_57, combo_58 W1 shisi spans + combo_05/11/38)
    for (const id of ['combo_57', 'combo_58', 'combo_05', 'combo_11', 'combo_38']) {
        assert.ok(closure.targetedForensicAudits[id], `Missing forensic audit for ${id}`);
        assert.ok(closureMd.includes(`\`${id}\``));
    }
    const shisiASpan = fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt'), 'utf8')
        .replaceAll('\r\n', '\n').split('\n').slice(29, 34).join('\n');
    const shisiBSpan = fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt'), 'utf8')
        .replaceAll('\r\n', '\n').split('\n').slice(25, 30).join('\n');
    assert.equal(
        closure.targetedForensicAudits.combo_57.verbatimMingW1Evidence[0].spanLfSha256,
        crypto.createHash('sha256').update(shisiASpan, 'utf8').digest('hex'),
    );
    assert.equal(
        closure.targetedForensicAudits.combo_57.verbatimMingW1Evidence[1].spanLfSha256,
        crypto.createHash('sha256').update(shisiBSpan, 'utf8').digest('hex'),
    );
});

// ============================================================================
// 7. Bucket C 6-Category Reassessment & 5 Beyond-34 candidates-wave4/ Packages
// ============================================================================

test('Reassessment & Beyond-34 Wave-4: bucket-c-reassessment reconciles 58/58 across 6 categories and 5 candidates-wave4 packages verify digests, zero Han, zero personalPredictionHits, and ENGINE_CAST witnesses', () => {
    const compDir = path.join(REPO_ROOT, 'docs/engineering/release-preparation/formation-completion-2026-12');
    const inv = JSON.parse(fs.readFileSync(path.join(compDir, 'formation-master-inventory.v1.json'), 'utf8'));
    const closure = JSON.parse(fs.readFileSync(path.join(compDir, 'bucket-c-blocker-closure-plan/bucket-c-blocker-closure-plan.v1.json'), 'utf8'));
    const reassessPath = path.join(compDir, 'bucket-c-reassessment.v1.json');
    const reassessMdPath = path.join(compDir, 'BUCKET_C_REASSESSMENT.md');

    for (const filePath of [reassessPath, reassessMdPath]) {
        const raw = fs.readFileSync(filePath, 'utf8');
        assert.equal(raw.includes('\r'), false, `CRLF found in ${filePath}`);
        for (const [idx, line] of raw.split('\n').entries()) {
            assert.equal(/[ \t]+$/.test(line), false, `Trailing whitespace at ${filePath}:${idx + 1}`);
        }
    }

    const reassess = JSON.parse(fs.readFileSync(reassessPath, 'utf8'));
    const reassessMd = fs.readFileSync(reassessMdPath, 'utf8');
    assert.equal(reassess.schema, 'b3.bucket-c-reassessment/1');
    assert.equal(reassess.governance.publication, 'WITHHELD');
    assert.equal(reassess.governance.editorialRelease, 'WITHHELD');
    assert.equal(reassess.governance.interpretationAllowed, false);
    assert.equal(reassess.governance.sourceAuthentication, 'UNRESOLVED');
    assert.equal(reassess.governance.rights, 'UNRESOLVED');
    assert.equal(reassess.governance.claimedReleasedDelta, 0);
    assert.equal(reassess.governance.noNewTanBienTextPolicy, 'OD-SRC-TB-01');

    assert.equal(reassess.reconciliation.totalTrackedFormations, 92);
    assert.equal(reassess.reconciliation.alreadyReleased, 10);
    assert.equal(reassess.reconciliation.bucketACount, 3);
    assert.equal(reassess.reconciliation.bucketBCount, 21);
    assert.equal(reassess.reconciliation.bucketCCount, 58);
    assert.equal(reassess.reconciliation.reassessedCount, 58);
    assert.equal(reassess.reconciliation.doubleCountCount, 0);
    assert.equal(reassess.reconciliation.omissionCount, 0);

    const expectedCats = [
        'ACTIONABLE_WITH_COMMITTED_EVIDENCE',
        'REQUIRES_ADDITIONAL_IMPLEMENTATION',
        'REQUIRES_ADDITIONAL_DOMAIN_DECISIONS',
        'REQUIRES_TEMPORAL_AUTHORIZATION',
        'REQUIRES_EXTERNAL_PRIMARY_SOURCE_ACQUISITION',
        'GENUINELY_UNREACHABLE_OR_DEPRECATED',
    ];
    assert.deepEqual(reassess.categories.map((c) => c.category), expectedCats);
    assert.deepEqual(
        reassess.categories.find((c) => c.category === 'REQUIRES_TEMPORAL_AUTHORIZATION').formations.map((f) => f.canonicalId),
        ['combo_21', 'dingza-01', 'dingza-02', 'dingza-03', 'dingza-04', 'dingza-05', 'dingza-06', 'dingza-07', 'dingza-08'],
    );
    assert.deepEqual(
        reassess.categories.find((c) => c.category === 'GENUINELY_UNREACHABLE_OR_DEPRECATED').formations.map((f) => f.canonicalId),
        ['combo_31', 'combo_42', 'combo_51', 'combo_52', 'dinggui-27', 'dingfu-04', 'dingpin-07'],
    );

    // Bijective parity check against inventory & blocker closure plan
    const invBucketCIds = new Set(inv.formations.filter((f) => f.eligibilityBucket === 'BUCKET_C').map((f) => f.canonicalId));
    const closureFamilyMap = new Map();
    for (const fam of closure.families) {
        for (const item of fam.formations) closureFamilyMap.set(item.canonicalId, fam.familyId);
    }
    const seen = new Set();
    let totalCross = 0;
    for (const cat of reassess.categories) {
        assert.equal(cat.count, cat.formations.length);
        assert.ok(reassessMd.includes(`\`${cat.category}\``));
        totalCross += cat.count;
        for (const f of cat.formations) {
            assert.equal(seen.has(f.canonicalId), false, `Overlap in reassessment: ${f.canonicalId}`);
            seen.add(f.canonicalId);
            assert.equal(invBucketCIds.has(f.canonicalId), true);
            assert.equal(f.blockerClosureFamily, closureFamilyMap.get(f.canonicalId));
            assert.ok(reassessMd.includes(`\`${f.canonicalId}\``));
        }
    }
    assert.equal(totalCross, 58);
    assert.equal(seen.size, 58);
    assert.deepEqual(reassess.reconciliation.byBlockerClosureFamily, closure.reconciliation.byFamily);

    // Verify all 5 Beyond-34 candidates-wave4 packages
    const wave4Root = path.join(compDir, 'candidates-wave4');
    const expectedSlugs = [
        'khong-kiep-giap-menh',
        'kinh-da-giap-menh',
        'nhat-nguyet-dong-lam',
        'nhat-nguyet-tinh-minh',
        'that-sat-trieu-dau',
    ];
    assert.deepEqual(fs.readdirSync(wave4Root).sort(), expectedSlugs);
    const HAN_RE = /\p{Script=Han}/u;

    for (const slug of expectedSlugs) {
        const pkgPath = path.join(wave4Root, slug, 'candidate.authored.json');
        const witPath = path.join(wave4Root, slug, 'witnesses.engine-cast.json');
        for (const fp of [pkgPath, witPath]) {
            const raw = fs.readFileSync(fp, 'utf8');
            assert.equal(raw.includes('\r'), false, `CRLF in ${fp}`);
            for (const [idx, line] of raw.split('\n').entries()) {
                assert.equal(/[ \t]+$/.test(line), false, `Trailing whitespace at ${fp}:${idx + 1}`);
            }
        }
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        const wit = JSON.parse(fs.readFileSync(witPath, 'utf8'));
        assert.equal(pkg.publication, 'WITHHELD');
        assert.equal(pkg.reviewStatus, 'NOT_REVIEWED');
        assert.equal(pkg.interpretationAllowed, false);
        assert.equal(wit.publication, 'WITHHELD');
        assert.equal(wit.interpretationAllowed, false);

        for (const s of pkg.sources) {
            if (s.hashMethod === 'LF_SPAN_NO_TERMINAL_LF') {
                assert.equal(s.sourceAuthentication, 'UNRESOLVED');
                assert.equal(s.rights, 'UNRESOLVED');
            }
        }
        assert.deepEqual(verifySourceHashes(pkg), [], `${slug} source hash errors`);

        const def = ALL_CATALOG_DEFS.get(pkg.definitionRef.definitionId);
        assert.ok(def, `Missing catalog def for ${slug}`);
        assert.equal(pkg.definitionRef.definitionDigestV1, canonicalCatalogDigest(def));
        assert.equal(pkg.candidates[0].definitionDigestV1, canonicalCatalogDigest(def));

        // Zero Tân Biên sources for combo_57 (w1_shisi_A:30-34) & combo_58 (w1_shisi_B:26-30)
        if (pkg.definitionRef.formationId === 'combo_57') {
            assert.equal(pkg.sources.some((s) => s.path.includes('passages/')), false);
            assert.equal(pkg.sources[0].path, 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt');
            assert.equal(pkg.sources[0].startLine, 30);
            assert.equal(pkg.sources[0].endLine, 34);
        }
        if (pkg.definitionRef.formationId === 'combo_58') {
            assert.equal(pkg.sources.some((s) => s.path.includes('passages/')), false);
            assert.equal(pkg.sources[0].path, 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt');
            assert.equal(pkg.sources[0].startLine, 26);
            assert.equal(pkg.sources[0].endLine, 30);
        }

        const cand = pkg.candidates[0];
        assert.equal(cand.sentenceMap.length, 8);
        for (const sm of cand.sentenceMap) {
            assert.equal(digestOf(cand.editorial[sm.field]), sm.sha256, `${slug}.${sm.field} digest mismatch`);
            const text = Array.isArray(cand.editorial[sm.field]) ? cand.editorial[sm.field].join('\n') : String(cand.editorial[sm.field]);
            assert.equal(HAN_RE.test(text), false, `${slug}.${sm.field} leaked Han characters`);
            assert.deepEqual(personalPredictionHits(text), [], `${slug}.${sm.field} personalPredictionHits`);
        }

        // Real ENGINE_CAST witness verification against catalog condition AST
        assert.ok(wit.witnesses.some((w) => w.kind === 'POSITIVE'));
        assert.ok(wit.witnesses.some((w) => w.kind === 'NEAR_MISS'));
        assert.ok(wit.witnesses.some((w) => w.kind === 'NEGATIVE'));
        for (const w of wit.witnesses) {
            const { normalizedChart } = castLocalChart(w.birthInput);
            const prep = prepareFormationChart({ chart: normalizedChart, provenance: { kind: 'ENGINE_CAST' } });
            assert.equal(prep.valid, true);
            const rec = formationChartRecord(prep.handle);
            if (def.readings?.[0]?.condition) {
                const condRes = evaluateFormationTree(
                    def.readings[0].condition,
                    { chart: rec.chart, known: rec.known, markersKnown: rec.markersKnown === true },
                    {},
                );
                assert.equal(condRes.status, w.expectedMatch ? 'MATCH' : 'NO_MATCH', `${slug}:${w.witnessId}`);
            } else {
                const openRes = evaluateExtAstTree(def.condition, normalizedChart, {
                    d3AllTuHoaUnanimousActive: true,
                    d3TuHoaActive: true,
                });
                assert.equal(openRes.status, w.expectedMatch ? 'MATCH' : 'NO_MATCH', `${slug}:${w.witnessId}`);
                if (w.kind === 'POSITIVE' || w.kind === 'NEAR_MISS') {
                    assert.equal(evaluateExtAstTree(def.condition, normalizedChart, {}).status, 'UNRESOLVED', `${slug}:${w.witnessId} must fail closed under D-3`);
                }
            }
        }
    }
});
