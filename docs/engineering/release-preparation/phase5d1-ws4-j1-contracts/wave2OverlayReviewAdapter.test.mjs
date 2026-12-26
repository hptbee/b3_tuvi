// Offline, read-only regression & tamper suite for the Wave 2 F5+F5-S1 overlay review adapter.
// Strictly INERT / WITHHELD: verifies separate overlay pins, non-mutation of frozen files,
// all 6 live ENGINE_CAST witnesses from ws2-wave2-f5-s1-review.v1.json, WeakSet bundle capability,
// downgrade-only calendar certainty, reviewReportRef & path containment, Part 3 non-promotion guard,
// and fail-closed tamper controls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
    WAVE2_OVERLAY_REVIEW_SCHEMA,
    WAVE2_OVERLAY_PINS_SCHEMA,
    OVERLAY_PINS_REL_PATH,
    FROZEN_SUCCESSORS_REL_PATH,
    BASELINE_PINS_REL_PATH,
    loadWave2OverlayReviewedPins,
    loadWave2F5S1OverlayReview,
    assertF5S1NonPromotionGuard,
    evaluateWave2F5S1Witness,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/wave2OverlayReviewAdapter.js';
import { canonicalDigest, INVENTORY_PATH } from '../../../../backend/src/knowledge/semantics/interpretationV3/wave2Reconciliation.js';
import { loadMigrationInputs } from '../../../../backend/src/knowledge/semantics/interpretationV3/migration.js';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '../../../..');
const ADAPTER_ABS = path.join(ROOT, 'backend/src/knowledge/semantics/interpretationV3/wave2OverlayReviewAdapter.js');
const PINS_ABS = path.join(ROOT, OVERLAY_PINS_REL_PATH);
const WS2_REVIEW_REL = 'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/ws2-wave2-f5-s1-review.v1.json';

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');
const readFileSha = (rel) => sha256Lf(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

const FROZEN_FILES = Object.freeze([
    FROZEN_SUCCESSORS_REL_PATH,
    BASELINE_PINS_REL_PATH,
    'backend/src/knowledge/semantics/interpretationV3/wave2Reconciliation.js',
    INVENTORY_PATH,
    'docs/knowledge/research/contextual-stars-v2/SPECS.json',
    'docs/knowledge/research/v3-domain-rulings-p1/node-origins.json',
    'docs/knowledge/research/v3-domain-rulings-p1/migration-register.json',
    'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
    'docs/knowledge/research/v3-domain-rulings-p1/relations.json',
    'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
]);

const hashesBefore = Object.fromEntries(FROZEN_FILES.map((rel) => [rel, readFileSha(rel)]));

const EXPECTED_WITNESS_CONTRACTS = Object.freeze({
    'W-F5S1-NEG-SEX-PARITY': { frozen: 'UNRESOLVED', f5s1: 'DOES_NOT_APPLY', gender: -1, tuViInMenh: true },
    'W-F5S1-NEG-MALE-HOST-ABSENT': { frozen: 'DOES_NOT_APPLY', f5s1: 'DOES_NOT_APPLY', gender: 1, tuViInMenh: false },
    'W-F5S1-UNR-MALE-PARITY-TWIN': { frozen: 'UNRESOLVED', f5s1: 'UNRESOLVED', gender: 1, tuViInMenh: true },
    'W-F5S1-UNR-NOW-CANDIDATE-POS-MAL-SAT': { frozen: 'UNRESOLVED', f5s1: 'UNRESOLVED', gender: 1, tuViInMenh: true },
    'W-F5S1-UNR-NOW-CANDIDATE-POS-THAT-SAT-PHA-QUAN': { frozen: 'UNRESOLVED', f5s1: 'UNRESOLVED', gender: 1, tuViInMenh: true },
    'W-F5S1-UNR-NOW-FUTURE-NEG-ZERO-SAT': { frozen: 'UNRESOLVED', f5s1: 'UNRESOLVED', gender: 1, tuViInMenh: true },
});

test('LF hygiene: adapter, separate overlay pins file, and test suite use LF-only endings', () => {
    for (const abs of [ADAPTER_ABS, PINS_ABS, __filename]) {
        const buf = fs.readFileSync(abs);
        assert.equal(buf.includes(0x0d), false, `${path.basename(abs)} must be LF-only`);
        assert.equal(buf.at(-1), 0x0a, `${path.basename(abs)} must end with LF`);
    }
});

test('exact pin verification: F5+F5-S1 matches unmerged baseline conventions and reviewed overlay pins without touching frozen files', () => {
    const pinsDoc = loadWave2OverlayReviewedPins(ROOT);
    assert.equal(pinsDoc.schema, WAVE2_OVERLAY_PINS_SCHEMA);
    assert.equal(pinsDoc.status, 'INERT');
    assert.equal(pinsDoc.publication, 'WITHHELD');
    assert.equal(pinsDoc.editorialRelease, 'WITHHELD');
    assert.equal(pinsDoc.claimedReleasedDelta, 0);
    assert.equal(
        pinsDoc.unmergedBaselineRegistries.conventions,
        '1faf4a7a2c9ff08199e21a80ac15e3f1a1464377ce1dc87315158dc3484f85e2',
    );
    assert.equal(
        pinsDoc.overlays['F5-S1'].overlayPins.unit,
        'dfbee38ea78c8d9e57f215210911834c5ae80f7b8dea63437a399836b820857b',
    );
    assert.equal(
        pinsDoc.overlays['F5-S1'].overlayPins.register,
        '5bccd2229fcc194bc77c223635c47931a22e4a1d3f2e17b3d180aef634fd5ac3',
    );

    const inputs = loadMigrationInputs(ROOT);
    const snapshotBefore = canonicalDigest(inputs.documents);
    const bundle = loadWave2F5S1OverlayReview(ROOT, { inputs });
    const snapshotAfter = canonicalDigest(inputs.documents);

    assert.equal(bundle.schema, WAVE2_OVERLAY_REVIEW_SCHEMA);
    assert.equal(bundle.pinsVerified, true);
    assert.equal(bundle.reviewReportVerified, true);
    assert.equal(bundle.activationAuthorized, false);
    assert.equal(bundle.claimedReleasedDelta, 0);
    assert.equal(bundle.frozenInputsUnchanged, true);
    assert.equal(snapshotAfter, snapshotBefore, 'frozen in-memory migration inputs must never be mutated');
    assert.equal(bundle.unmergedBaselineRegistries.conventions, '1faf4a7a2c9ff08199e21a80ac15e3f1a1464377ce1dc87315158dc3484f85e2');
    assert.equal(bundle.overlayPins.unit, 'dfbee38ea78c8d9e57f215210911834c5ae80f7b8dea63437a399836b820857b');
    assert.equal(bundle.overlayPins.register, '5bccd2229fcc194bc77c223635c47931a22e4a1d3f2e17b3d180aef634fd5ac3');
    assert.equal(bundle.baselinePins.unit, 'b1dd486bb7e194b66b3d3e870e42eb6bf58ed63da659d915692a8ca0d3aab341');
    assert.equal(bundle.baselinePins.register, '981a21afb0c4e905de4f0eeb98b24531c758bc2d13fea6511f8451098381d912');
    assert.equal(bundle.compileSummary.compiled, true);
    assert.equal(bundle.compileSummary.baselinePinMismatchOnly, true);
    assert.equal(bundle.compileSummary.overlayStructureValid, true);
    assert.ok(Object.isFrozen(bundle) && Object.isFrozen(bundle.nonPromotionGuard));

    // Confirm all 10 frozen files on disk are byte-identical.
    for (const rel of FROZEN_FILES) {
        assert.equal(readFileSha(rel), hashesBefore[rel], `Frozen file must stay untouched: ${rel}`);
    }
});

test('isolation: wave2OverlayReviewAdapter.js is not imported by public routes or backend/src, and imports no authority modules', () => {
    const srcDir = path.join(ROOT, 'backend/src');
    const importers = [];
    const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const abs = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(abs);
            else if (/\.(js|mjs|cjs)$/.test(entry.name) && abs !== ADAPTER_ABS) {
                const text = fs.readFileSync(abs, 'utf8');
                if (/wave2OverlayReviewAdapter|wave2-overlay-reviewed-pins/.test(text)) {
                    importers.push(path.relative(ROOT, abs).replaceAll('\\', '/'));
                }
            }
        }
    };
    walk(srcDir);
    assert.deepEqual(importers, [], 'Adapter and overlay pins must not be imported by backend/src production modules');

    const adapterText = fs.readFileSync(ADAPTER_ABS, 'utf8');
    assert.equal(
        /domainContracts|autonomousAuthority|attestation|starReleaseGates|aiReleasePolicy|v3Policy/.test(adapterText),
        false,
        'Adapter must not reference authority or release-policy modules',
    );
});

