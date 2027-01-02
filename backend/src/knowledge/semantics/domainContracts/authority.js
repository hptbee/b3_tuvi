// Domain decisions use explicit, pinned decision records accepted on a trusted Git base (Owner directive #340).
// GitHub attribution is an audit trail, not independent human authentication. No signature/verifier grants authority.
// Both head and base must contain the approved record pin and unchanged contract/spec bytes. The Git adapter
// checks ancestry and immutable record / append-only pin history. Callers must supply a maintainer-selected base,
// never a client-selected revision or reader. No base means closed; current canonical pins remain empty.
import adoptionPins from './adoptionPins.json' with { type: 'json' };
import { sha256Hex } from '../../stars/starContent.js';
import { lf } from '../../stars/aiReleasePolicy.js';
import { BOOTSTRAP_OWNER, isIsoTimestamp, parseStrictJson } from '../../stars/starReleaseGates.js';
import { CONTRACTS, CONTRACT_STATUS, AUTHORITY_MODES, DECISION_SPEC, STATEMENT_IDS, DECISION_INFO, DK, adoptionPathFor, decisionKey, closeDecisions, specOf } from './contracts.js';
import { DELEGATED_KIND, delegatedPathFor, delegatedRecordProblems, delegatedD1Profiles } from './delegatedDecision.js';

export const ADOPTION_SCHEMA = 'b3.owner-adoption/1';
export const PROPOSAL_SCHEMA = 'b3.owner-adoption-proposal/1';
export const ADOPTION_KEYS = Object.freeze(['id', 'schema', 'status', 'decisionRef', 'decision', 'statementsAdopted', 'owner', 'adoptedAt', 'reviewedCommit', 'ownerStatement', 'answers']);
export const DECISION_REF_KEYS = Object.freeze(['spec', 'specSha256', 'decisionId', 'reviewedContract']);
export const STATEMENT_KINDS = Object.freeze(['github-pull-request', 'github-issue-comment', 'github-pull-request-review', 'github-issue', 'owner-written-decision']);
/** LF sha256 of accepted decision records. This is repository acceptance, not human authentication. EMPTY and frozen: no env var, flag or parameter can add to it. */
export const TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze(parseAdoptionPins(JSON.stringify(adoptionPins)) ?? []);

export const ADOPTION_PROBLEM = Object.freeze(Object.fromEntries(['ADOPTION_RECORD_ABSENT', 'ADOPTION_PROPOSAL_NOT_RECORD', 'ADOPTION_MALFORMED', 'ADOPTION_SCHEMA_UNKNOWN',
    'ADOPTION_PLACEHOLDER', 'ADOPTION_NOT_OWNER', 'ADOPTION_STATEMENT_INVALID', 'ADOPTION_TIMESTAMP_IN_FUTURE', 'CONTRACT_TEXT_CHANGED', 'DECISION_SPEC_MISSING',
    'DECISION_SPEC_CHANGED', 'ADOPTION_NOT_PLAIN_ADOPT', 'ADOPTION_STATEMENTS_INVALID', 'ADOPTION_RECORD_NOT_TRUSTED',
    // trusted-base problems (only reported for a record that exists in the evaluated tree)
    'TRUSTED_BASE_UNAVAILABLE', 'ADOPTION_NOT_ON_TRUSTED_BASE', 'ADOPTION_BASE_HEAD_DIFFER', 'TRUSTED_BASE_SPEC_CHANGED', 'TRUSTED_BASE_CONTRACT_CHANGED',
    'TRUSTED_BASE_PIN_UNPARSEABLE', 'ADOPTION_PIN_NOT_ON_TRUSTED_BASE', 'REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE', 'REVIEWED_CONTENT_CHANGED', 'ADOPTION_HISTORY_INVALID', 'DELEGATED_CONFLICTS_WITH_OWNER_RECORD'].map((c) => [c, c])));
const P = ADOPTION_PROBLEM;

