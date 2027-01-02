/**
 * R53/R54 — inactive shared preflight for fresh, execution-bound review evidence.
 * This is an internal proposal protocol, NOT a host receipt format or an authority gate.
 * No code in the recording/release/runtime paths calls this module.
 *
 * Trusted inputs must be constructed by a future independently reviewed host/base adapter.
 * Passing JSON (including a self-asserted completion, requested model or catalogue entry)
 * to this function cannot establish that trust. A successful structural preflight is never
 * QA registration, editorial approval, domain adoption, source authentication or rights.
 */
import { createHash } from 'node:crypto';
import { parseStrictJson } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import { readReport, DIMENSIONS, AI_RUBRIC_VERSION, modelPolicyProblem } from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { V3_LIBRARY_ID, tokenOf } from '../../backend/src/knowledge/v3Release/v3Content.js';

export const INTAKE_SCHEMA = 'b3.fresh-review-proposal/1';
export const EVENT_SCHEMA = 'b3.fresh-review-preflight-event/2';
export const bytesSha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const valid = (ok, code) => { if (!ok) throw new Error(code); };
const exact = (o, keys) => o !== null && typeof o === 'object' && !Array.isArray(o)
    && Object.keys(o).length === keys.length && keys.every(k => Object.hasOwn(o, k));
const hex = (s, n = 64) => typeof s === 'string' && s.length === n && /^[0-9a-f]+$/.test(s);
const nonblank = s => typeof s === 'string' && s.trim().length > 0 && s === s.trim()
    && !/^(TODO|TBD|N\/A|placeholder|unknown|<.*>)$/i.test(s);
const timestamp = s => typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(s)
    && Number.isFinite(Date.parse(s)) && new Date(s).toISOString() === (s.includes('.') ? s : s.replace(/Z$/, '.000Z'));
const time = s => Date.parse(s);
const sameTime = (a, b) => timestamp(a) && timestamp(b) && time(a) === time(b);
const isBytes = b => Buffer.isBuffer(b) || b instanceof Uint8Array;
function decode(b) {
    valid(isBytes(b), 'RAW_BYTES_REQUIRED');
    // Decode without replacement characters; hash exact received bytes (not reserialized JSON).
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { throw new Error('INVALID_UTF8'); }
}
function pinned(bytes, sha) {
    valid(isBytes(bytes) && hex(sha) && bytesSha256(bytes) === sha, 'RAW_BYTES_PIN_MISMATCH');
}
const tuple = (o, fields) => JSON.stringify(fields.map(f => o[f]));
// A unit/digest in another queue is still the same review item. Domain stages are genuinely distinct.
const itemKey = r => JSON.stringify([r.repo,r.role,r.role === 'domain' ? r.phase : null,r.libraryId,r.starId,r.unit,r.digest]);
const lineageKey = (r, digest) => JSON.stringify([r.repo,r.queue,r.libraryId,r.starId,r.unit,digest]);
function targetValid(r){
    if(r.role==='domain')return r.libraryId===null&&r.starId===null;
    if(!nonblank(r.libraryId)||!nonblank(r.starId))return false;
    if((r.role==='qa'||r.phase==='new_digest')&&r.libraryId!==V3_LIBRARY_ID)return false;
    if(r.libraryId!==V3_LIBRARY_ID)return true;
    try{return tokenOf(r.unit)===r.starId;}catch{return false;}
}
const identityFields = ['actor', 'accountableActor', 'canonicalIdentity', 'aliases'];
function identities(x) {
    valid(exact(x, identityFields) && Array.isArray(x.aliases), 'IDENTITY_SCHEMA');
    const ids = [x.actor, x.accountableActor, x.canonicalIdentity, ...x.aliases];
    valid(ids.every(nonblank) && new Set(x.aliases).size === x.aliases.length, 'IDENTITY_SHAPE');
    return new Set(ids);
}
const disjoint = (a, b) => [...a].every(v => !b.has(v));
const sameIdentity = (a, b) => {
    identities(a); identities(b);
    return a.actor === b.actor && a.accountableActor === b.accountableActor
        && a.canonicalIdentity === b.canonicalIdentity
        && JSON.stringify([...a.aliases].sort()) === JSON.stringify([...b.aliases].sort());
};

