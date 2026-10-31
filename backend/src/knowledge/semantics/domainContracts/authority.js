// The gate for the M3 domain decisions (M3-DFR/1). Pure: texts in, an opaque capability and a public report out. No fs, no environment,
// no clock (the caller passes `now`), no flag. Style follows backend/src/knowledge/attestation/policyAdoption.js.
//
// A decision is ACTIVE only when ALL of these hold:
//   1. an owner adoption record exists at docs/planning/adoption/<M3-D8|M3-D1-D6|M3-D3|M3-D8A>.adoption.json (a .proposed.json file or a
//      record of schema b3.owner-adoption-proposal/1 / status PROPOSED_NOT_ADOPTED is never an adoption),
//   2. it is strictly well formed (schema b3.owner-adoption/1), decision ADOPT, written by the bootstrap owner, names a real owner
//      statement and is not dated in the future,
//   3. the decision spec it names (docs/planning/m3-domain-decisions.v1.json) is present and byte-for-byte (LF) the pinned text,
//      and the reviewed contract text is byte-for-byte the pinned text,
//   4. the LF sha256 of the record itself is listed in TRUSTED_ADOPTION_RECORD_SHA256 below,
//   5. TRUSTED BASE (QA #325 MEDIUM): a head-side record, pin or spec alone never activates. A caller-supplied trusted base revision must show
//      the SAME record bytes, the pinned spec and contract texts, the SAME record pin in ITS copy of this file, and reviewedCommit as an
//      ancestor; and an OA-1 verifier (interface OA1_VERIFIER_INTERFACE below, built by the attestation lead under scripts/trust/)
//      must report the commits carrying the record and the pin as owner-signed. No trusted base or no verifier => closed.
// RUNTIME TRUST ANCHOR: TRUSTED_ADOPTION_RECORD_SHA256 is a frozen code constant, required at head AND on the trusted base. The
// runtime cannot verify signatures or GitHub identities itself; adding a pin must be an owner-signed commit under OA-1 (decision spec
// M3-DFR/1, pinned sha 077a0803...). A pin added by anyone else, or by a change nobody reviewed, is an authority forgery. A valid-looking
// record that is not pinned is NOT adopted. Today the list is empty and no record exists, so the gate is closed for every decision.
// Residual risk (documented, review MEDIUM): `trustedBase` (revision, readText, isAncestor, oa1) is INJECTED and cannot be authenticated here.
// The guarantee holds only when the evaluating code is itself base-revision code (OD_M1 E-2, base-side activation, not built): a caller in
// the change under review could hand the head tree in as "base". Until E-2 exists no record can be shown to be authentic; today the head pin
// list is empty, so nothing activates whatever a caller passes.
import { sha256Hex } from '../../stars/starContent.js';
import { lf } from '../../stars/aiReleasePolicy.js';
import { BOOTSTRAP_OWNER, isIsoTimestamp, parseStrictJson } from '../../stars/starReleaseGates.js';
import { CONTRACTS, CONTRACT_STATUS, AUTHORITY_MODES, DECISION_SPEC, STATEMENT_IDS, adoptionPathFor, decisionKey, closeDecisions } from './contracts.js';

export const ADOPTION_SCHEMA = 'b3.owner-adoption/1';
export const PROPOSAL_SCHEMA = 'b3.owner-adoption-proposal/1';
export const ADOPTION_KEYS = Object.freeze(['id', 'schema', 'status', 'decisionRef', 'decision', 'statementsAdopted', 'owner', 'adoptedAt', 'reviewedCommit', 'ownerStatement', 'answers']);
export const DECISION_REF_KEYS = Object.freeze(['spec', 'specSha256', 'decisionId', 'reviewedContract']);
export const STATEMENT_KINDS = Object.freeze(['github-pull-request', 'github-issue-comment', 'github-pull-request-review']);
/** LF sha256 of owner adoption records that are authentic. EMPTY and frozen: no env var, flag or parameter can add to it. */
export const TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze([]);

