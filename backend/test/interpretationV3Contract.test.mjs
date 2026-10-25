import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import Ajv from 'ajv';
import { SCHEMA_IDS, validateInterpretationUnit as unit, validateSynthesis as synth, validateNatalFact as fact, validateSourceIntegrity as integrity } from '../src/knowledge/semantics/interpretationV3/validate.js';
import { placement, identity, node, locator, context, chartRef, synthesis, synthesisContext, FILE, SPAN_HASH } from './fixtures/interpretationV3Fixtures.mjs';

const good = r => assert.deepEqual(r, { valid: true, errors: [] });
const bad = (r, code) => { assert.equal(r.valid, false, JSON.stringify(r)); assert.ok(r.errors.some(e => e.code === code), JSON.stringify(r)); r.errors.forEach(e => assert.deepEqual(Object.keys(e), ['path', 'code', 'message'])); };
const material = text => [{ file: FILE, text }];

test('positive: identity and placement are separate source-bound units; no stored applicability', () => { good(unit(identity(), context())); good(unit(placement(), context())); });
test('positive: interaction and formation retain explicit multi-star relation identities', () => {
    for (const scope of ['STAR_INTERACTION', 'FORMATION']) {
        const u = placement(); u.scope = scope; u.anchors.stars.push({ starId: 'thien_phu', role: 'opposite' }); u.anchors.relation = 'xung_chieu';
        u.condition = { op: 'opposite', target: 'menh', starIds: ['tu_vi', 'thien_phu'], origin: 'SOURCE_STATED', ruleCode: 'OPPOSITE', evidence: [locator()] };
        good(unit(u, context()));
    }
});
test('positive: every operator and leaf has independent node-specific evidence and explicit origin', () => {
    const u = placement(); u.condition = { op: 'and', origin: 'SOURCE_STATED', ruleCode: 'AND', evidence: [locator()], items: [node(), { op: 'not', origin: 'SOURCE_STATED', ruleCode: 'NOT', evidence: [locator()], item: node() }] };
    good(unit(u, context()));
});
test('positive: unresolved operand is explicit; no new predicate becomes executable', () => {
    const u = placement(); u.condition = { op: 'unresolved', origin: 'PROJECT_CONVENTION', ruleCode: 'SYN.convention', evidence: [locator()], decisionRef: 'SYN.D2', alternativeRefs: [], operand: { operand: 'named_set', reasonCode: 'CONVENTION_OPEN', blocker: 'SYN.pending' } };
    good(unit(u, context()));
});
test('positive: source-specific school variation is a research reference, not profile activation', () => {
    const u = placement(); u.condition = { op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['M', 'V'], origin: 'SCHOOL_RULE', ruleCode: 'SYN.school-rule', evidence: [locator()], decisionRef: 'SYN.D1', schoolRef: { schoolId: 'SYN.school', profileId: 'SYN.table' } };
    good(unit(u, context()));
});
test('positive: Unicode rule code is carried explicitly without guessing its mapping', () => {
    const u = placement(), c = context(); u.condition.ruleCode = '男命'; c.nodeOrigins.push({ ruleCode: '男命', origin: 'SOURCE_STATED' }); good(unit(u, c));
});
test('positive: source fidelity, digest-bound release metadata and unresolved rights/authentication stay separate', () => {
    const u = placement(); u.status.sourceFidelity = 'AI_REVIEW_PASS'; good(unit(u, context()));
    u.status.editorialRelease = { state: 'RELEASED', contentDigest: u.provenance.contentDigest, releaseRef: 'SYN.fixture-only-release' }; good(unit(u, context()));
    assert.equal(u.status.traditionalValidation, 'NONE'); assert.equal(u.status.sourceAuthentication, 'UNRESOLVED');
});
test('positive: reviewed relation records are explicit, never inferred from valence', () => {
    const u = placement(); u.relations = [{ type: 'qualifies', targetUnitId: 'SYN.peer', decisionRef: 'SYN.relation' }]; good(unit(u, context()));
});
test('positive: independent witness families can be declared only with registered distinct witnesses', () => {
    const u = placement(); u.binding.sources.push({ ...structuredClone(u.binding.sources[0]), sourceId: 'SYN.other', witnessFamily: 'SYN.other-family', role: 'corroborating' }); u.binding.witnessIndependence = 'INDEPENDENT'; good(unit(u, context()));
});
test('positive: separate source integrity checks both hash methods on LF and CRLF without authentication', () => {
    for (const text of ['abc\ndef\n', 'abc\r\ndef\r\n', 'abc\r\ndef\n', 'abc']) {
        const u = placement(); good(integrity(u, material(text))); u.binding.sources[0].locator.hashMethod = 'LF_SPAN_SHA256'; u.binding.sources[0].locator.hash = SPAN_HASH;
        u.condition.evidence = [structuredClone(u.binding.sources[0].locator)]; good(integrity(u, material(text)));
    }
});
test('positive: multi-line SPAN hashes the selected text without adding a terminal LF', () => {
    const u = identity(); Object.assign(u.binding.sources[0].locator, { startLine: 1, endLine: 2, hashMethod: 'LF_SPAN_SHA256', hash: createHash('sha256').update('abc\ndef').digest('hex') }); good(integrity(u, material('abc\r\ndef\r\n')));
});
test('positive: supplied source material is always checked by the combined unit API', () => good(unit(placement(), { ...context(), materials: material('abc\n') })));
test('positive: palace and whole-chart synthesis cite explicit per-chart evidence', () => {
    good(synth(synthesis(), synthesisContext())); const s = synthesis(); s.scope = 'CHART_SYNTHESIS'; s.anchor = {}; good(synth(s, synthesisContext()));
});
test('positive: adverse, contested and unresolved evidence retains distinct sections', () => {
    const units = [placement(), placement(), placement(), placement()]; units.forEach((u, i) => { u.unitId = `SYN.u${i}`; }); units[1].statement.valence = 'UNFAVOURABLE';
    const s = synthesis(), c = synthesisContext(units); const kinds = ['favourable', 'unfavourable', 'contested', 'unresolved'];
    c.applicability[2].result = 'CONTESTED'; c.applicability[3].result = 'UNRESOLVED';
    s.sections = units.map((u, i) => ({ kind: kinds[i], citedUnits: [u.unitId] })); good(synth(s, c));
});
test('positive: cross-palace context requires exactly the cited explicit relation', () => {
    const u = placement(); u.anchors.palace.functionPalaceId = 'quan_loc'; u.anchors.relation = 'tam_phuong_tu_chinh';
    const s = synthesis(); s.crossRefs = [{ palaceId: 'quan_loc', relation: 'tam_phuong_tu_chinh', citedUnits: [u.unitId] }]; good(synth(s, synthesisContext([u])));
});
test('positive: separate natal fact carries chartRef and can remain UNSOURCED', () => good(fact({ factId: 'SYN.fact', scope: 'NATAL_FACT', chartRef: chartRef(), property: 'brightness', starId: 'hoa_ky', functionPalaceId: 'phuc_duc', branchId: 12, value: 'H', factStatus: 'UNSOURCED' }, context())));