const assignmentFields = ['id', 'role', 'phase', 'repo', 'queue', 'unit', 'libraryId', 'starId', 'commit',
    'digest', 'source', 'bundle', 'rubric', 'rubricVersion', 'issuedAt', 'hold', 'authorIdentities', 'authorSessions',
    'oldDigest', 'transitionId', 'domainRecordSha256'];
const proposalFields = ['schema', 'role', 'phase', 'repo', 'queue', 'unit', 'libraryId', 'starId', 'commit',
    'digest', 'source', 'bundle', 'rubric', 'rubricVersion', 'profileId', 'provider', 'model', 'identity', 'assignment',
    'session', 'task', 'turn', 'execution', 'reviewedAt', 'verdict', 'reportSha256', 'qaReceipt'];
const profileFields = ['id', 'role', 'provider', 'model', 'tier', 'rubric', 'rubricVersion', 'identity',
    'registeredAt', 'registryCommit', 'policyCommit'];
const completionFields = ['role', 'assignment', 'task', 'turn', 'execution', 'session', 'provider', 'requestedModel',
    'executedModel', 'identity', 'status', 'fallback', 'startedAt', 'completedAt', 'reportSha256', 'bundle',
    'executionEvidenceSha256'];
const transitionFields = ['id', 'repo', 'queue', 'unit', 'libraryId', 'starId', 'oldCommit', 'newCommit', 'oldDigest', 'newDigest',
    'oldSource', 'newSource', 'oldBundle', 'newBundle', 'oldAssignment', 'newAssignment', 'qaReceipt',
    'revisionAt', 'revisionEvidenceSha256'];
const eventFields = ['schema', 'receipt', 'repo', 'queue', 'unit', 'libraryId', 'starId', 'role', 'phase', 'digest', 'commit', 'source',
    'bundle', 'assignment', 'session', 'task', 'turn', 'execution', 'reviewedAt', 'identity', 'authors',
    'qaReceipt', 'verdict', 'authorSessions', 'domainRecordSha256'];
const phases = Object.freeze({ qa: ['old_digest'], editorial: ['candidate_digest', 'new_digest'],
    domain: ['domain_primary', 'domain_adversarial'] });

const pendingAstra = Object.freeze(['gpt-6.2-astra','gpt-6.3-astra','gpt-6-astra']);
// This is a *fresh preflight* restriction, NOT a rewrite of existing QA/domain
// allowlists or a registration. These exact tuples already occur in their own
// roles; no tuple is inferred for Astra from a catalogue or owner decision.
const qaProviders = Object.freeze({
    'claude-opus-5-5':'anthropic', 'claude-fable-5-1':'anthropic',
    'gemini-4-carbon-high':'google', 'gemini-4-hydrogen-high':'google',
    'gemini-4-carbon-medium':'google',
});
function roleModelProblem(p) {
    if (pendingAstra.includes(p.model)) return 'ASTRA_ROLE_POLICY_PENDING';
    if (p.role === 'editorial') return modelPolicyProblem({...p,kind:'ai'}) ? 'EDITORIAL_MODEL_POLICY' : null;
    if (p.role === 'qa') return Object.hasOwn(qaProviders,p.model) && qaProviders[p.model] === p.provider ? null : 'QA_MODEL_POLICY';
    // Phase 13's prospective fresh domain preflight is limited to the current
    // Carbon High route; the existing delegated-decision machinery is unchanged.
    return p.role === 'domain' && p.model === 'gemini-4-carbon-high' && p.provider === 'google' ? null : 'DOMAIN_MODEL_POLICY';
}

