// Strictly read-only, non-mutating offline overlay review adapter for Wave 2 F5+F5-S1 (CSI-v1-tu_vi-menh-17).
// Never edits frozen Wave 2 files, wave2-overlay-successors.v1.json, reviewed-registry-pins.v1.json, or v3-release.v1.json.
// Never imported by public routes, runtime resolvers, or authority modules; imports only non-authority interpretationV3 helpers.
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import {
    applyJsonPatchVerified,
    verifyPatchAnchors,
    canonicalDigest,
    getAtPointer,
} from './wave2Reconciliation.js';
import {
    reviewedDigest,
    validateReviewedTree,
    unresolvedReason,
} from './reviewedPacket.js';
import { loadMigrationInputs } from './migration.js';
import { compileMigrationUnit, migrationPacket } from './contextualMigration.js';
import { prepareV3Chart, evaluateV3Condition, classifyApplicability } from './applicability.js';
import { castLocalChart, LOCAL_PROFILE } from './natalCast.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';

export const WAVE2_OVERLAY_REVIEW_SCHEMA = 'b3.wave2-overlay-review-adapter/1';
export const WAVE2_OVERLAY_PINS_SCHEMA = 'b3.wave2-overlay-reviewed-pins/1';
export const OVERLAY_PINS_REL_PATH = 'backend/src/knowledge/semantics/interpretationV3/wave2-overlay-reviewed-pins.v1.json';
export const FROZEN_SUCCESSORS_REL_PATH = 'backend/src/knowledge/semantics/interpretationV3/wave2-overlay-successors.v1.json';
export const BASELINE_PINS_REL_PATH = 'backend/src/knowledge/semantics/interpretationV3/reviewed-registry-pins.v1.json';

// Module-private capability registry: only bundles constructed and verified by loadWave2F5S1OverlayReview
// are accepted by evaluateWave2F5S1Witness (prevents forged plain-object bundle bypasses).
const VERIFIED_OVERLAY_BUNDLES = new WeakSet();

const REQUIRED_PREDECESSOR_KEYS = Object.freeze([
    'conventions',
    'derivedJuan2',
    'migrationInventory',
    'migrationRegister',
    'nodeOrigins',
    'relations',
    'reviewedRegistryPins',
    'specs',
    'wave2OverlaySuccessors',
    'wave2Reconciliation',
]);

const FOUR_SAT = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']);
const SIX_SAT = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const BASELINE_PIN_ONLY_CODES = new Set(['INVALID_REGISTRY', 'INVALID_NODE_MAPPING']);
const VALID_ORIGINS = new Set(['SOURCE_STATED', 'PROJECT_CONVENTION', 'SCHOOL_RULE', 'RESEARCH_UNRESOLVED', 'EDITORIAL_SPLIT']);

const REQUIRED_GOVERNANCE_LOCKS = Object.freeze({
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    winner: null,
    netting: false,
    scoring: 'NONE',
});

const freeze = (value) => {
    if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.values(value).forEach(freeze);
        Object.freeze(value);
    }
    return value;
};

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');

function fail(code, detail = '') {
    throw new Error(`${code}${detail ? `:${detail}` : ''}`);
}

function assertGovernanceLocks(doc, label) {
    for (const [key, expected] of Object.entries(REQUIRED_GOVERNANCE_LOCKS)) {
        if (doc?.[key] !== expected) {
            fail('OVERLAY_GOVERNANCE_LOCK_BROKEN', `${label}:${key}`);
        }
    }
}

function resolveContainedRepoPath(root, relPath, key, { verifyFilesystem = true } = {}) {
    if (typeof relPath !== 'string' || relPath.length === 0 || relPath.includes('\0') || relPath.includes('\\')) {
        fail('OVERLAY_PATH_TRAVERSAL_FORBIDDEN', key);
    }
    if (isAbsolute(relPath)) {
        fail('OVERLAY_PATH_TRAVERSAL_FORBIDDEN', key);
    }
    const segments = relPath.split('/');
    if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
        fail('OVERLAY_PATH_TRAVERSAL_FORBIDDEN', key);
    }
    const rootResolved = resolve(root);
    const rootPrefix = rootResolved.endsWith(sep) ? rootResolved : `${rootResolved}${sep}`;
    const candidate = resolve(rootResolved, ...segments);
    if (!candidate.startsWith(rootPrefix)) {
        fail('OVERLAY_PATH_TRAVERSAL_FORBIDDEN', key);
    }
    if (!verifyFilesystem) {
        return candidate;
    }
    let rootReal;
    let stat;
    let realResolved;
    try {
        rootReal = realpathSync(rootResolved);
        const realPrefix = rootReal.endsWith(sep) ? rootReal : `${rootReal}${sep}`;
        const anchored = resolve(rootReal, ...segments);
        if (!anchored.startsWith(realPrefix)) {
            fail('OVERLAY_PATH_TRAVERSAL_FORBIDDEN', key);
        }
        stat = lstatSync(anchored);
        if (stat.isSymbolicLink() || !stat.isFile()) {
            fail('OVERLAY_SYMLINK_OR_NON_FILE_FORBIDDEN', key);
        }
        realResolved = realpathSync(anchored);
        if (!realResolved.startsWith(realPrefix)) {
            fail('OVERLAY_PATH_TRAVERSAL_FORBIDDEN', key);
        }
    } catch (err) {
        if (String(err?.message ?? '').startsWith('OVERLAY_')) throw err;
        fail('OVERLAY_CONTAINED_READ_FAILED', `${key}:${err?.code ?? 'STAT_ERROR'}`);
    }
    return realResolved;
}

