/**
 * backend/test/anti3Wave25ControlledSynthesisCorrectness.test.mjs
 *
 * Wave 25 Cohort 3 (`[Anti3][Synthesis]`) — Workstream E (E01–E10) & Security Hardening:
 *   - E01–E06: 7 axes, 18 rules (`5 IMPLEMENTED / 8 PARTIAL / 5 BLOCKED_BY_GATE`), per-rule dispositions,
 *              strict exclusion of PARTIAL/BLOCKED rules from `eligibleSynthesisConclusions`,
 *              7-category audit, ZERO medical/mortality/fertility predictions.
 *   - E07–E08: Adversarial 6-tuple claim deduplication `(source, star, condition, anchor, profile, period)`
 *              & non-netting / zero scoring invariants.
 *   - Security Hardening: `evaluateControlledSynthesisRule` options validation BEFORE spread,
 *                         nested `birthInputOrChart` (`palaces`/`stars`/`lunar`/`input`) snapshot/descriptor guards,
 *                         `detectSpoofedFlags` array-index & depth traversal fixes.
 *   - E09–E10: Source-supported structural portions for the 8 PARTIAL rules + 5 BLOCKED rules kept blocked,
 *              and all 18 `#1001` discriminating witnesses + semantic discrepancy flags.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';

import {
    CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES,
    PARTIAL_AND_BLOCKED_REMAINING_GATES,
    WAVE23_D03_HANDOFF_PIN,
    WAVE24_EVIDENCE_1001_PIN,
    WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA,
    auditWave25ControlledSynthesisCorrectness,
    buildCanonicalSynthesisClaimIdentity,
    buildControlledSynthesisDiagnostic,
    deduplicateSynthesisClaims,
    evaluateControlledSynthesisAxes,
    evaluateControlledSynthesisRule,
    evaluateWave25ControlledSynthesisCorrectness,
    runWave25AdversarialClaimDedupChecks,
} from '../private/integrationHub/controlledSynthesisDiagnostic.js';

import {
    ARTIFACT_PATH,
    README_PATH,
    buildWave25ControlledSynthesisCorrectnessArtifact,
    checkLfAndPathHygiene,
} from '../../docs/engineering/research-wave25/controlled-synthesis-correctness/build-and-verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const ENGINE_PATH = path.resolve(__dirname, '../private/integrationHub/controlledSynthesisDiagnostic.js');
const HELPER_PATH = path.resolve(__dirname, '../private/integrationHub/controlledSynthesisWave25.js');
const W24_1001_PATH = path.resolve(REPO_ROOT, WAVE24_EVIDENCE_1001_PIN.handoffPath);

const W24_1001_DOC = JSON.parse(fs.readFileSync(W24_1001_PATH, 'utf8'));

describe('Wave 25 Workstream E (E01–E10) & Security Hardening — Controlled Synthesis Correctness', () => {
    describe('Static Hygiene, Line-Count Cap (<4500L), and Authority Locks', () => {
        it('enforces LF-only endings, zero local path leaks, and <4500L across all owned files', () => {
            const ownedFiles = [
                ENGINE_PATH,
                HELPER_PATH,
                __filename,
                ARTIFACT_PATH,
                README_PATH,
                path.resolve(REPO_ROOT, 'docs/engineering/research-wave25/controlled-synthesis-correctness/build-and-verify.mjs'),
            ];
            for (const f of ownedFiles) {
                const h = checkLfAndPathHygiene(f);
                assert.equal(h.passed, true, `Hygiene failed for ${path.basename(f)}: ${JSON.stringify(h)}`);
                assert.equal(h.under4500Lines, true, `${path.basename(f)} exceeded 4500L: ${h.lineCount}`);
            }
        });

        it('keeps D-2, D-3, D-4, D-5, and D-7 unactivated and pins #989 + #1001 packages', () => {
            assert.equal(WAVE23_D03_HANDOFF_PIN.packageSha256, '4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545');
            assert.equal(WAVE24_EVIDENCE_1001_PIN.packageSha256, W24_1001_DOC.packageSha256);

            const live = activeDecisions();
            assert.equal(live.has(DK.D2_STRUCT), false);
            assert.equal(live.has(DK.D2_DIGEST), false);
            assert.equal(live.has(DK.D2_UNIT), false);
            assert.equal(live.has(DK.D4_A), false);
            assert.equal(live.has('MDC-D4/1#D4-SYN'), false);
            assert.equal(live.has('MDC-D5/1#D5-VCD'), false);
            assert.equal(live.has(DK.D7_LN1), false);
        });
    });

    describe('E01–E06 — Per-Rule Dispositions, Strict Eligibility Exclusion, and 7-Category Audit', () => {
        it('reports 5 IMPLEMENTED / 8 PARTIAL / 5 BLOCKED_BY_GATE (0/18 activated) and excludes PARTIAL/BLOCKED from eligibleSynthesisConclusions', () => {
            const res = evaluateWave25ControlledSynthesisCorrectness(
                { year: 1990, month: 6, day: 15, hour: 8, gender: 1 },
                { v3Runtime: defaultV3Release }
            );
            assert.equal(res.ok, true);
            assert.equal(res.schema, WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA);
            assert.equal(res.publication, 'WITHHELD');
            assert.equal(res.editorialRelease, 'WITHHELD');
            assert.equal(res.interpretationAllowed, false);
            assert.equal(res.publicExposure, false);
            assert.equal(res.scoring, 'NONE');
            assert.equal(res.netting, false);
            assert.equal(res.winner, null);
            assert.equal(res.winnerProfileId, null);
            assert.equal(res.universalPrecedence, false);
            assert.equal(res.definiteFutureEventPredictionsAllowed, false);
            assert.equal(res.claimedActivatedCount, 0);

            assert.deepEqual(res.ruleImplementationStatusSummary, {
                IMPLEMENTED: 5,
                PARTIAL: 8,
                BLOCKED_BY_GATE: 5,
            });
            assert.deepEqual(res.dispositionCounts, {
                STRUCTURAL_INVARIANT_ELIGIBLE_INERT: 5,
                PARTIAL_STRUCTURAL_ONLY_WITHHELD: 8,
                BLOCKED_INELIGIBLE: 5,
            });
            assert.equal(res.eligibleSynthesisConclusionCount, 5);
            assert.equal(res.partialOrBlockedInEligibleCount, 0);
            assert.deepEqual(
                res.eligibleSynthesisConclusions.map((c) => c.ruleId),
                ['R-AX01-03', 'R-AX02-03', 'R-AX04-02', 'R-AX05-01', 'R-AX06-02']
            );
            assert.equal(res.conclusionCategoryAudit.partialOrBlockedNeverInEligible, true);
            assert.equal(res.conclusionCategoryAudit.categories7.length, 7);
            assert.equal(auditWave25ControlledSynthesisCorrectness(res).ok, true);
        });

        it('catches synthetic leakage of a PARTIAL or BLOCKED rule into eligibleSynthesisConclusions', () => {
            const valid = JSON.parse(JSON.stringify(
                evaluateWave25ControlledSynthesisCorrectness({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 })
            ));
            valid.eligibleSynthesisConclusions.push({
                ruleId: 'R-AX01-01',
                implementationStatus: 'PARTIAL',
                epistemicState: 'EVALUATED',
                publication: 'WITHHELD',
                interpretationAllowed: false,
            });
            const audit = auditWave25ControlledSynthesisCorrectness(valid);
            assert.equal(audit.ok, false);
            assert.ok(audit.violations.includes('PARTIAL_OR_BLOCKED_IN_ELIGIBLE:R-AX01-01'));
        });

        it('clears eligibleSynthesisConclusions on uncertain calendar or non-natal periodScope', () => {
            const unc = evaluateWave25ControlledSynthesisCorrectness({ year: 2117, month: 2, day: 1, hour: 10, gender: 1 });
            assert.equal(unc.ok, true);
            assert.equal(unc.eligibleSynthesisConclusionCount, 0);
            assert.equal(unc.dispositionCounts.BLOCKED_INELIGIBLE, 18);

            const nonNatal = evaluateWave25ControlledSynthesisCorrectness(
                { year: 1974, month: 1, day: 1, hour: 0, gender: 1 },
                { periodScope: 'LUU_NIEN' }
            );
            assert.equal(nonNatal.ok, true);
            assert.equal(nonNatal.eligibleSynthesisConclusionCount, 0);
            assert.equal(nonNatal.dispositionCounts.BLOCKED_INELIGIBLE, 18);
        });
    });

    describe('E07–E08 — Adversarial 6-Tuple Claim Deduplication & Non-Netting', () => {
        it('passes permutation invariance, display-form variants, source revisions, TPTC vs co-location, competing schools, and multi-period separation', () => {
            const dedupAudit = runWave25AdversarialClaimDedupChecks(
                buildCanonicalSynthesisClaimIdentity,
                deduplicateSynthesisClaims
            );
            assert.equal(dedupAudit.passed, true);
            assert.equal(dedupAudit.displayIdentityMatch, true);
            assert.equal(dedupAudit.permutationInvariant, true);
            assert.equal(dedupAudit.tptcNotCollapsedToCoLocation, true);
            assert.equal(dedupAudit.allDistinctVariantsPreserved, true);
        });
    });

    describe('Wave 24 Security P2 Hardening — Options Before Spread, Nested Chart Guards, Array/Depth Spoof Detection', () => {
        it('rejects null/primitive/Proxy/getter/non-enumerable spoof options in evaluateControlledSynthesisRule BEFORE spreading', () => {
            const validBirth = { year: 1974, month: 1, day: 1, hour: 0, gender: 1 };
            let trapCount = 0;
            let getterCount = 0;

            const proxyOpts = new Proxy({}, {
                get() { trapCount += 1; throw new Error('TRAP_GET'); },
                ownKeys() { trapCount += 1; throw new Error('TRAP_OWNKEYS'); },
                getOwnPropertyDescriptor() { trapCount += 1; throw new Error('TRAP_DESC'); },
            });
            const getterOpts = {};
            Object.defineProperty(getterOpts, 'axisFilter', {
                enumerable: true,
                get() { getterCount += 1; throw new Error('GETTER_FIRED'); },
            });
            const nonEnumSpoof = {};
            Object.defineProperty(nonEnumSpoof, 'publication', { value: 'RELEASED', enumerable: false });

            const arrayElementGetterOpts = { axisFilter: [] };
            Object.defineProperty(arrayElementGetterOpts.axisFilter, 0, {
                enumerable: true,
                get() { getterCount += 1; throw new Error('ARR_ELEM_GETTER'); },
            });

            const qcArrayGetterOpts = { queryContext: { conjunctiveMenhTptcStars: [] } };
            Object.defineProperty(qcArrayGetterOpts.queryContext.conjunctiveMenhTptcStars, 0, {
                enumerable: true,
                get() { getterCount += 1; throw new Error('QC_ARR_GETTER'); },
            });

            const cases = [
                evaluateControlledSynthesisRule('R-AX01-01', validBirth, null),
                evaluateControlledSynthesisRule('R-AX01-01', validBirth, 42),
                evaluateControlledSynthesisRule('R-AX01-01', validBirth, 'bad'),
                evaluateControlledSynthesisRule('R-AX01-01', validBirth, []),
                evaluateControlledSynthesisRule('R-AX01-01', validBirth, proxyOpts),
                evaluateControlledSynthesisRule('R-AX01-01', validBirth, getterOpts),
                evaluateControlledSynthesisRule('R-AX01-01', validBirth, nonEnumSpoof),
                evaluateControlledSynthesisRule('R-AX01-01', validBirth, arrayElementGetterOpts),
                evaluateControlledSynthesisRule('R-AX02-03', validBirth, qcArrayGetterOpts),
            ];

            for (const c of cases) {
                assert.equal(c.ok, false);
                assert.equal(c.status, 'REFUSED');
                assert.equal(c.publication, 'WITHHELD');
            }
            assert.equal(cases[6].reasonCode, 'SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED');
            assert.ok(cases[6].spoofedFlags.includes('publication'));
            assert.equal(trapCount, 0);
            assert.equal(getterCount, 0);
        });

        it('rejects nested Proxy/getter traps in pre-cast birthInputOrChart (palaces/stars/lunar/input) and array/deep spoof flags', () => {
            const baseChart = castLocalChart({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }).normalizedChart;
            let trapCount = 0;
            let getterCount = 0;

            const makeTrap = (t = {}) => new Proxy(t, {
                get() { trapCount += 1; throw new Error('NESTED_PROXY_GET'); },
                ownKeys() { trapCount += 1; throw new Error('NESTED_PROXY_OWNKEYS'); },
                getOwnPropertyDescriptor() { trapCount += 1; throw new Error('NESTED_PROXY_DESC'); },
            });

            const starGetterChart = structuredClone(baseChart);
            Object.defineProperty(starGetterChart.palaces[0].stars[0], 'starId', {
                enumerable: true,
                get() { getterCount += 1; throw new Error('STAR_ID_GETTER'); },
            });

            const palaceProxyChart = structuredClone(baseChart);
            palaceProxyChart.palaces[3] = makeTrap(palaceProxyChart.palaces[3]);

            const lunarGetterChart = structuredClone(baseChart);
            Object.defineProperty(lunarGetterChart.lunar, 'canIndex', {
                enumerable: true,
                get() { getterCount += 1; throw new Error('LUNAR_GETTER'); },
            });

            const inputProxyChart = structuredClone(baseChart);
            inputProxyChart.input = makeTrap({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 });

            // Sparse array + array-index getter + deep spoof flag (> depth 6)
            const arrIndexGetterInput = { year: 1974, month: 1, day: 1, hour: 0, gender: 1 };
            const sparse = [];
            sparse[5000] = 'x';
            Object.defineProperty(sparse, 0, {
                enumerable: true,
                get() { getterCount += 1; throw new Error('SPARSE_IDX_GETTER'); },
            });
            arrIndexGetterInput.extra = sparse;

            const deepSpoofInput = {
                year: 1974, month: 1, day: 1, hour: 0, gender: 1,
                l1: { l2: { l3: { l4: { l5: { l6: { l7: { l8: { d2Adopted: true } } } } } } } },
            };

            const namedArraySpoof = { year: 1974, month: 1, day: 1, hour: 0, gender: 1, arr: ['a'] };
            namedArraySpoof.arr.winnerProfileId = 'BAC_PHAI';

            for (const bad of [starGetterChart, palaceProxyChart, lunarGetterChart, inputProxyChart, arrIndexGetterInput]) {
                const a = evaluateControlledSynthesisAxes(bad);
                const r = evaluateControlledSynthesisRule('R-AX01-01', bad);
                const d = buildControlledSynthesisDiagnostic(bad);
                const w = evaluateWave25ControlledSynthesisCorrectness(bad);
                for (const res of [a, r, d, w]) {
                    assert.equal(res.ok, false);
                    assert.equal(res.status, 'REFUSED');
                    assert.equal(res.publication, 'WITHHELD');
                }
            }

            const deepSpoofRes = evaluateControlledSynthesisAxes(deepSpoofInput);
            assert.equal(deepSpoofRes.ok, false);
            assert.equal(deepSpoofRes.reasonCode, 'SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED');
            assert.ok(deepSpoofRes.spoofedFlags.includes('d2Adopted'));

            const namedArrSpoofRes = evaluateControlledSynthesisAxes(namedArraySpoof);
            assert.equal(namedArrSpoofRes.ok, false);
            assert.equal(namedArrSpoofRes.reasonCode, 'SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED');
            assert.ok(namedArrSpoofRes.spoofedFlags.includes('winnerProfileId'));

            // Array element getter inside deduplicateSynthesisClaims fails closed
            const claimArrWithGetter = [];
            Object.defineProperty(claimArrWithGetter, 0, {
                enumerable: true,
                get() { getterCount += 1; throw new Error('CLAIM_ARR_GETTER'); },
            });
            assert.throws(() => deduplicateSynthesisClaims(claimArrWithGetter), TypeError);

            assert.equal(trapCount, 0);
            assert.equal(getterCount, 0);
        });
    });

    describe('E09 — Source-Supported Structural Additions for 8 PARTIAL Rules & 5 BLOCKED Rules Locked', () => {
        it('evaluates source-supported structural additions across all 8 PARTIAL rules while preserving remaining gates and keeping 5 BLOCKED rules blocked', () => {
            const res = evaluateWave25ControlledSynthesisCorrectness({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 });
            const partialIds = ['R-AX01-01', 'R-AX01-02', 'R-AX02-01', 'R-AX02-02', 'R-AX03-01', 'R-AX04-01', 'R-AX05-02', 'R-AX07-01'];
            const blockedIds = ['R-AX03-02', 'R-AX03-03', 'R-AX06-01', 'R-AX07-02', 'R-AX07-03'];

            for (const rid of partialIds) {
                const pe = res.partialStructuralEvaluationsById[rid];
                assert.ok(pe && pe.evaluated === true, `Missing partial evaluation for ${rid}`);
                assert.ok(pe.structuralAdditions && typeof pe.structuralAdditions === 'object');
                assert.deepEqual(pe.remainingGates, PARTIAL_AND_BLOCKED_REMAINING_GATES[rid]);
                assert.equal(res.ruleDispositionsById[rid].eligibleAsSynthesisConclusion, false);
            }

            // Specific partial additions checks
            assert.equal(typeof res.partialStructuralEvaluationsById['R-AX01-01'].structuralAdditions.tuanAtMenh, 'boolean');
            assert.equal(res.partialStructuralEvaluationsById['R-AX03-01'].structuralAdditions.dienTrachInPhucDucTptc, false);
            assert.equal(res.partialStructuralEvaluationsById['R-AX07-01'].structuralAdditions.medicalDiagnosisAllowed, false);
            assert.equal(res.partialStructuralEvaluationsById['R-AX07-01'].structuralAdditions.mortalityPredictionAllowed, false);
            assert.equal(res.partialStructuralEvaluationsById['R-AX07-01'].structuralAdditions.fertilityPredictionAllowed, false);

            // R-AX04-01 qua_tu isolation-benefic coexistence on 1985-06-15 h=8 female
            const w85 = evaluateWave25ControlledSynthesisCorrectness({ year: 1985, month: 6, day: 15, hour: 8, gender: -1 });
            assert.ok(w85.partialStructuralEvaluationsById['R-AX04-01'].structuralAdditions.tuTucIsolationAndVoidMarkers.includes('qua_tu'));
            assert.ok(w85.partialStructuralEvaluationsById['R-AX04-01'].structuralAdditions.tuTucAuspiciousCoexistence.length > 0);

            for (const bid of blockedIds) {
                const disp = res.ruleDispositionsById[bid];
                assert.equal(disp.implementationStatus, 'BLOCKED_BY_GATE');
                assert.equal(disp.executableDisposition, 'BLOCKED_INELIGIBLE');
                assert.equal(disp.eligibleAsSynthesisConclusion, false);
                assert.equal(res.partialStructuralEvaluationsById[bid], undefined);
            }
        });
    });

    describe('E10 — #1001 Discriminating Witnesses (18/18) & Semantic Discrepancy Audit', () => {
        const w1001Rules = W24_1001_DOC.workstreamD06_D08_sevenAxis18RuleSynthesisAudit.naturalGroupings3.flatMap(
            (g) => g.axes.flatMap((ax) => ax.auditedRules.map((r) => ({ axisId: ax.axisId, rule: r })))
        );

        it('verifies #1001 supplies all 18 rule-bound discriminating witnesses across 7 axes', () => {
            assert.equal(w1001Rules.length, 18);
        });

        for (const { axisId, rule } of w1001Rules) {
            it(`verifies #1001 witness ${rule.discriminatingWitness.witnessId} (${axisId} / ${rule.ruleId})`, () => {
                const dw = rule.discriminatingWitness;
                const inp = {
                    year: dw.snapshot.input.year,
                    month: dw.snapshot.input.month,
                    day: dw.snapshot.input.day,
                    hour: dw.snapshot.input.hour,
                    gender: dw.snapshot.input.gender,
                };
                const cast = castLocalChart(inp).normalizedChart;
                const menh = cast.palaces.find((p) => p.functionId === 'menh');
                const than = cast.palaces.find((p) => p.isThan);

                assert.equal(menh.branchId, dw.snapshot.menh.branchId);
                assert.deepEqual(menh.stars.filter((s) => s.list === 'major').map((s) => s.starId), dw.snapshot.menh.majorStarIds);
                assert.equal(than.functionId, dw.snapshot.than.functionId);
                assert.equal(than.branchId, dw.snapshot.than.branchId);

                const ruleRes = evaluateControlledSynthesisRule(rule.ruleId, inp);
                assert.equal(ruleRes.ok, true);
                assert.equal(ruleRes.evaluation.contractConclusionCategory, rule.conclusionCategory);
                assert.ok(CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES.includes(ruleRes.evaluation.conclusionCategory));

                const w25 = evaluateWave25ControlledSynthesisCorrectness(inp);
                assert.equal(w25.ok, true);
                assert.equal(w25.partialOrBlockedInEligibleCount, 0);
            });
        }

        it('matches deterministic Wave 25 audit artifact on disk', () => {
            const built = buildWave25ControlledSynthesisCorrectnessArtifact();
            assert.equal(built.passed, true);
            assert.equal(built.sectionE10_wave24Witnesses1001AndDiscrepancies.flaggedSemanticDiscrepanciesCount, 5);
            const onDisk = JSON.parse(fs.readFileSync(ARTIFACT_PATH, 'utf8'));
            assert.deepEqual(built, onDisk);
        });
    });
});