/** Validate native report shape WITHOUT calling the live recording CLI or changing its policy. */
function validateEditorial(text, r, p) {
    const parsed = readReport(text);
    valid(!parsed.reason, parsed.reason || 'EDITORIAL_REPORT_MALFORMED');
    const report = parsed.value;
    valid(report.libraryId === r.libraryId && report.starId === r.starId && report.reviewedDigest === r.digest
        && report.profileId === p.id && report.model === r.model && report.rubricVersion === r.rubricVersion
        && report.rubricVersion === AI_RUBRIC_VERSION && sameTime(report.reviewedAt, r.reviewedAt)
        && report.decision === r.verdict, 'EDITORIAL_REPORT_BINDING');
    valid(p.tier === 'default' || p.tier === 'escalation', 'EDITORIAL_TIER');
    valid(p.tier !== 'escalation' || nonblank(report.escalationReason), 'EDITORIAL_ESCALATION_REASON');
    valid(report.decision !== 'approved' || nonblank(report.provenanceEvidence), 'EDITORIAL_PROVENANCE_CLAIM_MISSING');
    valid(DIMENSIONS.every(key => {
        const d = report.dimensions[key];
        return (d.verdict === 'FAIL' || !d.findings.some(f => ['HIGH', 'MEDIUM'].includes(f.severity)))
            && (report.decision !== 'approved' || d.verdict !== 'FAIL');
    }), 'EDITORIAL_BLOCKING_FINDING');
}
function validateQA(text, r) {
    let report;
    try { report = parseStrictJson(text); } catch { throw new Error('QA_REPORT_MALFORMED'); }
    valid(report?.schema === 'b3.v3-qa-finding/1' && report.libraryId === r.libraryId
        && report.libraryId === 'v3-interpretation-units' && report.starId === r.starId
        && report.unitId === r.unit && report.reviewedDigest === r.digest && report.bundleSha256 === r.bundle
        && report.reviewer?.kind === 'ai-agent' && report.reviewer.model === r.model
        && report.reviewer.provider === r.provider && report.reviewer.agentId === r.identity.actor
        && sameTime(report.reviewedAt, r.reviewedAt) && report.verdict === r.verdict
        && report.verdict === 'defect_confirmed', 'QA_REPORT_BINDING');
    // A fresh proposal may not introduce statuses or authority claims via extra fields.
    valid(Object.keys(report).every(k => [
        'schema','libraryId','unitId','starId','reviewedDigest','bundleSha256','allegedDefect','verdict','findings',
        'recommendedFix','fixNeedsConditionChange','reviewer','reviewedAt','requiredSourceRefs'
    ].includes(k)) && exact(report.reviewer, ['kind', 'provider', 'model', 'agentId']), 'QA_REPORT_SCHEMA');
    valid(Array.isArray(report.findings) && report.findings.length > 0
        && report.findings.every(f => exact(f, ['defect', 'evidence', 'severity', 'servingUnsafe'])
            && nonblank(f.defect) && nonblank(f.evidence) && ['HIGH','MEDIUM','LOW','INFO'].includes(f.severity)
            && typeof f.servingUnsafe === 'boolean')
        && report.findings.some(f => ['HIGH','MEDIUM'].includes(f.severity)), 'QA_NOT_CONFIRMING');
    valid(nonblank(report.allegedDefect) && nonblank(report.recommendedFix)
        && typeof report.fixNeedsConditionChange === 'boolean', 'QA_REPORT_SCHEMA');
    valid(!Object.hasOwn(report,'requiredSourceRefs') || (Array.isArray(report.requiredSourceRefs)
        && report.requiredSourceRefs.every(nonblank) && new Set(report.requiredSourceRefs).size === report.requiredSourceRefs.length),
    'QA_REPORT_SCHEMA');
}
function validateDomain(text, r, a, domainRecordBytes, domainSpecBytes) {
    // The host output is the actual analysis, not the composite adoption record. The
    // independently supplied record is a pin/identity binding only, never an adoption.
    valid(nonblank(text.trim()), 'DOMAIN_ANALYSIS_EMPTY');
    pinned(domainRecordBytes, a.domainRecordSha256);
    pinned(domainSpecBytes,r.digest);
    let record;
    try { record = parseStrictJson(decode(domainRecordBytes)); } catch { throw new Error('DOMAIN_RECORD_MALFORMED'); }
    const slot = r.phase === 'domain_primary' ? 'primary' : 'adversarial';
    const analysis = record?.analyses?.[slot];
    const pathOk = p => typeof p==='string' && /^docs\/[A-Za-z0-9._/-]+\.md$/.test(p) && !p.split('/').includes('..');
    valid(record?.schema === 'b3.ai-delegated-domain-decision/1'
        && record.decisionKind === 'AI_DELEGATED_DOMAIN_DECISION' && record.id === r.unit
        && record.reviewedCommit === r.commit && record.decisionRef?.specSha256 === r.digest
        && analysis?.sha256 === r.reportSha256 && analysis?.agentId === r.identity.actor
        && analysis?.model === r.model && pathOk(analysis?.path)
        && pathOk(record.analyses?.primary?.path) && pathOk(record.analyses?.adversarial?.path)
        && record.analyses.primary.path !== record.analyses.adversarial.path
        && record.analyses.primary.agentId !== record.analyses.adversarial.agentId
        && analysis?.role === (slot === 'primary' ? 'PRIMARY_ANALYSIS' : 'INDEPENDENT_ADVERSARIAL_REVIEW'),
    'DOMAIN_ANALYSIS_BINDING');
    // Domain analysis needs a separate substantive/adoption review, not a publication verdict.
    valid(r.verdict === 'analysis_only', 'DOMAIN_NOT_EDITORIAL');
}