/** Strict data file, never a JavaScript-source search or executable pin expression. */
export const ADOPTION_PINS_PATH = 'backend/src/knowledge/semantics/domainContracts/adoptionPins.json';
export function parseAdoptionPins(text) {
    let pins;
    try { pins = parseStrictJson(text); } catch { return null; }
    return Array.isArray(pins) && pins.every(p => typeof p === 'string' && /^[a-f0-9]{64}$/.test(p))
        && new Set(pins).size === pins.length ? pins : null;
}
const COMMIT40 = /^[a-f0-9]{40}$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Trusted-base problems of one present head record. Pure (all reads go through the injected trustedBase). */
export function trustedBaseProblems(contract, headText, trustedBase, recordPath = adoptionPathFor(contract.id)) {
    const out = [];
    const add = (code, detail) => out.push({ code, detail });
    if (!isObj(trustedBase) || typeof trustedBase.revision !== 'string' || !COMMIT40.test(trustedBase.revision) || typeof trustedBase.readText !== 'function') {
        add(P.TRUSTED_BASE_UNAVAILABLE, 'no trusted base revision reader'); return out;
    }
    const read = (rel) => { try { const t = trustedBase.readText(rel); return typeof t === 'string' ? t : null; } catch { return null; } };
    const baseRecord = read(recordPath);
    if (baseRecord === null) add(P.ADOPTION_NOT_ON_TRUSTED_BASE, recordPath);
    else if (lf(baseRecord) !== lf(headText)) add(P.ADOPTION_BASE_HEAD_DIFFER, recordPath);
    const SPEC = specOf(contract);
    const spec = read(SPEC.path);
    if (spec === null || sha256Hex(lf(spec)) !== SPEC.sha256) add(P.TRUSTED_BASE_SPEC_CHANGED, SPEC.path);
    const doc = read(contract.docPath);
    if (doc === null || sha256Hex(lf(doc)) !== contract.docSha256) add(P.TRUSTED_BASE_CONTRACT_CHANGED, contract.docPath);
    const recordSha256 = sha256Hex(lf(headText));
    const basePins = parseAdoptionPins(read(ADOPTION_PINS_PATH));
    if (basePins === null) add(P.TRUSTED_BASE_PIN_UNPARSEABLE, ADOPTION_PINS_PATH);
    else if (!basePins.includes(recordSha256)) add(P.ADOPTION_PIN_NOT_ON_TRUSTED_BASE, ADOPTION_PINS_PATH);
    let reviewed = null;
    try { reviewed = parseStrictJson(lf(headText))?.reviewedCommit ?? null; } catch { reviewed = null; }
    let ancestor = false;
    try { ancestor = typeof reviewed === 'string' && COMMIT40.test(reviewed) && typeof trustedBase.isAncestor === 'function' && trustedBase.isAncestor(reviewed) === true; } catch { ancestor = false; }
    if (!ancestor) add(P.REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE, 'reviewedCommit');
    // Being an ancestor is insufficient: the Owner must have reviewed these exact contract/spec bytes.
    let reviewedDoc = null, reviewedSpec = null;
    try {
        if (ancestor && typeof trustedBase.readTextAt === 'function') {
            reviewedDoc = trustedBase.readTextAt(reviewed, contract.docPath);
            reviewedSpec = trustedBase.readTextAt(reviewed, SPEC.path);
        }
    } catch { /* unavailable history closes the gate */ }
    if (typeof reviewedDoc !== 'string' || sha256Hex(lf(reviewedDoc)) !== contract.docSha256
        || typeof reviewedSpec !== 'string' || sha256Hex(lf(reviewedSpec)) !== SPEC.sha256) add(P.REVIEWED_CONTENT_CHANGED, 'reviewed contract/spec');
    let history = null;
    try { history = trustedBase.recordHistoryProblems?.(recordPath, recordSha256); } catch { /* closed */ }
    if (!Array.isArray(history) || history.length !== 0) add(P.ADOPTION_HISTORY_INVALID, 'immutable record / append-only pin history');
    return out;
}

const STATEMENT_URL = /^https:\/\/github\.com\/hptbee\/b3_tuvi\/(pull|issues)\/[1-9]\d{0,9}(?:#[A-Za-z0-9_-]{1,100})?$/;
const SHA256 = /^[a-f0-9]{64}$/;
const COMMIT = /^[a-f0-9]{40}$/;
const PLACEHOLDER_WORDS = /\b(?:TODO|TBD|FIXME|PLACEHOLDER|LEAD_TO_FILL\w*)\b/i;
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const exactKeys = (v, keys) => isObject(v) && Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };

