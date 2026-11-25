// Private, unwired unified evidence context over three EXISTING private layers (M3 cross-wave, M5 formations, M6 aggregate).
// No new interpretation engine: every status is copied from its layer; this module only binds identity, provenance and
// peer context, and reports where the layers do not (yet) line up. No consumer, route, publication or interpretation authority.
// Lives outside backend/src on purpose; nothing under backend/src or frontend/src may import it.
import Ajv from 'ajv';
import {readFileSync, readdirSync} from 'node:fs';
import {fingerprintM6Software} from '../../src/knowledge/semantics/m6Evidence/fingerprint.js';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {PALACE_FUNCTION_ORDER} from '../../src/engine/palaceCatalog.js';
import {hourBranchIndex} from '../../src/engine/hourBranch.js';
import {castLocalChart, LOCAL_PROFILE} from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import {prepareV3Chart, inspectV3Chart, inspectPreparedP2Unit} from '../../src/knowledge/semantics/interpretationV3/applicability.js';
import {evaluateP2CrossWave, CROSS_WAVE_SCHEMA} from '../../src/knowledge/semantics/interpretationV3/crossWave.js';
import {p2RegistryMembers} from '../../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {registeredP2Units} from '../../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {loadP2Wave1} from '../../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {loadM5P3Adapter, prepareM5P3Chart, evaluateM5ForP3, projectM5P3Evidence} from '../../src/knowledge/semantics/m5P3Adapter/index.js';
import {loadM6Evidence, prepareM6Chart, aggregateM6Evidence, projectM6Evidence} from '../../src/knowledge/semantics/m6Evidence/index.js';
import {UNIFIED_LIMITS, UNIFIED_INPUT_LIMITS, fail, hash, freeze, sortedUnique, exact, withinBytes, snapshot} from './bounds.js';
import {classifyStructuralStatus, bindPeerContexts, capStructural, assertLayerChartAgreement, DISPUTE_RELATION_CLASSES, STRUCTURAL_STATUSES, EVIDENCE_CLASSES} from './peerContext.js';
import schema from './contract.v1.schema.json' with {type: 'json'};

export {UNIFIED_LIMITS, classifyStructuralStatus, bindPeerContexts, capStructural, assertLayerChartAgreement};
export const UNIFIED_VERSION = 'b3.private-unified-evidence/1';
const moduleDir = new URL('./', import.meta.url);
const root = fileURLToPath(new URL('../../../', import.meta.url));
const sources = new WeakMap(), charts = new WeakMap(), evaluations = new WeakMap();
const check = new Ajv({strict: true, allErrors: false}).compile(schema);
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byKey = key => (a, b) => compare(a[key], b[key]);
const esc = id => id.replaceAll('~', '~0').replaceAll('/', '~1');
const str = x => typeof x === 'string' ? x : null;
const int = x => Number.isInteger(x) ? x : null;
const LAYERS = ['M3', 'M5', 'M6'];
// Inactive holds. The referenced contracts (PR #320, docs/planning/d2-d4-d5-contracts.v1.json at a085cfe3, the #320 merge on main) are AI recommendations
// pending owner adoption; nothing here depends on, reads or anticipates adoption. Effects only ever narrow (never grant).
const CONTRACT_SET = 'D2-D4-D5-CONTRACTS/v1@a085cfe3';
const HOLDS = freeze({
    D2: {status: 'NOT_ADOPTED', effect: 'FORMATION_INTERPRETATION_UNAVAILABLE', contractId: 'D2-FORMATION-AUTHORITY/v1', recommendedOption: 'D2-C/v1',
        contractStatus: 'RECOMMENDED_PENDING_OWNER_ADOPTION', contractSet: CONTRACT_SET, active: false,
        constraints: ['STRUCTURAL_APPLIES_GRANTS_NO_MEANING', 'DISPUTED_OR_UNSOURCED_DEFINITION_NEVER_POSITIVE', 'QUALIFIER_EFFECT_NOT_AUTHORIZED',
            'FORMATION_AND_STAR_UNITS_NON_PRECEDENT_PEERS', 'FORMATION_BINDS_ONLY_TO_ANCHOR_PALACES']},
    D4: {status: 'NOT_ADOPTED', effect: 'SYNTHESIS_UNAVAILABLE', contractId: 'D4-SYNTHESIS-METHOD/v1', recommendedOption: 'D4-A/v1',
        contractStatus: 'RECOMMENDED_PENDING_OWNER_ADOPTION', contractSet: CONTRACT_SET, active: false,
        constraints: ['METHOD_NONE_EVERYWHERE', 'CLAIMS_ARE_REFERENCES', 'CONTRADICTIONS_ONLY_FROM_DECLARED_SOURCES', 'UNKNOWNS_PROPAGATE_AND_ARE_DISCLOSED',
            'NO_CONCLUSION_OR_SCORE']},
    D5: {status: 'NOT_ADOPTED', effect: 'VCD_BORROWING_UNAVAILABLE', contractId: 'D5-VCD-BORROWING/v1', recommendedOption: 'D5-B/v1-narrow',
        contractStatus: 'D5-S1_RECOMMENDED_PENDING_OWNER_ADOPTION_OTHERS_WITHHELD', contractSet: CONTRACT_SET, active: false,
        constraints: ['TU_TUC_LITERAL_EMPTY_EVIDENCE_RECORD_ONLY', 'MENH_AND_OTHER_PALACES_WITHHELD', 'OPPOSITE_GEOMETRY_NEVER_GRANTS_BORROWING']}});

