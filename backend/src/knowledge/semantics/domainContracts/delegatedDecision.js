// AI_DELEGATED_DOMAIN_DECISION (decision kind, schema b3.ai-delegated-domain-decision/1). Pure validator; no fs, no clock.
//
// A delegated record lets a domain decision be prepared by AI agents under a RECORDED Owner delegation instruction. It is not an
// Owner adoption and never claims to be one. It is active only when ALL of these hold (authority.js enforces the last three):
//   (a) the delegation quotes a registered Owner instruction verbatim (date, channel, no signature, no GitHub comment invented);
//   (b) a primary AI analysis and an independent adversarial AI review are attached: distinct agent ids, files whose LF sha256 match;
//   (c) the Lead's selection with rationale; (d) the exact scope = the decisions the selected statements activate, plus the
//       questions explicitly left UNRESOLVED; (e) the record LF sha256 is pinned in adoptionPins.json (existing pin mechanism);
//   (f) the record and its pin are on the trusted base (origin/main) with immutable history - i.e. only after the Owner
//       (CODEOWNERS) merged the PR introducing it into main. On any other branch the runtime keeps it inactive.
// Nothing here loosens the Owner-adoption path. An Owner record and a delegated record for the same contract are never combined:
// both present closes that contract (DELEGATED_CONFLICTS_WITH_OWNER_RECORD) until one is removed through a reviewed main merge.
import { sha256Hex } from '../../stars/starContent.js';
import { lf } from '../../stars/aiReleasePolicy.js';
import { BOOTSTRAP_OWNER, isIsoTimestamp, parseStrictJson } from '../../stars/starReleaseGates.js';
import { STATEMENT_IDS, D1_PROFILE_PIN, DK, decisionKey, specOf, delegatedRecordPathFor } from './contracts.js';
import { loadSourceProfiles } from '../sourceBrightness/sourceBrightness.js';
import { profileContentSha256 } from '../brightnessProfiles.js';

import { LEGACY_DELEGATIONS } from './legacyDelegationDigests.js';

export const DOMAIN_EXTENSION = 'OWNER-DELEGATION-2026-12-31';
import { DOT_MODELS, matchesDotReceipt } from './dotReceipts.js';
// A null provider is valid only through the Dot host-admission path below.
export const DOMAIN_PROVIDERS = Object.freeze({
    'gemini-4-carbon-high': 'google',
    'gpt-6.3-astra': null,
    'gpt-6.2-astra': null,
    'gpt-6-astra': null,
});
const legacyDigests = new Set(Object.values(LEGACY_DELEGATIONS));

export const DELEGATED_KIND = 'AI_DELEGATED_DOMAIN_DECISION';
export const DELEGATED_SCHEMA = 'b3.ai-delegated-domain-decision/1';
export const DELEGATED_STATUS = 'DELEGATED_DECISION_RECORDED';
export const DELEGATED_EFFECTIVENESS = 'ONLY_AFTER_OWNER_MERGE_TO_MAIN';
export const DELEGATION_CHANNEL = 'chat with Claude Code session';
export const delegatedPathFor = delegatedRecordPathFor;

/**
 * Registered Owner delegation instructions, quoted verbatim. Adding one is a reviewed code change that itself only takes effect on
 * main. The text is a general delegation; it is NOT an Owner adoption of any specific profile or statement set.
 */