function placeholderPaths(value, at, out) {
    if (typeof value === 'string') { if (value.trim().startsWith('<') || PLACEHOLDER_WORDS.test(value)) out.push(at); }
    else if (isObject(value)) for (const k of Object.keys(value)) placeholderPaths(value[k], at ? `${at}.${k}` : k, out);
    else if (Array.isArray(value)) value.forEach((v, i) => placeholderPaths(v, `${at}[${i}]`, out));
    return out;
}

function shapeProblem(r, contract) {
    if (!exactKeys(r, ADOPTION_KEYS)) return 'adoption keys';
    if (r.id !== `${contract.adoptionName}.adoption`) return 'id';
    if (r.status !== 'ADOPTED') return 'status';
    if (!exactKeys(r.decisionRef, DECISION_REF_KEYS)) return 'decisionRef keys';
    if (r.decisionRef.spec !== specOf(contract).path) return 'decisionRef.spec';
    if (typeof r.decisionRef.specSha256 !== 'string' || !SHA256.test(r.decisionRef.specSha256)) return 'decisionRef.specSha256';
    if (r.decisionRef.decisionId !== contract.decisionId) return 'decisionRef.decisionId';
    if (r.decisionRef.reviewedContract !== contract.docPath) return 'decisionRef.reviewedContract';
    if (typeof r.decision !== 'string') return 'decision';
    if (!Array.isArray(r.statementsAdopted) || r.statementsAdopted.length < 1 || r.statementsAdopted.some((d) => typeof d !== 'string') || new Set(r.statementsAdopted).size !== r.statementsAdopted.length) return 'statementsAdopted';
    if (!exactKeys(r.owner, ['kind', 'login'])) return 'owner keys';
    if (r.owner.kind !== 'owner') return 'owner.kind';
    if (typeof r.owner.login !== 'string') return 'owner.login';
    if (!isIsoTimestamp(r.adoptedAt)) return 'adoptedAt';
    if (typeof r.reviewedCommit !== 'string' || !COMMIT.test(r.reviewedCommit)) return 'reviewedCommit';
    if (!exactKeys(r.ownerStatement, r.ownerStatement?.kind === 'owner-written-decision' ? ['kind', 'text'] : ['kind', 'url'])) return 'ownerStatement keys';
    if (!STATEMENT_KINDS.includes(r.ownerStatement.kind)) return 'ownerStatement.kind';
    if (r.ownerStatement.kind === 'owner-written-decision' ? typeof r.ownerStatement.text !== 'string' : typeof r.ownerStatement.url !== 'string') return 'ownerStatement evidence';
    if (!isObject(r.answers)) return 'answers';
    return null;
}

const statementOk = (s, record) => {
    if (s.kind === 'owner-written-decision') return s.text === `ADOPT ${record.decisionRef.decisionId} at ${record.reviewedCommit}: ${[...record.statementsAdopted].sort().join(', ')}.`;
    const m = STATEMENT_URL.exec(s.url);
    if (!m) return false;
    if (s.kind === 'github-issue') return m[1] === 'issues' && !s.url.includes('#');
    if (s.kind === 'github-issue-comment') return /#issuecomment-[1-9]\d*$/.test(s.url);
    if (s.kind === 'github-pull-request-review') return m[1] === 'pull' && /#pullrequestreview-[1-9]\d*$/.test(s.url);
    return m[1] === 'pull' && !s.url.includes('#');
};

/** Decisions of one contract whose statements are ALL named by the record. */
export const decisionsForStatements = (contract, statements) => contract.decisions.filter((d) => d.statements.every((s) => statements.includes(s))).map((d) => d.id);

/**
 * Every problem of one adoption record for one contract. Pure; deterministic order.
 * ctx: { docText, specText, now, trusted }. Returns { problems:[{code,detail}], decisions:[ids] } (decisions only when problems is empty).
 */