function readRepoText(root, relPath, readFile, errCode, key) {
    const customReader = typeof readFile === 'function';
    const targetPath = resolveContainedRepoPath(root, relPath, key, { verifyFilesystem: !customReader });
    try {
        const reader = customReader ? readFile : ((absPath) => readFileSync(absPath, 'utf8'));
        return lf(reader(targetPath));
    } catch (err) {
        fail(errCode, `${key}:${err?.code ?? 'READ_ERROR'}`);
    }
}

/**
 * Loads and validates the separate reviewed overlay pins file (`wave2-overlay-reviewed-pins.v1.json`).
 * Fails closed on tampered governance locks, pinsDigest mismatch, missing/extra predecessor keys, or schema drift.
 */
export function loadWave2OverlayReviewedPins(root, options = {}) {
    const readFile = options.readFile ?? null;
    const rawDoc = options.pinsDoc ?? JSON.parse(readRepoText(root, OVERLAY_PINS_REL_PATH, readFile, 'OVERLAY_PINS_READ_FAILED', 'pins'));
    if (!rawDoc || typeof rawDoc !== 'object' || Array.isArray(rawDoc)) {
        fail('OVERLAY_PINS_INVALID', 'NOT_OBJECT');
    }
    if (rawDoc.schema !== WAVE2_OVERLAY_PINS_SCHEMA) {
        fail('OVERLAY_PINS_INVALID', `SCHEMA:${String(rawDoc.schema)}`);
    }
    assertGovernanceLocks(rawDoc, 'overlayPins');
    const { pinsDigest, ...body } = rawDoc;
    if (typeof pinsDigest !== 'string' || canonicalDigest(body) !== pinsDigest) {
        fail('OVERLAY_PINS_DIGEST_MISMATCH', 'pinsDigest');
    }
    const predObj = rawDoc.frozenPredecessors;
    if (!predObj || typeof predObj !== 'object' || Array.isArray(predObj)) {
        fail('OVERLAY_PINS_INVALID', 'PREDECESSOR_KEYS');
    }
    const predKeys = Object.keys(predObj).sort();
    if (!isDeepStrictEqual(predKeys, [...REQUIRED_PREDECESSOR_KEYS])) {
        fail('OVERLAY_PINS_INVALID', 'PREDECESSOR_KEYS');
    }
    const f5s1Pin = rawDoc.overlays?.['F5-S1'];
    if (
        !f5s1Pin
        || f5s1Pin.overlayId !== 'F5-S1'
        || f5s1Pin.supersedes !== 'F5'
        || f5s1Pin.candidateId !== 'CSI-v1-tu_vi-menh-17'
        || typeof f5s1Pin.reviewReportRef?.path !== 'string'
        || typeof f5s1Pin.reviewReportRef?.lfSha256 !== 'string'
    ) {
        fail('OVERLAY_PINS_INVALID', 'F5-S1_ENTRY');
    }
    return freeze(structuredClone(rawDoc));
}

/**
 * Part 3 Non-Promotion Guard for CSI-v1-tu_vi-menh-17 (F5+F5-S1).
 * Enforces that the candidate remains strictly BLOCKED / SPEC_ONLY_NOT_EVALUABLE,
 * inProfile=false, editorialRelease=WITHHELD, claimedReleasedDelta=0, and DSP-10/RU.ERSHA open.
 */