const rejectionCases = [
    ['missing primary', u => { u.binding.sources[0].role = 'condition'; }, 'MISSING_PRIMARY_LOCATOR'],
    ['bad hash', u => { u.binding.sources[0].locator.hash = 'not-a-hash'; }, 'INVALID_SOURCE_HASH'],
    ['wrong range', u => { u.binding.sources[0].locator.endLine = 2; }, 'INVALID_SOURCE_LOCATOR'],
    ['traversal', u => { u.binding.sources[0].locator.file = 'docs/knowledge/../outside'; }, 'INVALID_SOURCE_LOCATOR'],
    ['missing leaf origin', u => { delete u.condition.origin; }, 'MISSING_NODE_ORIGIN'],
    ['invalid origin', u => { u.condition.origin = 'AUTO'; }, 'SCHEMA_VIOLATION'],
    ['empty evidence', u => { u.condition.evidence = []; }, 'SCHEMA_VIOLATION'],
    ['missing evidence', u => { delete u.condition.evidence; }, 'MISSING_NODE_EVIDENCE'],
    ['unbound evidence', u => { u.condition.evidence[0].file = 'docs/knowledge/other.txt'; }, 'MISSING_NODE_EVIDENCE'],
    ['unreviewed mapping', u => { u.condition.ruleCode = 'UNREGISTERED'; }, 'UNSUPPORTED_DOMAIN_MAPPING'],
    ['P2 solo_host', u => { u.condition.op = 'solo_host'; }, 'UNKNOWN_PREDICATE'],
    ['P2 vo_chinh_dieu', u => { u.condition.op = 'vo_chinh_dieu'; }, 'UNKNOWN_PREDICATE'],
    ['P2 meets_set', u => { u.condition.op = 'meets_set'; }, 'UNKNOWN_PREDICATE'],
    ['P2 hoa_on', u => { u.condition.op = 'hoa_on'; }, 'UNKNOWN_PREDICATE'],
    ['physical palace', u => { u.anchors.palace.functionPalaceId = '10'; }, 'INVALID_PALACE_ANCHOR'],
    ['unknown star', u => { u.anchors.stars[0].starId = 'invented'; }, 'INVALID_STAR_IDENTITY'],
    ['governs is not occupies', u => { u.anchors.governs = 'quan_loc'; }, 'SCHEMA_VIOLATION'],
    ['branch inside anchor', u => { u.anchors.palace.branchId = 7; }, 'SCHEMA_VIOLATION'],
    ['duplicate star identity', u => { u.anchors.stars.push({ starId: 'tu_vi', role: 'meeting' }); }, 'INVALID_STAR_IDENTITY'],
    ['temporal unit anchor', u => { u.anchors.period = { kind: 'luu_nien', contextRef: 'SYN.period' }; }, 'SCHEMA_VIOLATION'],
    ['stored applicability', u => { u.applicability = { result: 'APPLIES' }; }, 'SCHEMA_VIOLATION'],
    ['static deterministic match', u => { u.status.deterministicMatch = 'APPLIES'; }, 'INVALID_STATUS'],
    ['collapsed approval', u => { u.status.approved = true; }, 'INVALID_STATUS'],
    ['release before fidelity', u => { u.status.editorialRelease = { state: 'RELEASED', contentDigest: u.provenance.contentDigest, releaseRef: 'SYN.release' }; }, 'INVALID_STATUS'],
    ['digest mismatch', u => { u.status.sourceFidelity = 'AI_REVIEW_PASS'; u.status.editorialRelease = { state: 'RELEASED', contentDigest: 'b'.repeat(64), releaseRef: 'SYN.release' }; }, 'INVALID_STATUS'],
    ['AI as expert', u => { u.status.traditionalValidation = { state: 'AI_REVIEW_PASS' }; }, 'INVALID_STATUS'],
    ['fabricated expert', u => { u.status.traditionalValidation = { state: 'EXPERT_REVIEWED', reviewer: 'SYN.AI', date: '2026-10-25', scope: 'SYN', recordRef: 'SYN.report' }; }, 'UNSUPPORTED_DOMAIN_MAPPING'],
    ['authentication asserted', u => { u.status.sourceAuthentication = 'VERIFIED'; }, 'INVALID_STATUS'],
    ['rights asserted', u => { u.status.rights = 'CLEARED'; }, 'INVALID_STATUS'],
    ['numeric score', u => { u.statement.score = 9; }, 'FORBIDDEN_NUMERIC_SCORING'],
    ['numeric weight', u => { u.statement.weight = 0.8; }, 'FORBIDDEN_NUMERIC_SCORING'],
    ['research confidence', u => { u.confidence = 'HIGH'; }, 'FORBIDDEN_NUMERIC_SCORING'],
    ['percentage strength', u => { u.statement.sourceStrength.gloss = '80%'; }, 'FORBIDDEN_NUMERIC_SCORING'],
    ['non-atomic domain', u => { u.statement.domains = ['STATUS_AND_WEALTH_GRADE']; }, 'SCHEMA_VIOLATION'],
    ['same witness family claimed independent', u => { u.binding.witnessIndependence = 'INDEPENDENT'; }, 'INVALID_WITNESS_INDEPENDENCE'],
    ['unknown relation', u => { u.relations = [{ type: 'contradicts', targetUnitId: 'SYN.missing', decisionRef: 'SYN.relation' }]; }, 'INVALID_RELATION_REFERENCE'],
    ['unknown source identity', u => { u.binding.sources[0].sourceId = 'SYN.unknown'; }, 'INVALID_SOURCE_IDENTITY']
];
for (const [name, mutate, code] of rejectionCases) test(`rejection: ${name}`, () => { const u = placement(); mutate(u); bad(unit(u, context()), code); });