test('all 6 live ENGINE_CAST witnesses from ws2-wave2-f5-s1-review.v1.json evaluate cleanly with parity twin and downgrade-only calendar certainty', () => {
    const bundle = loadWave2F5S1OverlayReview(ROOT);
    const ws2 = JSON.parse(fs.readFileSync(path.join(ROOT, WS2_REVIEW_REL), 'utf8'));
    assert.equal(ws2.witnesses.length, 6);
    assert.deepEqual(
        ws2.witnesses.map((w) => w.id).sort(),
        Object.keys(EXPECTED_WITNESS_CONTRACTS).sort(),
    );

    const resultsById = new Map();
    for (const w of ws2.witnesses) {
        const contract = EXPECTED_WITNESS_CONTRACTS[w.id];
        const evaluated = evaluateWave2F5S1Witness(w.cast, bundle);
        assert.equal(evaluated.calendarCertainty, 'COMPUTED', w.id);
        assert.equal(evaluated.frozenCore, contract.frozen, `${w.id}:frozen`);
        assert.equal(evaluated.f5s1Core, contract.f5s1, `${w.id}:f5s1`);
        assert.equal(evaluated.frozenCore, w.expectedFrozenCore, `${w.id}:ws2-frozen`);
        assert.equal(evaluated.f5s1Core, w.expectedF5S1Core, `${w.id}:ws2-f5s1`);
        assert.deepEqual(evaluated.observed, w.observed, `${w.id}:observed`);
        assert.equal(evaluated.observed.tuViInMenh, contract.tuViInMenh, `${w.id}:tuViInMenh`);
        assert.equal(evaluated.nonPromotionGuard.stillBlocked, true, `${w.id}:stillBlocked`);
        assert.equal(evaluated.nonPromotionGuard.editorialRelease, 'WITHHELD', `${w.id}:withheld`);

        if (w.id === 'W-F5S1-UNR-NOW-CANDIDATE-POS-MAL-SAT') {
            assert.ok(evaluated.tptcFourSat.length >= 2, 'Candidate A must have >= 2 four-sat in TPTC');
        }
        if (w.id === 'W-F5S1-UNR-NOW-CANDIDATE-POS-THAT-SAT-PHA-QUAN') {
            assert.ok(evaluated.observed.menhMajors.includes('that_sat'));
            assert.ok(evaluated.tptcSixSat.length >= 2, 'Candidate B must have >= 2 six-sat in TPTC');
        }
        if (w.id === 'W-F5S1-UNR-NOW-FUTURE-NEG-ZERO-SAT') {
            assert.equal(evaluated.tptcSixSat.length, 0, 'Future negative control must have 0 six-sat in TPTC');
        }
        resultsById.set(w.id, evaluated);
    }

    // Female vs male parity twin: identical birth instant & chart facts, opposite F5+F5-S1 core outcome.
    const femaleTwin = resultsById.get('W-F5S1-NEG-SEX-PARITY');
    const maleTwin = resultsById.get('W-F5S1-UNR-MALE-PARITY-TWIN');
    assert.deepEqual(femaleTwin.observed, maleTwin.observed);
    assert.equal(femaleTwin.frozenCore, 'UNRESOLVED');
    assert.equal(femaleTwin.f5s1Core, 'DOES_NOT_APPLY');
    assert.equal(maleTwin.frozenCore, 'UNRESOLVED');
    assert.equal(maleTwin.f5s1Core, 'UNRESOLVED');

    // Downgrading a COMPUTED date to BOUNDARY_UNCERTAIN fails closed to NOT_EVALUABLE.
    const downgraded = evaluateWave2F5S1Witness(
        ws2.witnesses[0].cast,
        bundle,
        { calendarCertainty: 'BOUNDARY_UNCERTAIN' },
    );
    assert.equal(downgraded.calendarCertainty, 'BOUNDARY_UNCERTAIN');
    assert.equal(downgraded.frozenCore, 'NOT_EVALUABLE');
    assert.equal(downgraded.f5s1Core, 'NOT_EVALUABLE');

    // F-03: Attempting to UPGRADE a genuinely BOUNDARY_UNCERTAIN birth date (1967-07-07 h12 m)
    // to COMPUTED via options.calendarCertainty MUST fail closed and stay NOT_EVALUABLE.
    const realUncertainCast = { year: 1967, month: 7, day: 7, hour: 12, gender: 1 };
    const upgradedAttempt = evaluateWave2F5S1Witness(
        realUncertainCast,
        bundle,
        { calendarCertainty: 'COMPUTED' },
    );
    assert.equal(upgradedAttempt.calendarCertainty, 'BOUNDARY_UNCERTAIN');
    assert.equal(upgradedAttempt.frozenCore, 'NOT_EVALUABLE');
    assert.equal(upgradedAttempt.f5s1Core, 'NOT_EVALUABLE');
});