export function assertF5S1NonPromotionGuard({
    candidateId,
    patchedRow,
    patchedOrigin,
    compiledUnit,
    compiledBlockers,
    pinsDoc,
}) {
    if (candidateId !== 'CSI-v1-tu_vi-menh-17') {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', `UNEXPECTED_CANDIDATE:${String(candidateId)}`);
    }
    if (!patchedRow || patchedRow.unit !== candidateId) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'MISSING_REGISTER_ROW');
    }
    if (patchedRow.inProfile !== false) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'IN_PROFILE_MUST_STAY_FALSE');
    }
    if (!Array.isArray(patchedRow.disputes) || !patchedRow.disputes.includes('DSP-10')) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'DSP_10_MUST_STAY_OPEN');
    }
    if (!Array.isArray(patchedRow.conventions) || !patchedRow.conventions.includes('RU.ERSHA')) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'RU_ERSHA_REGISTER_MUST_STAY_OPEN');
    }
    const ershaNode = patchedOrigin?.nodes?.find(
        (n) => n.side === 'condition'
            && n.op === 'unresolved'
            && n.origin === 'RESEARCH_UNRESOLVED'
            && Array.isArray(n.conventions)
            && n.conventions.includes('RU.ERSHA'),
    );
    if (!ershaNode) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'RU_ERSHA_NODE_MUST_STAY_OPEN');
    }
    if (!compiledUnit || compiledUnit.unitId !== candidateId) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'MISSING_COMPILED_UNIT');
    }
    if (!Array.isArray(compiledBlockers) || !compiledBlockers.includes('SPEC_ONLY_NOT_EVALUABLE')) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'SPEC_ONLY_BLOCKER_MISSING');
    }
    const mig = compiledUnit.provenance?.migration;
    if (mig?.disposition !== 'BLOCKED_SOURCE_OR_DOMAIN' || !mig.blockers?.includes('SPEC_ONLY_NOT_EVALUABLE')) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'MIGRATION_DISPOSITION_NOT_BLOCKED');
    }
    if (compiledUnit.status?.editorialRelease?.state !== 'WITHHELD') {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'EDITORIAL_RELEASE_NOT_WITHHELD');
    }
    if (
        compiledUnit.status?.sourceFidelity !== 'NOT_REVIEWED'
        || compiledUnit.status?.sourceAuthentication !== 'UNRESOLVED'
        || compiledUnit.status?.rights !== 'UNRESOLVED'
    ) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'STATUS_PROMOTION_FORBIDDEN');
    }
    if (!compiledUnit.disputes?.some((d) => d.disputeId === 'DSP-10')) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'UNIT_DSP_10_MISSING');
    }
    if (!compiledUnit.statement?.domains?.includes('DEATH')) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'LONGEVITY_DOMAIN_MISSING');
    }
    if (pinsDoc) {
        assertGovernanceLocks(pinsDoc, 'nonPromotionGuard');
    }
    return freeze({
        candidateId,
        disposition: 'BLOCKED',
        migrationDisposition: mig.disposition,
        requiredBlockers: [...compiledBlockers],
        inProfile: false,
        stillBlocked: true,
        editorialRelease: 'WITHHELD',
        claimedReleasedDelta: 0,
        activationAuthorized: false,
        openDisputes: [...patchedRow.disputes],
        openOperands: ['RU.ERSHA'],
        ershaNodePath: ershaNode.path,
        longevityPolicyConstraint: 'Rule G (no certain mortality prediction) + OD-INTERP-02 (no euphemism)',
    });
}

