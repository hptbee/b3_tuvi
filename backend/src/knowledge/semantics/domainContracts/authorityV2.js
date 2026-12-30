// AUTHORITY_V2: a separately versioned, forward-only domain-authority lane (owner decision OD-AUTH-HIST-1, option B;
// docs/engineering/major-remaining/authority-history/FORWARD_OPTIONS.md row 2). MECHANISM ONLY: v3Runtime.js loads this lane at the reviewed base
// V3_DOMAIN_AUTHORITY_V2_BASE (on since #600; moved to #606 merge d539bf6e for MDC-P2BR/1, #854 merge 048371b3 for MDC-SUPCTX/1 S1-S3, #1027 merge 84b94e33 for Tier-1 scope-003, and #1052 merge e66d483b for Scope-004), and this file adopts nothing.
//
// Rules: a hash-pinned genesis must be present at head and on the accepted base; v2 records live at their own immutable paths and
// are pinned only in adoptionPins.v2.json; record semantics reuse the v1 validators (adoptionRecordProblems /
// delegatedRecordProblems) unchanged; history is checked by scripts/trust/authority-v2-adapter.mjs starting at the genesis
// introduction. v1 digests are HISTORICAL_RETIRED here. A contract active in both lanes is closed (no precedence) and there is no
// fallback from one lane to the other. Every unknown operand closes the gate. Pure: all reads go through injected readers.
import { sha256Hex } from '../../stars/starContent.js';
import { lf } from '../../stars/aiReleasePolicy.js';
import { parseStrictJson } from '../../stars/starReleaseGates.js';
import { CONTRACTS, CONTRACT_STATUS, AUTHORITY_MODES, DECISION_SPEC, DK, closeDecisions, decisionKey, specOf } from './contracts.js';
import { ADOPTION_PINS_PATH, adoptionRecordProblems, parseAdoptionPins, trustedBaseProblems, inspectAuthority, activeDecisions, authorityMode } from './authority.js';
import { isMintedTrustedBaseV2 } from './trustedBaseV2Registry.js';
import { DELEGATED_KIND, DELEGATED_SCHEMA, delegatedRecordProblems } from './delegatedDecision.js';

export const AUTHORITY_V2_LANE = 'AUTHORITY_V2';
export const AUTHORITY_V2_MODE = 'OWNER_ADOPTION_V2';
export const V2_GENESIS_SCHEMA = 'b3.domain-authority-v2-genesis/1';
export const V2_RECORD_DIR = 'docs/planning/adoption/v2';
export const V2_GENESIS_PATH = `${V2_RECORD_DIR}/AUTHORITY_V2.genesis.json`;
/** LF sha256 of the genesis file. Changing the genesis requires a reviewed code change; a forged or edited genesis closes the lane. */
export const V2_GENESIS_SHA256 = 'a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e';
export const V2_PINS_PATH = 'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json';
const RETIRED_EDGE = Object.freeze({ classification: 'INVALID_RETAINED', commit: '4bff42f06779692a8271aeeeec254842f983ba50', parent: 'a308a979199c185172c22283c2a78bf894998516',
    record: 'docs/planning/adoption/M3-D1-D6.ai-delegated.json', removedPin: '455b10b440c7492758d15d1706ed612cedb00aa389dfba1c05df878d614a602f',
    addedPin: '77007cff8a4465b34e863a0d296c10d5c60df397e9c4ec803126e5a5bcfdda51' });

const byId = new Map(CONTRACTS.map((c) => [c.id, c]));
export const v2AdoptionPathFor = (contractId) => `${V2_RECORD_DIR}/${byId.get(contractId).adoptionName}.adoption.v2.json`;
export const v2DelegatedPathFor = (contractId) => `${V2_RECORD_DIR}/${byId.get(contractId).adoptionName}.ai-delegated.v2.json`;
/** Every v2 record identity. The v2 history checker accepts no other path. */
export const V2_RECORD_PATHS = Object.freeze(CONTRACTS.flatMap((c) => [v2AdoptionPathFor(c.id), v2DelegatedPathFor(c.id)]));

