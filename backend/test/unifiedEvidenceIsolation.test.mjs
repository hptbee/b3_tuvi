// Light isolation and pure-contract tests for the private unified evidence module. Does NOT load the heavy layer sources.
// Evidence classes: repository source scan, synthetic (not engine-cast) objects for the pure validators and the schema.
import test from 'node:test';
import assert from 'node:assert/strict';
import Ajv from 'ajv';
import {readdirSync, readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import schema from '../private/unifiedEvidence/contract.v1.schema.json' with {type: 'json'};
import {classifyStructuralStatus, bindPeerContexts, capStructural, assertLayerChartAgreement, DISPUTE_RELATION_CLASSES} from '../private/unifiedEvidence/peerContext.js';
import {loadUnifiedEvidenceSource} from '../private/unifiedEvidence/index.js';

const backend = fileURLToPath(new URL('..', import.meta.url));
const moduleDir = join(backend, 'private', 'unifiedEvidence');
const walk = dir => readdirSync(dir).flatMap(name => {
    const full = join(dir, name);
    if (name === 'node_modules') return [];
    return statSync(full).isDirectory() ? walk(full) : [full];
});

test('nothing under backend/src or frontend/src references the unified module', () => {
    const files = [...walk(join(backend, 'src')), ...walk(join(backend, '..', 'frontend', 'src'))];
    assert.ok(files.length > 100, 'scan actually found the source trees');
    const hits = files.filter(f => readFileSync(f).toString('utf8').includes('unifiedEvidence')).map(f => f.replaceAll('\\', '/'));
    assert.deepEqual(hits, []);
});

test('module sources have no server, network, environment, console, storage or route surface', () => {
    const files = readdirSync(moduleDir).filter(f => /\.(js|json)$/.test(f));
    assert.ok(files.includes('index.js') && files.includes('peerContext.js') && files.includes('bounds.js') && files.includes('contract.v1.schema.json'));
    const banned = [/\bexpress\b/, /\bfetch\s*\(/, /process\.env/, /console\./, /localStorage/, /sessionStorage/, /\b(app|router)\.(get|post|put|delete|patch|use|all)\s*\(/,
        /from\s+['"](node:)?(http|https|net|child_process)['"]/, /\brequire\s*\(/];
    for (const file of files) {
        const text = readFileSync(join(moduleDir, file), 'utf8');
        for (const pattern of banned) assert.ok(!pattern.test(text), `${file} matches ${pattern}`);
    }
    // The unified module imports layers only through relative paths into backend/src (no obfuscated specifiers).
    const index = readFileSync(join(moduleDir, 'index.js'), 'utf8');
    assert.ok(!/import\s*\(/.test(index) && !/createRequire/.test(index));
});

test('loadUnifiedEvidenceSource rejects any argument before loading anything', () => {
    assert.throws(() => loadUnifiedEvidenceSource('x'), /UNIFIED_OVERRIDES_FORBIDDEN/);
    assert.throws(() => loadUnifiedEvidenceSource(undefined), /UNIFIED_OVERRIDES_FORBIDDEN/);
    assert.throws(() => loadUnifiedEvidenceSource({root: '/tmp'}), /UNIFIED_OVERRIDES_FORBIDDEN/);
});

test('classifyStructuralStatus literal table: structural-knowledge class, not favourable/adverse', () => {
    const table = {APPLIES: 'APPLICABLE', APPLIES_UNDER_CONVENTION: 'APPLICABLE', DOES_NOT_APPLY: 'NOT_APPLICABLE', EXCLUDED: 'NOT_APPLICABLE',
        UNRESOLVED: 'UNKNOWN', NOT_EVALUABLE: 'UNKNOWN', CONTESTED: 'CONTESTED'};
    for (const [status, cls] of Object.entries(table)) assert.equal(classifyStructuralStatus(status), cls, status);
    assert.equal(Object.keys(table).length, 7);
    for (const bad of ['MAYBE', 'applies', '', 'toString', '__proto__', 'constructor', null, undefined, 1, {}, ['APPLIES']])
        assert.throws(() => classifyStructuralStatus(bad), /UNIFIED_UNKNOWN_STATUS/);
});

// ---- bindPeerContexts (synthetic identities and relations)
const CHART = 'c'.repeat(64), SOURCE = 's'.repeat(64);
const identity = (key, digest = 'd:' + key) => ({key, digest});
const relation = (relationId, left, right, shape = {kind: 'T'}, over = {}) => ({relationId, left, right, shape, chartRevision: CHART, sourceRevision: SOURCE, ...over});
const bind = (identities, relations) => bindPeerContexts({identities, relations, chartRevision: CHART, sourceRevision: SOURCE});

test('bindPeerContexts retains a relation with a missing peer as UNRESOLVED_MISSING_PEER, never dropped or negative', () => {
    const out = bind([identity('unit:a'), identity('unit:b')], [relation('R1', 'unit:a', 'unit:b'), relation('R2', 'unit:a', 'external:x')]);
    assert.equal(out.relations.length, 2);
    const r2 = out.relations.find(r => r.relationId === 'R2');
    assert.equal(r2.status, 'UNRESOLVED_MISSING_PEER');
    assert.deepEqual(r2.missing, ['external:x']);
    assert.equal(out.relations.find(r => r.relationId === 'R1').status, 'BOUND');
    assert.ok(!JSON.stringify(out).match(/DOES_NOT_APPLY|EXCLUDED|NEGATIVE/));
    assert.ok(Object.isFrozen(out) && Object.isFrozen(out.relations[0]));
    // Both endpoints unknown.
    assert.deepEqual(bind([], [relation('R3', 'unit:p', 'unit:q')]).relations[0].missing, ['unit:p', 'unit:q']);
});

test('bindPeerContexts rejects conflicting identity digests and conflicting relation shapes', () => {
    assert.throws(() => bind([identity('unit:a', 'd1'), identity('unit:a', 'd2')], []), /UNIFIED_IDENTITY_CONFLICT/);
    assert.throws(() => bind([identity('unit:a'), identity('unit:b')], [relation('R1', 'unit:a', 'unit:b', {kind: 'X'}), relation('R1', 'unit:a', 'unit:b', {kind: 'Y'})]), /UNIFIED_RELATION_CONFLICT/);
    assert.throws(() => bind([identity('unit:a'), identity('unit:b'), identity('unit:c')], [relation('R1', 'unit:a', 'unit:b'), relation('R1', 'unit:a', 'unit:c')]), /UNIFIED_RELATION_CONFLICT/);
});

test('bindPeerContexts rejects relations bound to another chart or source revision', () => {
    const ids = [identity('unit:a'), identity('unit:b')];
    assert.throws(() => bind(ids, [relation('R1', 'unit:a', 'unit:b', {kind: 'T'}, {chartRevision: 'x'.repeat(64)})]), /UNIFIED_STALE_PEER_CONTEXT/);
    assert.throws(() => bind(ids, [relation('R1', 'unit:a', 'unit:b', {kind: 'T'}, {sourceRevision: 'x'.repeat(64)})]), /UNIFIED_STALE_PEER_CONTEXT/);
});

test('bindPeerContexts deduplicates identical declarations deterministically (either direction, any order)', () => {
    const ids = [identity('unit:b'), identity('unit:a'), identity('unit:a'), identity('unit:b')];
    const rels = [relation('R1', 'unit:a', 'unit:b'), relation('R1', 'unit:b', 'unit:a'), relation('R0', 'unit:b', 'external:z'), relation('R1', 'unit:a', 'unit:b')];
    const one = bind(ids, rels), two = bind([...ids].reverse(), [...rels].reverse());
    assert.deepEqual(one, two);
    assert.deepEqual(one.identities.map(i => i.key), ['unit:a', 'unit:b']);
    assert.deepEqual(one.relations.map(r => r.relationId), ['R0', 'R1']);
    assert.equal(one.relations.length, 2);
});

test('bindPeerContexts rejects malformed input', () => {
    for (const args of [undefined, {}, {identities: [], relations: [], chartRevision: CHART}, {identities: 'x', relations: [], chartRevision: CHART, sourceRevision: SOURCE},
        {identities: [{key: 'nokey', digest: 'd'}], relations: [], chartRevision: CHART, sourceRevision: SOURCE},
        {identities: [], relations: [{relationId: 1}], chartRevision: CHART, sourceRevision: SOURCE}])
        assert.throws(() => bindPeerContexts(args), /UNIFIED_INVALID_PEER_CONTEXT/);
});

// ---- schema (synthetic minimal objects; not engine output)
const compiled = new Ajv({strict: true, allErrors: true}).compile(schema);
const H = 'a'.repeat(64);
const ORDER = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
const hold = () => ({status: 'NOT_ADOPTED', effect: 'e', contractId: 'c', recommendedOption: 'o', contractStatus: 's', contractSet: 'cs', active: false, constraints: ['k']});
const unavailable = holds => ({status: 'UNAVAILABLE', method: 'NONE', content: null, holds});
const syntheticPalace = id => ({palaceId: id, branchId: 1, claimIds: {M3: [], M6: []}, declaredAnchorFormationClaimIds: [], matchedAnchorFormationClaimIds: [], disclosedClaimIds: [], m5AnchorSemantics: 'M5_DEFINITION_ANCHOR_NOT_P3',
    byEvidenceClass: {APPLICABLE: [], NOT_APPLICABLE: [], UNKNOWN: [], CONTESTED: []}, vcd: {status: 'OCCUPIED', borrowing: 'HELD_D5', borrowedClaimIds: [], d5Scope: 'D5-S3_WITHHELD', geometryGrantsBorrowing: false},
    interpretation: unavailable(['D4_NOT_ADOPTED']), publication: 'WITHHELD'});
const synthetic = () => ({
    schemaVersion: 'b3.private-unified-evidence/1', contextId: `unified:${H}`, chart: {chartId: `natal:${H}`, revision: H, profile: {}, conventionDigest: H, calendar: {}},
    calculationProfile: {profile: {}, conventionDigest: H}, sourceRevision: H,
    layers: {m3: {schema: 's', registryIds: [], sourceRevision: H, evidenceDigest: H, stats: {}},
        m5: {schemaVersion: 's', contextId: 'c', sourceRevision: H, resultDigest: H},
        m6: {schemaVersion: 's', contextId: 'c', sourceRevision: H, resultDigest: H, library: 'PINNED_REF001_119'},
        corpus: {unitsDigest: H, m6UnitsDigest: H, sharedWithM6: true}, evaluationSourceRevision: H},
    identities: [{key: 'unit:a', kind: 'STAR_UNIT', layers: ['M3'], identityStatus: 'SINGLE_LAYER', functionPalaceId: 'menh', sourceRefs: [], sourceRefCoherence: null, contentDigests: {M3: H, M5: null, M6: null}, alsoKnownAs: null, migration: null, p3Alias: null, digest: H}],
    claims: [{claimId: 'M3:unit:a', layer: 'M3', subjectKey: 'unit:a', evidenceRef: {layer: 'M3', pointer: '/units/a', layerDigest: H},
        structural: {status: 'APPLIES', intrinsicStatus: 'APPLIES', evidenceClass: 'APPLICABLE', conditionTruth: null, errorCodes: [], positiveCap: null},
        peerContextId: 'p', peers: [], breakingConditions: null, anchors: [], disclosures: [],
        inputs: {operandDetail: 'BY_REFERENCE_TO_LAYER_EVIDENCE', unresolvedOperands: {missing: [], blocked: []}},
        provenance: {chartRevision: H, sourceRevision: H, layerSourceRevision: H, citationId: null, sourceRefs: [], conflictRefs: [], conventionDependencies: [], sourceCompleteness: null, sourceUnitDigest: null},
        interpretation: unavailable(['INTERPRETATION_NOT_AUTHORIZED']), publication: {status: 'WITHHELD', grant: null}}],
    crossLayer: {sharedIdentities: [], peerContexts: [], unresolvedPeerRelations: [], notIntegrated: [{code: 'X', scope: 'Y', reason: 'Z'}],
        peerPrecedence: 'NONE', contradictionBasis: 'DECLARED_RELATIONS_DISPUTES_AND_CONTESTED_ONLY', layerDivergence: 'DISCLOSED_NOT_A_CONTRADICTION'},
    palaces: ORDER.map(syntheticPalace),
    wholeChart: {palaceIds: [...ORDER], menhPalaceId: 'menh', claimCounts: {}, statusCounts: {}, evidenceClassCounts: {}, contestedClaimIds: [], unknownClaimIds: [],
        unanchoredClaimIds: [], disclosedClaimIds: [], interpretation: unavailable(['D4_NOT_ADOPTED']), synthesis: 'NONE'},
    holds: {D2: hold(), D4: hold(), D5: hold()},
    axes: {structuralApplicability: 'LAYER_EVALUATED', interpretationAuthority: 'NONE', publication: 'WITHHELD'},
    method: 'NONE', publication: 'WITHHELD', publicationGrant: null, interpretation: null, route: null, resultDigest: H});

test('schema accepts the synthetic positive control and rejects each forbidden deviation', () => {
    assert.equal(compiled(synthetic()), true, JSON.stringify(compiled.errors));
    const mutations = {
        'publication != WITHHELD': d => {d.publication = 'RELEASED';},
        'method != NONE': d => {d.method = 'RULE_ENGINE';},
        'non-null top-level interpretation': d => {d.interpretation = {content: 'x'};},
        'non-null claim interpretation content': d => {d.claims[0].interpretation.content = 'x';},
        'non-null palace interpretation content': d => {d.palaces[0].interpretation.content = 'x';},
        'non-null whole-chart interpretation content': d => {d.wholeChart.interpretation.content = 'x';},
        'claim publication grant': d => {d.claims[0].publication.grant = {id: 1};},
        'publication grant': d => {d.publicationGrant = {id: 1};},
        'route': d => {d.route = '/x';},
        'added score field': d => {d.score = 0.5;},
        'added claim score field': d => {d.claims[0].score = 1;},
        'added palace score field': d => {d.palaces[0].score = 1;},
        'added whole-chart fortune field': d => {d.wholeChart.fortuneScore = 1;},
        '11 palaces': d => {d.palaces.pop();},
        '13 palaces': d => {d.palaces.push(syntheticPalace('than'));},
        'borrowed claim ids': d => {d.palaces[0].vcd.borrowedClaimIds = ['M3:unit:a'];},
        'borrowing adopted': d => {d.palaces[0].vcd.borrowing = 'ADOPTED';},
        'unknown status': d => {d.claims[0].structural.status = 'FAVOURABLE';},
        'unknown evidence class': d => {d.claims[0].structural.evidenceClass = 'ADVERSE';},
        'D4 adopted': d => {d.holds.D4.status = 'ADOPTED';},
        'D2 hold active': d => {d.holds.D2.active = true;},
        'geometry grants borrowing': d => {d.palaces[0].vcd.geometryGrantsBorrowing = true;},
        'D5 scope adopted': d => {d.palaces[0].vcd.d5Scope = 'D5-S1_ADOPTED';},
        'peer precedence': d => {d.crossLayer.peerPrecedence = 'FORMATION_FIRST';},
        'unknown positive cap': d => {d.claims[0].structural.positiveCap = 'POSITIVE_ALLOWED';},
        'axes authority': d => {d.axes.interpretationAuthority = 'GRANTED';},
        'wrong version': d => {d.schemaVersion = 'x';},
        'bad digest': d => {d.resultDigest = 'zz';},
        'missing field': d => {delete d.holds;},
        'synthesis': d => {d.wholeChart.synthesis = 'SUMMARY';},
        'M5 under palace claimIds': d => {d.palaces[0].claimIds.M5 = [];},
        'unknown anchor match': d => {d.claims[0].anchors = [{palaceId: 'menh', anchorMatch: 'MATCHED_GUESSED'}];},
        'unknown identity status': d => {d.identities[0].identityStatus = 'SHARED_VERIFIED_PINNED_CORPUS';},
        'source ref missing passage digest field': d => {d.claims[0].provenance.sourceRefs = [{sourceId: null}];},
        'bad identity key namespace': d => {d.identities[0].key = 'other:a';}};
    for (const [label, mutate] of Object.entries(mutations)) {
        const d = synthetic(); mutate(d);
        assert.equal(compiled(d), false, label);
    }
});

// ---- review-fix tests (synthetic inputs)
test('capStructural: a positive cap lowers only the evidence class APPLICABLE -> UNKNOWN and never touches the layer status', () => {
    const disputed = 'NEVER_POSITIVE_DEFINITION_DISPUTED', unsourced = 'NEVER_POSITIVE_UNSOURCED';
    for (const cap of [disputed, unsourced]) {
        assert.deepEqual(capStructural('APPLIES', cap), {status: 'APPLIES', evidenceClass: 'UNKNOWN', capApplied: true}, cap);
        assert.deepEqual(capStructural('APPLIES_UNDER_CONVENTION', cap), {status: 'APPLIES_UNDER_CONVENTION', evidenceClass: 'UNKNOWN', capApplied: true}, cap);
        assert.deepEqual(capStructural('DOES_NOT_APPLY', cap), {status: 'DOES_NOT_APPLY', evidenceClass: 'NOT_APPLICABLE', capApplied: false}, cap);
        assert.deepEqual(capStructural('EXCLUDED', cap), {status: 'EXCLUDED', evidenceClass: 'NOT_APPLICABLE', capApplied: false}, cap);
        assert.deepEqual(capStructural('CONTESTED', cap), {status: 'CONTESTED', evidenceClass: 'CONTESTED', capApplied: false}, cap);
        assert.deepEqual(capStructural('UNRESOLVED', cap), {status: 'UNRESOLVED', evidenceClass: 'UNKNOWN', capApplied: false}, cap);
        assert.deepEqual(capStructural('NOT_EVALUABLE', cap), {status: 'NOT_EVALUABLE', evidenceClass: 'UNKNOWN', capApplied: false}, cap);
    }
    // No cap: identical to the plain classification.
    assert.deepEqual(capStructural('APPLIES'), {status: 'APPLIES', evidenceClass: 'APPLICABLE', capApplied: false});
    assert.deepEqual(capStructural('APPLIES', null), {status: 'APPLIES', evidenceClass: 'APPLICABLE', capApplied: false});
    assert.throws(() => capStructural('APPLIES', 'POSITIVE_ALLOWED'), /UNIFIED_UNKNOWN_CAP/);
    assert.throws(() => capStructural('FAVOURABLE', null), /UNIFIED_UNKNOWN_STATUS/);
    assert.ok(Object.isFrozen(capStructural('APPLIES', null)));
});

test('dispute relation classes are an explicit closed set (formationsV3 definitions RELATIONS)', () => {
    assert.deepEqual([...DISPUTE_RELATION_CLASSES], ['UNRESOLVED_SOURCE_DISAGREEMENT', 'GENUINE_CONTRADICTION']);
});

test('assertLayerChartAgreement: every layer must carry the committed revision and profile (mismatches are reachable here)', () => {
    const P = {engineVersion: 'e', schoolId: 's', calendarConvention: 'c'}, D = 'd'.repeat(64);
    const identity = {revision: CHART, profile: P, conventionDigest: D};
    const good = () => ({m3: {chartHash: CHART, chartRef: {...P, extra: 1}}, m5: {revision: CHART, conventionDigest: D, profile: {...P}}, m6: {revision: CHART, conventionDigest: D, profile: {...P}}});
    assert.doesNotThrow(() => assertLayerChartAgreement(identity, good()));
    const mutate = fn => {const l = good(); fn(l); return l;};
    for (const [label, layers, code] of [
        ['M3 chart hash', mutate(l => {l.m3.chartHash = 'x'.repeat(64);}), /UNIFIED_CHART_REVISION_MISMATCH/],
        ['M5 revision', mutate(l => {l.m5.revision = 'x'.repeat(64);}), /UNIFIED_CHART_REVISION_MISMATCH/],
        ['M6 revision', mutate(l => {l.m6.revision = 'x'.repeat(64);}), /UNIFIED_CHART_REVISION_MISMATCH/],
        ['missing layer', mutate(l => {delete l.m6;}), /UNIFIED_CHART_REVISION_MISMATCH/],
        ['M3 profile', mutate(l => {l.m3.chartRef.schoolId = 'other';}), /UNIFIED_PROFILE_MISMATCH/],
        ['M5 convention digest', mutate(l => {l.m5.conventionDigest = 'e'.repeat(64);}), /UNIFIED_PROFILE_MISMATCH/],
        ['M6 profile', mutate(l => {l.m6.profile = {...P, schoolId: 'other'};}), /UNIFIED_PROFILE_MISMATCH/]])
        assert.throws(() => assertLayerChartAgreement(identity, layers), code, label);
});

test('schema: source refs carry locator, passage digest, decision file and research id (M5 shape) and null them for other layers', () => {
    const d = synthetic();
    d.claims[0].provenance.sourceRefs = [{sourceId: 's', editionId: 'e', file: 'docs/x/span.txt', startLine: null, endLine: null, hash: null, hashMethod: null,
        locator: 'phu-giai/57', passageDigest: H, decisionFile: 'docs/x/decision.json', researchId: 'combo_01'}];
    assert.equal(compiled(d), true, JSON.stringify(compiled.errors));
    delete d.claims[0].provenance.sourceRefs[0].passageDigest;
    assert.equal(compiled(d), false);
});

test('no module file has a dynamic import or createRequire, and no server or script imports the module except the benchmark', () => {
    for (const file of readdirSync(moduleDir).filter(f => f.endsWith('.js'))) {
        const text = readFileSync(join(moduleDir, file), 'utf8');
        assert.ok(!/\bimport\s*\(/.test(text) && !/createRequire/.test(text) && !/\beval\s*\(/.test(text) && !/new Function\s*\(/.test(text), file);
    }
    const holders = [join(backend, 'server.js'), ...walk(join(backend, 'scripts'))].filter(f => /\.(js|mjs|cjs)$/.test(f));
    const importers = holders.filter(f => /private[\\/]unifiedEvidence/.test(readFileSync(f, 'utf8'))).map(f => f.replaceAll('\\', '/').split('/').pop());
    assert.deepEqual(importers, ['benchUnifiedEvidence.mjs'], 'only the explicitly exempt benchmark script may import the private module');
});