function verifyPatchedPacketStructureAndPins(patchedDocs, patchedUnit, candidateId, overlayPin, baselinePins, j2Lines) {
    // 1. Unmerged baseline registries must match exact pinned digests (never merged conventions.local.json).
    const convDigest = reviewedDigest(patchedDocs.conventions);
    const relDigest = reviewedDigest(patchedDocs.relations);
    const srcDigest = reviewedDigest(patchedDocs.specs.sources);
    if (convDigest !== overlayPin.unmergedBaselineRegistries.conventions) {
        fail('OVERLAY_CONVENTIONS_PIN_MISMATCH', convDigest);
    }
    if (relDigest !== overlayPin.unmergedBaselineRegistries.relations) {
        fail('OVERLAY_RELATIONS_PIN_MISMATCH', relDigest);
    }
    if (srcDigest !== overlayPin.unmergedBaselineRegistries.sources) {
        fail('OVERLAY_SOURCES_PIN_MISMATCH', srcDigest);
    }

    // 2. Patched unit & register row must match exact reviewed overlay pins; all other entries stay baseline-pinned.
    const patchedOrigin = patchedDocs.nodeOrigins.units.find((u) => u.unit === candidateId);
    const patchedRow = patchedDocs.register.rows.find((r) => r.unit === candidateId);
    if (!patchedOrigin || !patchedRow) {
        fail('OVERLAY_TARGET_MISSING', candidateId);
    }
    const actualUnitPin = reviewedDigest(patchedOrigin);
    const actualRowPin = reviewedDigest(patchedRow);
    if (actualUnitPin !== overlayPin.overlayPins.unit) {
        fail('OVERLAY_UNIT_PIN_MISMATCH', `${actualUnitPin}!=${overlayPin.overlayPins.unit}`);
    }
    if (actualRowPin !== overlayPin.overlayPins.register) {
        fail('OVERLAY_REGISTER_PIN_MISMATCH', `${actualRowPin}!=${overlayPin.overlayPins.register}`);
    }
    for (const u of patchedDocs.nodeOrigins.units) {
        if (u.unit === candidateId) continue;
        if (reviewedDigest(u) !== baselinePins.units[u.unit]) {
            fail('OVERLAY_COLLATERAL_UNIT_DRIFT', u.unit);
        }
    }
    for (const r of patchedDocs.register.rows) {
        if (r.unit === candidateId) continue;
        if (reviewedDigest(r) !== baselinePins.register[r.unit]) {
            fail('OVERLAY_COLLATERAL_REGISTER_DRIFT', r.unit);
        }
    }

    // 3. Complete structural checks on the patched unit without bypassing baseline pins.
    const unitPacket = migrationPacket(patchedDocs, patchedOrigin, patchedRow);
    const condCheck = validateReviewedTree(candidateId, 'condition', patchedUnit.condition, unitPacket);
    if (!condCheck.valid) {
        fail('OVERLAY_CONDITION_TREE_INVALID', condCheck.errors.map((e) => e.code).join(','));
    }
    const exclCheck = validateReviewedTree(candidateId, 'exclusion', patchedUnit.exclusion, unitPacket);
    if (!exclCheck.valid) {
        fail('OVERLAY_EXCLUSION_TREE_INVALID', exclCheck.errors.map((e) => e.code).join(','));
    }

    const seenNodeKeys = new Set();
    for (const node of patchedOrigin.nodes) {
        const key = `${patchedOrigin.unit}|${node.side}|${node.path}`;
        if (seenNodeKeys.has(key)) fail('OVERLAY_AMBIGUOUS_NODE_MAPPING', key);
        seenNodeKeys.add(key);
        if (!VALID_ORIGINS.has(node.origin)) fail('OVERLAY_INVALID_NODE_ORIGIN', node.origin);
        if (!['condition', 'exclusion'].includes(node.side) || !/^\$(?:\.items\[\d+\]|\.item)*$/.test(node.path)) {
            fail('OVERLAY_INVALID_NODE_PATH', node.path);
        }
        for (const cid of [...node.conventions, ...(node.withinConventions ?? [])]) {
            const matches = patchedDocs.conventions.conventions.filter((c) => c.id === cid);
            if (matches.length !== 1 || !Array.isArray(matches[0].alternatives)) {
                fail('OVERLAY_UNKNOWN_CONVENTION', cid);
            }
        }
        for (const eid of node.evidence) {
            const ev = patchedOrigin.evidence[eid];
            const src = ev && patchedDocs.specs.sources[ev.source];
            if (!ev || !src) fail('OVERLAY_MISSING_NODE_EVIDENCE', eid);
            if (ev.source === 'J2') {
                const span = j2Lines.slice(ev.startLine - 1, ev.endLine).join('\n');
                if (sha256Lf(span) !== ev.lfSha256) fail('OVERLAY_EVIDENCE_SPAN_HASH_MISMATCH', eid);
            }
        }
        if (node.op === 'unresolved') {
            unresolvedReason(node);
        }
    }

    return {
        patchedOrigin,
        patchedRow,
        unmergedConventionsDigest: convDigest,
        relationsDigest: relDigest,
        sourcesDigest: srcDigest,
        actualUnitPin,
        actualRowPin,
    };
}

/**
 * Loads, pins, applies (in-memory only), structurally verifies, and guards the F5+F5-S1 overlay
 * for CSI-v1-tu_vi-menh-17. Never mutates any frozen file or in-memory predecessor object.
 */