export function adoptionRecordProblems(contract, text, ctx = {}) {
    const { docText = null, specText = null, now, trusted = TRUSTED_ADOPTION_RECORD_SHA256 } = ctx;
    const problems = [];
    const add = (code, detail) => { if (!problems.some((p) => p.code === code && p.detail === detail)) problems.push({ code, detail }); };
    if (typeof text !== 'string') { add(P.ADOPTION_RECORD_ABSENT, adoptionPathFor(contract.id)); return { problems, decisions: [] }; }
    let r;
    try { r = parseStrictJson(lf(text)); } catch { add(P.ADOPTION_MALFORMED, 'not strict JSON'); return { problems, decisions: [] }; }
    if (!isObject(r)) { add(P.ADOPTION_MALFORMED, 'adoption keys'); return { problems, decisions: [] }; }
    // A proposal (b3.owner-adoption-proposal/1, status PROPOSED_NOT_ADOPTED) is never an adoption, wherever it is found.
    if (r.schema === PROPOSAL_SCHEMA || r.status === 'PROPOSED_NOT_ADOPTED') { add(P.ADOPTION_PROPOSAL_NOT_RECORD, 'schema/status'); return { problems, decisions: [] }; }
    if (typeof r.schema === 'string' && r.schema !== ADOPTION_SCHEMA) { add(P.ADOPTION_SCHEMA_UNKNOWN, 'schema'); return { problems, decisions: [] }; }
    if (r.schema !== ADOPTION_SCHEMA) { add(P.ADOPTION_MALFORMED, 'schema'); return { problems, decisions: [] }; }
    const shape = shapeProblem(r, contract);
    if (shape) { add(P.ADOPTION_MALFORMED, shape); return { problems, decisions: [] }; }
    for (const at of placeholderPaths(r, '', [])) add(P.ADOPTION_PLACEHOLDER, at);
    if (r.decision !== 'ADOPT') add(['ADOPT_WITH_CHANGES', 'DECLINE'].includes(r.decision) ? P.ADOPTION_NOT_PLAIN_ADOPT : P.ADOPTION_MALFORMED, 'decision');
    if (r.owner.login.toLowerCase() !== BOOTSTRAP_OWNER.toLowerCase()) add(P.ADOPTION_NOT_OWNER, 'owner.login');
    if (!statementOk(r.ownerStatement, r)) add(P.ADOPTION_STATEMENT_INVALID, 'ownerStatement.url');
    if (typeof now !== 'number' || !Number.isFinite(now) || Date.parse(r.adoptedAt) > now) add(P.ADOPTION_TIMESTAMP_IN_FUTURE, 'adoptedAt');
    const statements = r.statementsAdopted.filter((s) => (contract.statementIds ?? STATEMENT_IDS).includes(s));
    if (statements.length !== r.statementsAdopted.length) add(P.ADOPTION_STATEMENTS_INVALID, 'statementsAdopted');
    const decisions = decisionsForStatements(contract, statements);
    if (!decisions.length) add(P.ADOPTION_STATEMENTS_INVALID, 'no decision has all of its statements');
    // The record must name the exact pinned decision spec, and that spec must be present on disk with the pinned bytes.
    const SPEC = specOf(contract);
    if (typeof specText !== 'string') add(P.DECISION_SPEC_MISSING, SPEC.path);
    else if (r.decisionRef.specSha256 !== SPEC.sha256 || sha256Hex(lf(specText)) !== SPEC.sha256) add(P.DECISION_SPEC_CHANGED, SPEC.path);
    // The reviewed contract text must still be the pinned one.
    const actual = typeof docText === 'string' ? sha256Hex(lf(docText)) : null;
    if (actual !== contract.docSha256) add(P.CONTRACT_TEXT_CHANGED, contract.docPath);
    if (!trusted.includes(sha256Hex(lf(text)))) add(P.ADOPTION_RECORD_NOT_TRUSTED, 'record sha256 is not pinned in TRUSTED_ADOPTION_RECORD_SHA256');
    return { problems, decisions: problems.length ? [] : [...decisions].sort() };
}

// ---- capabilities -----------------------------------------------------------------------------------------------
// A capability is an opaque frozen object registered in a module-private WeakMap. A forged object is never recognised.
const registry = new WeakMap();