test('rejection: operator evidence/origin is mandatory and errors identify its node path', () => {
    const u = placement(); u.condition = { op: 'and', items: [node()] }; const result = unit(u, context()); bad(result, 'MISSING_NODE_ORIGIN'); assert.ok(result.errors.some(e => e.path === '/condition/origin'));
});
test('rejection: node and depth budgets follow the existing condition contract', () => {
    const u = placement(); let n = node(); for (let i = 0; i < 9; i++) n = { op: 'not', item: n, origin: 'SOURCE_STATED', ruleCode: 'NOT', evidence: [locator()] }; u.condition = n; bad(unit(u, context()), 'TREE_LIMIT');
});
test('rejection: integrity mismatch, absent files, fake final empty line and malformed materials', () => {
    bad(integrity(placement(), material('changed\n')), 'INVALID_SOURCE_HASH'); bad(unit(placement(), { ...context(), materials: material('changed\n') }), 'INVALID_SOURCE_HASH');
    bad(integrity(placement(), []), 'SOURCE_MATERIAL_UNAVAILABLE');
    const u = placement(); for (const l of [u.binding.sources[0].locator, u.condition.evidence[0]]) { l.startLine = 2; l.endLine = 2; } bad(integrity(u, material('abc\n')), 'INVALID_SOURCE_LOCATOR');
    bad(integrity(placement(), [{ file: FILE, text: 'abc', extra: true }]), 'INVALID_DATA');
});
test('rejection: hostile objects never execute getters, Proxy traps or toJSON', () => {
    let calls = 0; const proxy = new Proxy({}, { get() { calls++; throw Error('trap'); }, ownKeys() { calls++; throw Error('trap'); } });
    const getter = placement(); Object.defineProperty(getter, 'scope', { enumerable: true, get() { calls++; throw Error('getter'); } });
    const cycle = placement(); cycle.condition = cycle;
    for (const value of [proxy, getter, cycle, Object.assign(placement(), { toJSON() { calls++; } }), JSON.parse('{"__proto__":{}}'), { ...placement(), relations: Array(2) }, Infinity]) bad(unit(value, context()), 'INVALID_DATA');
    bad(unit(placement(), proxy), 'INVALID_REGISTRY'); assert.equal(calls, 0);
});
test('rejection: synthesis cannot use missing units, invert polarity, omit adverse/gap states or borrow across palaces implicitly', () => {
    for (const mutate of [s => { s.sections[0].citedUnits = ['SYN.missing']; }, s => { s.sections[0].kind = 'unfavourable'; }, s => { s.crossRefs = [{ palaceId: 'quan_loc', relation: 'xung_chieu', citedUnits: ['SYN.placement'] }]; }]) { const s = synthesis(); mutate(s); bad(synth(s, synthesisContext()), 'INVALID_SYNTHESIS_REFERENCE'); }
    const adverse = placement(); adverse.unitId = 'SYN.adverse'; adverse.statement.valence = 'UNFAVOURABLE'; bad(synth(synthesis(), synthesisContext([placement(), adverse])), 'INVALID_SYNTHESIS_REFERENCE');
    const c = synthesisContext(); c.applicability[0].result = 'CONTESTED'; bad(synth(synthesis(), c), 'INVALID_SYNTHESIS_REFERENCE');
    c.applicability[0].result = 'UNRESOLVED'; bad(synth(synthesis(), c), 'INVALID_SYNTHESIS_REFERENCE');
    const other = placement(); other.anchors.palace.functionPalaceId = 'quan_loc'; bad(synth(synthesis(), synthesisContext([other])), 'INVALID_SYNTHESIS_REFERENCE');
});
test('rejection: empty evidence sections, numeric synthesis and overall verdict with NONE', () => {
    for (const patch of [{ overallVerdict: 'SYN favourable' }, { score: null }, { weights: [] }]) { const s = { ...synthesis(), ...patch }; assert.equal(synth(s, synthesisContext()).valid, false); }
    const s = synthesis(); s.sections[0].citedUnits = []; assert.equal(synth(s, synthesisContext()).valid, false);
});
test('rejection: general knowledge cannot be promoted to a placement conclusion', () => { const u = identity(), s = synthesis(); s.sections[0].citedUnits = [u.unitId]; bad(synth(s, synthesisContext([u])), 'INVALID_SYNTHESIS_REFERENCE'); });
test('rejection: natal/temporal contexts and source methods do not silently default', () => {
    const s = synthesis(); s.anchor.period = { kind: 'luu_nien', contextRef: 'SYN.period' }; bad(synth(s, synthesisContext()), 'INVALID_PALACE_ANCHOR');
    s.scope = 'TEMPORAL'; bad(synth(s, synthesisContext()), 'UNSUPPORTED_DOMAIN_MAPPING');
    delete s.anchor.period; s.scope = 'PALACE_SYNTHESIS'; s.method.methodId = 'SYN.unchosen'; bad(synth(s, synthesisContext()), 'UNSUPPORTED_DOMAIN_MAPPING');
});
test('rejection: per-chart applicability must match the synthesis chartRef', () => { const c = synthesisContext(); c.applicability[0].chartRef.hourBranch = 8; bad(synth(synthesis(), c), 'INVALID_SYNTHESIS_REFERENCE'); });
test('rejection: NATAL_FACT and synthesis cannot be forced into an InterpretationUnit', () => { for (const scope of ['NATAL_FACT', 'PALACE_SYNTHESIS', 'CHART_SYNTHESIS', 'TEMPORAL']) { const u = placement(); u.scope = scope; assert.equal(unit(u, context()).valid, false); } });
test('positive: deterministic ordered errors and frozen results; caller data stays unchanged', () => {
    const u = placement(), c = context(); u.statement.weight = 1; u.status.approved = true; const before = JSON.stringify({ u, c });
    const a = unit(u, c), b = unit(u, c); assert.deepEqual(a, b); assert.equal(JSON.stringify({ u, c }), before); assert.equal(Object.isFrozen(a.errors), true); assert.ok(a.errors.every(Object.isFrozen));
});
test('positive: published schemas compile independently and accept the handwritten structural fixtures', () => {
    const ajv = new Ajv({ strict: true }); for (const name of ['common', 'interpretation-unit', 'synthesis', 'natal-fact']) ajv.addSchema(JSON.parse(readFileSync(new URL(`../src/knowledge/semantics/interpretationV3/schemas/${name}.v1.schema.json`, import.meta.url))));
    assert.equal(ajv.validate(SCHEMA_IDS['interpretation-unit'], placement()), true); assert.equal(ajv.validate(SCHEMA_IDS.synthesis, synthesis()), true);
});
test('selected mutation sample: deleting each mandatory unit field and each node metadata field fails closed', () => {
    let rejected = 0;
    for (const key of Object.keys(placement())) { const u = placement(); delete u[key]; assert.equal(unit(u, context()).valid, false, key); rejected++; }
    for (const key of ['origin', 'ruleCode', 'evidence']) { const u = placement(); delete u.condition[key]; assert.equal(unit(u, context()).valid, false, key); rejected++; }
    assert.equal(rejected, 14); // 11 normative IU fields + 3 explicit node metadata fields; selected sample, not completeness.
});