// Identity metadata only (never interpretive text): where a statement lives and under which hash.
// One normaliser for all layers: M3 binding sources (locator object), M6 passages (path/lfSha256) and M5 source identities
// (locator is a STRING, spanFile + passageDigest + decisionFile + researchId). Nothing is dropped for being layer-specific.
function normRef(s) {
    const l = s?.locator !== null && typeof s?.locator === 'object' ? s.locator : {};
    return {sourceId: str(s?.sourceId ?? s?.id), editionId: str(s?.editionId), file: str(s?.file ?? s?.path ?? l.file ?? s?.spanFile),
        startLine: int(s?.startLine ?? s?.line ?? l.startLine), endLine: int(s?.endLine ?? s?.line ?? l.endLine),
        hash: str(s?.hash ?? s?.lfSha256 ?? s?.lfLineSha256 ?? s?.sha256 ?? l.hash), hashMethod: str(s?.hashMethod ?? l.hashMethod),
        locator: typeof s?.locator === 'string' ? s.locator : null, passageDigest: str(s?.passageDigest),
        decisionFile: str(s?.decisionFile), researchId: str(s?.researchId)};
}
const refsOf = x => (Array.isArray(x) ? x : x ? [x] : []).map(normRef);
const spanKey = r => [r.file, r.startLine, r.endLine, r.hash].join('|');
const sameRef = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// A load-time fingerprint of this module's own files (LF-normalised, recursive, bounded, no symlinks), part of the source revision.
function moduleFingerprint() {
    const out = [];
    const walk = (dir, prefix, depth) => {
        if (depth > 4) fail('UNIFIED_SOURCE_LIMIT');
        const entries = readdirSync(dir, {withFileTypes: true});
        if (entries.length > 64) fail('UNIFIED_SOURCE_LIMIT');
        for (const entry of entries) {
            if (entry.isSymbolicLink()) fail('UNIFIED_SOURCE_LIMIT');
            if (entry.isDirectory()) walk(new URL(`${entry.name}/`, dir), `${prefix}${entry.name}/`, depth + 1);
            else if (entry.isFile() && /\.(js|json)$/.test(entry.name)) {
                const bytes = readFileSync(new URL(entry.name, dir));
                if (bytes.length > 1024 * 1024 || out.length >= 64) fail('UNIFIED_SOURCE_LIMIT');
                out.push({name: `${prefix}${entry.name}`, sha256: hash(bytes.toString('utf8').replaceAll('\r\n', '\n'))});
            }
        }
    };
    walk(moduleDir, '', 0);
    return hash(out.sort(byKey('name')));
}

/** Fixed repository sources only. No root, registry, packet or override is accepted. */
export function loadUnifiedEvidenceSource() {
    if (arguments.length) fail('UNIFIED_OVERRIDES_FORBIDDEN');
    const wave1 = loadP2Wave1(root), wave2 = loadP2Wave2(root, wave1);
    const m5 = loadM5P3Adapter(), m6 = loadM6Evidence();
    const registries = [wave1.registry, wave2.registry];
    const registryIds = registries.map(r => p2RegistryMembers(r).registryId).sort();
    // Static per-unit identity metadata from the prepared handles that M3 itself evaluates.
    const units = new Map();
    registries.forEach(registry => p2RegistryMembers(registry).handles.forEach(handle => {
        const data = inspectPreparedP2Unit(handle), unit = data.unit, id = unit.unitId;
        if (units.has(id)) {if (units.get(id).handle !== handle) fail('UNIFIED_IDENTITY_CONFLICT'); return;}
        const palace = unit.anchors?.palace?.functionPalaceId;
        units.set(id, {unitId: id, handle, functionPalaceId: PALACE_FUNCTION_ORDER.includes(palace) ? palace : null,
            sourceRefs: refsOf(unit.binding?.sources), contentDigest: hash(unit)});
    }));
    const corpusUnits = registeredP2Units(wave1.corpus), corpusDigest = hash(corpusUnits);
    const corpusIds = new Set(corpusUnits.map(u => u.unitId));
    const legacyHandles = new Map(wave1.corpus.entries.filter(e => e.handle).map(e => [e.id, e.handle]));
    // Shared identity needs the pinned corpus id AND the very same prepared handle in the M3 registry.
    const sharedEligible = new Set([...units.keys()].filter(id => corpusIds.has(id) && legacyHandles.get(id) === units.get(id).handle));
    // Archive-only units are identities without a claim; a migration candidate is a link, never a merge.
    const archives = [...wave1.inventory, ...wave2.inventory].filter(r => !r.compiled).map(r => {
        if (units.has(r.unitId)) fail('UNIFIED_IDENTITY_CONFLICT');
        return {unitId: r.unitId, functionPalaceId: PALACE_FUNCTION_ORDER.includes(r.palaceId) ? r.palaceId : null,
            sourceRefs: refsOf(r.source), contentDigest: hash(r), migration: r.migration?.candidateId ? {candidateId: String(r.migration.candidateId), status: 'MIGRATION_NOT_ACTIVATED'} : null};
    }).sort(byKey('unitId'));
    if (new Set(archives.map(a => a.unitId)).size !== archives.length) fail('UNIFIED_IDENTITY_CONFLICT');
    const m3SourceRevision = hash({schema: CROSS_WAVE_SCHEMA, registryIds, corpusUnitsDigest: corpusDigest});
    // M6 software fingerprint hashes all backend/src (every evaluator, M3/M5/M6 included), so evaluator code changes move the revision.
    const sourceRevision = hash({version: UNIFIED_VERSION, m3SourceRevision, corpusUnitsDigest: corpusDigest, backendSoftware: fingerprintM6Software(), moduleFingerprint: moduleFingerprint()});
    const handle = Object.freeze({kind: 'unified-source-capability/1'});
    sources.set(handle, Object.freeze({registries, registryIds, units, sharedEligible, archives, corpusDigest, m3SourceRevision, sourceRevision,
        m5, m6, migrations: archives.filter(a => a.migration).length}));
    return handle;
}