function mint(mode, decisions, report, extra = {}) {
    const capability = Object.freeze({ kind: 'b3-domain-contract-authority' });
    registry.set(capability, Object.freeze({ mode, decisions: Object.freeze([...closeDecisions(decisions)].sort()), report: deepFreeze(report), ...extra }));
    return capability;
}

/**
 * Resolve the authority from the filesystem-independent reader. readText(relPath) -> string | null (injected by the caller).
 * Returns { capability, report }. Gate closed (no active decision) when every contract is adopted:false, as today.
 */
export function resolveDomainContractAuthority({ readText, now, trustedBase = null } = {}) {
    const contracts = {};
    const active = [];
    let d1ProfileApproval = null;
    const read = (rel) => { try { const t = typeof readText === 'function' ? readText(rel) : null; return typeof t === 'string' ? t : null; } catch { return null; } };
    for (const c of CONTRACTS) {
        const headText = read(adoptionPathFor(c.id));
        const delegatedText = read(delegatedPathFor(c.id));
        if (delegatedText !== null) {
            // AI_DELEGATED_DOMAIN_DECISION (docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md section 'Delegated'). Same pin, same trusted
            // base (origin/main), same immutable history; its evidence files must be on the base too. Owner + delegated record => closed.
            const own = headText !== null ? { problems: [{ code: P.DELEGATED_CONFLICTS_WITH_OWNER_RECORD, detail: adoptionPathFor(c.id) }], decisions: [] }
                : delegatedRecordProblems(c, delegatedText, { recordPath: delegatedPathFor(c.id), verifyDotHistory: trustedBase?.verifyDotHistory, readText: read, docText: read(c.docPath), specText: read(specOf(c).path), now, trusted: TRUSTED_ADOPTION_RECORD_SHA256,
                    baseReadText: isObj(trustedBase) && typeof trustedBase.readText === 'function' ? (rel) => trustedBase.readText(rel) : null });
            const base = trustedBaseProblems(c, delegatedText, trustedBase, delegatedPathFor(c.id));
            const problems = [...own.problems, ...base];
            const adopted = problems.length === 0 && own.decisions.length > 0;
            contracts[c.id] = { adopted, authorityKind: DELEGATED_KIND, decisions: adopted ? own.decisions : [], problems };
            if (adopted) { for (const d of own.decisions) active.push(decisionKey(c.id, d)); if (own.d1ProfileApproval) { d1ProfileApproval = d1ProfileApproval ? false : own.d1ProfileApproval; } } // a second approval source (impossible today) closes it
            continue;
        }
        const own = adoptionRecordProblems(c, headText, { docText: read(c.docPath), specText: read(specOf(c).path), now });
        // Trusted base (condition 5): checked for every record that exists in the evaluated tree, whatever its other problems.
        const base = typeof headText === 'string' ? trustedBaseProblems(c, headText, trustedBase) : [];
        const problems = [...own.problems, ...base];
        const decisions = problems.length ? [] : own.decisions;
        const adopted = problems.length === 0 && decisions.length > 0;
        contracts[c.id] = { adopted, decisions: adopted ? decisions : [], problems };
        if (adopted) for (const d of decisions) active.push(decisionKey(c.id, d));
    }
    const effective = [...closeDecisions(active)].sort();
    const baseRevision = isObj(trustedBase) && typeof trustedBase.revision === 'string' && COMMIT40.test(trustedBase.revision) ? trustedBase.revision : null;
    const report = { mode: AUTHORITY_MODES.OWNER, adopted: effective.length > 0, simulated: false, status: CONTRACT_STATUS, decisionSpec: DECISION_SPEC.id,
        decisionSpecSha256: DECISION_SPEC.sha256, trustedBaseRevision: baseRevision, contracts, decisions: effective };
    report.delegatedDecisions = effective.filter((k) => contracts[DECISION_INFO[k].contractId]?.authorityKind === DELEGATED_KIND);
    // Profile approval for D-1 exists only as part of an active delegated D1 record (never from a file edit or a flag).
    const d1Profiles = d1ProfileApproval && typeof d1ProfileApproval === 'object' && effective.includes(DK.D1) ? delegatedD1Profiles(d1ProfileApproval) : null;
    const extra = d1Profiles ? { extra: Object.freeze({ profileApproval: false, d1Profiles }) } : {};
    return { capability: mint(AUTHORITY_MODES.OWNER, effective, report, extra), report: cloneReport(report) };
}
const cloneReport = (report) => deepFreeze(structuredClone(report));

