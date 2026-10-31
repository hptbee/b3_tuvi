// Private, unwired unified evidence V2 (b3.private-unified-evidence/2) over the M6 Successor V2.
// The successor already runs M3 cross-wave Rule E, the M5/P3 adapter and the legacy P2/P3/P4/P5 M6 library exactly once each.
// This module is NOT a third evaluator: it never calls an evaluator itself. Every structural status is copied from the
// successor claim; it only binds identity, verified mappings, peers, disputes, conventions, authority axes and provenance
// BY REFERENCE to successor claim / evidence ids. No consumer, route, publication or interpretation authority.
// Lives outside backend/src on purpose; nothing under backend/src or frontend/src may import it.
import Ajv from 'ajv';
import {readFileSync, readdirSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import {PALACE_FUNCTION_ORDER} from '../../src/engine/palaceCatalog.js';
import {createM6Successor, loadM6LegacySource, loadM6M3Source, loadM6M5Source, prepareM6SuccessorChart, aggregateM6Successor, projectM6Successor,
    validateM6Successor, resolveM6SuccessorEvidence, inspectM6SuccessorCorpusBinding} from '../../src/knowledge/semantics/m6Successor/index.js';
import {UNIFIED_V2_LIMITS, fail, hash, freeze, compare, sortedUnique, withinBytes, snapshot} from './bounds.js';
import {HOLDS, HOLD_CONTRACT} from './holds.js';
import {deriveIdentityMappings, subjectMappings, deriveMigrations} from './mapping.js';
import {LAYERS, PEER_SCOPES, namespaceInfo, subjectKeyOf, positiveCapOf, buildAttribution, bindPeerContexts, DISPUTE_RELATION_CLASSES,
    EVIDENCE_CLASSES, STRUCTURAL_STATUSES} from './attribution.js';
import schema from './contract.v2.schema.json' with {type: 'json'};

export {UNIFIED_V2_LIMITS};
export const UNIFIED_V2_VERSION = 'b3.private-unified-evidence/2';
const moduleDir = new URL('./', import.meta.url);
const v1Dir = new URL('../unifiedEvidence/', import.meta.url);
const sources = new WeakMap(), charts = new WeakMap(), evaluations = new WeakMap();
const check = new Ajv({strict: true, allErrors: false}).compile(schema);
const SOURCE_KINDS = ['LEGACY_V1', 'M3_CROSS_WAVE_V1', 'M5_P3_V1'];
const byKey = key => (a, b) => compare(a[key], b[key]);
const str = x => typeof x === 'string' ? x : null;
const idOf = x => typeof x === 'string' ? x : String(x?.id ?? x?.relationId ?? 'UNSPECIFIED');

// A load-time fingerprint of this module's own files (LF-normalised, recursive, bounded, no symlinks, tools/ excluded)
// plus the two V1 files this module imports. Part of the unified source revision.
function moduleFingerprint() {
    const out = [];
    const read = (url, name) => {
        const bytes = readFileSync(url);
        if (bytes.length > 1024 * 1024 || out.length >= 64) fail('UNIFIED_V2_SOURCE_LIMIT');
        out.push({name, sha256: hash(bytes.toString('utf8').replaceAll('\r\n', '\n'))});
    };
    const walk = (dir, prefix, depth) => {
        if (depth > 4) fail('UNIFIED_V2_SOURCE_LIMIT');
        const entries = readdirSync(dir, {withFileTypes: true});
        if (entries.length > 64) fail('UNIFIED_V2_SOURCE_LIMIT');
        for (const entry of entries) {
            if (entry.isSymbolicLink()) fail('UNIFIED_V2_SOURCE_LIMIT');
            if (entry.isDirectory()) {if (depth > 0 || entry.name !== 'tools') walk(new URL(`${entry.name}/`, dir), `${prefix}${entry.name}/`, depth + 1);}
            else if (entry.isFile() && /\.(js|json)$/.test(entry.name)) read(new URL(entry.name, dir), `${prefix}${entry.name}`);
        }
    };
    walk(moduleDir, '', 0);
    for (const name of ['peerContext.js', 'bounds.js']) read(new URL(name, v1Dir), `unifiedEvidence/${name}`);
    return hash(out.sort(byKey('name')));
}

/** Fixed repository sources only. No root, registry, packet or override is accepted. */
export function loadUnifiedEvidenceV2() {
    if (arguments.length) fail('UNIFIED_V2_OVERRIDES_FORBIDDEN');
    return createUnifiedEvidenceV2(createM6Successor([loadM6LegacySource(), loadM6M3Source(), loadM6M5Source()]));
}

/** Registers a successor runtime (verified by the successor itself at evaluation; a foreign handle is refused there). */
export function createUnifiedEvidenceV2(successorRuntime) {
    if (arguments.length !== 1) fail('UNIFIED_V2_OVERRIDES_FORBIDDEN');
    const handle = Object.freeze({kind: 'unified-v2-source'});
    sources.set(handle, Object.freeze({runtime: successorRuntime, holds: HOLDS, holdContract: HOLD_CONTRACT, moduleFingerprint: moduleFingerprint()}));
    return handle;
}

/** Committed chart input only; the successor recasts it and checks the revision before any layer is prepared. */
export function prepareUnifiedChartV2(committed) {
    try {
        if (arguments.length !== 1) fail('UNIFIED_V2_OVERRIDES_FORBIDDEN');
        const prepared = prepareM6SuccessorChart(committed);
        if (!prepared.valid) return Object.freeze({valid: false, handle: null,
            reasonCodes: Object.freeze(prepared.reasonCodes.map(code => code === 'M6V2_STALE_CHART' ? 'UNIFIED_V2_STALE_CHART' : 'UNIFIED_V2_INVALID_COMMITTED_CHART'))});
        const handle = Object.freeze({kind: 'unified-v2-chart'});
        charts.set(handle, Object.freeze({successorChart: prepared.handle}));
        return Object.freeze({valid: true, handle, reasonCodes: Object.freeze([])});
    } catch (e) {
        return Object.freeze({valid: false, handle: null, reasonCodes: Object.freeze([/^UNIFIED_V2_/.test(e.message) ? e.message : 'UNIFIED_V2_INVALID_COMMITTED_CHART'])});
    }
}

/** Runs the successor once (aggregate + project), then binds. No layer input is accepted. */
export function evaluateUnifiedEvidenceV2(sourceHandle, chartHandle) {
    if (arguments.length !== 2) fail('UNIFIED_V2_OVERRIDES_FORBIDDEN');
    const source = sources.get(sourceHandle), chart = charts.get(chartHandle);
    if (!source) fail('UNIFIED_V2_UNPREPARED_SOURCE');
    if (!chart) fail('UNIFIED_V2_UNPREPARED_CHART');
    const successorEval = aggregateM6Successor(source.runtime, chart.successorChart);
    const successorDto = projectM6Successor(successorEval);
    const corpusBinding = inspectM6SuccessorCorpusBinding(successorEval);
    const built = buildContent({source, successorEval, successorDto, corpusBinding});
    const handle = Object.freeze({kind: 'unified-v2-evaluation'});
    evaluations.set(handle, {source, chart, successorEval, successorDto, content: built.content, claimIndex: built.claimIndex});
    return handle;
}

function buildContent({source, successorEval, successorDto: dto, corpusBinding}) {
    const chart = dto.context.chart, rev = chart.revision;
    // ---- fail closed on layer / chart agreement
    if (!isDeepStrictEqual([...dto.statistics.registeredSourceKinds].sort(), SOURCE_KINDS)) fail('UNIFIED_V2_SOURCE_INCOMPLETE');
    const layerCtx = Object.fromEntries(SOURCE_KINDS.map(k => [k, dto.context.sources.find(s => s.kind === k) ?? fail('UNIFIED_V2_SOURCE_INCOMPLETE')]));
    const m3Ctx = layerCtx.M3_CROSS_WAVE_V1.context, m5Ctx = layerCtx.M5_P3_V1.context, legacyCtx = layerCtx.LEGACY_V1.context;
    const m5Peer = m5Ctx.peerContext, plan = m3Ctx.plan;
    if (m5Peer.chartRevision !== rev) fail('UNIFIED_V2_CHART_REVISION_MISMATCH');
    for (const c of dto.claims) if (c.chartRevision !== rev || c.calculationRevision !== rev || c.profileDigest !== chart.conventionDigest) fail('UNIFIED_V2_CHART_REVISION_MISMATCH');
    const unifiedSourceRevision = hash({version: UNIFIED_V2_VERSION, successorSourceRevision: dto.context.sourceRevision,
        moduleFingerprint: source.moduleFingerprint, holdContractSha256: source.holdContract.lfSha256});

    // ---- subjects. One key per (namespace, canonical id); claim ids are unique or the whole evaluation fails.
    const rows = dto.claims.map(c => {
        const key = subjectKeyOf(c.identity.namespace, c.identity.canonicalId), info = namespaceInfo(c.identity.namespace);
        return {c, key, info, ns: c.identity.namespace, claimId: `u2:${key}${c.identityConflict ? `#${hash(c).slice(0, 16)}` : ''}`};
    }).sort(byKey('claimId'));
    if (new Set(rows.map(r => r.claimId)).size !== rows.length) fail('UNIFIED_V2_IDENTITY_CONFLICT');
    const subjects = new Map();
    for (const r of rows) {
        const s = subjects.get(r.key) ?? {key: r.key, namespace: r.ns, domain: r.c.identity.domain, canonicalId: r.c.identity.canonicalId,
            palaceIds: r.c.palaceIds, info: r.info, rows: []};
        s.rows.push(r); subjects.set(r.key, s);
    }
    const subjectList = [...subjects.values()].sort(byKey('key')), claimIdsOf = key => subjects.get(key).rows.map(r => r.claimId);
    const byCanonical = new Map();
    for (const s of subjectList) byCanonical.set(s.canonicalId, [...(byCanonical.get(s.canonicalId) ?? []), s.key]);

    // ---- verified mappings and source-declared migrations
    const derived = deriveIdentityMappings({subjects: subjectList, corpusBinding});
    const maps = subjectMappings(derived, subjectList.map(s => s.key));
    const full = new Map(), fullOf = r => full.get(r.claimId) ?? (full.set(r.claimId, resolveM6SuccessorEvidence(successorEval, r.c.evidenceId)), full.get(r.claimId));
    const archives = rows.filter(r => r.ns === 'M3_ARCHIVE_V1').map(r => ({key: r.key, canonicalId: r.c.identity.canonicalId,
        declaredTarget: str(fullOf(r).source?.existingEncoding?.candidateId)}));
    const migrations = deriveMigrations({archives, subjects: subjectList});
    const migrationOf = new Map(migrations.map(m => [m.key, m]));

    // ---- peer binding (V1 bindPeerContexts per scope). A missing endpoint is retained as UNRESOLVED_MISSING_PEER, never dropped.
    const scopeOfKey = new Map(subjectList.map(s => [s.key, PEER_SCOPES[s.namespace]]));
    const prefixes = {M3_RULE_E: ['m3'], M6_LEGACY_LIBRARY: ['legacy', 'natal', 'legacyformation'], M5_REGISTERED_FORMATIONS: ['m5']};
    const peerKeyOf = (scope, id) => prefixes[scope].map(p => `${p}:${id}`).find(k => scopeOfKey.get(k) === scope)
        ?? (scope === 'M5_REGISTERED_FORMATIONS' ? `m5:${id}` : `external:${id}`);
    const revisionOf = {M3_RULE_E: layerCtx.M3_CROSS_WAVE_V1.sourceRevision, M6_LEGACY_LIBRARY: layerCtx.LEGACY_V1.sourceRevision, M5_REGISTERED_FORMATIONS: m5Peer.sourceRevision};
    const relations = {M3_RULE_E: [], M6_LEGACY_LIBRARY: [], M5_REGISTERED_FORMATIONS: []}, depsOf = new Map();
    for (const r of rows) {
        const scope = PEER_SCOPES[r.ns];
        if (scope === 'NONE') {depsOf.set(r.claimId, []); continue;}
        const deps = r.c.peerDependencies.map(p => ({p, peerKey: peerKeyOf(scope, p.unitId ?? p.definitionId)}));
        depsOf.set(r.claimId, deps);
        if (scope === 'M5_REGISTERED_FORMATIONS') continue;
        for (const {p, peerKey} of deps) relations[scope].push({relationId: p.relationId, left: r.key, right: peerKey,
            shape: scope === 'M3_RULE_E' ? {kind: 'M3_PEER', peerEffect: p.peerEffect ?? null} : {kind: 'M6_LEGACY_PEER', peerEffect: p.peerEffect ?? null, relationStatus: p.relationStatus ?? null},
            chartRevision: rev, sourceRevision: revisionOf[scope]});
    }
    // A relation class outside the declared formationsV3 set is refused, never pattern-matched (as in V1).
    for (const x of m5Peer.relations) if (!DISPUTE_RELATION_CLASSES.includes(x.relationClass)) fail('UNIFIED_V2_UNKNOWN_RELATION_CLASS');
    relations.M5_REGISTERED_FORMATIONS = m5Peer.relations.map(x => ({relationId: x.relationId, left: `m5:${x.left}`, right: `m5:${x.right}`,
        shape: {kind: 'M5_PEER', peerEffect: x.peerEffect, relationStatus: x.relationStatus, relationClass: x.relationClass, scope: x.scope},
        chartRevision: m5Peer.chartRevision, sourceRevision: m5Peer.sourceRevision}));
    const bound = {};
    for (const scope of Object.keys(relations)) bound[scope] = bindPeerContexts({
        identities: subjectList.filter(s => scopeOfKey.get(s.key) === scope).map(s => ({key: s.key, digest: s.rows[0].c.sourceUnitDigest ?? hash(s.rows[0].c.identity)})),
        relations: relations[scope], chartRevision: rev, sourceRevision: revisionOf[scope]});
    const statusIndex = Object.fromEntries(Object.entries(bound).map(([scope, b]) => [scope, new Map(b.relations.map(x => [x.relationId, x.status]))]));
    const statusOf = (scope, relationId) => statusIndex[scope].get(relationId) ?? fail('UNIFIED_V2_RELATION_CONFLICT');

    // ---- external peers (identity cross-reference only; never resolved)
    const externals = new Map();
    for (const r of rows) for (const {p, peerKey} of depsOf.get(r.claimId)) if (peerKey.startsWith('external:')) {
        const e = externals.get(peerKey) ?? {key: peerKey, canonicalId: peerKey.slice('external:'.length), refs: new Set(), scopes: new Set()};
        e.refs.add(r.claimId); e.scopes.add(PEER_SCOPES[r.ns]); externals.set(peerKey, e);
    }
    const m3Externals = [...externals.values()].filter(e => e.scopes.has('M3_RULE_E')).length;
    if (m3Externals !== sortedUnique(plan.missingPeers.map(m => m.peerId)).length) fail('UNIFIED_V2_RELATION_CONFLICT');
    const externalPeers = [...externals.values()].map(e => ({key: e.key, canonicalId: e.canonicalId, referencedBy: sortedUnique([...e.refs]),
        alsoKnownAs: sortedUnique(byCanonical.get(e.canonicalId) ?? [])})).sort(byKey('key'));

    // ---- identities
    const identities = [...subjectList.map(s => ({key: s.key, kind: s.info.kind, namespace: s.namespace, canonicalId: s.canonicalId,
        functionPalaceIds: [...s.palaceIds], sourceUnitDigest: s.rows[0].c.sourceUnitDigest ?? null, successorClaimIds: s.rows.map(r => r.claimId),
        alsoKnownAs: sortedUnique((byCanonical.get(s.canonicalId) ?? []).filter(k => k !== s.key)), mappingStatus: maps.get(s.key).status})),
        ...externalPeers.map(e => ({key: e.key, kind: 'EXTERNAL_PEER', namespace: null, canonicalId: e.canonicalId, functionPalaceIds: [], sourceUnitDigest: null,
            successorClaimIds: [], alsoKnownAs: e.alsoKnownAs, mappingStatus: 'UNRESOLVED_EXTERNAL'}))].sort(byKey('key'));

    // ---- claims
    const claimOfRow = new Map();
    // V1 key rule: `#M6` only when an ACTIVE M3 unit shares the id and is not a verified mapping (archive collisions are not M3 units).
    const activeM3Ids = new Set(rows.filter(r => r.ns === 'M3_P2_V1').map(r => r.c.identity.canonicalId));
    for (const r of rows) {
        const c = r.c, ns = r.ns, scope = PEER_SCOPES[ns];
        const m = maps.get(r.key), mapping = {status: m.status, counterpartClaimIds: sortedUnique(m.counterpartKeys.flatMap(claimIdsOf)), reasonCodes: m.reasonCodes};
        const peers = depsOf.get(r.claimId).map(({p, peerKey}) => ({relationId: p.relationId, peerKey, peerResult: str(p.result), availability: str(p.availability),
            live: typeof p.live === 'boolean' ? p.live : null, peerEffect: str(p.peerEffect), binding: statusOf(scope, p.relationId)}))
            .sort((a, b) => compare(a.relationId + a.peerKey, b.relationId + b.peerKey));
        let disputes = {relationIds: [], disputeIds: [], readingRelation: null}, breaking = null, anchors = [], operands = null, ids, rec = null;
        const id = c.identity.canonicalId;
        ids = {m3UnitId: ns === 'M3_P2_V1' ? id : null, m5DefinitionId: ns === 'M5_DEFINITION_V1' ? id : null, m5FormationId: null,
            legacyM6Id: ns.startsWith('LEGACY_') ? id : null, successorClaimId: c.claimId, successorEvidenceId: c.evidenceId, v1ClaimKey: null};
        if (ns === 'M3_P2_V1') {
            disputes = {relationIds: sortedUnique(c.contradictions.filter(x => x?.type === 'contradicts').map(idOf)),
                disputeIds: sortedUnique((fullOf(r).source.disputes ?? []).map(idOf)), readingRelation: null};
            ids.v1ClaimKey = `M3:unit:${id}`;
        } else if (ns === 'LEGACY_P2_V1' || ns === 'LEGACY_NATAL_V1') {
            disputes.disputeIds = sortedUnique(c.contradictions.map(idOf));
            ids.v1ClaimKey = ns === 'LEGACY_NATAL_V1' ? `M6:natal:${id}` : m.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT' || !activeM3Ids.has(id) ? `M6:unit:${id}` : `M6:unit:${id}#M6`;
        } else if (ns === 'LEGACY_FORMATION_V1') disputes.disputeIds = sortedUnique(c.contradictions.map(idOf));
        else if (ns === 'M5_DEFINITION_V1') {
            rec = fullOf(r).source;
            const own = m5Peer.relations.filter(x => [x.left, x.right].includes(id));
            disputes = {relationIds: sortedUnique(own.filter(x => DISPUTE_RELATION_CLASSES.includes(x.relationClass)).map(x => x.relationId)), disputeIds: [],
                readingRelation: rec.specification?.readingRelation == null ? null : String(rec.specification.readingRelation)};
            ids.m5FormationId = str(rec.formationId); ids.v1ClaimKey = `M5:formation:${id}`;
            breaking = {exclusions: rec.breakingConditions.exclusions.map(e => ({readingId: str(e.readingId), status: e.exclusion?.status ?? 'NONE'})),
                qualifiers: rec.breakingConditions.qualifiers.map(q => ({readingId: str(q.readingId), statuses: q.qualifiers.map(x => x?.status ?? 'NONE')})),
                interpretiveEffect: 'NOT_AUTHORIZED'};
            anchors = PALACE_FUNCTION_ORDER.filter(p => c.palaceIds.includes(p)).map(p => ({palaceId: p, anchorMatch: c.matchedPalaceIds.includes(p) ? 'MATCHED_RECORDED' : 'NOT_MATCHED_RECORDED'}));
            // M5 missing facts are {leafPath, operand, reasonCode}; keep all three, never collapse to a placeholder.
            operands = {missing: sortedUnique((rec.unresolvedOperands.missing ?? []).map(x => typeof x === 'string' ? x : `${str(x?.leafPath) ?? '?'}|${str(x?.operand) ?? '?'}|${str(x?.reasonCode) ?? '?'}`)),
                blocked: (rec.unresolvedOperands.blocked ?? []).map(b => ({leafPath: str(b.leafPath), operand: str(b.operand), reasonCode: str(b.reasonCode)}))
                    .sort((a, b) => compare(JSON.stringify(a), JSON.stringify(b)))};
        }
        const link = migrationOf.get(r.key);
        // The successor's migration state is carried by reference. A cross-namespace id collision stays MIGRATION_UNRESOLVED unless
        // this module verified the pair; a source-declared archive link is MIGRATION_NOT_ACTIVATED. Nothing is ever merged.
        const successorMigration = {status: str(c.migration?.status) ?? 'NONE', target: str(c.migration?.target)};
        const migrationStatus = link ? link.status : successorMigration.status === 'NONE' ? 'NONE'
            : m.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT' ? 'RESOLVED_BY_VERIFIED_MAPPING' : 'MIGRATION_UNRESOLVED';
        const migration = {status: migrationStatus, declaredTarget: link?.declaredTarget ?? null, targetKeys: link?.targetKeys ?? [], successor: successorMigration};
        const positiveCap = positiveCapOf({namespace: ns, usage: rec?.usage ?? null, readingRelation: disputes.readingRelation, disputedRelationIds: disputes.relationIds,
            sourceBound: c.axes.SOURCE_BOUND === 'SOURCE_BOUND', hasContradictions: c.contradictions.length > 0});
        claimOfRow.set(r.claimId, buildAttribution(c, {claimId: r.claimId, subjectKey: r.key, ids, positiveCap, disputes, peers, breaking, anchors, operands, mapping, migration}));
    }
    const claims = rows.map(r => claimOfRow.get(r.claimId)), claimById = claimOfRow;

    // ---- cross-layer
    const sharedIdentities = [];
    for (const m of derived.mappings) for (const p of m.pairs) if (p.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT') {
        const [lk, mk] = p.left.startsWith('legacy:') ? [p.left, p.right] : [p.right, p.left];
        const a = claimById.get(claimIdsOf(mk)[0]), b = claimById.get(claimIdsOf(lk)[0]);
        const rel = x => sortedUnique(x.peers.dependencies.map(d => d.relationId)), peerIds = x => sortedUnique(x.peers.dependencies.map(d => d.peerKey.slice(d.peerKey.indexOf(':') + 1)));
        sharedIdentities.push({m3ClaimId: a.claimId, legacyClaimId: b.claimId, canonicalId: m.canonicalId, m3Status: a.structural.status, legacyStatus: b.structural.status,
            agreement: a.structural.status === b.structural.status ? 'AGREES_ON_THIS_CHART' : 'DIVERGES_ON_THIS_CHART',
            peerRelationIds: {m3: rel(a), legacy: rel(b)}, peerSets: isDeepStrictEqual(peerIds(a), peerIds(b)) ? 'EQUAL' : 'DIFFER'});
    }
    sharedIdentities.sort(byKey('canonicalId'));
    const peerContexts = Object.keys(bound).sort().map(scope => ({scope, peerContextId: `${scope}:${rev}`, relations: bound[scope].relations.length,
        bound: bound[scope].relations.filter(x => x.status === 'BOUND').length, unresolvedMissingPeer: bound[scope].relations.filter(x => x.status === 'UNRESOLVED_MISSING_PEER').length}));
    const unresolvedPeerRelations = Object.keys(bound).flatMap(scope => bound[scope].relations.filter(x => x.status === 'UNRESOLVED_MISSING_PEER')
        .map(x => ({scope, relationId: x.relationId, left: x.left, right: x.right, missing: [...x.missing]})))
        .sort((a, b) => compare(a.scope + a.relationId + a.left + a.right, b.scope + b.relationId + b.left + b.right));
    const contra = new Map(), note = (basis, ref, claimId) => {const k = `${basis}|${ref}`; contra.set(k, {basis, ref, ids: [...(contra.get(k)?.ids ?? []), claimId]});};
    for (const a of claims) {
        a.disputes.relationIds.forEach(x => note('DECLARED_RELATION', x, a.claimId));
        a.disputes.disputeIds.forEach(x => note('DECLARED_DISPUTE', x, a.claimId));
        if (a.structural.status === 'CONTESTED') note('CONTESTED_RESULT', a.claimId, a.claimId);
        if (a.identityConflict) note('IDENTITY_CONFLICT', JSON.stringify({domain: a.identity.domain, namespace: a.identity.namespace, canonicalId: a.identity.canonicalId}), a.claimId);
    }
    const contradictions = [...contra.values()].map(x => ({basis: x.basis, ref: x.ref, claimIds: sortedUnique(x.ids)})).sort((a, b) => compare(a.basis + a.ref, b.basis + b.ref));

    // ---- counts used by the not-integrated register
    const countOf = pred => claims.filter(pred).length;
    const pairs = derived.mappings.flatMap(m => m.pairs), corpusMatch = derived.corpusMatch;
    const nc = (code, scope, reason, count, countOfLabel) => ({code, scope, ...(count === undefined ? {} : {count, countOf: countOfLabel}), reason});
    const notIntegrated = [
        nc('CLAIM_ENTAILMENT_CONTRACT_MISSING', 'ALL', 'No claim-to-source entailment contract is registered.'),
        nc('CROSS_LAYER_RELATIONS_NONE_TRUSTED', 'M3_M5_M6_LEGACY', 'No pinned relation joins subjects of different layers; none is inferred.'),
        nc('D2_CAP_CRITERIA_PARTIAL', 'M5', 'The positive cap covers unsourced and declared-disputed definitions only.', countOf(a => a.identity.namespace === 'M5_DEFINITION_V1'), 'formation definitions'),
        nc('EDITORIAL_REVIEW_NOT_BOUND', 'ALL', 'No editorial review record is bound to any claim.'),
        nc('M3_CROSS_REGISTRY_RELATIONS_NONE_PINNED', 'M3', 'Pinned relations joining two M3 registries.', plan.stats.crossRegistryEdges, 'pinned cross-registry relations'),
        nc('M3_EXTERNAL_CROSS_WAVE_LITERAL_GUARD_ONLY', 'M3', 'External cross-wave peers stay literal absence guards; disclosed targets are never substituted.', plan.externalCrossWave.length, 'external cross-wave relations'),
        nc('M3_EXTERNAL_PEERS_ALSO_KNOWN_IDS', 'M3', 'External peers whose id equals a known subject id are cross-referenced, not resolved.', externalPeers.filter(e => e.alsoKnownAs.length).length, 'external peers'),
        nc('M3_EXTERNAL_PEERS_UNRESOLVED', 'M3', 'Peers outside the M3 registries stay unresolved.', plan.stats.missingPeers, 'relations'),
        nc('M3_FULL_EVALUATION_TRACE_NOT_EXPORTED', 'M3', 'Only the compact cross-wave result is carried, by reference.'),
        nc('M5_ANCHOR_SEMANTICS_DIFFER_FROM_P3', 'M5', 'M5 definition anchors are not P3 function-palace anchors.', countOf(a => a.identity.namespace === 'M5_DEFINITION_V1'), 'formation definitions'),
        nc('M5_P3_FORMATION_ALIAS_UNVERIFIED', 'M5_M6_LEGACY', 'M5 definitions are not aliased to legacy P3 formations.', countOf(a => a.identity.domain === 'FORMATION_DEFINITION'), 'formation claims'),
        nc('M5_STAR_UNIT_PEERS_NOT_INTEGRATED', 'M5', 'M5 peers are registered formations only.'),
        nc('M6_LEGACY_EVIDENCE_SECTIONS_BY_REFERENCE', 'M6_LEGACY', 'Legacy evidence sections are reachable through the successor resolver only.'),
        nc('D4_UNKNOWN_DEPENDENCY_NOT_NARROWED', 'M3_M6', 'D4-R3 (inactive) would make a claim that depends on an unknown or missing peer UNKNOWN; this needs a reviewed propagation contract, so such claims keep their layer evidence class and disclose PEER_UNKNOWN/PEER_MISSING.',
            countOf(a => a.structural.evidenceClass === 'APPLICABLE' && a.unknownProvenance.some(code => /^PEER_(UNKNOWN|MISSING):/.test(code))), 'APPLICABLE claims with an unknown or missing peer'),
        nc('MAPPING_VERIFIED_BY_CORPUS_NOT_UNIT_DIGEST', 'M3_M6', 'A verified pair is bound by an equal pinned-corpus digest, the pinned corpus handle and equal palace anchors. Legacy and M3 hash a unit under different schemes, so their sourceUnitDigest values differ and are carried side by side, never claimed equal.',
            countOf(a => a.identity.namespace === 'M3_P2_V1' && a.mapping.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT'), 'verified pairs'),
        nc('M6_LEGACY_ONLY_UNITS', 'M6_LEGACY', 'Legacy units without a verified M3 counterpart.', countOf(a => a.identity.namespace === 'LEGACY_P2_V1' && a.mapping.status !== 'VERIFIED_SAME_PINNED_CORPUS_CONTENT'), 'legacy units'),
        nc('M6_NATAL_RELATIONS_NO_M3_MAPPING', 'M6_LEGACY', 'Natal relation units have no M3 counterpart.', countOf(a => a.identity.namespace === 'LEGACY_NATAL_V1'), 'natal relation units'),
        nc('MAPPING_PAIRS_NOT_INTEGRATED', 'ALL', 'Equal canonical ids that could not be verified as the same pinned content.', pairs.filter(p => p.status === 'NOT_INTEGRATED').length, 'mapping pairs'),
        nc('M3_UNITS_OUTSIDE_LEGACY', 'M3', 'M3 units without a counterpart in the legacy library.', countOf(a => a.identity.namespace === 'M3_P2_V1' && a.mapping.status === 'NO_COUNTERPART'), 'M3 units'),
        nc('RELEASE_AUTHORITY_NOT_BOUND', 'ALL', 'No release authority record is bound to any claim.'),
        nc('WAVE_ARCHIVES_NOT_EVALUABLE', 'M3_ARCHIVE', 'Archive-only units are not evaluable.', countOf(a => a.identity.namespace === 'M3_ARCHIVE_V1'), 'archive units'),
        nc('WAVE_MIGRATIONS_NOT_ACTIVATED', 'M3_ARCHIVE', 'Migration candidates are links only; units are never merged.', migrations.length, 'archive migration links'),
        ...(corpusMatch ? [] : [nc('UNIFIED_CORPUS_MISMATCH', 'M3_M6_LEGACY', 'The legacy pinned corpus differs from the M3 legacy corpus; no identity is verified.')])
    ].sort(byKey('code'));

    // ---- palaces (exactly PALACE_FUNCTION_ORDER; Than is never a 13th)
    const succPalace = new Map(dto.palaces.map(p => [p.palaceId, p]));
    for (const r of rows) for (const p of r.c.palaceIds) if (!PALACE_FUNCTION_ORDER.includes(p)) fail('UNIFIED_V2_PALACE_ACCOUNTING');
    const palaces = PALACE_FUNCTION_ORDER.map(palaceId => {
        const sp = succPalace.get(palaceId);
        if (!sp || sp.vcd.geometryClass !== 'CALCULATED_PROJECT_GEOMETRY') fail('UNIFIED_V2_PALACE_ACCOUNTING');
        const here = rows.filter(r => r.c.palaceIds.includes(palaceId));
        const ids = pred => here.filter(pred).map(r => r.claimId);
        const unit = {M3: ids(r => r.ns === 'M3_P2_V1'), M6_LEGACY: ids(r => r.ns === 'LEGACY_P2_V1')};
        const all = [...unit.M3, ...unit.M6_LEGACY].sort(compare);
        const declared = ids(r => r.ns === 'M5_DEFINITION_V1' || r.ns === 'LEGACY_FORMATION_V1');
        return {palaceId, branchId: sp.branchId, isBodyPalace: dto.wholeChart.bodyPalaceId === palaceId, unitClaimIds: unit, archiveClaimIds: ids(r => r.ns === 'M3_ARCHIVE_V1'),
            natalClaimIds: [], byEvidenceClass: Object.fromEntries(EVIDENCE_CLASSES.map(k => [k, all.filter(id => claimById.get(id).structural.evidenceClass === k)])),
            declaredAnchorFormationClaimIds: declared,
            matchedAnchorFormationClaimIds: ids(r => r.ns === 'M5_DEFINITION_V1' && r.c.matchedPalaceIds.includes(palaceId)),
            disclosedClaimIds: [...all, ...declared].sort(compare).filter(id => claimById.get(id).unknownProvenance.length),
            vcd: {isVcd: sp.vcd.isVcd, oppositePalaceId: sp.vcd.oppositePalaceId, geometryClass: 'CALCULATED_PROJECT_GEOMETRY', borrowing: 'HELD_D5', borrowedClaimIds: [],
                geometryGrantsBorrowing: false,
                // D5-VCD-BORROWING/v1 (recommended, inactive): only Tu Tuc could ever carry an evidence record; none is built.
                d5Scope: palaceId === 'tu_tuc' ? 'D5-S1_RECOMMENDED_INACTIVE_NO_RECORD' : palaceId === 'menh' ? 'D5-S2_WITHHELD' : 'D5-S3_WITHHELD'},
            interpretation: null, method: 'NONE', publication: 'WITHHELD'};
    });
    const placed = new Set(palaces.flatMap(p => [...p.unitClaimIds.M3, ...p.unitClaimIds.M6_LEGACY, ...p.archiveClaimIds, ...p.declaredAnchorFormationClaimIds]));

    // ---- whole chart
    const zero = names => Object.fromEntries(names.map(n => [n, 0]));
    const statusCounts = Object.fromEntries(LAYERS.map(l => [l, zero(STRUCTURAL_STATUSES)])), classCounts = Object.fromEntries(LAYERS.map(l => [l, zero(EVIDENCE_CLASSES)]));
    for (const a of claims) {statusCounts[a.layer][a.structural.status]++; classCounts[a.layer][a.structural.evidenceClass]++;}
    const withCode = prefixes_ => claims.filter(a => a.unknownProvenance.some(c => prefixes_.some(p => c.startsWith(p)))).map(a => a.claimId);
    const wholeChart = {palaceIds: [...PALACE_FUNCTION_ORDER], menhPalaceId: 'menh', bodyPalaceId: dto.wholeChart.bodyPalaceId,
        claimCounts: Object.fromEntries(LAYERS.map(l => [l, claims.filter(a => a.layer === l).length])), statusCounts, evidenceClassCounts: classCounts,
        contestedClaimIds: claims.filter(a => a.structural.evidenceClass === 'CONTESTED').map(a => a.claimId),
        unknownClaimIds: claims.filter(a => a.structural.evidenceClass === 'UNKNOWN').map(a => a.claimId),
        unassignedClaimIds: claims.map(a => a.claimId).filter(id => !placed.has(id)),
        dependsOnUnknownClaimIds: withCode(['PEER_UNKNOWN:', 'PEER_MISSING:']), dependsOnContestedClaimIds: withCode(['PEER_CONTESTED:']),
        identityConflicts: dto.wholeChart.identityConflicts.map(x => ({...x})), synthesis: 'NONE', interpretation: null};

    const content = {schemaVersion: UNIFIED_V2_VERSION,
        contextId: `unified2:${hash({version: UNIFIED_V2_VERSION, chart, unifiedSourceRevision, successorContextId: dto.contextId})}`,
        chart: {chartId: chart.chartId, revision: rev, calculationRevision: rev, profile: chart.profile, conventionDigest: chart.conventionDigest, calendar: chart.calendar},
        calculationProfile: {profile: chart.profile, conventionDigest: chart.conventionDigest},
        revisions: {unifiedSourceRevision, moduleFingerprint: source.moduleFingerprint, holdContract: source.holdContract,
            successor: {schemaVersion: dto.schemaVersion, contextId: dto.contextId, sourceRevision: dto.context.sourceRevision, resultDigest: dto.resultDigest, software: dto.context.software},
            layers: dto.context.sources.map(s => ({kind: s.kind, sourceRevision: s.sourceRevision})),
            corpus: {legacyUnitsDigest: corpusBinding.legacyUnitsDigest, m3CorpusUnitsDigest: corpusBinding.m3?.corpusUnitsDigest ?? null, match: corpusMatch}},
        layers: {m3: {schemaVersion: m3Ctx.schemaVersion, registryIds: [...m3Ctx.registryIds], stats: {...plan.stats}},
            m5: {schemaVersion: m5Ctx.schemaVersion, sourceRevision: m5Peer.sourceRevision, memberIds: [...m5Peer.memberIds]},
            m6Legacy: {schemaVersion: legacyCtx.schemaVersion, scope: legacyCtx.scope}},
        identities, claims,
        crossLayer: {identityMappings: derived.mappings, migrations, sharedIdentities, peerContexts, unresolvedPeerRelations, externalPeers, contradictions, notIntegrated,
            peerPrecedence: 'NONE', contradictionBasis: 'DECLARED_RELATIONS_DISPUTES_CONTESTED_AND_IDENTITY_CONFLICTS_ONLY', layerDivergence: 'DISCLOSED_NOT_A_CONTRADICTION'},
        palaces, wholeChart, holds: source.holds,
        axes: {structuralApplicability: 'LAYER_EVALUATED', semanticSupport: 'NOT_ESTABLISHED', editorialApproval: 'NOT_ESTABLISHED', releasePermission: 'NOT_AUTHORIZED', interpretationAuthority: 'NONE'},
        method: 'NONE', publication: 'WITHHELD', publicationGrant: null, interpretation: null, route: null};
    const claimIndex = new Map(claims.map(a => [a.claimId, {successorClaimId: a.ids.successorClaimId, successorEvidenceId: a.ids.successorEvidenceId}]));
    return {content: freeze(content), claimIndex};
}

/** Bounded, frozen, schema-checked DTO. Bytes are accounted before hashing; an oversized result is rejected, never truncated. */
export function projectUnifiedEvidenceV2(evaluationHandle) {
    if (arguments.length !== 1) fail('UNIFIED_V2_OVERRIDES_FORBIDDEN');
    const state = evaluations.get(evaluationHandle);
    if (!state) fail('UNIFIED_V2_UNPREPARED_EVALUATION');
    withinBytes(state.content, UNIFIED_V2_LIMITS);
    const dto = {...state.content, resultDigest: hash(state.content)};
    withinBytes(dto, UNIFIED_V2_LIMITS);
    if (!check(dto)) fail(`UNIFIED_V2_OUTPUT_SCHEMA:${check.errors[0].instancePath}:${check.errors[0].keyword}`);
    return freeze(dto);
}

/** Shape and digest are not trust: the DTO must equal a fresh projection of the evaluation minted from exactly this source and chart. */
export function validateUnifiedEvidenceV2(raw, evaluationHandle, sourceHandle, chartHandle) {
    try {
        if (arguments.length !== 4) fail('UNIFIED_V2_OVERRIDES_FORBIDDEN');
        const state = evaluations.get(evaluationHandle), source = sources.get(sourceHandle), chart = charts.get(chartHandle);
        if (!state || state.source !== source || state.chart !== chart) return Object.freeze({valid: false});
        if (!validateM6Successor(state.successorDto, state.successorEval, source.runtime, chart.successorChart).valid) return Object.freeze({valid: false});
        const value = snapshot(raw);
        return Object.freeze({valid: check(value) && isDeepStrictEqual(value, projectUnifiedEvidenceV2(evaluationHandle))});
    } catch {return Object.freeze({valid: false});}
}

/** Complete successor evidence for one unified claim, by reference. Unknown claims are refused. */
export function resolveUnifiedEvidenceV2(evaluationHandle, claimId) {
    if (arguments.length !== 2) fail('UNIFIED_V2_OVERRIDES_FORBIDDEN');
    const state = evaluations.get(evaluationHandle);
    if (!state) fail('UNIFIED_V2_UNPREPARED_EVALUATION');
    if (typeof claimId !== 'string' || claimId.length > 256) fail('UNIFIED_V2_INVALID_CLAIM_REFERENCE');
    const ref = state.claimIndex.get(claimId);
    if (!ref) fail('UNIFIED_V2_UNKNOWN_CLAIM');
    return freeze({claimId, successorClaimId: ref.successorClaimId, successorEvidenceId: ref.successorEvidenceId,
        evidence: resolveM6SuccessorEvidence(state.successorEval, ref.successorEvidenceId)});
}