/** Committed chart input only (same strictness as M5/M6). Recast and revision check before any layer is prepared. */
export function prepareUnifiedChart(raw) {
    try {
        if (arguments.length !== 1) fail('UNIFIED_OVERRIDES_FORBIDDEN');
        const data = snapshot(raw, UNIFIED_INPUT_LIMITS);
        if (!exact(data, ['input', 'chartDigest', 'profile']) || !exact(data.input, ['day', 'month', 'year', 'hour', 'gender'])
            || !Object.values(data.input).every(Number.isSafeInteger) || !isDeepStrictEqual(data.profile, LOCAL_PROFILE)
            || typeof data.chartDigest !== 'string' || !/^[a-f0-9]{64}$/.test(data.chartDigest)) fail('UNIFIED_INVALID_COMMITTED_CHART');
        const cast = castLocalChart(data.input), chart = cast.normalizedChart;
        const {calendar: _calendar, ...chartCore} = chart;
        const revision = hash({...chartCore, input: {...chart.input, name: ''}});
        if (revision !== data.chartDigest) fail('UNIFIED_STALE_CHART');
        const v3ChartHash = hash({...chartCore, input: {...chart.input, name: ''}}); // the very object handed to the V3 preparation
        const m5 = prepareM5P3Chart(data), m6 = prepareM6Chart(data);
        const v3 = prepareV3Chart(chart, {...LOCAL_PROFILE, hourBranch: hourBranchIndex(data.input.hour)});
        if (!m5.valid || !m6.valid || !v3.valid) fail('UNIFIED_LAYER_PREPARATION_FAILED');
        const handle = Object.freeze({kind: 'unified-chart-capability/1'});
        charts.set(handle, freeze({m5: m5.handle, m6: m6.handle, v3: v3.handle, v3ChartHash,
            identity: {chartId: `natal:${revision}`, revision, profile: LOCAL_PROFILE, conventionDigest: hash(LOCAL_PROFILE), calendar: cast.calendar}}));
        return Object.freeze({valid: true, handle, reasonCodes: Object.freeze([])});
    } catch (e) {
        return Object.freeze({valid: false, handle: null, reasonCodes: Object.freeze([/^UNIFIED_/.test(e.message) ? e.message : 'UNIFIED_INVALID_COMMITTED_CHART'])});
    }
}

/** Runs the three existing layer paths once, then hard-checks that they describe the same chart. No layer input is accepted. */
export function evaluateUnifiedEvidence(sourceHandle, chartHandle) {
    if (arguments.length !== 2) fail('UNIFIED_OVERRIDES_FORBIDDEN');
    const source = sources.get(sourceHandle), chart = charts.get(chartHandle);
    if (!source) fail('UNIFIED_UNPREPARED_SOURCE');
    if (!chart) fail('UNIFIED_UNPREPARED_CHART');
    const cw = evaluateP2CrossWave(source.registries, chart.v3, {expectedRevision: inspectV3Chart(chart.v3).contextId});
    if (!cw.valid || !isDeepStrictEqual([...cw.registryIds], source.registryIds)) fail('UNIFIED_CROSS_WAVE_INVALID');
    const d5 = projectM5P3Evidence(evaluateM5ForP3(source.m5, chart.m5));
    const d6 = projectM6Evidence(aggregateM6Evidence(source.m6, chart.m6));
    assertLayerChartAgreement(chart.identity, {m3: {chartHash: chart.v3ChartHash, chartRef: inspectV3Chart(chart.v3).chartRef},
        m5: {revision: d5.chart.revision, conventionDigest: d5.chart.conventionDigest, profile: d5.chart.profile},
        m6: {revision: d6.context.chart.revision, conventionDigest: d6.context.chart.conventionDigest, profile: d6.context.chart.profile}});
    const cwDigest = hash({...cw, calculationRevision: null});
    const handle = Object.freeze({kind: 'unified-evaluation-capability/1'});
    evaluations.set(handle, {source, chart, cw, cwDigest, d5, d6});
    return handle;
}

const emptyCounts = () => Object.fromEntries(STRUCTURAL_STATUSES.map(s => [s, 0]));
const emptyClasses = () => Object.fromEntries(EVIDENCE_CLASSES.map(c => [c, 0]));