export const V2_PROBLEM = Object.freeze(Object.fromEntries(['V2_UNKNOWN_OPERAND', 'V2_GENESIS_MISSING', 'V2_GENESIS_DIGEST', 'V2_GENESIS_INVALID',
    'V2_GENESIS_NOT_ON_TRUSTED_BASE', 'V2_TRUSTED_BASE_REQUIRED', 'V2_PINS_UNPARSEABLE', 'V2_PINS_INCLUDE_RETIRED', 'V2_CONTRACT_OUT_OF_SCOPE',
    'V2_DECISION_OUT_OF_SCOPE', 'V2_CONFLICTING_RECORDS', 'V2_RETIRED_V1_DIGEST', 'V2_V1_AUTHORITY_UNAVAILABLE', 'V2_AMBIGUOUS_WITH_V1'].map((c) => [c, c])));
const P = V2_PROBLEM;
const COMMIT40 = /^[a-f0-9]{40}$/;
const SHA256 = /^[a-f0-9]{64}$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const exactKeys = (v, keys) => isObj(v) && Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };

/** Parsed genesis, or null. Requires the pinned bytes AND a structurally exact declaration (defence in depth). */
export function parseV2Genesis(text) {
    if (typeof text !== 'string' || sha256Hex(lf(text)) !== V2_GENESIS_SHA256) return null;
    let g;
    try { g = parseStrictJson(lf(text)); } catch { return null; }
    if (!exactKeys(g, ['schema', 'lane', 'purpose', 'ownerInstruction', 'historicalBase', 'retiredV1Edges', 'contracts', 'historicalRetiredV1RecordSha256', 'records', 'precedence'])) return null;
    if (g.schema !== V2_GENESIS_SCHEMA || g.lane !== AUTHORITY_V2_LANE || !COMMIT40.test(g.historicalBase)) return null;
    if (!Array.isArray(g.retiredV1Edges) || g.retiredV1Edges.length !== 1 || JSON.stringify(g.retiredV1Edges[0]) !== JSON.stringify(RETIRED_EDGE)) return null;
    const retired = g.historicalRetiredV1RecordSha256;
    if (!exactKeys(retired, ['classification', 'activeInV2', 'digests']) || retired.classification !== 'HISTORICAL_RETIRED' || retired.activeInV2 !== false
        || parseAdoptionPins(JSON.stringify(retired.digests)) === null || !retired.digests.includes(RETIRED_EDGE.removedPin) || !retired.digests.includes(RETIRED_EDGE.addedPin)) return null;
    if (!Array.isArray(g.contracts) || !g.contracts.length || new Set(g.contracts.map((c) => c?.contractId)).size !== g.contracts.length) return null;
    for (const s of g.contracts) {
        const c = byId.get(s?.contractId);
        if (!c || !exactKeys(s, ['contractId', 'decisions']) || !Array.isArray(s.decisions) || !s.decisions.length || new Set(s.decisions).size !== s.decisions.length
            || s.decisions.some((d) => !c.decisions.some((x) => x.id === d))) return null;
    }
    if (!exactKeys(g.records, ['directory', 'pins', 'recordSchemas']) || g.records.directory !== `${V2_RECORD_DIR}/` || g.records.pins !== V2_PINS_PATH) return null;
    return deepFreeze(g);
}