test('F-02 & Part 3 Non-Promotion Guard: forged bundles (even swapping patchedUnit.condition to drop RU.ERSHA) and promotion attempts fail closed', () => {
    const bundle = loadWave2F5S1OverlayReview(ROOT);
    const guard = bundle.nonPromotionGuard;
    assert.equal(guard.candidateId, 'CSI-v1-tu_vi-menh-17');
    assert.equal(guard.disposition, 'BLOCKED');
    assert.equal(guard.migrationDisposition, 'BLOCKED_SOURCE_OR_DOMAIN');
    assert.deepEqual(guard.requiredBlockers, ['SPEC_ONLY_NOT_EVALUABLE']);
    assert.equal(guard.inProfile, false);
    assert.equal(guard.stillBlocked, true);
    assert.equal(guard.editorialRelease, 'WITHHELD');
    assert.equal(guard.claimedReleasedDelta, 0);
    assert.equal(guard.activationAuthorized, false);
    assert.ok(guard.openDisputes.includes('DSP-10'));
    assert.ok(guard.openOperands.includes('RU.ERSHA'));
    assert.equal(guard.ershaNodePath, '$.items[2]');

    const baseArgs = () => ({
        candidateId: bundle.candidateId,
        patchedRow: structuredClone(bundle.patchedRow),
        patchedOrigin: structuredClone(bundle.patchedOrigin),
        compiledUnit: structuredClone(bundle.patchedUnit),
        compiledBlockers: [...bundle.compileSummary.blockers],
        pinsDoc: loadWave2OverlayReviewedPins(ROOT),
    });

    const cases = [
        ['inProfile=true', (a) => { a.patchedRow.inProfile = true; }, /IN_PROFILE_MUST_STAY_FALSE/],
        ['drop DSP-10', (a) => { a.patchedRow.disputes = ['DSP-58']; }, /DSP_10_MUST_STAY_OPEN/],
        ['drop RU.ERSHA register', (a) => { a.patchedRow.conventions = []; }, /RU_ERSHA_REGISTER_MUST_STAY_OPEN/],
        ['drop RU.ERSHA node', (a) => { a.patchedOrigin.nodes[3].conventions = []; }, /RU_ERSHA_NODE_MUST_STAY_OPEN/],
        ['drop SPEC_ONLY blocker', (a) => { a.compiledBlockers = []; }, /SPEC_ONLY_BLOCKER_MISSING/],
        ['unblock migration disposition', (a) => { a.compiledUnit.provenance.migration.disposition = 'MIGRATED_UNRESOLVED'; }, /MIGRATION_DISPOSITION_NOT_BLOCKED/],
        ['promote editorialRelease', (a) => { a.compiledUnit.status.editorialRelease.state = 'RELEASED'; }, /EDITORIAL_RELEASE_NOT_WITHHELD/],
        ['promote sourceFidelity', (a) => { a.compiledUnit.status.sourceFidelity = 'VERIFIED'; }, /STATUS_PROMOTION_FORBIDDEN/],
        ['drop unit DSP-10', (a) => { a.compiledUnit.disputes = []; }, /UNIT_DSP_10_MISSING/],
        ['claimedReleasedDelta=1', (a) => { a.pinsDoc = { ...a.pinsDoc, claimedReleasedDelta: 1 }; }, /OVERLAY_GOVERNANCE_LOCK_BROKEN/],
    ];
    for (const [label, mutate, pattern] of cases) {
        const args = baseArgs();
        mutate(args);
        assert.throws(() => assertF5S1NonPromotionGuard(args), pattern, label);
    }

    // F-02: Forged plain-object bundle copying schema, pinsVerified, and nonPromotionGuard while
    // swapping patchedUnit.condition (dropping RU.ERSHA so it would return APPLIES) MUST fail closed.
    const forgedDropErsha = structuredClone(bundle);
    forgedDropErsha.patchedUnit.condition = {
        op: 'and',
        items: [
            { op: 'native_sex', sex: 'male' },
            { op: 'star_present', target: 'menh', starId: 'tu_vi' },
        ],
    };
    assert.throws(
        () => evaluateWave2F5S1Witness({ year: 1970, month: 1, day: 19, hour: 19, gender: 1 }, forgedDropErsha),
        /OVERLAY_UNVERIFIED_BUNDLE/,
    );

    // Even a shallow copy with unchanged fields is rejected by WeakSet capability tracking.
    const shallowCopy = { ...bundle };
    assert.throws(
        () => evaluateWave2F5S1Witness({ year: 1970, month: 1, day: 19, hour: 19, gender: -1 }, shallowCopy),
        /OVERLAY_UNVERIFIED_BUNDLE/,
    );
});