export const DELEGATION_INSTRUCTIONS = Object.freeze([Object.freeze({
    id: 'OWNER-DELEGATION-2026-11-09',
    date: '2026-11-09',
    channel: DELEGATION_CHANNEL,
    ownerLogin: BOOTSTRAP_OWNER,
    verbatim: 'Complete the QA and coverage work autonomously. I do not have sufficient Tử Vi domain expertise to personally adjudicate classical interpretations. Delegate specialist analysis and review to independent Claude sub-agents, make evidence-based recommendations and decisions, and do not repeatedly ask me for approval.',
}), Object.freeze({
    id: 'OWNER-DELEGATION-2026-12-06',
    date: '2026-12-06',
    channel: 'chat with Antigravity session',
    ownerLogin: BOOTSTRAP_OWNER,
    verbatim: 'cho prompt để anti làm tiếp đi, có gì cần quyết định thì có Carbon High tự quyết định như trước\nLàm cho xong hết phụ tinh đi',
}), Object.freeze({
    id: 'OWNER-DELEGATION-2026-12-07',
    date: '2026-12-07',
    channel: 'chat with Antigravity session',
    ownerLogin: BOOTSTRAP_OWNER,
    verbatim: 'The Owner authorizes eligible technical, semantic, interpretive, editorial, and domain-contract decisions within this new campaign to be evaluated and selected by Gemini Carbon High (`gemini-4-carbon-high`), following the successful `OD-DEL-CARBON-ULTIMATE-01` precedent.\nWhen directly submitted by the Owner, this instruction provides bounded written delegation for this campaign.',
}), Object.freeze({
    id: 'OWNER-DELEGATION-2026-12-27',
    date: '2026-12-27',
    channel: 'chat with Antigravity session',
    ownerLogin: BOOTSTRAP_OWNER,
    verbatim: 'dùng Carbon high để quyết định thay owner nha',
}), Object.freeze({
    id: 'OWNER-DELEGATION-2026-12-29',
    date: '2026-12-29',
    channel: 'chat with Antigravity session',
    ownerLogin: BOOTSTRAP_OWNER,
    verbatim: 'Ok ủy quyền luôn cho Carbon High xử lý Scope-008 như Scope-006 và 007 đi, cập nhật lại prompt để Anti 1 chạy liên tục ko cần dừng chờ mình duyệt nha',
}), Object.freeze({
    // OD-DEL-CARBON-PHASE13-01.decision.md (LF SHA-256 6f6ce596cfabe0bcbde85e9e6357f808099a2f3cd3a40b1fccaae33e5c3e0516),
    // relayed on https://github.com/hptbee/b3_tuvi/issues/1149#issuecomment-8207144479
    id: 'OWNER-DELEGATION-2026-12-30',
    date: '2026-12-30',
    channel: 'chat with Antigravity session',
    ownerLogin: BOOTSTRAP_OWNER,
    verbatim: 'The owner explicitly authorizes Anti 1 to execute Phase 13\ncontinuously without waiting for routine owner confirmation.\n\nContinue using Gemini Carbon High as the delegated domain\ndecision reviewer, following the established Scope-006,\nScope-007 and Scope-008 governance processes.\n\nThis delegation applies to:\n\n- Scope-009.\n- Additional Phase 13 domain decision scopes when necessary.\n- Interpretation methodology.\n- Evidence-backed source reconciliation.\n- Conflicting domain-rule analysis.\n- Formation eligibility.\n- Supporting-star applicability.\n- Brightness applicability where supported.\n- Cross-palace interpretation methodology.\n- Editorial decisions.\n- Withheld candidate reconsideration.\n- Domain ambiguity resolution within delegated boundaries.',
}), Object.freeze({
    id: DOMAIN_EXTENSION,
    date: '2026-12-31',
    channel: 'ChatGPT Dot',
    ownerLogin: BOOTSTRAP_OWNER,
    verbatim: "UPDATED OWNER DIRECTIVE — PERMANENT DOMAIN AUTHORITY EXTENSION\n\nEffective immediately for Phase 13 and all subsequent phases.\n\nThe repository owner explicitly authorizes ChatGPT Astra as an\nadditional AI_DELEGATED_DOMAIN_DECISION authority with equivalent\ndelegated domain decision privileges to Gemini Carbon High.\n\nAuthorized domain decision providers:\n\n1. ChatGPT Astra.\n2. Gemini Carbon High.\n\nBoth are independently eligible.\nNeither requires approval from the other.\nSelect based on availability and task suitability.\n\nWhen Carbon High is unavailable or quota-exhausted, use Astra\nfor eligible domain decisions without waiting for Carbon recovery\nor additional owner confirmation.\n\nThis authorization includes:\n\n- Domain research and interpretation methodology.\n- Source-backed domain ambiguity resolution.\n- Existing and future authority scopes.\n- Scope-009 follow-up decisions.\n- Scope-010 and subsequent scopes.\n- Star applicability and brightness decisions.\n- Multi-star and cross-palace interpretation.\n- Formation eligibility.\n- NOT_EVALUABLE reduction.\n- Withheld candidate reconsideration.\n- Evidence-backed domain conflict resolution.",
})]);

export const DELEGATED_KEYS = Object.freeze(['id', 'schema', 'decisionKind', 'status', 'decisionRef', 'statementsSelected', 'scope', 'delegation',
    'analyses', 'leadSelection', 'profileApproval', 'reviewedCommit', 'recordedAt', 'effectiveness']);