function buildContent({source, chart, cw, cwDigest, d5, d6}) {
    const rev = chart.identity.revision, src = source.sourceRevision;
    const m6Unit = d6.evidence.units, m6Natal = d6.evidence.natalRelations.units;
    const citations = new Map(d6.citations.map(c => [c.unitId, c]));
    const m3Ids = Object.keys(cw.units).sort(), m6Ids = Object.keys(m6Unit).sort();
    const m3Set = new Set(m3Ids);
    for (const id of m3Ids) if (!source.units.has(id)) fail('UNIFIED_IDENTITY_CONFLICT');
    // Same pinned corpus CONTENT on both sides (unitsDigest equality), or no identity is shared (never guessed).
    // M3 and M6 hash a unit with different conventions; the two unit digests are carried side by side and never claimed equal.
    const m6Digest = d6.context.sourceManifest.unitsDigest, corpusMatch = m6Digest === source.corpusDigest;
    const shared = new Set(corpusMatch ? m6Ids.filter(id => m3Set.has(id) && source.sharedEligible.has(id)) : []);
    const m6Key = id => shared.has(id) || !m3Set.has(id) ? `unit:${id}` : `unit:${id}#M6`;
    // Provenance binds the combined evaluation revision: unified module + backend software + M3 + M5 + M6 source revisions.
    const evalRevision = hash({unified: src, m3: source.m3SourceRevision, m5: d5.sourceRevision, m6: d6.context.sourceRevision});
    const ctx = {M3: `m3-cross-wave:${rev}`, M5: `m5-registered:${rev}`, M6: `m6-p5-legacy:${rev}`};
    const layerRevision = {M3: source.m3SourceRevision, M5: d5.sourceRevision, M6: d6.context.sourceRevision};
    const layerDigest = {M3: cwDigest, M5: d5.resultDigest, M6: d6.resultDigest};
    const m6Refs = (spec, passages) => {
        const sourceId = str(spec?.source?.sourceId ?? spec?.source?.evidence?.sourceId), editionId = str(spec?.source?.editionId ?? spec?.source?.evidence?.editionId);
        return refsOf(passages).map(r => ({...r, sourceId: r.sourceId ?? sourceId, editionId: r.editionId ?? editionId}));
    };
    const archiveIds = new Set(source.archives.map(a => a.unitId));

    // ---- identities. A key is written once; a second write must be byte-identical or the whole evaluation fails closed.
    const identities = new Map();
    const put = (key, kind, layers, identityStatus, functionPalaceId, sourceRefs, contentDigests, extra = {}) => {
        const core = {key, kind, layers, identityStatus, functionPalaceId, sourceRefs, sourceRefCoherence: extra.coherence ?? null,
            contentDigests: {M3: contentDigests.M3 ?? null, M5: contentDigests.M5 ?? null, M6: contentDigests.M6 ?? null},
            alsoKnownAs: extra.alsoKnownAs ?? null, migration: extra.migration ?? null, p3Alias: extra.p3Alias ?? null};
        const row = {...core, digest: hash({core, bound: extra.bound ?? null})};
        const known = identities.get(key);
        if (known) {if (JSON.stringify(known) !== JSON.stringify(row)) fail('UNIFIED_IDENTITY_CONFLICT'); return;}
        identities.set(key, row);
    };
    for (const id of m3Ids) {
        const meta = source.units.get(id), isShared = shared.has(id);
        if (!isShared) {put(`unit:${id}`, 'STAR_UNIT', ['M3'], 'SINGLE_LAYER', meta.functionPalaceId, meta.sourceRefs, {M3: meta.contentDigest}); continue;}
        const cit = citations.get(id), spans = new Set(meta.sourceRefs.map(spanKey)), m6r = m6Refs(m6Unit[id], cit.sourcePassages);
        const refs = [...meta.sourceRefs, ...m6r.filter(r => !meta.sourceRefs.some(x => sameRef(x, r)))];
        put(`unit:${id}`, 'STAR_UNIT', ['M3', 'M6'], 'SHARED_SAME_PINNED_CORPUS_CONTENT', meta.functionPalaceId, refs, {M3: meta.contentDigest, M6: cit.sourceUnitDigest},
            {coherence: m6r.every(r => spans.has(spanKey(r))) ? 'M3_M6_SPAN_MATCH' : 'M3_M6_SPAN_DIFFERENT'});
    }
    for (const id of m6Ids) {
        const unit = m6Unit[id], cit = citations.get(id);
        if (shared.has(id)) {
            if (unit.palaceId !== source.units.get(id).functionPalaceId) fail('UNIFIED_IDENTITY_CONFLICT');
            continue;
        }
        put(m6Key(id), 'STAR_UNIT', ['M6'], 'SINGLE_LAYER', PALACE_FUNCTION_ORDER.includes(unit.palaceId) ? unit.palaceId : null, m6Refs(unit, cit.sourcePassages), {M6: cit.sourceUnitDigest});
    }
    for (const id of Object.keys(m6Natal).sort()) put(`natal:${id}`, 'NATAL_RELATION', ['M6'], 'SINGLE_LAYER', null, m6Refs(null, citations.get(id)?.sourcePassages), {M6: citations.get(id).sourceUnitDigest});
    for (const r of d5.records) put(`formation:${r.definitionId}`, 'FORMATION', ['M5'], 'SINGLE_LAYER', null, refsOf(r.sourceIdentity), {M5: r.definitionDigest}, {p3Alias: 'NOT_INTEGRATED'});
    for (const a of source.archives) put(`unit:${a.unitId}`, 'STAR_UNIT', [], 'ARCHIVE_ONLY', a.functionPalaceId, a.sourceRefs, {}, {migration: a.migration, bound: a.contentDigest});
    const externals = sortedUnique(Object.values(cw.units).flatMap(u => u.peers.map(p => p.unitId)).filter(id => !m3Set.has(id)));
    // An external peer id equal to an archive-only unit id is only cross-referenced; the literal absence guard is never resolved.
    for (const id of externals) put(`external:${id}`, 'EXTERNAL_PEER', ['M3'], 'UNRESOLVED_EXTERNAL', null, [], {}, {alsoKnownAs: archiveIds.has(id) ? `unit:${id}` : null, bound: id});
    if (externals.length !== sortedUnique(cw.plan.missingPeers.map(m => m.peerId)).length) fail('UNIFIED_RELATION_CONFLICT');

    // ---- peer contexts (fail closed on conflicting identities/relations or stale revisions)
    const m3Relations = [];
    for (const id of m3Ids) for (const p of cw.units[id].peers) m3Relations.push({relationId: p.relationId, left: `unit:${id}`,
        right: m3Set.has(p.unitId) ? `unit:${p.unitId}` : `external:${p.unitId}`, shape: {kind: 'M3_PEER', peerEffect: p.peerEffect},
        chartRevision: rev, sourceRevision: source.m3SourceRevision});
    const m3Bound = bindPeerContexts({identities: [...identities.values()].filter(i => i.layers.includes('M3') && i.kind === 'STAR_UNIT').map(i => ({key: i.key, digest: i.digest})),
        relations: m3Relations, chartRevision: rev, sourceRevision: source.m3SourceRevision});
    for (const r of d5.peerContext.relations) if (!DISPUTE_RELATION_CLASSES.includes(r.relationClass)) fail('UNIFIED_UNKNOWN_RELATION_CLASS');
    const m5Bound = bindPeerContexts({identities: [...identities.values()].filter(i => i.kind === 'FORMATION').map(i => ({key: i.key, digest: i.digest})),
        relations: d5.peerContext.relations.map(r => ({relationId: r.relationId, left: `formation:${r.left}`, right: `formation:${r.right}`,
            shape: {kind: 'M5_PEER', peerEffect: r.peerEffect, relationStatus: r.relationStatus, relationClass: r.relationClass, scope: r.scope},
            chartRevision: d5.peerContext.chartRevision, sourceRevision: d5.peerContext.sourceRevision})),
        chartRevision: rev, sourceRevision: d5.sourceRevision});
    const summarize = (layer, bound) => ({peerContextId: ctx[layer], layer, relations: bound.relations.length,
        bound: bound.relations.filter(r => r.status === 'BOUND').length, unresolvedMissingPeer: bound.relations.filter(r => r.status === 'UNRESOLVED_MISSING_PEER').length});
    const unresolved = [...m3Bound.relations.map(r => ({...r, layer: 'M3'})), ...m5Bound.relations.map(r => ({...r, layer: 'M5'}))]
        .filter(r => r.status === 'UNRESOLVED_MISSING_PEER')
        .map(r => ({peerContextId: ctx[r.layer], relationId: r.relationId, left: r.left, right: r.right, missing: r.missing, status: r.status}))
        .sort((a, b) => compare(a.peerContextId + a.relationId + a.left + a.right, b.peerContextId + b.relationId + b.left + b.right));

    // ---- claims
    const claims = [];
    const interp = holds => ({status: 'UNAVAILABLE', method: 'NONE', content: null, holds: sortedUnique(['INTERPRETATION_NOT_AUTHORIZED', ...holds])});
    const noOperands = {operandDetail: 'BY_REFERENCE_TO_LAYER_EVIDENCE', unresolvedOperands: {missing: [], blocked: []}};
    // positiveCap (inactive D2-R2/D2-R8 hold, D2-FORMATION-AUTHORITY/v1 recommended, not adopted): the layer status is kept exactly;
    // only the unified evidence class is capped (capStructural) so a disputed or unsourced formation is never indexed as APPLICABLE.
    const mk = o => {
        const cap = capStructural(o.status, o.positiveCap ?? null);
        claims.push({claimId: `${o.layer}:${o.key}`, layer: o.layer, subjectKey: o.key, evidenceRef: {layer: o.layer, pointer: o.pointer, layerDigest: layerDigest[o.layer]},
            structural: {status: o.status, intrinsicStatus: o.intrinsic ?? null, evidenceClass: cap.evidenceClass, conditionTruth: o.truth ?? null,
                errorCodes: cap.capApplied ? sortedUnique([...o.errors, `D2_POSITIVE_CAP:${o.positiveCap}`]) : o.errors, positiveCap: o.positiveCap ?? null},
            peerContextId: ctx[o.layer], peers: o.peers ?? [], breakingConditions: o.breaking ?? null, anchors: o.anchors ?? [], inputs: o.inputs ?? noOperands,
            disclosures: sortedUnique(o.disclosures ?? []),
            provenance: {chartRevision: rev, sourceRevision: evalRevision, layerSourceRevision: layerRevision[o.layer], citationId: o.citationId ?? null, sourceRefs: o.refs,
                conflictRefs: sortedUnique(o.conflictRefs ?? []), conventionDependencies: o.conventions ?? [], sourceCompleteness: o.completeness ?? null, sourceUnitDigest: o.unitDigest ?? null},
            interpretation: interp(o.holds ?? []), publication: {status: 'WITHHELD', grant: null}});
    };
    const idOf = x => typeof x === 'string' ? x : String(x?.id ?? x?.conventionId ?? 'UNSPECIFIED');
    for (const id of m3Ids) {
        const u = cw.units[id], external = u.peers.some(p => !m3Set.has(p.unitId));
        mk({layer: 'M3', key: `unit:${id}`, pointer: `/units/${esc(id)}`, status: u.result, intrinsic: u.intrinsicResult, errors: [...u.errors],
            peers: u.peers.map(p => ({relationId: p.relationId, peerKey: m3Set.has(p.unitId) ? `unit:${p.unitId}` : `external:${p.unitId}`, result: p.result,
                availability: p.availability, live: p.live, peerEffect: p.peerEffect})).sort((a, b) => compare(a.relationId + a.peerKey, b.relationId + b.peerKey)),
            disclosures: external ? ['EXTERNAL_PEER_UNRESOLVED'] : [], refs: source.units.get(id).sourceRefs});
    }
    const codes = list => (list ?? []).map(e => typeof e === 'string' ? e : String(e?.code ?? 'UNSPECIFIED')).sort();
    const m6Conventions = a => [...(a.conventions ?? []).map(c => ({id: idOf(c), role: 'DECISIVE', approval: 'NOT_REPORTED_BY_LAYER'})),
        ...(a.nonDecisiveConventions ?? []).map(c => ({id: idOf(c), role: 'NON_DECISIVE', approval: 'NOT_REPORTED_BY_LAYER'}))].sort((x, y) => compare(x.role + x.id, y.role + y.id));
    const m6Disclosures = (cit, a) => [...(cit.sourceCompleteness === 'MISSING_CLAUSE' ? ['MISSING_CLAUSE'] : []), ...cit.conflictRefs.map(d => `DECLARED_DISPUTE:${d}`),
        ...(Array.isArray(a.uncomputableAlternatives) && a.uncomputableAlternatives.length ? ['ALTERNATIVES_UNCOMPUTABLE'] : [])];
    for (const id of m6Ids) {
        const a = m6Unit[id].applicability, cit = citations.get(id);
        mk({layer: 'M6', key: m6Key(id), pointer: `/evidence/units/${esc(id)}`, status: a.result, intrinsic: a.intrinsicResult, errors: codes(a.errors),
            citationId: cit.citationId, refs: m6Refs(m6Unit[id], cit.sourcePassages), conflictRefs: cit.conflictRefs, conventions: m6Conventions(a),
            completeness: cit.sourceCompleteness, unitDigest: cit.sourceUnitDigest, disclosures: m6Disclosures(cit, a)});
    }
    for (const id of Object.keys(m6Natal).sort()) {
        const a = m6Natal[id].applicability, cit = citations.get(id);
        mk({layer: 'M6', key: `natal:${id}`, pointer: `/evidence/natalRelations/units/${esc(id)}`, status: a.result, errors: codes(a.errors),
            citationId: cit.citationId, refs: m6Refs(null, cit.sourcePassages), conflictRefs: cit.conflictRefs, conventions: m6Conventions(a),
            completeness: cit.sourceCompleteness, unitDigest: cit.sourceUnitDigest, disclosures: m6Disclosures(cit, a)});
    }
    d5.records.forEach((r, index) => {
        const statusOf = x => x?.status ?? 'NONE';
        const related = d5.peerContext.relations.filter(x => [x.left, x.right].includes(r.definitionId));
        const disputes = related.filter(x => DISPUTE_RELATION_CLASSES.includes(x.relationClass)).map(x => x.relationId);
        const positiveCap = r.usage !== 'source_bound' ? 'NEVER_POSITIVE_UNSOURCED' : (r.specification.readingRelation != null || disputes.length) ? 'NEVER_POSITIVE_DEFINITION_DISPUTED' : null;
        // Which declared anchor matched is read from the M5 evidence itself; an unreadable record is disclosed, never guessed.
        const recorded = Array.isArray(r.m5Evidence.matchedAnchors), matched = new Set();
        let unreadable = !recorded;
        for (const m of recorded ? r.m5Evidence.matchedAnchors : []) {const v = typeof m === 'string' ? m : (m?.anchor ?? m?.palaceId ?? m?.target ?? null); if (typeof v === 'string') matched.add(v); else unreadable = true;}
        const anchors = (r.specification.anchors ?? []).map(p => ({palaceId: p,
            anchorMatch: unreadable ? 'DECLARED_ANCHOR_MATCH_UNRECORDED' : matched.has(p) ? 'MATCHED_RECORDED' : 'NOT_MATCHED_RECORDED'}));
        const dep = r.conventionDependencies ?? {};
        const conventions = [...(dep.decisive ?? []).map(c => ({id: idOf(c), role: 'DECISIVE', approval: (dep.unapproved ?? []).map(idOf).includes(idOf(c)) ? 'UNAPPROVED' : 'APPROVED'})),
            ...(dep.nonDecisive ?? []).map(c => ({id: idOf(c), role: 'NON_DECISIVE', approval: 'NOT_REQUIRED'}))].sort((x, y) => compare(x.role + x.id, y.role + y.id));
        const blocked = (r.unresolvedOperands.blocked ?? []).map(b => ({leafPath: str(b.leafPath), operand: str(b.operand), reasonCode: str(b.reasonCode)}));
        // M5 missing facts are {leafPath, operand, reasonCode} (formationsV3/leaves.js); keep all three, never collapse to a placeholder.
        const missing = (r.unresolvedOperands.missing ?? []).map(x => typeof x === 'string' ? x
            : `${str(x?.leafPath) ?? '?'}|${str(x?.operand) ?? '?'}|${str(x?.reasonCode) ?? '?'}`).sort();
        mk({layer: 'M5', key: `formation:${r.definitionId}`, pointer: `/records/${index}`, status: r.structural.applicability, intrinsic: r.structural.intrinsicResult,
            truth: r.structural.conditionTruth, errors: sortedUnique(r.reasonCodes.structural),
            peers: r.peerReferences.map(p => ({relationId: p.relationId, peerKey: `formation:${p.definitionId}`, result: p.result, availability: p.availability,
                live: p.live, peerEffect: p.peerEffect, relationStatus: p.relationStatus})),
            breaking: {exclusions: r.breakingConditions.exclusions.map(e => ({readingId: e.readingId, status: statusOf(e.exclusion)})),
                qualifiers: r.breakingConditions.qualifiers.map(q => ({readingId: q.readingId, statuses: q.qualifiers.map(statusOf)})),
                interpretiveEffect: 'NOT_AUTHORIZED'},
            anchors, inputs: {operandDetail: 'CARRIED', unresolvedOperands: {missing, blocked}},
            refs: refsOf(r.sourceIdentity), conflictRefs: disputes, conventions, holds: ['D2_NOT_ADOPTED', 'D2_QUALIFIER_EFFECT_NOT_AUTHORIZED'], positiveCap,
            disclosures: [...disputes.map(d => `DECLARED_DISPUTE:${d}`), ...(r.specification.readingRelation != null ? [`DECLARED_READING_RELATION:${r.specification.readingRelation}`] : []),
                ...(blocked.length ? ['BLOCKED_OPERANDS'] : []), ...(missing.length ? ['MISSING_OPERANDS'] : []), ...(unreadable ? ['ANCHOR_MATCH_UNRECORDED'] : [])]});
    });
    claims.sort(byKey('claimId'));
    if (new Set(claims.map(c => c.claimId)).size !== claims.length) fail('UNIFIED_IDENTITY_CONFLICT');
    const identityOf = new Map([...identities.values()].map(i => [i.key, i]));
    const claimPalace = c => identityOf.get(c.subjectKey)?.functionPalaceId ?? null;

    // ---- shared identities: divergence is reported, never resolved
    const claimById = new Map(claims.map(c => [c.claimId, c]));
    const sharedIdentities = [...shared].sort().map(id => {
        const a = claimById.get(`M3:unit:${id}`), b = claimById.get(`M6:unit:${id}`);
        return {key: `unit:${id}`, m3ClaimId: a.claimId, m6ClaimId: b.claimId, m3Status: a.structural.status, m6Status: b.structural.status,
            agreement: a.structural.status === b.structural.status ? 'AGREES_ON_THIS_CHART' : 'DIVERGES_ON_THIS_CHART', peerContexts: [ctx.M3, ctx.M6]};
    });

    // ---- palaces. M5 formations are never palace evidence: they are listed at their DECLARED anchors only, outside the evidence-class buckets.
    const disclosedIn = ids => ids.filter(id => claimById.get(id).disclosures.length);
    const palaces = PALACE_FUNCTION_ORDER.map(palaceId => {
        const p6 = d6.palaces.find(p => p.palaceId === palaceId);
        if (!p6) fail('UNIFIED_PALACE_ACCOUNTING');
        const ids = {
            M3: claims.filter(c => c.layer === 'M3' && claimPalace(c) === palaceId).map(c => c.claimId),
            M6: [...p6.unitIds].sort().map(id => `M6:${m6Key(id)}`)};
        for (const claimId of ids.M6) if (!claimById.has(claimId)) fail('UNIFIED_PALACE_ACCOUNTING');
        const declared = claims.filter(c => c.layer === 'M5' && c.anchors.some(a => a.palaceId === palaceId)).map(c => c.claimId);
        const matchedHere = claims.filter(c => c.layer === 'M5' && c.anchors.some(a => a.palaceId === palaceId && a.anchorMatch === 'MATCHED_RECORDED')).map(c => c.claimId);
        const all = [...ids.M3, ...ids.M6].sort();
        const byClass = Object.fromEntries(EVIDENCE_CLASSES.map(k => [k, all.filter(id => claimById.get(id).structural.evidenceClass === k)]));
        return {palaceId, branchId: p6.branchId, claimIds: {M3: ids.M3, M6: ids.M6}, declaredAnchorFormationClaimIds: declared, matchedAnchorFormationClaimIds: matchedHere,
            disclosedClaimIds: disclosedIn([...all, ...declared].sort()), m5AnchorSemantics: 'M5_DEFINITION_ANCHOR_NOT_P3',
            byEvidenceClass: byClass, vcd: {status: p6.vcd.status, borrowing: 'HELD_D5', borrowedClaimIds: [],
                // D5-VCD-BORROWING/v1 (recommended, inactive): only Tu Tuc could ever carry an evidence record (literal-empty trigger); none is built.
                d5Scope: palaceId === 'tu_tuc' ? 'D5-S1_RECOMMENDED_INACTIVE_NO_RECORD' : palaceId === 'menh' ? 'D5-S2_WITHHELD' : 'D5-S3_WITHHELD',
                geometryGrantsBorrowing: false},
            interpretation: {status: 'UNAVAILABLE', method: 'NONE', content: null, holds: p6.vcd.status === 'EMPTY' ? ['D4_NOT_ADOPTED', 'D5_NOT_ADOPTED'] : ['D4_NOT_ADOPTED']},
            publication: 'WITHHELD'};
    });
    const placed = new Set(palaces.flatMap(p => [...p.claimIds.M3, ...p.claimIds.M6, ...p.declaredAnchorFormationClaimIds]));
    const unanchored = claims.map(c => c.claimId).filter(id => !placed.has(id));

    // ---- whole chart
    const statusCounts = Object.fromEntries(LAYERS.map(l => [l, emptyCounts()])), classCounts = Object.fromEntries(LAYERS.map(l => [l, emptyClasses()]));
    for (const c of claims) {statusCounts[c.layer][c.structural.status]++; classCounts[c.layer][c.structural.evidenceClass]++;}
    const idsOfClass = k => claims.filter(c => c.structural.evidenceClass === k).map(c => c.claimId);
    const wholeChart = {palaceIds: [...PALACE_FUNCTION_ORDER], menhPalaceId: palaces.find(p => p.palaceId === 'menh').palaceId,
        claimCounts: Object.fromEntries(LAYERS.map(l => [l, claims.filter(c => c.layer === l).length])), statusCounts, evidenceClassCounts: classCounts,
        contestedClaimIds: idsOfClass('CONTESTED'), unknownClaimIds: idsOfClass('UNKNOWN'), unanchoredClaimIds: unanchored,
        disclosedClaimIds: claims.filter(c => c.disclosures.length).map(c => c.claimId),
        interpretation: {status: 'UNAVAILABLE', method: 'NONE', content: null, holds: ['D4_NOT_ADOPTED']}, synthesis: 'NONE'};

    // ---- what is NOT integrated (fixed, sorted). `count` is always labelled by `countOf`.
    const m6Only = m6Ids.filter(id => !m3Set.has(id)).length, m3Only = m3Ids.length - shared.size;
    const size = x => Array.isArray(x) ? x.length : x && typeof x === 'object' ? Object.keys(x).length : 0;
    const E = d6.evidence, sections = {disputes: size(E.disputes), gaps: size(E.gaps), relations: size(E.relations), interactions: size(E.interactions),
        candidates: size(E.candidates), crossRefs: size(E.crossRefs), referencePalaces: size(E.referencePalaces), p3Formations: size(E.formations),
        palaceFormationRefs: d6.palaces.reduce((n, p) => n + p.formationRefs.length, 0), palaceInteractionRefs: d6.palaces.reduce((n, p) => n + p.interactionRefs.length, 0)};
    const referencedDisputes = new Set(claims.flatMap(c => c.provenance.conflictRefs));
    const notIntegrated = [
        {code: 'CROSS_LAYER_RELATIONS_NONE_TRUSTED', scope: 'M3_M5_M6', reason: 'No pinned relation joins a unit, a formation and an M6 record across layers; none is inferred.'},
        {code: 'D2_CAP_CRITERIA_PARTIAL', scope: 'M5', countOf: 'formation definitions', count: d5.records.length,
            reason: 'The unified positive cap covers unsourced definitions and declared reading/relation disputes only. Not read here: research decision files (definition.source.decisionFile), formulaParity comparisons and per-convention approval records. M5 itself (formationsV3 status.js) already returns UNRESOLVED for decisive unapproved conventions and for a positive result without COMPLETE source evidence, and never a positive status for an unsourced peer.'},
        {code: 'M3_CROSS_REGISTRY_RELATIONS_NONE_PINNED', scope: 'M3', count: cw.plan.stats.crossRegistryEdges, countOf: 'pinned cross-registry relations', reason: 'Number of pinned relations joining two M3 registries.'},
        {code: 'M3_EXTERNAL_CROSS_WAVE_LITERAL_GUARD_ONLY', scope: 'M3', count: cw.plan.externalCrossWave.length, countOf: 'external peer relations with a resolvesTo disclosure',
            reason: 'The packet literal absence guard is the whole evaluation; resolvesTo units are disclosed by M3 only and never substituted.'},
        {code: 'M3_EXTERNAL_PEERS_ALSO_ARCHIVE_UNITS', scope: 'M3', count: [...identities.values()].filter(i => i.alsoKnownAs).length, countOf: 'distinct external peers',
            reason: 'External peers whose id equals an archive-only unit id are cross-referenced (alsoKnownAs) and not resolved.'},
        {code: 'M3_EXTERNAL_PEERS_UNRESOLVED', scope: 'M3', count: cw.plan.stats.missingPeers, countOf: 'relations (not distinct peers)',
            reason: 'Relations whose peer is not an M3 registry member stay literal absence guards; the peer is never resolved here.'},
        {code: 'M5_ANCHOR_SEMANTICS_DIFFER_FROM_P3', scope: 'M5', count: d5.records.length, countOf: 'formation definitions', reason: 'M5 definition anchors are not P3 function-palace anchors.'},
        {code: 'M5_P3_FORMATION_ALIAS_UNVERIFIED', scope: 'M5_M6', count: d5.records.length, countOf: 'formation definitions', reason: 'M5 combo ids are not aliased to M6 P3 formations.'},
        {code: 'M5_STAR_UNIT_PEERS_NOT_INTEGRATED', scope: 'M5', reason: 'M5 peers are registered formations only; star-unit peers are not integrated.'},
        {code: 'M6_EVIDENCE_SECTIONS_NOT_CARRIED', scope: 'M6', count: Object.keys(sections).length, countOf: 'M6 evidence sections (detail = entries per section)', detail: sections,
            reason: `Sections are referenced through the M6 resultDigest and not copied. Declared disputes are carried as claim-level conflictRefs/disclosures (${referencedDisputes.size} of ${sections.disputes} dispute ids referenced by a claim).`},
        {code: 'M6_LEGACY_LIBRARY_119_NOT_EXTENDED', scope: 'M3_M6', count: m6Only, countOf: 'M6 units outside M3 registries', detail: {m3UnitsOutsideM6: m3Only, m6UnitsOutsideM3: m6Only},
            reason: 'M6 keeps its pinned 119-unit legacy library; M3 registries extend beyond it and M6 units outside M3 stay M6-only.'},
        {code: 'M6_NATAL_RELATIONS_NO_M3_MAPPING', scope: 'M6', count: Object.keys(m6Natal).length, countOf: 'natal relation units', reason: 'Natal relation units have no M3 counterpart.'},
        {code: 'M6_P3_FORMATIONS_NO_M5_MAPPING', scope: 'M5_M6', count: Object.keys(d6.evidence.formations).length, countOf: 'M6 P3 source-scoped formations', reason: 'M6 P3 source-scoped formations have no verified M5 mapping.'},
        {code: 'WAVE_MIGRATIONS_NOT_ACTIVATED', scope: 'M3', count: source.migrations, countOf: 'archive-only migration links', reason: 'Migration candidates are links only; migrated and legacy units are never merged.'},
        ...(corpusMatch ? [] : [{code: 'UNIFIED_CORPUS_MISMATCH', scope: 'M3_M6', reason: 'M6 pinned corpus differs from the M3 legacy corpus; no identity is shared.'}])
    ].sort(byKey('code'));

    const identityRows = [...identities.values()].sort(byKey('key'));
    const layers = {
        m3: {schema: cw.schemaVersion, registryIds: [...cw.registryIds], sourceRevision: source.m3SourceRevision, evidenceDigest: cwDigest, stats: {...cw.plan.stats}},
        m5: {schemaVersion: d5.schemaVersion, contextId: d5.contextId, sourceRevision: d5.sourceRevision, resultDigest: d5.resultDigest},
        m6: {schemaVersion: d6.schemaVersion, contextId: d6.contextId, sourceRevision: d6.context.sourceRevision, resultDigest: d6.resultDigest, library: 'PINNED_REF001_119'},
        corpus: {unitsDigest: source.corpusDigest, m6UnitsDigest: m6Digest, sharedWithM6: corpusMatch}, evaluationSourceRevision: evalRevision};
    const contextId = `unified:${hash({version: UNIFIED_VERSION, chart: chart.identity, sourceRevision: src, evaluationSourceRevision: evalRevision, m3: {revision: layers.m3.sourceRevision, digest: cwDigest},
        m5: {contextId: d5.contextId, sourceRevision: d5.sourceRevision}, m6: {contextId: d6.contextId, sourceRevision: layers.m6.sourceRevision}})}`;
    return {schemaVersion: UNIFIED_VERSION, contextId, chart: chart.identity, calculationProfile: {profile: chart.identity.profile, conventionDigest: chart.identity.conventionDigest},
        sourceRevision: src, layers, identities: identityRows, claims,
        crossLayer: {sharedIdentities, peerContexts: [summarize('M3', m3Bound), summarize('M5', m5Bound)], unresolvedPeerRelations: unresolved, notIntegrated,
            peerPrecedence: 'NONE', contradictionBasis: 'DECLARED_RELATIONS_DISPUTES_AND_CONTESTED_ONLY', layerDivergence: 'DISCLOSED_NOT_A_CONTRADICTION'},
        palaces, wholeChart,
        holds: HOLDS,
        axes: {structuralApplicability: 'LAYER_EVALUATED', interpretationAuthority: 'NONE', publication: 'WITHHELD'},
        method: 'NONE', publication: 'WITHHELD', publicationGrant: null, interpretation: null, route: null};
}