/**
 * Preflight against an independently supplied, previously accepted trust snapshot and history.
 * The intended adapter must independently verify accepted Git base/ancestry, exact committed
 * profile/policy bytes, author identity aliases, report/completion bytes and revision evidence.
 * It must transactionally replace/append history in a protected state store if ever activated.
 * There is deliberately no path/CLI accepting a submission's own trust snapshot or writing
 * events, no provider adapter, and no runtime release import. This function writes nothing.
 */
export function preflightFreshReview(r, {
    trust, priorEvents, reportBytes, bundleBytes, sourceBytes, rubricBytes, executionEvidenceBytes,
    revisionEvidenceBytes, domainRecordBytes, domainSpecBytes,
} = {}) {
    valid(exact(r, proposalFields) && r.schema === INTAKE_SCHEMA && Object.hasOwn(phases, r.role)
        && phases[r.role].includes(r.phase), 'PROPOSAL_SCHEMA');
    valid([r.repo,r.unit,r.profileId,r.provider,r.model,r.assignment,r.session,r.task,r.turn,r.execution,r.rubricVersion]
        .every(nonblank) && [r.queue,r.digest,r.source,r.bundle,r.rubric,r.reportSha256].every(s => hex(s))
        && hex(r.commit,40) && timestamp(r.reviewedAt), 'PROPOSAL_SHAPE');
    valid(targetValid(r),'ROLE_TARGET_BINDING');
    pinned(reportBytes,r.reportSha256); pinned(bundleBytes,r.bundle);
    pinned(sourceBytes,r.source); pinned(rubricBytes,r.rubric);
    valid(exact(trust, ['repo','queue','acceptedBase','policyCommit','registryCommit','now','maxAgeMs',
        'profiles','assignments','completed','transitions']) && r.repo === trust.repo && r.queue === trust.queue
        && [trust.acceptedBase,trust.policyCommit,trust.registryCommit].every(s => hex(s,40))
        && trust.policyCommit !== trust.registryCommit && timestamp(trust.now)
        && Number.isSafeInteger(trust.maxAgeMs) && trust.maxAgeMs > 0 && trust.maxAgeMs <= 86400000,
    'TRUST_CONTEXT');
    for (const [rows,key] of [[trust.profiles,'id'],[trust.assignments,'id'],[trust.completed,'execution'],[trust.transitions,'id']]) {
        valid(Array.isArray(rows) && rows.every(x => nonblank(x?.[key]))
            && new Set(rows.map(x => x[key])).size === rows.length, 'TRUST_DUPLICATE');
    }
    const a = trust.assignments.find(x => x.id === r.assignment);
    valid(exact(a,assignmentFields) && a.hold === false
        && ['role','phase','repo','queue','unit','libraryId','starId','commit','digest','source','bundle','rubric','rubricVersion']
            .every(k => a[k] === r[k]), 'ASSIGNMENT_BINDING');
    valid(r.phase === 'new_digest' || r.commit === trust.acceptedBase, 'TRUST_BASE_BINDING');
    valid(r.role === 'domain' ? hex(a.domainRecordSha256) : a.domainRecordSha256 === null, 'ROLE_TARGET_BINDING');
    valid(r.phase === 'new_digest' ? hex(a.oldDigest) && nonblank(a.transitionId)
        : a.oldDigest === null && a.transitionId === null && r.qaReceipt === null,'UNEXPECTED_QA_CHAIN');
    const p = trust.profiles.find(x => x.id === r.profileId);
    valid(exact(p,profileFields) && ['role','provider','model','rubric','rubricVersion'].every(k => p[k] === r[k])
        && p.registryCommit === trust.registryCommit && p.policyCommit === trust.policyCommit
        && sameIdentity(p.identity,r.identity) && (r.role === 'editorial' ? ['default','escalation'].includes(p.tier) : p.tier === null),
    'PRIOR_ROLE_REGISTRATION');
    const policyProblem = roleModelProblem(p);
    valid(!policyProblem, policyProblem);
    valid([p.registeredAt,a.issuedAt].every(timestamp)
        && time(p.registeredAt) < time(a.issuedAt) && time(a.issuedAt) <= time(r.reviewedAt)
        && time(r.reviewedAt) <= time(trust.now) && time(trust.now)-time(r.reviewedAt) <= trust.maxAgeMs,
    'TIME_BINDING');
    const reviewerIds = identities(r.identity);
    valid(Array.isArray(a.authorIdentities) && a.authorIdentities.length && Array.isArray(a.authorSessions)
        && a.authorSessions.length && a.authorSessions.every(nonblank), 'AUTHOR_PROVENANCE');
    const authors = new Set(a.authorIdentities.flatMap(x => [...identities(x)]));
    valid(disjoint(reviewerIds,authors) && !a.authorSessions.includes(r.session),'SELF_REVIEW');

    const e = trust.completed.find(x => x.execution === r.execution);
    valid(exact(e,completionFields) && e.status === 'COMPLETED' && e.fallback === false
        && ['role','assignment','task','turn','execution','session','provider','bundle','reportSha256'].every(k => e[k] === r[k])
        && e.requestedModel === r.model && e.executedModel === r.model && sameIdentity(e.identity,r.identity)
        && timestamp(e.startedAt) && sameTime(e.completedAt,r.reviewedAt)
        && time(a.issuedAt) <= time(e.startedAt) && time(e.startedAt) <= time(e.completedAt),
    'COMPLETED_EXECUTION_BINDING');
    pinned(executionEvidenceBytes,e.executionEvidenceSha256);

    // Independently accepted event history must include all previous relevant queues. The
    // immutable keys prevent reuse within a batch, across roles/queues and across restarts.
    valid(Array.isArray(priorEvents), 'REPLAY_STATE_REQUIRED');
    const seen = new Set();
    for (const prior of priorEvents) {
        valid(exact(prior,eventFields) && prior.schema === EVENT_SCHEMA && hex(prior.receipt)
            && [prior.repo,prior.unit,prior.assignment,prior.session,prior.task,prior.turn,prior.execution,prior.verdict].every(nonblank)
            && [prior.queue,prior.digest,prior.source,prior.bundle].every(s=>hex(s))
            && hex(prior.commit,40) && timestamp(prior.reviewedAt) && Object.hasOwn(phases,prior.role)
            && phases[prior.role].includes(prior.phase) && targetValid(prior) && Array.isArray(prior.authors) && prior.authors.length
            && prior.authors.every(nonblank) && Array.isArray(prior.authorSessions) && prior.authorSessions.length
            && prior.authorSessions.every(nonblank) && (prior.role==='domain' ? hex(prior.domainRecordSha256) : prior.domainRecordSha256===null)
            && (prior.phase==='new_digest' ? hex(prior.qaReceipt) : prior.qaReceipt===null), 'REPLAY_STATE_INVALID');
        identities(prior.identity);
        const keys = ['receipt:'+prior.receipt,'assignment:'+prior.assignment,'session:'+prior.session,
            'execution:'+prior.execution,'task-turn:'+tuple(prior,['task','turn']),'item:'+itemKey(prior)];
        if(prior.qaReceipt!==null) keys.push('consumed-qa:'+prior.qaReceipt);
        valid(keys.every(k=>!seen.has(k)), 'REPLAY_STATE_DUPLICATE');
        keys.forEach(k=>seen.add(k));
    }
    valid(!['assignment:'+r.assignment,'session:'+r.session,'execution:'+r.execution,
        'task-turn:'+tuple(r,['task','turn']),'item:'+itemKey(r)].some(k=>seen.has(k)),'REPLAY');
    const text = decode(reportBytes);
    if (r.role === 'qa') validateQA(text,r);
    if (r.role === 'editorial') validateEditorial(text,r,p);
    if (r.role === 'domain') {
        validateDomain(text,r,a,domainRecordBytes,domainSpecBytes);
        if (r.phase === 'domain_adversarial') {
            const primary = priorEvents.find(x=>x.role==='domain' && x.phase==='domain_primary'
                && x.repo===r.repo && x.queue===r.queue && x.unit===r.unit && x.digest===r.digest && x.commit===r.commit
                && x.domainRecordSha256===a.domainRecordSha256);
            valid(primary && disjoint(reviewerIds,identities(primary.identity)) && disjoint(reviewerIds,new Set(primary.authors))
                && disjoint(identities(primary.identity),authors) && !primary.authorSessions.includes(r.session)
                && !a.authorSessions.includes(primary.session), 'DOMAIN_REVIEW_NOT_INDEPENDENT');
            valid(time(primary.reviewedAt)<time(a.issuedAt) && time(primary.reviewedAt)<time(e.startedAt)
                && time(primary.reviewedAt)<time(r.reviewedAt),'DOMAIN_REVIEW_NOT_AFTER_PRIMARY');
        }
    }
    if (r.phase === 'new_digest') {
        const prior = priorEvents.find(x=>x.role==='qa' && x.verdict==='defect_confirmed'
            && lineageKey(x,x.digest)===lineageKey(r,a.oldDigest));
        valid(prior && prior.receipt===r.qaReceipt && r.digest!==prior.digest && r.commit!==prior.commit
            && disjoint(reviewerIds,identities(prior.identity)) && disjoint(reviewerIds,new Set(prior.authors))
            && disjoint(identities(prior.identity),authors) && !prior.authorSessions.includes(r.session)
            && !a.authorSessions.includes(prior.session), 'QA_NEW_DIGEST_CHAIN');
        const t = trust.transitions.find(x=>x.id===a.transitionId);
        valid(exact(t,transitionFields) && t.repo===r.repo && t.queue===r.queue && t.unit===r.unit
            && t.libraryId===r.libraryId && t.starId===r.starId
            && t.oldCommit===prior.commit && t.oldCommit===trust.acceptedBase && t.newCommit===r.commit
            && t.oldDigest===prior.digest && t.newDigest===r.digest && t.oldSource===prior.source && t.newSource===r.source
            && t.oldBundle===prior.bundle && t.newBundle===r.bundle && t.oldAssignment===prior.assignment
            && t.newAssignment===a.id && t.qaReceipt===prior.receipt && timestamp(t.revisionAt)
            && time(prior.reviewedAt)<time(t.revisionAt) && time(t.revisionAt)<=time(a.issuedAt),'TRUSTED_REVISION_TRANSITION');
        pinned(revisionEvidenceBytes,t.revisionEvidenceSha256);
        valid(!priorEvents.some(x=>x.qaReceipt===r.qaReceipt),'QA_RECEIPT_REUSED');
    }
    // Use exact report bytes + the exact normalized binding fields in fixed field order.
    const normalizedIdentity = Object.fromEntries(identityFields.map(k=>[k,k==='aliases' ? [...r.identity.aliases].sort() : r.identity[k]]));
    const receipt = bytesSha256(Buffer.from(tuple({...r,identity:normalizedIdentity},proposalFields)));
    valid(!seen.has('receipt:'+receipt),'REPLAY');
    const event = {schema:EVENT_SCHEMA,receipt,repo:r.repo,queue:r.queue,unit:r.unit,libraryId:r.libraryId,starId:r.starId,role:r.role,phase:r.phase,
        digest:r.digest,commit:r.commit,source:r.source,bundle:r.bundle,assignment:r.assignment,session:r.session,
        task:r.task,turn:r.turn,execution:r.execution,reviewedAt:r.reviewedAt,identity:structuredClone(r.identity),
        authors:[...authors],qaReceipt:r.qaReceipt,verdict:r.verdict,authorSessions:[...a.authorSessions],domainRecordSha256:a.domainRecordSha256};
    return { status:'STRUCTURALLY_VALID_PENDING_AUTHORITY', event, publication:false, authority:false,
        sourceAuthentication:false, rights:false, registration:false };
}