export function loadWave2F5S1OverlayReview(root, options = {}) {
    const readFile = options.readFile ?? null;
    const pinsDoc = loadWave2OverlayReviewedPins(root, options);
    const f5s1Pin = pinsDoc.overlays['F5-S1'];

    // 1. Verify all 10 required frozen predecessor files on disk remain byte-identical (LF SHA-256).
    const verifiedPredecessors = {};
    for (const key of REQUIRED_PREDECESSOR_KEYS) {
        const pin = pinsDoc.frozenPredecessors[key];
        const text = readRepoText(root, pin.path, readFile, 'OVERLAY_PREDECESSOR_READ_FAILED', key);
        const actualSha = sha256Lf(text);
        if (actualSha !== pin.lfSha256) {
            fail('OVERLAY_PREDECESSOR_TAMPERED', `${key}:${actualSha}!=${pin.lfSha256}`);
        }
        verifiedPredecessors[key] = { path: pin.path, lfSha256: actualSha, text };
    }

    // 1b. Verify the pinned WS2 independent review report on disk (path containment + LF SHA-256 + verdict/binding).
    const reviewRef = f5s1Pin.reviewReportRef;
    const reviewText = readRepoText(root, reviewRef.path, readFile, 'OVERLAY_REVIEW_REPORT_READ_FAILED', 'reviewReportRef');
    const reviewActualSha = sha256Lf(reviewText);
    if (reviewActualSha !== reviewRef.lfSha256) {
        fail('OVERLAY_REVIEW_REPORT_TAMPERED', `${reviewActualSha}!=${reviewRef.lfSha256}`);
    }
    let reviewDoc;
    try {
        reviewDoc = JSON.parse(reviewText);
    } catch {
        fail('OVERLAY_REVIEW_REPORT_INVALID', 'JSON_PARSE');
    }
    if (
        reviewDoc?.verdict !== reviewRef.verdict
        || reviewDoc?.verdict !== 'VALID_PENDING_GOVERNED_ACTIVATION'
        || reviewDoc?.blockingFindingsCount !== 0
        || reviewDoc?.reviewerModel !== reviewRef.reviewerModel
        || reviewDoc?.reviewerSessionId !== reviewRef.reviewerSessionId
        || reviewDoc?.target?.successorId !== 'F5-S1'
        || reviewDoc?.target?.candidateId !== 'CSI-v1-tu_vi-menh-17'
    ) {
        fail('OVERLAY_REVIEW_REPORT_INVALID', 'BINDING_MISMATCH');
    }

    // 2. Verify frozen wave2-overlay-successors.v1.json invariants (remains unreviewed on disk).
    const successorsDoc = options.successorsDoc ?? JSON.parse(verifiedPredecessors.wave2OverlaySuccessors.text);
    if (successorsDoc?.schema !== 'b3.wave2-overlay-successors/1' || !Array.isArray(successorsDoc.successors)) {
        fail('OVERLAY_SUCCESSOR_SCHEMA_INVALID');
    }
    const successor = successorsDoc.successors.find((s) => s.id === 'F5-S1');
    if (!successor) fail('OVERLAY_SUCCESSOR_MISSING', 'F5-S1');
    const { successorDigest, ...successorBody } = successor;
    if (canonicalDigest(successorBody) !== successorDigest || successorDigest !== f5s1Pin.successorDigest) {
        fail('OVERLAY_SUCCESSOR_DIGEST_MISMATCH', 'F5-S1');
    }
    if (
        successor.reviewState !== 'PROPOSED_NOT_REVIEWED'
        || successor.review?.registeredReviewer !== null
        || successor.review?.boundDigest !== null
    ) {
        fail('OVERLAY_FROZEN_SUCCESSOR_MUTATED', 'F5-S1');
    }
    if (successor.supersedes !== 'F5' || successor.candidate !== 'CSI-v1-tu_vi-menh-17') {
        fail('OVERLAY_SUCCESSOR_TARGET_MISMATCH', 'F5-S1');
    }
    if (!Array.isArray(successor.registerPatchAppend) || successor.registerPatchAppend.length !== 0) {
        fail('OVERLAY_REGISTER_APPEND_UNEXPECTED', 'F5-S1');
    }

    // 3. Load frozen migration inputs and snapshot canonical digest before any operation.
    const inputs = options.inputs ?? loadMigrationInputs(root);
    const docs = inputs.documents;
    const frozenDocsDigestBefore = canonicalDigest({
        specs: docs.specs,
        nodeOrigins: docs.nodeOrigins,
        register: docs.register,
        conventions: docs.conventions,
        relations: docs.relations,
    });

    const inventory = options.inventoryDoc ?? JSON.parse(verifiedPredecessors.migrationInventory.text);
    const f5 = inventory.fixes?.find((f) => f.id === 'F5');
    if (!f5 || f5.candidate !== 'CSI-v1-tu_vi-menh-17') {
        fail('OVERLAY_F5_FIX_MISSING');
    }
    const baseOverlayDigest = canonicalDigest({
        fixId: f5.id,
        candidate: f5.candidate,
        specsPatch: f5.specsPatch,
        nodeOriginsPatch: f5.nodeOriginsPatch,
        registerPatch: f5.registerPatch,
    });
    if (baseOverlayDigest !== f5s1Pin.baseOverlayDigest || baseOverlayDigest !== successor.baseOverlayDigest) {
        fail('OVERLAY_BASE_DIGEST_MISMATCH', baseOverlayDigest);
    }

    // 4. Verify J2:135 & J2:137 source spans, copyOf.path binding (L-6), and byte-identical sibling evidence copies.
    const j2Lines = verifiedPredecessors.derivedJuan2.text.split('\n');
    const j2Line135Sha = sha256Lf(j2Lines[134] ?? '');
    const j2Line137Sha = sha256Lf(j2Lines[136] ?? '');
    if (j2Line135Sha !== f5s1Pin.sourceSpans.j2_135.lfSha256 || j2Line135Sha !== successor.sourceSpan.lfSha256) {
        fail('OVERLAY_SOURCE_SPAN_MISMATCH', 'J2:135');
    }
    if (j2Line137Sha !== f5s1Pin.sourceSpans.j2_137.lfSha256) {
        fail('OVERLAY_SOURCE_SPAN_MISMATCH', 'J2:137');
    }
    const expectedCopyPaths = {
        specs: pinsDoc.frozenPredecessors.specs.path,
        nodeOrigins: pinsDoc.frozenPredecessors.nodeOrigins.path,
    };
    const appendedByDoc = { specs: successor.specsPatchAppend, nodeOrigins: successor.nodeOriginsPatchAppend };
    for (const copy of successor.evidenceCopies) {
        const expectedPath = expectedCopyPaths[copy.document];
        const invInputPath = inventory.inputs?.[copy.document]?.path;
        if (
            typeof copy.copyOf?.path !== 'string'
            || !expectedPath
            || copy.copyOf.path !== expectedPath
            || (typeof invInputPath === 'string' && copy.copyOf.path !== invInputPath)
        ) {
            fail('OVERLAY_EVIDENCE_COPY_PATH_MISMATCH', String(copy.document));
        }
        const doc = docs[copy.document];
        const source = doc ? getAtPointer(doc, copy.copyOf.pointer) : { ok: false };
        const found = !source.ok
            ? undefined
            : Array.isArray(source.value)
                ? source.value.find((e) => e.id === copy.copyOf.evidenceId)
                : source.value;
        const added = appendedByDoc[copy.document]?.find((op) => op.op === 'add' && op.path === copy.target)?.value;
        if (!found || !added || !isDeepStrictEqual(found, added) || found.lfSha256 !== j2Line135Sha) {
            fail('OVERLAY_EVIDENCE_COPY_MISMATCH', copy.document);
        }
    }

    // 5. Apply combined F5 + F5-S1 RFC-6902 patches to in-memory clones only, with anchor verification.
    const combinedSpecsPatch = [...f5.specsPatch, ...successor.specsPatchAppend];
    const combinedOriginsPatch = [...f5.nodeOriginsPatch, ...successor.nodeOriginsPatchAppend];
    const combinedRegisterPatch = [...f5.registerPatch, ...successor.registerPatchAppend];

    const patchedSpecsRes = applyJsonPatchVerified(docs.specs, combinedSpecsPatch);
    const patchedOriginsRes = applyJsonPatchVerified(docs.nodeOrigins, combinedOriginsPatch);
    const patchedRegisterRes = applyJsonPatchVerified(docs.register, combinedRegisterPatch);

    for (const [name, original, patch, patched] of [
        ['specs', docs.specs, combinedSpecsPatch, patchedSpecsRes.document],
        ['nodeOrigins', docs.nodeOrigins, combinedOriginsPatch, patchedOriginsRes.document],
        ['register', docs.register, combinedRegisterPatch, patchedRegisterRes.document],
    ]) {
        const anchor = verifyPatchAnchors(name, original, patch, patched, f5.candidate);
        if (anchor.problems.length > 0) {
            fail('OVERLAY_PATCH_ANCHOR_VIOLATION', `${name}:${anchor.problems.join(',')}`);
        }
    }

    // Keep unmerged baseline conventions (1faf4a7a...) — do NOT merge conventions.local.json.
    const patchedDocs = {
        ...docs,
        specs: patchedSpecsRes.document,
        nodeOrigins: patchedOriginsRes.document,
        register: patchedRegisterRes.document,
        conventions: structuredClone(docs.conventions),
        relations: structuredClone(docs.relations),
    };
    const patchedInputs = { ...inputs, documents: patchedDocs };

    // 6. Compile CSI-v1-tu_vi-menh-17 on cloned patched inputs; baseline pins remain untouched so only baseline-pin errors appear.
    const frozenCandidate = structuredClone(docs.specs.candidates.find((c) => c.id === f5.candidate));
    const patchedCandidate = patchedDocs.specs.candidates.find((c) => c.id === f5.candidate);
    const patchedRowForCompile = patchedDocs.register.rows.find((r) => r.unit === f5.candidate);
    const compiled = compileMigrationUnit(
        structuredClone(patchedRowForCompile),
        structuredClone(patchedCandidate),
        patchedInputs,
    );
    if (!compiled.unit) {
        fail('OVERLAY_COMPILE_FAILED', compiled.blockers.join(','));
    }
    const baselineValidationErrors = compiled.validation?.errors ?? [];
    const onlyBaselinePinDiff = baselineValidationErrors.length > 0
        && baselineValidationErrors.every((e) => e.path === '/reviewedPacket' && BASELINE_PIN_ONLY_CODES.has(e.code));
    if (!onlyBaselinePinDiff) {
        fail('OVERLAY_UNEXPECTED_COMPILE_ERRORS', baselineValidationErrors.map((e) => `${e.path}:${e.code}`).join(','));
    }

    // 7. Verify exact separate overlay pins + complete structural checks + zero collateral drift.
    const baselinePins = JSON.parse(verifiedPredecessors.reviewedRegistryPins.text);
    const verified = verifyPatchedPacketStructureAndPins(
        patchedDocs,
        compiled.unit,
        f5.candidate,
        {
            ...f5s1Pin,
            unmergedBaselineRegistries: pinsDoc.unmergedBaselineRegistries,
        },
        baselinePins,
        j2Lines,
    );

    // 8. Enforce Part 3 Non-Promotion Guard.
    const nonPromotionGuard = assertF5S1NonPromotionGuard({
        candidateId: f5.candidate,
        patchedRow: verified.patchedRow,
        patchedOrigin: verified.patchedOrigin,
        compiledUnit: compiled.unit,
        compiledBlockers: compiled.blockers,
        pinsDoc,
    });

    // 9. Confirm zero in-memory mutation of frozen input documents.
    const frozenDocsDigestAfter = canonicalDigest({
        specs: docs.specs,
        nodeOrigins: docs.nodeOrigins,
        register: docs.register,
        conventions: docs.conventions,
        relations: docs.relations,
    });
    if (frozenDocsDigestBefore !== frozenDocsDigestAfter) {
        fail('OVERLAY_FROZEN_INPUT_MUTATED');
    }

    const bundle = freeze({
        schema: WAVE2_OVERLAY_REVIEW_SCHEMA,
        ...REQUIRED_GOVERNANCE_LOCKS,
        activationAuthorized: false,
        overlayId: 'F5-S1',
        supersedes: 'F5',
        candidateId: f5.candidate,
        baseOverlayDigest,
        successorDigest,
        pinsVerified: true,
        pinsDigest: pinsDoc.pinsDigest,
        reviewReportVerified: true,
        reviewReportSha256: reviewActualSha,
        unmergedBaselineRegistries: {
            conventions: verified.unmergedConventionsDigest,
            relations: verified.relationsDigest,
            sources: verified.sourcesDigest,
        },
        baselinePins: {
            unit: baselinePins.units[f5.candidate],
            register: baselinePins.register[f5.candidate],
        },
        overlayPins: {
            unit: verified.actualUnitPin,
            register: verified.actualRowPin,
        },
        compileSummary: {
            compiled: true,
            baselinePinMismatchOnly: onlyBaselinePinDiff,
            baselineValidationErrorCodes: baselineValidationErrors.map((e) => e.code),
            overlayStructureValid: true,
            blockers: [...compiled.blockers],
            unresolvedFields: [...compiled.unresolvedFields],
        },
        nonPromotionGuard,
        frozenInputsUnchanged: true,
        frozenInputsDigest: frozenDocsDigestAfter,
        frozenCandidate,
        patchedCandidate: structuredClone(patchedCandidate),
        patchedUnit: structuredClone(compiled.unit),
        patchedOrigin: structuredClone(verified.patchedOrigin),
        patchedRow: structuredClone(verified.patchedRow),
    });
    VERIFIED_OVERLAY_BUNDLES.add(bundle);
    return bundle;
}