test('F-04 & tamper negative controls: pins digest, predecessor keys, reviewReportRef, path traversal, copyOf.path, merged local conventions, and frozen predecessors all fail closed', () => {
    const basePins = JSON.parse(fs.readFileSync(PINS_ABS, 'utf8'));
    const reseal = (doc) => {
        const { pinsDigest: _ignored, ...body } = doc;
        return { ...body, pinsDigest: canonicalDigest(body) };
    };

    // 1. Tampered pinsDigest without resealing.
    const badDigestPins = structuredClone(basePins);
    badDigestPins.overlays['F5-S1'].overlayPins.unit = '0'.repeat(64);
    assert.throws(() => loadWave2OverlayReviewedPins(ROOT, { pinsDoc: badDigestPins }), /OVERLAY_PINS_DIGEST_MISMATCH/);

    // 2. Resealed pins with wrong overlay unit pin.
    const wrongUnitPin = structuredClone(basePins);
    wrongUnitPin.overlays['F5-S1'].overlayPins.unit = 'a'.repeat(64);
    assert.throws(() => loadWave2F5S1OverlayReview(ROOT, { pinsDoc: reseal(wrongUnitPin) }), /OVERLAY_UNIT_PIN_MISMATCH/);

    // 3. Resealed pins with wrong overlay register pin.
    const wrongRegPin = structuredClone(basePins);
    wrongRegPin.overlays['F5-S1'].overlayPins.register = 'b'.repeat(64);
    assert.throws(() => loadWave2F5S1OverlayReview(ROOT, { pinsDoc: reseal(wrongRegPin) }), /OVERLAY_REGISTER_PIN_MISMATCH/);

    // 4. Resealed pins with wrong unmerged conventions pin.
    const wrongConvPin = structuredClone(basePins);
    wrongConvPin.unmergedBaselineRegistries.conventions = 'c'.repeat(64);
    assert.throws(() => loadWave2F5S1OverlayReview(ROOT, { pinsDoc: reseal(wrongConvPin) }), /OVERLAY_CONVENTIONS_PIN_MISMATCH/);

    // 5. Merging conventions.local.json into in-memory inputs MUST fail unmerged conventions pin check.
    const inputsWithLocal = loadMigrationInputs(ROOT);
    const localConv = JSON.parse(fs.readFileSync(
        path.join(ROOT, 'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/conventions.local.json'),
        'utf8',
    ));
    inputsWithLocal.documents.conventions = {
        ...inputsWithLocal.documents.conventions,
        conventions: [...inputsWithLocal.documents.conventions.conventions, ...localConv.conventions],
    };
    assert.throws(() => loadWave2F5S1OverlayReview(ROOT, { inputs: inputsWithLocal }), /OVERLAY_CONVENTIONS_PIN_MISMATCH/);

    // 6. Governance lock tampering (even resealed) fails closed.
    const activePins = structuredClone(basePins);
    activePins.status = 'ACTIVE';
    assert.throws(() => loadWave2OverlayReviewedPins(ROOT, { pinsDoc: reseal(activePins) }), /OVERLAY_GOVERNANCE_LOCK_BROKEN/);

    // 7. F-04: Missing required frozenPredecessors key (even resealed) fails closed.
    const droppedPredPins = structuredClone(basePins);
    delete droppedPredPins.frozenPredecessors.wave2Reconciliation;
    assert.throws(
        () => loadWave2OverlayReviewedPins(ROOT, { pinsDoc: reseal(droppedPredPins) }),
        /OVERLAY_PINS_INVALID:PREDECESSOR_KEYS/,
    );

    // 8. F-04: Path traversal in frozenPredecessors or reviewReportRef fails closed.
    const traversalPins = structuredClone(basePins);
    traversalPins.overlays['F5-S1'].reviewReportRef.path = '../escape/ws2.json';
    assert.throws(
        () => loadWave2F5S1OverlayReview(ROOT, { pinsDoc: reseal(traversalPins) }),
        /OVERLAY_PATH_TRAVERSAL_FORBIDDEN:reviewReportRef/,
    );

    // 9. F-04: Tampered reviewReportRef file on disk fails closed.
    const reviewAbs = path.resolve(ROOT, basePins.overlays['F5-S1'].reviewReportRef.path);
    assert.throws(
        () => loadWave2F5S1OverlayReview(ROOT, {
            readFile: (abs) => {
                const text = fs.readFileSync(abs, 'utf8');
                return path.resolve(abs) === reviewAbs ? `${text}\n` : text;
            },
        }),
        /OVERLAY_REVIEW_REPORT_TAMPERED/,
    );

    // 10. Tampering with any frozen predecessor file on disk fails closed.
    for (const key of ['wave2OverlaySuccessors', 'reviewedRegistryPins', 'wave2Reconciliation', 'specs', 'derivedJuan2']) {
        const targetAbs = path.resolve(ROOT, basePins.frozenPredecessors[key].path);
        assert.throws(
            () => loadWave2F5S1OverlayReview(ROOT, {
                readFile: (abs) => {
                    const text = fs.readFileSync(abs, 'utf8');
                    return path.resolve(abs) === targetAbs ? `${text}\n` : text;
                },
            }),
            new RegExp(`OVERLAY_PREDECESSOR_TAMPERED:${key}`),
            `Tampering frozen predecessor ${key} must fail closed`,
        );
    }

    // 11. Forged successor claiming reviewState != PROPOSED_NOT_REVIEWED fails closed.
    const succDoc = JSON.parse(fs.readFileSync(path.join(ROOT, FROZEN_SUCCESSORS_REL_PATH), 'utf8'));
    const { successorDigest: _sd, ...succBody } = succDoc.successors[0];
    const forgedSucc = structuredClone(succBody);
    forgedSucc.reviewState = 'AI_EDITORIAL_VERIFIED';
    forgedSucc.review = { registeredReviewer: 'gemini-4-carbon-high', boundDigest: '1'.repeat(64) };
    const forgedSuccWithDigest = { ...forgedSucc, successorDigest: canonicalDigest(forgedSucc) };
    const repinnedForForged = structuredClone(basePins);
    repinnedForForged.overlays['F5-S1'].successorDigest = forgedSuccWithDigest.successorDigest;
    assert.throws(
        () => loadWave2F5S1OverlayReview(ROOT, {
            pinsDoc: reseal(repinnedForForged),
            successorsDoc: { ...succDoc, successors: [forgedSuccWithDigest] },
        }),
        /OVERLAY_FROZEN_SUCCESSOR_MUTATED/,
    );

    // 12. F-04 (L-6 parity): Forged successor whose copyOf.path points to a different file fails closed.
    const badCopyPathSucc = structuredClone(succBody);
    badCopyPathSucc.evidenceCopies[0].copyOf.path = 'docs/knowledge/research/v3-domain-rulings-p1/node-origins.json';
    const badCopyPathWithDigest = { ...badCopyPathSucc, successorDigest: canonicalDigest(badCopyPathSucc) };
    const repinnedBadCopy = structuredClone(basePins);
    repinnedBadCopy.overlays['F5-S1'].successorDigest = badCopyPathWithDigest.successorDigest;
    assert.throws(
        () => loadWave2F5S1OverlayReview(ROOT, {
            pinsDoc: reseal(repinnedBadCopy),
            successorsDoc: { ...succDoc, successors: [badCopyPathWithDigest] },
        }),
        /OVERLAY_EVIDENCE_COPY_PATH_MISMATCH:specs/,
    );
});