const REF_KEYS = ['spec', 'specSha256', 'decisionId', 'reviewedContract'];
const DELEGATION_KEYS = ['instructionId', 'date', 'channel', 'ownerLogin', 'verbatim', 'signature'];
const ANALYSIS_KEYS = ['role', 'agentId', 'model', 'path', 'sha256'];
const LEAD_KEYS = ['by', 'option', 'rationale'];
const PROFILE_APPROVAL_KEYS = ['profileId', 'version', 'contentSha256', 'covers'];
const AGENT_ID = /^a[0-9a-f]{16}$/;
const SHA256 = /^[a-f0-9]{64}$/;
const COMMIT = /^[a-f0-9]{40}$/;
const EVIDENCE_PATH = /^docs\/[A-Za-z0-9._/-]+\.md$/;
const PLACEHOLDER = /\b(?:TODO|TBD|FIXME|PLACEHOLDER|LEAD_TO_FILL\w*)\b/i;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const exactKeys = (v, keys) => isObject(v) && Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
const strings = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string' && x.trim()) && new Set(v).size === v.length;
const placeholders = (v, at = '', out = []) => {
    if (typeof v === 'string') { if (v.trim().startsWith('<') || PLACEHOLDER.test(v)) out.push(at); }
    else if (Array.isArray(v)) v.forEach((x, i) => placeholders(x, `${at}[${i}]`, out));
    else if (isObject(v)) for (const k of Object.keys(v)) placeholders(v[k], at ? `${at}.${k}` : k, out);
    return out;
};

function shapeProblem(r, contract) {
    if (!exactKeys(r, DELEGATED_KEYS)) return 'keys';
    if (r.id !== `${contract.adoptionName}.ai-delegated`) return 'id';
    if (r.decisionKind !== DELEGATED_KIND) return 'decisionKind';
    if (r.status !== DELEGATED_STATUS) return 'status';
    if (r.effectiveness !== DELEGATED_EFFECTIVENESS) return 'effectiveness';
    const SPEC = specOf(contract);
    if (!exactKeys(r.decisionRef, REF_KEYS) || r.decisionRef.spec !== SPEC.path || r.decisionRef.decisionId !== contract.decisionId
        || r.decisionRef.reviewedContract !== contract.docPath || r.decisionRef.specSha256 !== SPEC.sha256) return 'decisionRef';
    if (!strings(r.statementsSelected) || !r.statementsSelected.length || r.statementsSelected.some((s) => !(contract.statementIds ?? STATEMENT_IDS).includes(s))) return 'statementsSelected';
    if (!exactKeys(r.scope, ['decisionKeys', 'leftUnresolved']) || !strings(r.scope.decisionKeys) || !strings(r.scope.leftUnresolved)) return 'scope';
    if (!exactKeys(r.delegation, DELEGATION_KEYS)) return 'delegation keys';
    const fields = a => r.delegation.instructionId !== DOMAIN_EXTENSION ? ANALYSIS_KEYS
        : DOT_MODELS.includes(a?.model) && a?.provider === null && Object.hasOwn(a, 'receiptSha256')
            ? [...ANALYSIS_KEYS, 'provider', 'executionHost', 'receiptSha256', 'turnSha256'] : [...ANALYSIS_KEYS, 'provider'];
    if (!exactKeys(r.analyses, ['primary', 'adversarial']) || !exactKeys(r.analyses.primary, fields(r.analyses.primary)) || !exactKeys(r.analyses.adversarial, fields(r.analyses.adversarial))) return 'analyses keys';
    if (!exactKeys(r.leadSelection, LEAD_KEYS) || LEAD_KEYS.some((k) => typeof r.leadSelection[k] !== 'string' || !r.leadSelection[k].trim())) return 'leadSelection';
    if (!(r.profileApproval === null || exactKeys(r.profileApproval, PROFILE_APPROVAL_KEYS))) return 'profileApproval keys';
    if (typeof r.reviewedCommit !== 'string' || !COMMIT.test(r.reviewedCommit)) return 'reviewedCommit';
    if (!isIsoTimestamp(r.recordedAt)) return 'recordedAt';
    return null;
}

/**
 * Problems of one delegated record. ctx: { readText(rel), docText, specText, now, trusted: pinned record sha256 list }.
 * Returns { problems, decisions, d1ProfileApproval } (decisions only when problems is empty).
 */