function evaluateCore(conditionTree, exclusionTree, handle) {
    const cond = evaluateV3Condition(conditionTree, handle);
    const excl = exclusionTree ? evaluateV3Condition(exclusionTree, handle) : null;
    const host = evaluateV3Condition({ op: 'star_present', target: 'menh', starId: 'tu_vi' }, handle);
    if (cond.invalid || excl?.invalid || host.invalid) return 'NOT_EVALUABLE';
    const c = host.status === 'NO_MATCH' || cond.status === 'NO_MATCH'
        ? 'NO_MATCH'
        : host.status === 'UNRESOLVED' || cond.status === 'UNRESOLVED'
            ? 'UNRESOLVED'
            : 'MATCH';
    return classifyApplicability(c, excl ? excl.status : null, false);
}

function tptcStarsOf(chart, starSet) {
    const menhId = Number(chart.menhPalaceId);
    const tptc = new Set([
        menhId,
        ((menhId - 1 + 4) % 12) + 1,
        ((menhId - 1 + 6) % 12) + 1,
        ((menhId - 1 + 8) % 12) + 1,
    ]);
    return chart.palaces
        .filter((p) => tptc.has(Number(p.branchId)))
        .flatMap((p) => p.stars.filter((s) => starSet.has(s.starId)).map((s) => s.starId))
        .sort();
}