export const ADOPTION_PROBLEM = Object.freeze(Object.fromEntries(['ADOPTION_RECORD_ABSENT', 'ADOPTION_PROPOSAL_NOT_RECORD', 'ADOPTION_MALFORMED', 'ADOPTION_SCHEMA_UNKNOWN',
    'ADOPTION_PLACEHOLDER', 'ADOPTION_NOT_OWNER', 'ADOPTION_STATEMENT_INVALID', 'ADOPTION_TIMESTAMP_IN_FUTURE', 'CONTRACT_TEXT_CHANGED', 'DECISION_SPEC_MISSING',
    'DECISION_SPEC_CHANGED', 'ADOPTION_NOT_PLAIN_ADOPT', 'ADOPTION_STATEMENTS_INVALID', 'ADOPTION_RECORD_NOT_TRUSTED',
    // trusted-base problems (only reported for a record that exists in the evaluated tree)
    'TRUSTED_BASE_UNAVAILABLE', 'ADOPTION_NOT_ON_TRUSTED_BASE', 'ADOPTION_BASE_HEAD_DIFFER', 'TRUSTED_BASE_SPEC_CHANGED', 'TRUSTED_BASE_CONTRACT_CHANGED',
    'TRUSTED_BASE_PIN_UNPARSEABLE', 'ADOPTION_PIN_NOT_ON_TRUSTED_BASE', 'REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE', 'OA1_VERIFIER_ABSENT', 'OA1_NOT_VERIFIED'].map((c) => [c, c])));
const P = ADOPTION_PROBLEM;

/** Repository path of this file; its copy at the trusted base revision must carry the same record pin. */
export const AUTHORITY_SOURCE_PATH = 'backend/src/knowledge/semantics/domainContracts/authority.js';
/**
 * OA-1 verifier hook (documented interface; no implementation lives in this directory). The caller passes
 *   trustedBase.oa1(evidence) with evidence = { schema: 'b3.oa1-evidence/1', contractId, trustedBaseRevision, recordPath, recordSha256,
 *   authorityPath }, and it must return exactly { schema: 'b3.oa1-verification/1', verified: true, trustedBaseRevision, recordSha256 }
 *   (same values). Anything else, a throw, or no verifier => OA1_NOT_VERIFIED / OA1_VERIFIER_ABSENT (closed).
 */