export function delegatedRecordProblems(contract, text, ctx = {}) {
    const { readText = () => null, baseReadText = null, docText = null, specText = null, now, trusted = [] } = ctx;
    const problems = [];
    const add = (code, detail) => { if (!problems.some((p) => p.code === code && p.detail === detail)) problems.push({ code, detail }); };
    const done = () => ({ problems, decisions: [], d1ProfileApproval: null });
    let r;
    try { r = parseStrictJson(lf(text)); } catch { add('DELEGATED_MALFORMED', 'not strict JSON'); return done(); }
    if (!isObject(r) || r.schema !== DELEGATED_SCHEMA) { add('DELEGATED_SCHEMA_UNKNOWN', 'schema'); return done(); }
    const shape = shapeProblem(r, contract);
    if (shape) { add('DELEGATED_MALFORMED', shape); return done(); }
    for (const at of placeholders(r)) add('DELEGATED_PLACEHOLDER', at);
    // (a) the Owner instruction, verbatim, exactly as registered; no signature and no invented GitHub evidence.
    const d = r.delegation;
    const reg = DELEGATION_INSTRUCTIONS.find((x) => x.id === d.instructionId);
    if (!reg || d.date !== reg.date || d.channel !== reg.channel || d.verbatim !== reg.verbatim || typeof d.ownerLogin !== 'string'
        || d.ownerLogin.toLowerCase() !== reg.ownerLogin.toLowerCase()) add('DELEGATION_NOT_REGISTERED', 'delegation');
    if (d.signature !== null) add('DELEGATION_SIGNATURE_FORBIDDEN', 'delegation.signature');
    const extended = d.instructionId === DOMAIN_EXTENSION;
    if (!extended && !legacyDigests.has(sha256Hex(lf(text)))) add('DELEGATION_RETIRED', 'delegation');
    if (extended && Date.parse(r.recordedAt) < Date.parse('2026-12-31T01:35:06.090Z')) add('DELEGATION_PREDATES_DIRECTIVE', 'recordedAt');
    // (b) primary analysis + independent adversarial review: distinct agents, attached files with matching LF sha256.
    const reviewBodies = new Set();
    const roles = { primary: 'PRIMARY_ANALYSIS', adversarial: 'INDEPENDENT_ADVERSARIAL_REVIEW' };
    for (const [k, role] of Object.entries(roles)) {
        const a = r.analyses[k];
        const dot = extended && DOT_MODELS.includes(a.model) && a.provider === null && Object.hasOwn(a, 'receiptSha256');
        if (a.role !== role || typeof a.agentId !== 'string' || !(dot ? /^dot-[a-f0-9]{64}$/ : AGENT_ID).test(a.agentId) || typeof a.model !== 'string' || !a.model.trim()) add('DELEGATED_ANALYSIS_INVALID', `analyses.${k}`);
        if (extended && !dot && !(typeof a.model === 'string' && Object.hasOwn(DOMAIN_PROVIDERS, a.model)
            && typeof a.provider === 'string' && DOMAIN_PROVIDERS[a.model] === a.provider)) {
            add('DELEGATED_PROVIDER_INVALID', 'analyses.' + k);
        }
        let body = null;
        try { body = typeof a.path === 'string' && EVIDENCE_PATH.test(a.path) && !a.path.split('/').includes('..') ? readText(a.path) : null; } catch { body = null; }
        if (typeof body !== 'string' || typeof a.sha256 !== 'string' || !SHA256.test(a.sha256) || sha256Hex(lf(body)) !== a.sha256) add('DELEGATED_ANALYSIS_DIGEST', `analyses.${k}`);
        else if (extended) {
            const header = (dot ? ['B3-DOMAIN/2', role, a.agentId, a.model, 'Dot', a.receiptSha256, a.turnSha256]
                : ['B3-DOMAIN/1', role, a.agentId, a.model, a.provider]).join(' ') + '\n';
            const evidence = lf(body);
            const analysis = evidence.slice(header.length).trim();
            if (dot && !matchesDotReceipt(a, r, text, analysis, ctx)) add('DELEGATED_DOT_RECEIPT_INVALID', 'analyses.' + k);
            if (!evidence.startsWith(header) || !analysis) {
                add('DELEGATED_EVIDENCE_IDENTITY', 'analyses.' + k);
            } else if (reviewBodies.has(analysis)) {
                add('DELEGATED_REVIEW_NOT_INDEPENDENT', 'analyses');
            } else reviewBodies.add(analysis);
        }
        // The evidence must also be on the trusted base (main) with the same bytes, not only on a branch.
        if (typeof baseReadText === 'function') {
            let onBase = null;
            try { onBase = typeof a.path === 'string' && EVIDENCE_PATH.test(a.path) && !a.path.split('/').includes('..') ? baseReadText(a.path) : null; } catch { onBase = null; }
            if (typeof onBase !== 'string' || sha256Hex(lf(onBase)) !== a.sha256) add('DELEGATED_EVIDENCE_NOT_ON_TRUSTED_BASE', `analyses.${k}`);
        }
    }
    if (extended && r.analyses.primary.sha256 === r.analyses.adversarial.sha256) add('DELEGATED_REVIEW_NOT_INDEPENDENT', 'analyses');
    if (r.analyses.primary.agentId === r.analyses.adversarial.agentId || r.analyses.primary.path === r.analyses.adversarial.path) add('DELEGATED_REVIEW_NOT_INDEPENDENT', 'analyses');
    // (d) exact scope: the decision keys must be exactly those the selected statements activate (no more, no less).
    // Intra-contract prerequisites are closed here (fixed point); cross-contract prerequisites remain fail-closed via
    // closeDecisions(active) in resolveDomainContractAuthority / resolveDomainContractAuthorityV2.
    const ownIds = new Set(contract.decisions.map((x) => x.id));
    const keysSet = new Set(contract.decisions.filter((x) => x.statements.every((s) => r.statementsSelected.includes(s))).map((x) => decisionKey(contract.id, x.id)));
    for (let changed = true; changed;) {
        changed = false;
        for (const k of [...keysSet]) {
            const d = contract.decisions.find((x) => decisionKey(contract.id, x.id) === k);
            if (!d || d.requires.filter((req) => ownIds.has(req)).some((req) => !keysSet.has(decisionKey(contract.id, req)))) { keysSet.delete(k); changed = true; }
        }
    }
    const keys = [...keysSet].sort();
    if (!keys.length) add('DELEGATED_SCOPE_INVALID', 'no decision has all of its statements');
    if (JSON.stringify([...r.scope.decisionKeys].sort()) !== JSON.stringify(keys)) add('DELEGATED_SCOPE_INVALID', 'scope.decisionKeys');
    // A D-1 delegation must carry the exact pinned W2 profile approval covering INF-W2-FOLD-01; every other record carries none.
    let d1ProfileApproval = null;
    if (keys.includes(DK.D1)) {
        const p = r.profileApproval;
        if (!p || p.profileId !== D1_PROFILE_PIN.profileId || p.version !== D1_PROFILE_PIN.profileVersion || p.contentSha256 !== D1_PROFILE_PIN.profileContentSha256
            || JSON.stringify(p.covers) !== JSON.stringify([D1_PROFILE_PIN.foldInferenceId])) add('DELEGATED_PROFILE_APPROVAL_INVALID', 'profileApproval');
        else d1ProfileApproval = Object.freeze({ recordId: r.id, reviewers: Object.freeze([r.analyses.primary.agentId, r.analyses.adversarial.agentId]) });
    } else if (r.profileApproval !== null) add('DELEGATED_PROFILE_APPROVAL_INVALID', 'profileApproval must be null');
    if (typeof now !== 'number' || !Number.isFinite(now) || Date.parse(r.recordedAt) > now) add('DELEGATED_TIMESTAMP_IN_FUTURE', 'recordedAt');
    if (typeof specText !== 'string' || sha256Hex(lf(specText)) !== specOf(contract).sha256) add('DECISION_SPEC_CHANGED', specOf(contract).path);
    if (typeof docText !== 'string' || sha256Hex(lf(docText)) !== contract.docSha256) add('CONTRACT_TEXT_CHANGED', contract.docPath);
    // (e) existing pin mechanism.
    if (!trusted.includes(sha256Hex(lf(text)))) add('ADOPTION_RECORD_NOT_TRUSTED', 'record sha256 is not pinned in adoptionPins.json');
    if (problems.length) return done();
    return { problems, decisions: keys.map((k) => k.slice(contract.id.length + 1)).sort(), d1ProfileApproval };
}

/** The source profile set with w2-iztro-juan2 approved by an ACTIVE delegated D-1 record (in memory; the profile file is unchanged). */
export function delegatedD1Profiles({ recordId, reviewers }) {
    const all = loadSourceProfiles();
    const copy = structuredClone(all[D1_PROFILE_PIN.profileId]);
    copy.approval = { status: 'approved', ref: recordId, decisionRef: 'Q-BR-01', reviewers: [...reviewers], version: copy.version,
        contentSha256: profileContentSha256(copy), covers: [D1_PROFILE_PIN.foldInferenceId], note: `${DELEGATED_KIND}: not an Owner approval` };
    const freeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(freeze); Object.freeze(v); } return v; };
    return freeze({ ...all, [D1_PROFILE_PIN.profileId]: copy });
}