/** Public report of a capability, or null for anything this module did not mint (a forged object). */
export function inspectAuthority(capability) {
    if (capability === null || typeof capability !== 'object') return null;
    const entry = registry.get(capability);
    return entry ? entry.report : null;
}
/** Set of active decision keys such as 'MDC-D8/1#D8-REG'; empty for a forged object or a closed gate. */
export function activeDecisions(capability) {
    const entry = capability !== null && typeof capability === 'object' ? registry.get(capability) : null;
    return new Set(entry ? entry.decisions : []);
}
export const authorityMode = (capability) => (capability !== null && typeof capability === 'object' ? registry.get(capability)?.mode ?? null : null);
/** Simulated-tier extras (profile approval simulation); null for owner authority and forged objects. */
export const simulationExtras = (capability) => (capability !== null && typeof capability === 'object' ? registry.get(capability)?.extra ?? null : null);

// ---- combined v1 + AUTHORITY_V2 capability -----------------------------------------------------------------------------
/** Mode of a capability that unions a genuine v1 owner capability with a genuine AUTHORITY_V2 one (authorityCombined.js). */
export const COMBINED_AUTHORITY_MODE = 'OWNER_ADOPTION_V1_V2';
export const DECISION_LANES = Object.freeze({ V1: 'AUTHORITY_V1', V2: 'AUTHORITY_V2' });
/** Per-decision lane provenance of an owner or combined capability ({key: lane}); null for simulated or forged objects. */
export function decisionLanes(capability) {
    const entry = capability !== null && typeof capability === 'object' ? registry.get(capability) : null;
    if (!entry || (entry.mode !== AUTHORITY_MODES.OWNER && entry.mode !== COMBINED_AUTHORITY_MODE)) return null;
    return entry.lanes ?? Object.freeze(Object.fromEntries(entry.decisions.map((k) => [k, DECISION_LANES.V1])));
}
let combinedMinterClaimed = false;
/**
 * One-shot hand-off of the combined minter to domainContracts/authorityCombined.js (claimed at its import; same precedent as
 * __claimSimulationMinter). The caller verifies the v2 capability with authorityV2.js; this module verifies the v1 one.
 */