test('positive V3-R001: reviewed alternative text is not restricted to an identifier', () => {
    const u = placement(), c = context();
    u.disputes = [{ disputeId: 'SYN.dispute', kind: 'CODING', state: 'DECIDED_BY_RESEARCH_AI', topic: 'SYN topic',
        alternatives: ['Synthetic alternative A', 'Synthetic alternative B'].map(formText => ({ formText, sourceRefs: [{ sourceId: 'SYN.source', editionId: 'SYN.edition' }] })), chosenForm: 'Synthetic alternative A', decisionRef: 'SYN.decision' }];
    c.decisions = [{ decisionRef: 'SYN.decision', actorType: 'RESEARCH_AI', chosenForm: 'Synthetic alternative A' }];
    good(unit(u, c));
});
test('rejection V3-R002: packet provenance traversal and empty segments', () => {
    for (const path of ['docs/knowledge/../../outside', 'docs/knowledge//packet', 'docs/knowledge/./packet']) { const u = placement(); u.provenance.packetRef = path; bad(unit(u, context()), 'INVALID_SOURCE_LOCATOR'); }
});
test('rejection V3-R003: unrelated counter-evidence cannot launder same-family corroboration', () => {
    const u = placement(); u.binding.sources.push({ ...structuredClone(u.binding.sources[0]), role: 'corroborating' }, { ...structuredClone(u.binding.sources[0]), sourceId: 'SYN.other', witnessFamily: 'SYN.other-family', role: 'counter' });
    u.binding.witnessIndependence = 'INDEPENDENT'; bad(unit(u, context()), 'INVALID_WITNESS_INDEPENDENCE');
});
test('rejection: synthesis calculation profile identities must be registered', () => { const s = synthesis(); s.chartRef.schoolId = 'SYN.missing'; const c = synthesisContext(); c.applicability[0].chartRef.schoolId = 'SYN.missing'; bad(synth(s, c), 'INVALID_SCHOOL_PROFILE'); });
test('rejection: a natal position needs canonical identity and coherent branch coordinates', () => {
    const f = { factId: 'SYN.position', scope: 'NATAL_FACT', chartRef: chartRef(), property: 'star_position', starId: 'tu_vi', functionPalaceId: 'menh', branchId: 10, value: 10, factStatus: 'CALCULATED' };
    good(fact(f, context())); delete f.starId; assert.equal(fact(f, context()).valid, false); f.starId = 'tu_vi'; f.value = 3; bad(fact(f, context()), 'INVALID_PALACE_ANCHOR');
});
test('positive: every supported legacy predicate retains its documented operand grammar', () => {
    const leaves = [
        { op: 'star_present', target: 'menh', starId: 'tu_vi' }, { op: 'star_absent', target: 'menh', starId: 'thien_phu' },
        { op: 'branch', target: 'menh', branchIds: [1, 7] }, { op: 'host_stars', target: 'menh', stars: [], mode: 'exact' },
        { op: 'birth_stem', stems: ['Quý'] }, { op: 'native_sex', sex: 'female' }, { op: 'nhi_hop', target: 'menh', starId: 'tu_vi' },
        ...['same_palace', 'opposite', 'tam_hop', 'tam_phuong_tu_chinh', 'flank_split'].map(op => ({ op, target: 'menh', starIds: ['tu_vi', 'thien_phu'] }))
    ];
    for (const leaf of leaves) {
        const u = placement(), c = context(); c.nodeOrigins.push({ ruleCode: 'SYN.leaf', origin: 'SOURCE_STATED' });
        u.condition = { ...leaf, origin: 'SOURCE_STATED', ruleCode: 'SYN.leaf', evidence: [locator()] }; good(unit(u, c));
    }
    const u = placement(); u.condition = { op: 'tu_hoa', target: 'menh', star: 'tu_vi', hoa: 'hoa_khoa', origin: 'SCHOOL_RULE', ruleCode: 'SYN.school-rule', decisionRef: 'SYN.D1', schoolRef: { schoolId: 'SYN.school', profileId: 'SYN.table' }, evidence: [locator()] }; good(unit(u, context()));
    u.condition = { op: 'or', items: [node(), node({ starId: 'thien_phu' })], origin: 'SOURCE_STATED', ruleCode: 'OR', evidence: [locator()] }; good(unit(u, context()));
});
test('positive: temporal metadata requires a separate explicit period context and never calculates a period', () => {
    const s = synthesis(), c = synthesisContext(); s.scope = 'TEMPORAL'; s.anchor.period = { kind: 'luu_nien', contextRef: 'SYN.period' };
    c.units[0].statement.timing = 'PERIOD_BOUND';
    c.temporalContexts.push({ kind: 'luu_nien', contextRef: 'SYN.period', schoolId: s.chartRef.schoolId }); good(synth(s, c));
});
test('rejection: unregistered alternatives, ambiguous registries and unknown supplied result identities', () => {
    const u = placement(); u.condition = { op: 'unresolved', origin: 'PROJECT_CONVENTION', ruleCode: 'SYN.convention', evidence: [locator()], decisionRef: 'SYN.D2', alternativeRefs: ['SYN.invented'], operand: { operand: 'named_set', reasonCode: 'CONVENTION_OPEN', blocker: 'SYN.pending' } }; bad(unit(u, context()), 'UNSUPPORTED_DOMAIN_MAPPING');
    const c = context(); c.sources.push({ ...c.sources[0] }); bad(unit(placement(), c), 'INVALID_REGISTRY');
    const sc = synthesisContext(); sc.applicability.push({ unitId: 'SYN.unknown', result: 'APPLIES', chartRef: chartRef() }); bad(synth(synthesis(), sc), 'INVALID_SYNTHESIS_REFERENCE');
});
test('rejection: open disputes cannot assert a choice, and decided disputes cannot invent authority', () => {
    const u = placement(); u.disputes = [{ disputeId: 'SYN.dispute', kind: 'SOURCE_CONFLICT', state: 'OPEN', topic: 'SYN topic', alternatives: ['A', 'B'].map(formText => ({ formText, sourceRefs: [{ sourceId: 'SYN.source', editionId: 'SYN.edition' }] })), chosenForm: 'A' }]; bad(unit(u, context()), 'INVALID_DISPUTE');
    u.disputes[0].state = 'DECIDED_BY_OWNER'; u.disputes[0].decisionRef = 'SYN.missing'; bad(unit(u, context()), 'INVALID_DISPUTE');
});
test('rejection: total text and property-key budgets bound error construction', () => {
    bad(unit({ ...placement(), ['x'.repeat(257)]: true }, context()), 'INVALID_DATA');
    const c = context(); c.units = Array.from({ length: 100 }, () => ({ text: 'x'.repeat(24000) })); bad(unit(placement(), c), 'INVALID_REGISTRY');
});
test('rejection V3-R004: an explicit period anchor never promotes a natal reading into temporal evidence', () => {
    const s = synthesis(), c = synthesisContext(); s.scope = 'TEMPORAL'; s.anchor.period = { kind: 'luu_nien', contextRef: 'SYN.period' };
    c.temporalContexts.push({ kind: 'luu_nien', contextRef: 'SYN.period', schoolId: s.chartRef.schoolId }); bad(synth(s, c), 'INVALID_SYNTHESIS_REFERENCE');
});
test('positive V3-R004: natal units can remain labeled context in a temporal dossier', () => {
    const s = synthesis(), c = synthesisContext(); s.scope = 'TEMPORAL'; s.anchor.period = { kind: 'luu_nien', contextRef: 'SYN.period' }; s.sections[0].kind = 'context';
    c.temporalContexts.push({ kind: 'luu_nien', contextRef: 'SYN.period', schoolId: s.chartRef.schoolId }); good(synth(s, c));
});