export const OA1_VERIFIER_INTERFACE = Object.freeze({ evidence: 'b3.oa1-evidence/1', verification: 'b3.oa1-verification/1', home: 'scripts/trust/ (attestation lead)' });
const PIN_LIST = /export const TRUSTED_ADOPTION_RECORD_SHA256 = Object\.freeze\(\[([^\]]*)\]\);/g;
/** The record pins in a copy of this file's text: string[] or null when not exactly one parseable pin list exists (fail closed). */
export function pinnedRecordShasInSource(text) {
    if (typeof text !== 'string') return null;
    const all = [...lf(text).matchAll(PIN_LIST)];
    if (all.length !== 1) return null;
    const body = all[0][1].replace(/\/\/[^\n]*/g, '');
    const items = body.split(',').map((s) => s.trim()).filter((s) => s !== '');
    const shas = items.map((s) => /^'([a-f0-9]{64})'$/.exec(s)?.[1] ?? null);
    return shas.includes(null) ? null : shas;
}
const COMMIT40 = /^[a-f0-9]{40}$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Trusted-base problems of one present head record. Pure (all reads go through the injected trustedBase). */
export function trustedBaseProblems(contract, headText, trustedBase) {
    const out = [];
    const add = (code, detail) => out.push({ code, detail });
    if (!isObj(trustedBase) || typeof trustedBase.revision !== 'string' || !COMMIT40.test(trustedBase.revision) || typeof trustedBase.readText !== 'function') {
        add(P.TRUSTED_BASE_UNAVAILABLE, 'no trusted base revision reader'); return out;
    }
    const read = (rel) => { try { const t = trustedBase.readText(rel); return typeof t === 'string' ? t : null; } catch { return null; } };
    const recordPath = adoptionPathFor(contract.id);
    const baseRecord = read(recordPath);
    if (baseRecord === null) add(P.ADOPTION_NOT_ON_TRUSTED_BASE, recordPath);
    else if (lf(baseRecord) !== lf(headText)) add(P.ADOPTION_BASE_HEAD_DIFFER, recordPath);
    const spec = read(DECISION_SPEC.path);
    if (spec === null || sha256Hex(lf(spec)) !== DECISION_SPEC.sha256) add(P.TRUSTED_BASE_SPEC_CHANGED, DECISION_SPEC.path);
    const doc = read(contract.docPath);
    if (doc === null || sha256Hex(lf(doc)) !== contract.docSha256) add(P.TRUSTED_BASE_CONTRACT_CHANGED, contract.docPath);
    const recordSha256 = sha256Hex(lf(headText));
    const basePins = pinnedRecordShasInSource(read(AUTHORITY_SOURCE_PATH));
    if (basePins === null) add(P.TRUSTED_BASE_PIN_UNPARSEABLE, AUTHORITY_SOURCE_PATH);
    else if (!basePins.includes(recordSha256)) add(P.ADOPTION_PIN_NOT_ON_TRUSTED_BASE, AUTHORITY_SOURCE_PATH);
    let reviewed = null;
    try { reviewed = parseStrictJson(lf(headText))?.reviewedCommit ?? null; } catch { reviewed = null; }
    let ancestor = false;
    try { ancestor = typeof reviewed === 'string' && COMMIT40.test(reviewed) && typeof trustedBase.isAncestor === 'function' && trustedBase.isAncestor(reviewed) === true; } catch { ancestor = false; }
    if (!ancestor) add(P.REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE, 'reviewedCommit');
    if (typeof trustedBase.oa1 !== 'function') add(P.OA1_VERIFIER_ABSENT, OA1_VERIFIER_INTERFACE.home);
    else {
        const evidence = Object.freeze({ schema: OA1_VERIFIER_INTERFACE.evidence, contractId: contract.id, trustedBaseRevision: trustedBase.revision, recordPath, recordSha256, authorityPath: AUTHORITY_SOURCE_PATH });
        let v = null;
        try { v = trustedBase.oa1(evidence); } catch { v = null; }
        const ok = isObj(v) && Object.keys(v).length === 4 && v.schema === OA1_VERIFIER_INTERFACE.verification && v.verified === true
            && v.trustedBaseRevision === trustedBase.revision && v.recordSha256 === recordSha256;
        if (!ok) add(P.OA1_NOT_VERIFIED, 'oa1');
    }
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
    if (r.decisionRef.spec !== DECISION_SPEC.path) return 'decisionRef.spec';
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
    if (!exactKeys(r.ownerStatement, ['kind', 'url'])) return 'ownerStatement keys';
    if (!STATEMENT_KINDS.includes(r.ownerStatement.kind)) return 'ownerStatement.kind';
    if (typeof r.ownerStatement.url !== 'string') return 'ownerStatement.url';
    if (!isObject(r.answers)) return 'answers';
    return null;
}

const statementOk = (s) => { const m = STATEMENT_URL.exec(s.url); return !!m && (s.kind === 'github-issue-comment' ? true : m[1] === 'pull'); };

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
    if (!statementOk(r.ownerStatement)) add(P.ADOPTION_STATEMENT_INVALID, 'ownerStatement.url');
    if (typeof now !== 'number' || !Number.isFinite(now) || Date.parse(r.adoptedAt) > now) add(P.ADOPTION_TIMESTAMP_IN_FUTURE, 'adoptedAt');
    const statements = r.statementsAdopted.filter((s) => STATEMENT_IDS.includes(s));
    if (statements.length !== r.statementsAdopted.length) add(P.ADOPTION_STATEMENTS_INVALID, 'statementsAdopted');
    const decisions = decisionsForStatements(contract, statements);
    if (!decisions.length) add(P.ADOPTION_STATEMENTS_INVALID, 'no decision has all of its statements');
    // The record must name the exact pinned decision spec, and that spec must be present on disk with the pinned bytes.
    if (typeof specText !== 'string') add(P.DECISION_SPEC_MISSING, DECISION_SPEC.path);
    else if (r.decisionRef.specSha256 !== DECISION_SPEC.sha256 || sha256Hex(lf(specText)) !== DECISION_SPEC.sha256) add(P.DECISION_SPEC_CHANGED, DECISION_SPEC.path);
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
    const read = (rel) => { try { const t = typeof readText === 'function' ? readText(rel) : null; return typeof t === 'string' ? t : null; } catch { return null; } };
    for (const c of CONTRACTS) {
        const headText = read(adoptionPathFor(c.id));
        const own = adoptionRecordProblems(c, headText, { docText: read(c.docPath), specText: read(DECISION_SPEC.path), now });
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
    return { capability: mint(AUTHORITY_MODES.OWNER, effective, report), report: cloneReport(report) };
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