/** Bounded, frozen, schema-checked DTO. Bytes are accounted before hashing; an oversized result is rejected, never truncated. */
export function projectUnifiedEvidence(evaluationHandle) {
    if (arguments.length !== 1) fail('UNIFIED_OVERRIDES_FORBIDDEN');
    const state = evaluations.get(evaluationHandle);
    if (!state) fail('UNIFIED_UNPREPARED_EVALUATION');
    const content = buildContent(state);
    withinBytes(content, UNIFIED_LIMITS);
    const dto = {...content, resultDigest: hash(content)};
    withinBytes(dto, UNIFIED_LIMITS);
    if (!check(dto)) fail(`UNIFIED_OUTPUT_SCHEMA:${check.errors[0].instancePath}:${check.errors[0].keyword}`);
    return freeze(dto);
}

/** Shape and digest are not trust: the DTO must equal a fresh projection of the minted evaluation. */
export function validateUnifiedEvidence(raw, evaluationHandle) {
    try {
        if (arguments.length !== 2) fail('UNIFIED_OVERRIDES_FORBIDDEN');
        if (!evaluations.has(evaluationHandle)) fail('UNIFIED_UNPREPARED_EVALUATION');
        const value = snapshot(raw);
        return Object.freeze({valid: check(value) && isDeepStrictEqual(value, projectUnifiedEvidence(evaluationHandle))});
    } catch {return Object.freeze({valid: false});}
}