// ---- add-only scope extensions -------------------------------------------------------------------------------------------------
// The genesis is immutable (any edit is fatal for the lane), so its contract scope cannot grow in place. A scope extension is a separate,
// immutable file at V2_SCOPE_EXTENSION_PATH_RE whose LF sha256 is pinned HERE, in code, by a reviewed change. It only ADDS contracts that
// neither the genesis nor an earlier extension declares; it never widens or narrows an existing scope and never activates anything: a
// contract it adds still needs its own pinned, accepted v2 record. It must cite the owner instruction that authorizes the scope.
// FOUR one-off extensions are pinned: AUTHORITY_V2.scope-001 (MDC-P2BR/1, OD-D1D6-P2-02,
// https://github.com/hptbee/b3_tuvi/pull/606#issuecomment-6893396379, active at d539bf6e), AUTHORITY_V2.scope-002 (MDC-SUPCTX/1,
// OD-SUPCTX-W7-01, https://github.com/hptbee/b3_tuvi/pull/852#issuecomment-7063630057, active at 048371b3), AUTHORITY_V2.scope-003
// (MDC-SUPBR/1, MDC-SUPSET/1, MDC-SUPGRP/1, OD-SUP-TIER1-01, https://github.com/hptbee/b3_tuvi/issues/1026#issuecomment-7418239685, active at 84b94e33), and AUTHORITY_V2.scope-004
// (MDC-P2-HAO/1, MDC-COSTAR/1, MDC-SUPBR-EXT/1, MDC-SPEC-AUX-VAR/1, MDC-D2/1, MDC-D4/1, MDC-D7/1, MDC-LEVELC/1, OD-DOM-CLUSTERS-94-01, https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-7455652225, active at e66d483b); the reusable mechanism
// itself stays PROPOSED, so another extension needs a new owner decision on the mechanism, not only on its contract. An extension that
// is absent, edited, not on the trusted base or out of order contributes NOTHING and closes no other contract (it is reported, never global).
export const V2_SCOPE_EXTENSION_SCHEMA = 'b3.domain-authority-v2-scope-extension/1';
export const V2_SCOPE_EXTENSION_PATH_RE = /^docs\/planning\/adoption\/v2\/AUTHORITY_V2\.scope-[0-9]{3}\.json$/;
/** Code-pinned extensions, in order: [{ path, sha256 }]. Only a reviewed change that carries an owner instruction may append one. */
export const V2_SCOPE_EXTENSIONS = Object.freeze([
    Object.freeze({ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json', sha256: 'e3ad08e9b49a68fe6432a1108be774237202e77474f4f1ab28cc12c8c3589089' }),
    Object.freeze({ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json', sha256: 'b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295' }),
    Object.freeze({ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json', sha256: 'e77bdd88acd723b73bf3bddb3c207e1a8168fb4b71ebdb20fb49c206f817a16a' }),
    Object.freeze({ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json', sha256: 'ab644e26b2bba0fdaea088432b09e0a0327f9b30b68f5e573dd015acb9d514d5' }),
    Object.freeze({ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-005.json', sha256: '7250ac801a3287b660cc5080c5c94d1340ba3190f262f30df81b73c92a271577' }),
    Object.freeze({ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json', sha256: 'a5f8362242c57d8e37bb97bda5eb5990d3111736db4565c5d0bcada427009bf9' }),
    Object.freeze({ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json', sha256: '453d81bcdaadcefd46782526f622a330464bb790ca52c8555401905b8878b50d' }),
    Object.freeze({ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json', sha256: '192942cf22789a28618114e292705ce22dcb7b0b09ec956b8edb110252693021' }),
    Object.freeze({ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json', sha256: 'cfe4d98fc76427ac30ff4e6e0967413b97e69ab946ebf47fb0171f6aae4c670b' }),
]);
// The owner instruction must be one exact comment or review permalink: a bare /pull/N or /issues/N is refused (fail closed).
const OWNER_INSTRUCTION_URL = /^https:\/\/github\.com\/hptbee\/b3_tuvi\/(?:(?:pull|issues)\/[1-9]\d{0,9}#issuecomment-[1-9]\d{0,19}|pull\/[1-9]\d{0,9}#pullrequestreview-[1-9]\d{0,19})$/;
// Non-empty text with no template placeholder: any '<' or '>' is refused, so an unfilled <...> template value never parses.
const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0 && !/[<>]/.test(v);

/** Parsed extension, or null. Requires the pinned bytes, the genesis link and contracts that are new relative to `priorContractIds`. */
export function parseV2ScopeExtension(text, expectedSha256, priorContractIds = []) {
    if (typeof text !== 'string' || typeof expectedSha256 !== 'string' || !SHA256.test(expectedSha256) || sha256Hex(lf(text)) !== expectedSha256) return null;
    let x;
    try { x = parseStrictJson(lf(text)); } catch { return null; }
    if (!exactKeys(x, ['schema', 'lane', 'purpose', 'extendsGenesisSha256', 'ownerInstruction', 'contracts'])) return null;
    if (x.schema !== V2_SCOPE_EXTENSION_SCHEMA || x.lane !== AUTHORITY_V2_LANE || x.extendsGenesisSha256 !== V2_GENESIS_SHA256 || !nonEmpty(x.purpose)) return null;
    const oi = x.ownerInstruction;
    if (!exactKeys(oi, ['decisionId', 'url', 'verbatim', 'recordedBy']) || !nonEmpty(oi.decisionId) || typeof oi.url !== 'string' || !OWNER_INSTRUCTION_URL.test(oi.url)
        || !nonEmpty(oi.verbatim) || !nonEmpty(oi.recordedBy)) return null;
    const prior = new Set(priorContractIds);
    if (!Array.isArray(x.contracts) || !x.contracts.length || new Set(x.contracts.map((c) => c?.contractId)).size !== x.contracts.length) return null;
    for (const s of x.contracts) {
        const c = byId.get(s?.contractId);
        if (!c || prior.has(s.contractId) || !exactKeys(s, ['contractId', 'decisions']) || !Array.isArray(s.decisions) || !s.decisions.length
            || new Set(s.decisions).size !== s.decisions.length || s.decisions.some((d) => !c.decisions.some((y) => y.id === d))) return null;
    }
    return deepFreeze(x);
}

/**
 * Effective contract scope: the genesis scope followed by every pinned extension that is valid at head AND on the trusted base, in pin
 * order. Pure. `readHead` / `readBase` return text or null; `historyProblems(path, sha)` returns [] for one immutable introduction after
 * the genesis (scripts/trust/authority-v2-adapter.mjs scopeExtensionHistoryProblems). The first inactive extension stops the chain.
 * resolveDomainContractAuthorityV2 always passes the code constant V2_SCOPE_EXTENSIONS; `pins` is a parameter only so tests can exercise it.
 */
export function effectiveV2Scope({ genesis, pins = V2_SCOPE_EXTENSIONS, readHead, readBase, historyProblems }) {
    const scope = genesis ? [...genesis.contracts] : [];
    const extensions = [];
    let open = !!genesis;
    const seenPaths = new Set();
    for (const pin of pins) {
        const path = pin?.path, sha = pin?.sha256;
        const problems = [];
        if (!open) problems.push(genesis ? 'V2_SCOPE_EXTENSION_PREDECESSOR_INACTIVE' : 'V2_GENESIS_INVALID');
        else if (typeof path !== 'string' || !V2_SCOPE_EXTENSION_PATH_RE.test(path) || seenPaths.has(path) || typeof sha !== 'string' || !SHA256.test(sha)) problems.push('V2_SCOPE_EXTENSION_PIN_INVALID');
        else {
            let head = null, base = null, history = null;
            try { head = readHead(path); } catch { head = null; }
            try { base = typeof readBase === 'function' ? readBase(path) : null; } catch { base = null; }
            try { history = typeof historyProblems === 'function' ? historyProblems(path, sha) : null; } catch { history = null; }
            const parsed = parseV2ScopeExtension(head, sha, scope.map((s) => s.contractId));
            if (typeof head !== 'string') problems.push('V2_SCOPE_EXTENSION_MISSING');
            else if (!parsed) problems.push('V2_SCOPE_EXTENSION_INVALID');
            if (typeof base !== 'string' || lf(base) !== lf(head ?? '')) problems.push('V2_SCOPE_EXTENSION_NOT_ON_TRUSTED_BASE');
            if (!Array.isArray(history) || history.length) problems.push('V2_SCOPE_EXTENSION_HISTORY_INVALID');
            if (!problems.length) scope.push(...parsed.contracts);
        }
        if (typeof path === 'string') seenPaths.add(path);
        if (problems.length) open = false;
        extensions.push({ path: typeof path === 'string' ? path : null, sha256: typeof sha === 'string' ? sha : null, active: problems.length === 0, problems });
    }
    return deepFreeze({ scope, extensions });
}

const registry = new WeakMap();
function mint(decisions, report, d1ProfileApproval = null) {
    const capability = Object.freeze({ kind: 'b3-domain-contract-authority-v2' });
    registry.set(capability, Object.freeze({ mode: AUTHORITY_V2_MODE, decisions: Object.freeze([...closeDecisions(decisions)].sort()), report: deepFreeze(report), d1ProfileApproval }));
    return capability;
}
/** Same semantics as authority.js inspectAuthority / activeDecisions / authorityMode, for v2 capabilities only. v1 helpers return null for v2. */
export const inspectAuthorityV2 = (capability) => (isObj(capability) ? registry.get(capability)?.report ?? null : null);
export const activeDecisionsV2 = (capability) => new Set(isObj(capability) ? registry.get(capability)?.decisions ?? [] : []);
export const authorityModeV2 = (capability) => (isObj(capability) ? registry.get(capability)?.mode ?? null : null);
/**
 * The D-1 profile approval ({recordId, reviewers}) of the ACTIVE v2 delegated D-1 record, validated by delegatedRecordProblems exactly as
 * in v1; null when D-1 is not active in v2, for a forged object, or when more than one source carried one. Data only: it mints nothing.
 */
export const profileApprovalV2 = (capability) => (isObj(capability) ? registry.get(capability)?.d1ProfileApproval ?? null : null);

const OPERANDS = ['readText', 'now', 'trustedBase', 'v1Capability'];

/**
 * Resolve the v2 authority. options: { readText(rel), now, trustedBase (from makeTrustedBaseV2), v1Capability (a genuine v1
 * capability, for the ambiguity rule) }. Any other key, a missing operand or a v1 trusted base closes every contract.
 */
export function resolveDomainContractAuthorityV2(options) {
    const global = [];
    const addG = (code, detail) => global.push({ code, detail });
    if (!isObj(options) || Object.keys(options).some((k) => !OPERANDS.includes(k))) addG(P.V2_UNKNOWN_OPERAND, 'options');
    const { readText, now, trustedBase = null, v1Capability = null } = isObj(options) ? options : {};
    const read = (rel) => { try { const t = typeof readText === 'function' ? readText(rel) : null; return typeof t === 'string' ? t : null; } catch { return null; } };
    const genesisText = read(V2_GENESIS_PATH);
    const genesis = parseV2Genesis(genesisText);
    if (genesisText === null) addG(P.V2_GENESIS_MISSING, V2_GENESIS_PATH);
    else if (sha256Hex(lf(genesisText)) !== V2_GENESIS_SHA256) addG(P.V2_GENESIS_DIGEST, V2_GENESIS_PATH);
    else if (!genesis) addG(P.V2_GENESIS_INVALID, V2_GENESIS_PATH);
    // Only a base minted by makeTrustedBaseV2 counts; a hand-built object with the same shape is refused.
    const v2Base = isMintedTrustedBaseV2(trustedBase) && trustedBase.lane === AUTHORITY_V2_LANE && typeof trustedBase.revision === 'string' && COMMIT40.test(trustedBase.revision)
        && ['readText', 'readTextAt', 'isAncestor', 'recordHistoryProblems'].every((k) => typeof trustedBase[k] === 'function');
    if (!v2Base) addG(P.V2_TRUSTED_BASE_REQUIRED, 'a minted v2 trusted base (scripts/trust/authority-v2-adapter.mjs); v1 or hand-built bases are refused');
    const baseRead = (rel) => { try { const t = v2Base ? trustedBase.readText(rel) : null; return typeof t === 'string' ? t : null; } catch { return null; } };
    if (v2Base) { const g = baseRead(V2_GENESIS_PATH); if (g === null || sha256Hex(lf(g)) !== V2_GENESIS_SHA256) addG(P.V2_GENESIS_NOT_ON_TRUSTED_BASE, V2_GENESIS_PATH); }
    const pins = parseAdoptionPins(read(V2_PINS_PATH));
    const retired = new Set(genesis?.historicalRetiredV1RecordSha256.digests ?? []);
    if (pins === null) addG(P.V2_PINS_UNPARSEABLE, V2_PINS_PATH);
    else if (pins.some((p) => retired.has(p))) addG(P.V2_PINS_INCLUDE_RETIRED, V2_PINS_PATH);
    // The ambiguity rule needs genuine v1 evidence: a forged, simulated or missing v1 capability is unavailable evidence.
    const v1Report = inspectAuthority(v1Capability);
    const v1Ok = v1Report !== null && authorityMode(v1Capability) === AUTHORITY_MODES.OWNER && v1Report.simulated === false;
    if (!v1Ok) addG(P.V2_V1_AUTHORITY_UNAVAILABLE, 'v1Capability');
    const v1Active = v1Ok ? [...activeDecisions(v1Capability)] : [];
    // The base view redirects the shared trusted-base checks to the v2 pin file; v1 pins are never consulted for v2 records.
    const view = v2Base ? Object.freeze({ revision: trustedBase.revision, readText: (rel) => trustedBase.readText(rel === ADOPTION_PINS_PATH ? V2_PINS_PATH : rel),
        readTextAt: trustedBase.readTextAt, isAncestor: trustedBase.isAncestor, recordHistoryProblems: trustedBase.recordHistoryProblems }) : null;

    // Genesis scope plus code-pinned add-only extensions (today: the one-off scope-001 for MDC-P2BR/1). An inactive extension adds no scope and is never a global problem.
    const scoped = effectiveV2Scope({ genesis, pins: V2_SCOPE_EXTENSIONS, readHead: read, readBase: v2Base ? baseRead : null,
        historyProblems: v2Base && typeof trustedBase.scopeExtensionHistoryProblems === 'function' ? trustedBase.scopeExtensionHistoryProblems : null });
    const contracts = {};
    const active = [];
    let d1ProfileApproval = null;
    for (const c of CONTRACTS) {
        const ownerPath = v2AdoptionPathFor(c.id), delegatedPath = v2DelegatedPathFor(c.id);
        const ownerText = read(ownerPath), delegatedText = read(delegatedPath);
        if (ownerText === null && delegatedText === null) { contracts[c.id] = { lane: AUTHORITY_V2_LANE, adopted: false, decisions: [], problems: global.map((p) => ({ ...p })) }; continue; }
        const problems = global.map((p) => ({ ...p }));
        const add = (code, detail) => problems.push({ code, detail });
        const scope = genesis ? scoped.scope.find((s) => s.contractId === c.id) ?? null : null;
        if (genesis && !scope) add(P.V2_CONTRACT_OUT_OF_SCOPE, c.id);
        if (ownerText !== null && delegatedText !== null) add(P.V2_CONFLICTING_RECORDS, `${ownerPath} + ${delegatedPath}`);
        const [path, text] = delegatedText !== null ? [delegatedPath, delegatedText] : [ownerPath, ownerText];
        if (retired.has(sha256Hex(lf(text)))) add(P.V2_RETIRED_V1_DIGEST, path);
        let schema = null;
        try { schema = parseStrictJson(lf(text))?.schema ?? null; } catch { schema = null; }
        const isDelegated = delegatedText !== null;
        if (isDelegated && schema !== DELEGATED_SCHEMA) add('DELEGATED_SCHEMA_UNKNOWN', path);
        const ctx = { docText: read(c.docPath), specText: read(specOf(c).path), now, trusted: pins ?? [] };
        const own = isDelegated ? delegatedRecordProblems(c, text, { ...ctx, readText: read, baseReadText: v2Base ? baseRead : () => null }) : adoptionRecordProblems(c, text, ctx);
        problems.push(...own.problems.map((p) => (p.code === 'ADOPTION_RECORD_NOT_TRUSTED' ? { ...p, detail: V2_PINS_PATH } : p)));
        if (view) problems.push(...trustedBaseProblems(c, text, view, path).map((p) => (p.detail === ADOPTION_PINS_PATH ? { ...p, detail: V2_PINS_PATH } : p)));
        if (scope && own.decisions.some((d) => !scope.decisions.includes(d))) add(P.V2_DECISION_OUT_OF_SCOPE, c.id);
        if (v1Active.some((k) => k.startsWith(`${c.id}#`))) add(P.V2_AMBIGUOUS_WITH_V1, c.id);
        const adopted = problems.length === 0 && own.decisions.length > 0;
        contracts[c.id] = { lane: AUTHORITY_V2_LANE, adopted, ...(isDelegated ? { authorityKind: DELEGATED_KIND } : {}), decisions: adopted ? own.decisions : [], problems };
        if (adopted) {
            for (const d of own.decisions) active.push(decisionKey(c.id, d));
            // Same rule as v1 resolveDomainContractAuthority: a second approval source closes it.
            if (own.d1ProfileApproval) d1ProfileApproval = d1ProfileApproval ? false : own.d1ProfileApproval;
        }
    }
    const effective = [...closeDecisions(active)].sort();
    const report = { mode: AUTHORITY_V2_MODE, lane: AUTHORITY_V2_LANE, adopted: effective.length > 0, simulated: false, status: CONTRACT_STATUS, decisionSpec: DECISION_SPEC.id,
        decisionSpecSha256: DECISION_SPEC.sha256, genesisSha256: V2_GENESIS_SHA256, trustedBaseRevision: v2Base ? trustedBase.revision : null, problems: global, contracts, decisions: effective };
    report.delegatedDecisions = effective.filter((k) => contracts[k.slice(0, k.indexOf('#'))]?.authorityKind === DELEGATED_KIND);
    // Reported only when an extension is pinned, so the report shape is unchanged while V2_SCOPE_EXTENSIONS is empty.
    if (V2_SCOPE_EXTENSIONS.length) report.scopeExtensions = structuredClone(scoped.extensions);
    const approval = d1ProfileApproval && typeof d1ProfileApproval === 'object' && effective.includes(DK.D1) ? d1ProfileApproval : null;
    return { capability: mint(effective, report, approval), report: deepFreeze(structuredClone(report)) };
}
