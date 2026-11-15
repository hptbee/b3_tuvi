// Private readiness/handoff metadata only. Does not review, revise, approve or publish content.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {REPO_ROOT, LIBRARIES, readSupportingInputs, deriveSupportingStarRelease} from '../../backend/scripts/buildStarRelease.mjs';
import {decisionProblem} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {listCatalogStars, getStarById} from '../../backend/src/engine/starCatalog.js';
import {canonicalJson, sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {buildBundle, writeBundle} from './prepare-ai-review.mjs';
import {MANIFEST_PATH, REPRODUCIBILITY, REVIEW_INPUT_BINDING, checkManifestAgainstDefinitions, definitionCitations, readManifest, sourceReproducibility as reproducibilityOf} from './rebuild-supporting-source-context.mjs';

export const MATRIX_PATH = 'docs/engineering/release-preparation/supporting-release-audit/matrix.generated.json';
/** Readiness of one record. Record integrity and source reproducibility are separate dimensions, and publication is never
 * changed here: a record whose review input is reproducible from the authorized source is classified by its gates. */
export function classifyReadiness({result, citations, decisions, publication, rejectionValidated = false, supersededByRevision = false, sourceReproducibility = REPRODUCIBILITY.NOT_REQUIRED}) {
    if (!Object.values(REPRODUCIBILITY).includes(sourceReproducibility)) throw Error(`Unknown source reproducibility: ${sourceReproducibility}`);
    if (!result.checks.integrity) return 'RECORD_BLOCKED';
    if (sourceReproducibility === REPRODUCIBILITY.NOT_REPRODUCIBLE) return 'SOURCE_BLOCKED';
    if (citations.some(c => c.unavailable || c.lfSha256Matches !== true)) return 'SOURCE_BLOCKED';
    if (!result.checks.regression) return 'REGRESSION_BLOCKED';
    if (result.eligible) return publication === 'released' ? 'RELEASED' : 'REVIEWED_RELEASE_ELIGIBLE';
    if (decisions.at(-1)?.decision === 'rejected') {
        if (!rejectionValidated || result.reasons.length !== 1 || result.reasons[0] !== 'AI_REJECTED') throw Error('Unclassified release gate: rejection not independently validated');
        return 'REVISION_REQUIRED';
    }
    // Unknown/stale/forged reviewer states must not be labelled ready for another review of the same digest.
    // A decision recorded for an older digest that a committed per-record revision superseded leaves AI_DIGEST_MISMATCH: the new digest has simply not been reviewed yet.
    const staleOnlyBecauseRevised = supersededByRevision === true && result.reasons.length === 1 && result.reasons[0] === 'AI_DIGEST_MISMATCH';
    if (!staleOnlyBecauseRevised && (result.reasons.length !== 1 || result.reasons[0] !== 'AI_NO_DECISION')) throw Error(`Unclassified release gate: ${result.reasons.join(', ')}`);
    return 'REVIEW_READY';
}

export function auditSupportingRelease({root = REPO_ROOT, writeBundles = false} = {}) {
    const inputs = readSupportingInputs(root);
    if (inputs.revisionProblem) throw Error(inputs.revisionProblem);
    const {evaluation, artifact} = deriveSupportingStarRelease(inputs);
    if (evaluation.fileReasons.length) throw Error(evaluation.fileReasons.join(', '));
    const packet = JSON.parse(inputs.packet), ledger = JSON.parse(inputs.aiLedger);
    const registries = LIBRARIES.supportingStarsV1.evaluator.readRegistries({...inputs, now: Date.now()});
    const committed = JSON.parse(fs.readFileSync(path.join(root, 'backend/src/knowledge/stars/supporting-star-release.v1.json'), 'utf8'));
    if (canonicalJson(committed) !== canonicalJson(artifact)) throw Error('STALE_SUPPORTING_RELEASE');
    // Tracked metadata only (locators, transforms, hashes): reproducibility never depends on this host's private cache.
    const manifest = readManifest(root);
    // Fails closed unless every manifest row matches the committed source definitions and an approved, report-backed
    // decision at the record's current digest. reviewInputSha256 itself is only recomputed locally (--verify).
    checkManifestAgainstDefinitions({root, manifest, inputs});
    const records = packet.records.map(record => {
        // A record that needs the complete original context is reviewable only from the private context rebuilt from the
        // authorized source (source-context manifest). If its registered base content is not releasable (for example it still
        // carries Han glosses), no review bundle can be built: that is a record-integrity problem, reported as such.
        // A declared secondary record (OD-SUP-TQ-01) is audited under its own record key `<starId>.<scope>`.
        const key = LIBRARIES.supportingStarsV1.evaluator.recordKeyOf(record);
        let bundle;
        try { bundle = buildBundle('supporting', key, {root}); } catch (error) {
            if (record.sourceEvidence?.fullOriginalReviewRequired !== true || !/not intact/.test(error.message)) throw error;
            bundle = {citations: [], reviewInputReadiness: 'BLOCKED_FULL_ORIGINAL_CONTEXT', blockedByRecordIntegrity: true};
        }
        const reproducibility = reproducibilityOf({record, manifest, required: bundle.reviewInputReadiness === 'BLOCKED_FULL_ORIGINAL_CONTEXT',
            citations: bundle.blockedByRecordIntegrity ? definitionCitations(record, packet.sourceFiles) : bundle.citations});
        const entry = ledger.entries.find(e => e.recordId === record.recordId);
        for (const key of ['recordId', 'contentDigest', 'sourceRevision', 'editorialVersion']) if (entry?.[key] !== record[key]) throw Error(`LEDGER_IDENTITY:${record.starId}:${key}`);
        if (getStarById(record.starId)?.displayName !== record.nameVi) throw Error(`CATALOG_IDENTITY:${record.starId}`);
        const result = evaluation.records.find(r => (r.recordKey ?? r.starId) === key);
        const item = committed.stars.find(s => s.starId === record.starId);
        // Per record: a star is served from at most one record, so a record is released only when the artifact carries its digest.
        const publication = item?.publication === 'released' && item.contentDigest !== record.contentDigest ? 'withheld' : item?.publication;
        const servedBy = publication === 'withheld' && item?.publication === 'released' ? packet.records.find(r => r.starId === record.starId && r.contentDigest === item.contentDigest)?.recordId ?? null : null;
        const decisions = entry.aiVerification.filter(d => d.reviewedDigest === record.contentDigest);
        const rejectionValidated = decisions.at(-1)?.decision === 'rejected' && decisionProblem(decisions.at(-1), {
            libraryId: packet.libraryId, starId: record.starId, contentDigest: record.contentDigest,
            profiles: registries.profiles, reports: inputs.reports, now: Date.now(), requireApproval: false
        }) === null;
        const revisionBases = new Set(Object.values(inputs.revisions ?? {}).flatMap(text => (JSON.parse(text).revisions ?? []).filter(r => r.starId === record.starId && r.base?.recordId === record.recordId).map(r => r.base.contentDigest)));
        const latestOlder = entry.aiVerification.at(-1);
        const supersededByRevision = decisions.length === 0 && latestOlder !== undefined && latestOlder.reviewedDigest !== record.contentDigest && revisionBases.has(latestOlder.reviewedDigest);
        const classification = classifyReadiness({result, citations: bundle.citations, decisions, publication, rejectionValidated, supersededByRevision, sourceReproducibility: reproducibility.status});
        if (writeBundles && bundle.reviewInputReadiness !== 'BLOCKED_FULL_ORIGINAL_CONTEXT') writeBundle(root, 'supporting', key, bundle);
        return {
            starId: record.starId, recordId: record.recordId, sourceRevision: record.sourceRevision,
            editorialVersion: record.editorialVersion, contentDigest: record.contentDigest,
            // Separate dimensions: publication = `release` (artifact), recordIntegrity, source.reproducibility (tracked files only),
            // source.authentication and source.rights (ledger). `classification` is the readiness summary over them.
            classification, recordIntegrity: result.checks.integrity ? 'INTACT' : 'NOT_INTACT',
            source: {integrity: result.checks.integrity, reproducibility: reproducibility.status, reproducibilityBasis: reproducibility.basis,
                contextSha256: reproducibility.contextSha256,
                ...(reproducibility.status === REPRODUCIBILITY.REPRODUCIBLE_WITH_AUTHORIZED_SOURCE ? {reviewInputBinding: REVIEW_INPUT_BINDING} : {}),
                citationCount: bundle.citations.length,
                spans: bundle.citations.map(c => ({key: c.key, path: c.sourceDefinition?.path ?? null, lfSha256: c.lfSha256,
                    checked: c.lfSha256Matches === true && !c.unavailable})),
                fidelity: 'REQUIRES_INDEPENDENT_EDITORIAL_VERDICT', authentication: entry.sourceAuthentication.status, rights: entry.rights.status},
            regression: result.checks.regression ? 'PASS' : 'FAIL', review: decisions.length ? 'RECORDED_CURRENT_DIGEST' : 'REVIEW_NOT_PERFORMED',
            currentDecisions: decisions, release: publication, ...(servedBy ? {starServedBy: servedBy} : {}),
            // The default bundle of a complete-context record stays BLOCKED_FULL_ORIGINAL_CONTEXT; it blocks only when the
            // complete context is not reproducible from tracked metadata.
            blockers: [...result.reasons, ...(reproducibility.status === REPRODUCIBILITY.NOT_REPRODUCIBLE ? ['BLOCKED_FULL_ORIGINAL_CONTEXT'] : [])],
            handoff: {path: `.b3/ai-review/supporting/${key}.json`, canonicalJsonSha256: sha256Hex(canonicalJson(bundle)),
                command: `node scripts/release/prepare-ai-review.mjs --library supporting --star ${key}`,
                ...(bundle.reviewInputReadiness ? {defaultReviewInputReadiness: bundle.reviewInputReadiness} : {}),
                ...(reproducibility.status === REPRODUCIBILITY.REPRODUCIBLE_WITH_AUTHORIZED_SOURCE ? {completeSourceContext: {
                    rebuild: 'node scripts/release/rebuild-supporting-source-context.mjs --pdf <authorized PDF>',
                    command: `node scripts/release/prepare-ai-review.mjs --library supporting --star ${key} --complete-source-context`,
                    reviewInputSha256: reproducibility.reviewInputSha256}} : {})}, pr: null
        };
    });
    const ready = records.filter(r => r.classification === 'REVIEW_READY');
    const batchCount = Math.ceil(ready.length / 5);
    const batchSize = batchCount ? Math.floor(ready.length / batchCount) : 0;
    const extra = batchCount ? ready.length % batchCount : 0;
    let batchOffset = 0;
    const batches = Array.from({length: batchCount}, (_, i) => {
        const size = batchSize + (i < extra ? 1 : 0);
        const batch = ready.slice(batchOffset, batchOffset + size).map(r => r.starId);
        batchOffset += size;
        return batch;
    });
    const count = values => Object.fromEntries([...new Set(values)].sort().map(k => [k, values.filter(v => v === k).length]));
    // Provenance is the tracked inputs themselves (the artifact's input hashes plus the manifest), never a moving Git ref,
    // so --check fails only when an input changes, not whenever origin/main moves.
    return {schema: 'b3.supporting-release-readiness/2',
        derivedFrom: {...artifact.derivedFrom, sourceContextManifest: MANIFEST_PATH, sourceContextManifestSha256: sha256Hex(canonicalJson(manifest))},
        policy: artifact.policy, catalogSupporting: listCatalogStars().filter(s => s.category === 'phu_tinh').length,
        canonical: records.length, released: records.filter(r => r.release === 'released').length,
        classifications: count(records.map(r => r.classification)),
        sourceReproducibility: count(records.map(r => r.source.reproducibility)),
        recordIntegrity: count(records.map(r => r.recordIntegrity)),
        registeredReviewers: [...registries.profiles].map(([profileId, profile]) => ({profileId, model: profile.model, tier: profile.tier,
            authorized: profile.authorized, roles: profile.roles})),
        reviewerAccess: {status: 'REVIEW_NOT_PERFORMED', reason: 'This tool only prepares handoffs and never invokes a reviewer. The session capability check and actual review results must be reported separately. GPT agents are not eligible substitutes.'},
        batches, records};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const args = process.argv.slice(2);
    if (args.length !== 1 || !['--check', '--write', '--prepare'].includes(args[0])) throw Error('Use --check, --write or --prepare (local bundles plus matrix)');
    const matrix = auditSupportingRelease({writeBundles: args[0] === '--prepare'}), text = JSON.stringify(matrix, null, 2) + '\n';
    const target = path.join(REPO_ROOT, MATRIX_PATH);
    if (args[0] === '--check') {if (fs.readFileSync(target, 'utf8').replaceAll('\r\n', '\n') !== text) throw Error('STALE_SUPPORTING_MATRIX');}
    else {fs.mkdirSync(path.dirname(target), {recursive: true}); fs.writeFileSync(target, text);}
    console.log(JSON.stringify({canonical: matrix.canonical, released: matrix.released, classifications: matrix.classifications, batches: matrix.batches, review: matrix.reviewerAccess.status}));
}
