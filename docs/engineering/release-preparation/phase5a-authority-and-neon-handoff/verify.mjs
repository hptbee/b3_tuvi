#!/usr/bin/env node
/**
 * Deterministic generator & verifier (`--write` / `--check`) for Phase 5A Authority & Neon Handoff Package:
 *   - `docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/phase5a-decision-and-handoff.v1.json`
 *   - `docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/README.md`
 *   - `docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/OWNER_DECISION_PACKAGE_PHASE5A.md`
 *   - `docs/planning/adoption/OD-DEL-CARBON-PHASE5A-01.decision.md`
 *   - `docs/planning/adoption/records-2026-12-13/*.md`
 *   - `docs/planning/adoption/contracts-2026-12-13/*`
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { checkAntiImpersonationGuards } from '../../../../backend/src/knowledge/semantics/autonomousAuthority/evidenceGuards.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const ARTIFACT_PATH = path.join(PKG_DIR, 'phase5a-decision-and-handoff.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const OWNER_PKG_PATH = path.join(PKG_DIR, 'OWNER_DECISION_PACKAGE_PHASE5A.md');

export const VALID_DISPOSITIONS = Object.freeze([
    'ELIGIBLE_AFTER_ADOPTION',
    'REQUIRES_IMPLEMENTATION_FIX',
    'REQUIRES_EDITORIAL_REVISION',
    'REQUIRES_OWNER_DECISION',
    'SOURCE_BLOCKED',
    'UNRESOLVED',
    'REJECTED',
]);

export const WAVE4_SLUGS = Object.freeze({
    combo_05: 'nhat-nguyet-tinh-minh',
    combo_11: 'that-sat-trieu-dau',
    combo_38: 'nhat-nguyet-dong-lam',
    combo_57: 'khong-kiep-giap-menh',
    combo_58: 'kinh-da-giap-menh',
});

export const REQUIRED_HANDOFF_FIELDS = Object.freeze([
    'decisionId',
    'selectedOptionOrStatus',
    'delegationAndAuthorityBasis',
    'sourceReferences',
    'independentAdversarialVerdict',
    'affectedFormationsAndDefinitions',
    'requiredAstAndRuntimeChanges',
    'requiredNegativeControls',
    'editorialReviewPrerequisites',
    'exactImplementationSteps',
    'remainingOwnerOnlyBlockers',
]);

const LOCAL_PATH_LEAK_RE =
    /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const lf = (s) => String(s).replaceAll('\r\n', '\n');

const sha256LfFile = (relPath) => {
    const abs = path.join(REPO_ROOT, relPath);
    const raw = fs.readFileSync(abs, 'utf8');
    return crypto.createHash('sha256').update(lf(raw), 'utf8').digest('hex');
};

const readJson = (relPath) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));

function assertLfHygiene(relPath) {
    const abs = path.join(REPO_ROOT, relPath);
    const buf = fs.readFileSync(abs);
    if (buf.includes(0x0d)) {
        throw new Error(`CRLF detected in ${relPath}`);
    }
    if (buf.length === 0 || buf[buf.length - 1] !== 0x0a) {
        throw new Error(`Missing trailing LF in ${relPath}`);
    }
    if (buf.length >= 2 && buf[buf.length - 2] === 0x0a) {
        throw new Error(`Double trailing LF in ${relPath}`);
    }
    const text = buf.toString('utf8');
    if (LOCAL_PATH_LEAK_RE.test(text)) {
        throw new Error(`Local filesystem path leak detected in ${relPath}`);
    }
    return text;
}

function liveFormationDigests() {
    const scope006 = readJson('docs/engineering/release-preparation/formation-completion-2026-12/scope-006-proposal/scope-006-proposal.v1.json');
    const byId = new Map();
    for (const c of scope006.candidates) {
        byId.set(c.formationId, {
            bucket: c.eligibilityBucket,
            definitionId: c.definitionId,
            unitId: c.unitId,
            catalogPath: c.catalogPath,
            definitionDigestV1: c.definitionDigestV1,
            passageDigest: c.passageDigest,
            candidateDigest: c.candidateDigest,
        });
    }
    for (const [formationId, slug] of Object.entries(WAVE4_SLUGS)) {
        const w = readJson(`docs/engineering/release-preparation/formation-completion-2026-12/candidates-wave4/${slug}/candidate.authored.json`);
        const cand = w.candidates[0];
        const candDigest = crypto.createHash('sha256').update(canonicalJson(cand), 'utf8').digest('hex');
        byId.set(formationId, {
            bucket: 'BUCKET_C_WAVE4',
            definitionId: w.definitionRef.definitionId,
            unitId: cand.unitId,
            catalogPath: w.definitionRef.catalogPath,
            definitionDigestV1: cand.definitionDigestV1,
            passageDigest: cand.passageDigest,
            candidateDigest: candDigest,
        });
    }
    return byId;
}

function hydrateFromDisk(pkg) {
    const next = structuredClone(pkg);
    const v3Rel = readJson(next.baseline.v3ReleasePath);
    const v3Candidates = Array.isArray(v3Rel.candidates) ? v3Rel.candidates : Object.values(v3Rel.candidates ?? {});
    const v3Released = v3Candidates.filter((c) => c.publication === 'released').length;
    const v3Withheld = v3Candidates.filter((c) => c.publication === 'withheld').length;
    next.baseline.v3ReleaseSha256 = sha256LfFile(next.baseline.v3ReleasePath);
    next.baseline.v3TotalCandidates = v3Candidates.length;
    next.baseline.v3ReleasedCount = v3Released;
    next.baseline.v3WithheldCount = v3Withheld;
    next.baseline.aiReleaseLedgerSha256 = sha256LfFile(next.baseline.aiReleaseLedgerPath);
    next.baseline.phase4ReassessmentSha256 = sha256LfFile(next.baseline.phase4ReassessmentPath);
    next.baseline.scope006ProposalSha256 = sha256LfFile(next.baseline.scope006ProposalPath);

    let v2Keys = [];
    for (const f of [
        'AUTHORITY_V2.genesis.json',
        'AUTHORITY_V2.scope-001.json',
        'AUTHORITY_V2.scope-002.json',
        'AUTHORITY_V2.scope-003.json',
        'AUTHORITY_V2.scope-004.json',
        'AUTHORITY_V2.scope-005.json',
    ]) {
        const j = readJson(`docs/planning/adoption/v2/${f}`);
        for (const c of j.contracts) {
            for (const d of c.decisions) v2Keys.push(`${c.contractId}#${d}`);
        }
    }
    next.baseline.v2KeysVerifiedInJsonCount = new Set(v2Keys).size;

    for (const doc of next.pinnedDocuments) {
        doc.sha256 = sha256LfFile(doc.path);
    }

    const digests = liveFormationDigests();
    for (const entry of next.formations) {
        const ref = digests.get(entry.formationId);
        if (!ref) throw new Error(`Unknown formationId in formations: ${entry.formationId}`);
        entry.bucket = ref.bucket;
        entry.definitionId = ref.definitionId;
        entry.unitId = ref.unitId;
        entry.catalogPath = ref.catalogPath;
        entry.definitionDigestV1 = ref.definitionDigestV1;
        entry.passageDigest = ref.passageDigest;
        entry.candidateDigest = ref.candidateDigest;
    }

    const body = structuredClone(next);
    delete body.packageSha256;
    next.packageSha256 = crypto.createHash('sha256').update(canonicalJson(body), 'utf8').digest('hex');
    return next;
}

export function verifyPhase5aPackage({ write = false } = {}) {
    let pkg = JSON.parse(fs.readFileSync(ARTIFACT_PATH, 'utf8'));
    if (write) {
        pkg = hydrateFromDisk(pkg);
        fs.writeFileSync(ARTIFACT_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
        const readmeRaw = fs.readFileSync(README_PATH, 'utf8');
        const updatedReadme = lf(readmeRaw).replace(
            /(-\s+\*\*Pinned `packageSha256`:\*\*\s+`)[^`]+(`)/,
            `$1${pkg.packageSha256}$2`,
        );
        fs.writeFileSync(README_PATH, updatedReadme, 'utf8');
    }

    pkg = JSON.parse(assertLfHygiene('docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/phase5a-decision-and-handoff.v1.json'));
    const readmeText = assertLfHygiene('docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/README.md');
    assertLfHygiene('docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/OWNER_DECISION_PACKAGE_PHASE5A.md');
    assertLfHygiene('docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/verify.mjs');

    const guard = checkAntiImpersonationGuards(pkg, { hasValidLedgerProof: false });
    if (!guard.ok) {
        throw new Error(`evidenceGuards failure: ${guard.violations.join(', ')}`);
    }
    if (
        pkg.status !== 'INERT' ||
        pkg.publication !== 'WITHHELD' ||
        pkg.editorialRelease !== 'WITHHELD' ||
        pkg.ownerAuthorized !== false ||
        pkg.releaseAuthorized !== false ||
        pkg.isPermissionToPublish !== false ||
        pkg.interpretationAllowed !== false ||
        pkg.publicExposure !== false ||
        pkg.runtimeActivated !== false ||
        pkg.claimedReleasedDelta !== 0 ||
        pkg.scoring !== 'NONE' ||
        pkg.netting !== false ||
        pkg.winner !== null
    ) {
        throw new Error('Top-level governance lock flags failed validation');
    }

    const body = structuredClone(pkg);
    delete body.packageSha256;
    const expectedPkgSha = crypto.createHash('sha256').update(canonicalJson(body), 'utf8').digest('hex');
    if (pkg.packageSha256 !== expectedPkgSha) {
        throw new Error(`packageSha256 mismatch: expected ${expectedPkgSha}, got ${pkg.packageSha256}`);
    }
    if (!readmeText.includes(`\`${pkg.packageSha256}\``)) {
        throw new Error(`README.md does not pin packageSha256 ${pkg.packageSha256}`);
    }

    const expectedV3Sha = sha256LfFile(pkg.baseline.v3ReleasePath);
    if (pkg.baseline.v3ReleaseSha256 !== expectedV3Sha) throw new Error('v3ReleaseSha256 mismatch');
    if (pkg.baseline.aiReleaseLedgerSha256 !== sha256LfFile(pkg.baseline.aiReleaseLedgerPath)) throw new Error('aiReleaseLedgerSha256 mismatch');
    if (pkg.baseline.phase4ReassessmentSha256 !== sha256LfFile(pkg.baseline.phase4ReassessmentPath)) throw new Error('phase4ReassessmentSha256 mismatch');
    if (pkg.baseline.scope006ProposalSha256 !== sha256LfFile(pkg.baseline.scope006ProposalPath)) throw new Error('scope006ProposalSha256 mismatch');
    if (pkg.baseline.v2KeysVerifiedInJsonCount !== 53) throw new Error(`Expected 53 V2 keys in JSON, got ${pkg.baseline.v2KeysVerifiedInJsonCount}`);
    if (pkg.baseline.v3ReleasedCount !== 1236 || pkg.baseline.v3WithheldCount !== 19 || pkg.baseline.v3TotalCandidates !== 1255) {
        throw new Error('Unexpected V3 canonical counts');
    }

    const reassessment = readJson(pkg.baseline.phase4ReassessmentPath);
    const derivedSummary = reassessment.reassessmentSummary;
    if (
        derivedSummary.totalReassessedCells !== pkg.derivedCellReassessmentSummary.totalDerivedCells ||
        derivedSummary.combinedCounts.PROMOTION_READY_WITH_EXISTING_CLASSICAL_EVIDENCE !== 2 ||
        derivedSummary.combinedCounts.RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE !== 689 ||
        derivedSummary.combinedCounts.ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION !== 119
    ) {
        throw new Error('Derived cell reassessment mismatch against phase4-derived-cell-reassessment.v1.json');
    }

    for (const doc of pkg.pinnedDocuments) {
        assertLfHygiene(doc.path);
        const actualSha = sha256LfFile(doc.path);
        if (doc.sha256 !== actualSha) {
            throw new Error(`Pinned document digest mismatch for ${doc.path}: expected ${actualSha}, got ${doc.sha256}`);
        }
        if (doc.path.endsWith('.md')) {
            const linkRes = checkMarkdownFile(path.join(REPO_ROOT, doc.path), REPO_ROOT);
            if (linkRes.length > 0) {
                throw new Error(`Broken markdown links in ${doc.path}: ${JSON.stringify(linkRes)}`);
            }
        }
    }

    for (const mdRel of [
        'docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/README.md',
        'docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/OWNER_DECISION_PACKAGE_PHASE5A.md',
    ]) {
        const linkRes = checkMarkdownFile(path.join(REPO_ROOT, mdRel), REPO_ROOT);
        if (linkRes.length > 0) {
            throw new Error(`Broken markdown links in ${mdRel}: ${JSON.stringify(linkRes)}`);
        }
    }

    const digests = liveFormationDigests();
    if (digests.size !== 29) throw new Error(`Expected 29 live formations, got ${digests.size}`);
    const seen = new Set();
    const dispCounts = Object.fromEntries(VALID_DISPOSITIONS.map((k) => [k, 0]));
    const bucketCounts = { BUCKET_A: 0, BUCKET_B: 0, BUCKET_C_WAVE4: 0 };
    for (const f of pkg.formations) {
        if (seen.has(f.formationId)) throw new Error(`Duplicate formationId: ${f.formationId}`);
        seen.add(f.formationId);
        if (!VALID_DISPOSITIONS.includes(f.disposition)) throw new Error(`Invalid disposition on ${f.formationId}: ${f.disposition}`);
        dispCounts[f.disposition] += 1;
        bucketCounts[f.bucket] = (bucketCounts[f.bucket] ?? 0) + 1;
        const ref = digests.get(f.formationId);
        if (!ref) throw new Error(`Missing live ref for ${f.formationId}`);
        for (const k of ['bucket', 'definitionId', 'unitId', 'catalogPath', 'definitionDigestV1', 'passageDigest', 'candidateDigest']) {
            if (f[k] !== ref[k]) throw new Error(`Field ${k} mismatch on ${f.formationId}`);
        }
    }
    if (seen.size !== 29) throw new Error(`Expected 29 unique formations, got ${seen.size}`);
    for (const k of VALID_DISPOSITIONS) {
        if (dispCounts[k] !== pkg.formationsDispositionSummary.dispositionCounts[k]) {
            throw new Error(`Disposition count mismatch on ${k}: ${dispCounts[k]} vs ${pkg.formationsDispositionSummary.dispositionCounts[k]}`);
        }
    }
    for (const b of ['BUCKET_A', 'BUCKET_B', 'BUCKET_C_WAVE4']) {
        if (bucketCounts[b] !== pkg.formationsDispositionSummary.bucketsCounted[b]) {
            throw new Error(`Bucket count mismatch on ${b}: ${bucketCounts[b]} vs ${pkg.formationsDispositionSummary.bucketsCounted[b]}`);
        }
    }

    for (const h of pkg.decisionHandoffs) {
        for (const reqKey of REQUIRED_HANDOFF_FIELDS) {
            if (!(reqKey in h)) throw new Error(`Missing §12 handoff field ${reqKey} on ${h.decisionId}`);
        }
        for (const s of h.sourceReferences) {
            const rel = s.split(':')[0];
            if (!fs.existsSync(path.join(REPO_ROOT, rel))) {
                throw new Error(`Missing sourceReference path ${rel} on ${h.decisionId}`);
            }
        }
    }

    return {
        ok: true,
        packageSha256: pkg.packageSha256,
        pinnedDocuments: pkg.pinnedDocuments.length,
        formationsVerified: pkg.formations.length,
        dispositionCounts: dispCounts,
        decisionHandoffs: pkg.decisionHandoffs.length,
        v2KeysVerifiedInJsonCount: pkg.baseline.v2KeysVerifiedInJsonCount,
        v3ReleasedCount: pkg.baseline.v3ReleasedCount,
        v3WithheldCount: pkg.baseline.v3WithheldCount,
    };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
    const write = process.argv.includes('--write');
    const result = verifyPhase5aPackage({ write });
    console.log(JSON.stringify(result, null, 2));
}