/**
 * Evaluates a real ENGINE_CAST witness (`{ year, month, day, hour, gender }`) against BOTH the
 * frozen candidate and the in-memory F5+F5-S1 compiled overlay.
 * Requires a genuine WeakSet-tracked bundle from loadWave2F5S1OverlayReview, never allows upgrading
 * a non-COMPUTED calendar certainty to COMPUTED, and always enforces the Part 3 non-promotion guard.
 */
export function evaluateWave2F5S1Witness(cast, overlayBundle, options = {}) {
    if (!overlayBundle || typeof overlayBundle !== 'object' || !VERIFIED_OVERLAY_BUNDLES.has(overlayBundle)) {
        fail('OVERLAY_UNVERIFIED_BUNDLE');
    }
    if (overlayBundle.schema !== WAVE2_OVERLAY_REVIEW_SCHEMA || overlayBundle.pinsVerified !== true) {
        fail('OVERLAY_INVALID_BUNDLE');
    }
    if (
        overlayBundle.nonPromotionGuard?.stillBlocked !== true
        || overlayBundle.nonPromotionGuard?.inProfile !== false
        || overlayBundle.nonPromotionGuard?.editorialRelease !== 'WITHHELD'
        || overlayBundle.nonPromotionGuard?.claimedReleasedDelta !== 0
    ) {
        fail('OVERLAY_NON_PROMOTION_VIOLATION', 'BUNDLE_GUARD');
    }
    const castRes = castLocalChart({ name: '', ...cast });
    const actualCertainty = castRes.calendar.certainty;
    // Downgrade-only override: caller options may never upgrade a non-COMPUTED certainty to COMPUTED.
    const calendarCertainty = actualCertainty !== 'COMPUTED'
        ? actualCertainty
        : (options.calendarCertainty ?? actualCertainty);
    if (calendarCertainty !== 'COMPUTED') {
        return freeze({
            cast: structuredClone(cast),
            calendarCertainty,
            frozenCore: 'NOT_EVALUABLE',
            f5s1Core: 'NOT_EVALUABLE',
            observed: null,
            tptcFourSat: [],
            tptcSixSat: [],
            nonPromotionGuard: overlayBundle.nonPromotionGuard,
        });
    }
    const chart = castRes.normalizedChart;
    const prep = prepareV3Chart(chart, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(cast.hour) });
    if (!prep.valid) {
        fail('OVERLAY_WITNESS_CHART_INVALID', prep.errors.map((e) => e.code).join(','));
    }
    const frozenCore = evaluateCore(overlayBundle.frozenCandidate.condition, overlayBundle.frozenCandidate.exclusion ?? null, prep.handle);
    const f5s1Core = evaluateCore(overlayBundle.patchedUnit.condition, overlayBundle.patchedUnit.exclusion ?? null, prep.handle);
    const menh = chart.palaces.find((p) => p.functionId === 'menh');
    const menhMajors = menh.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
    return freeze({
        cast: structuredClone(cast),
        calendarCertainty,
        frozenCore,
        f5s1Core,
        observed: {
            birthStem: castRes.lunarInfo.canName,
            yearBranch: castRes.lunarInfo.chiName,
            menhBranch: menh.branchName,
            menhMajors,
            menhStarsCount: menh.stars.length,
            tuViInMenh: menh.stars.some((s) => s.starId === 'tu_vi'),
        },
        tptcFourSat: tptcStarsOf(chart, FOUR_SAT),
        tptcSixSat: tptcStarsOf(chart, SIX_SAT),
        nonPromotionGuard: overlayBundle.nonPromotionGuard,
    });
}