export function __claimCombinedAuthorityMinter() {
    if (combinedMinterClaimed) throw new Error('COMBINED_MINTER_ALREADY_CLAIMED');
    combinedMinterClaimed = true;
    return mintCombinedAuthority;
}
const contractOf = (k) => DECISION_INFO[k]?.contractId ?? null;
function mintCombinedAuthority({ v1Capability, v2Decisions, v2Report, v2ProfileApproval }) {
    const v1 = v1Capability !== null && typeof v1Capability === 'object' ? registry.get(v1Capability) : null;
    if (!v1 || v1.mode !== AUTHORITY_MODES.OWNER || v1.report.simulated !== false) throw new Error('COMBINED_V1_INVALID');
    if (!Array.isArray(v2Decisions) || !v2Decisions.length || v2Decisions.some((k) => !contractOf(k)) || !isObj(v2Report)) throw new Error('COMBINED_V2_INVALID');
    // Ambiguity rule: a contract active in both lanes closes (no precedence, no merge).
    const v1Contracts = new Set(v1.decisions.map(contractOf));
    if (v2Decisions.some((k) => v1Contracts.has(contractOf(k)))) throw new Error('COMBINED_AMBIGUOUS');
    const lane = new Map([...v1.decisions.map((k) => [k, DECISION_LANES.V1]), ...v2Decisions.map((k) => [k, DECISION_LANES.V2])]);
    const effective = [...closeDecisions([...lane.keys()])].sort();
    if (effective.length !== lane.size) throw new Error('COMBINED_CLOSURE_CHANGED');
    // D-1 profile approval: carried by exactly one lane, from that lane's active delegated D-1 record (same validation in both).
    const v1Profiles = v1.extra?.d1Profiles ?? null;
    if (v1Profiles && v2ProfileApproval) throw new Error('COMBINED_PROFILE_APPROVAL_AMBIGUOUS');
    if (v2ProfileApproval && !(isObj(v2ProfileApproval) && lane.get(DK.D1) === DECISION_LANES.V2)) throw new Error('COMBINED_PROFILE_APPROVAL_INVALID');
    const d1Profiles = v1Profiles ?? (v2ProfileApproval ? delegatedD1Profiles(v2ProfileApproval) : null);
    const lanes = Object.freeze(Object.fromEntries(effective.map((k) => [k, lane.get(k)])));
    const contracts = { ...structuredClone(v1.report.contracts) };
    for (const [id, c] of Object.entries(v2Report.contracts ?? {})) if (c?.adopted === true) contracts[id] = structuredClone(c);
    const report = { mode: COMBINED_AUTHORITY_MODE, adopted: true, simulated: false, status: CONTRACT_STATUS, decisionSpec: DECISION_SPEC.id,
        decisionSpecSha256: DECISION_SPEC.sha256, trustedBaseRevision: v1.report.trustedBaseRevision, trustedBaseRevisionV2: v2Report.trustedBaseRevision ?? null,
        genesisSha256V2: v2Report.genesisSha256 ?? null, contracts, decisions: effective, decisionLanes: { ...lanes },
        delegatedDecisions: [...new Set([...(v1.report.delegatedDecisions ?? []), ...(v2Report.delegatedDecisions ?? [])])].filter((k) => effective.includes(k)).sort() };
    const extra = d1Profiles ? { extra: Object.freeze({ profileApproval: false, d1Profiles }) } : {};
    return mint(COMBINED_AUTHORITY_MODE, effective, report, { ...extra, lanes });
}

/**
 * TEST / REPORT ONLY. Mints a capability labelled SIMULATED_ADOPTION_TEST_ONLY. It reads and writes no file and creates no record.
 * Only domainContracts/simulation.js may call it (a static test pins that no other module under backend/src does).
 */
let simulationMinterClaimed = false;
/**
 * One-shot hand-off of the simulated minter to domainContracts/simulation.js (claimed at its import). The minter itself is not
 * exported; a second claim throws, so no other module can obtain it once simulation.js is loaded. Production entry points refuse
 * simulated capabilities regardless (SIMULATED_CAPABILITY_REQUIRES_TEST_ENTRY).
 */
export function __claimSimulationMinter() {
    if (simulationMinterClaimed) throw new Error('SIMULATION_MINTER_ALREADY_CLAIMED');
    simulationMinterClaimed = true;
    return mintSimulatedAuthorityForTestsOnly;
}

function mintSimulatedAuthorityForTestsOnly({ label, decisions, profileApproval = false, d1Profiles = null } = {}) {
    if (label !== AUTHORITY_MODES.SIMULATED) throw new Error('SIMULATION_LABEL_REQUIRED');
    const all = new Set(CONTRACTS.flatMap((c) => c.decisions.map((d) => decisionKey(c.id, d.id))));
    if (!Array.isArray(decisions) || [...new Set(decisions)].some((d) => !all.has(d))) throw new Error('SIMULATION_UNKNOWN_DECISION');
    const list = [...closeDecisions(decisions)];
    const contracts = {};
    for (const c of CONTRACTS) {
        const mine = list.filter((k) => k.startsWith(`${c.id}#`)).map((k) => k.slice(c.id.length + 1));
        contracts[c.id] = { adopted: false, simulatedDecisions: mine.sort(), decisions: [], problems: [{ code: 'SIMULATED_ADOPTION_TEST_ONLY', detail: 'not an owner adoption' }] };
    }
    const report = { mode: AUTHORITY_MODES.SIMULATED, adopted: false, simulated: true, status: CONTRACT_STATUS, decisionSpec: DECISION_SPEC.id, contracts, decisions: [...list].sort(), profileApproval };
    return mint(AUTHORITY_MODES.SIMULATED, list, report, { extra: Object.freeze({ profileApproval, d1Profiles }) });
}
