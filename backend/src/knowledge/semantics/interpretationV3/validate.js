// V3 P1 data validation only. Never evaluates a chart, authenticates a source, or grants publication.
import Ajv from 'ajv';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { getStarById } from '../../../engine/starCatalog.js';
import { validateInternalCondition, LIMITS } from '../../conditional/contract.js';
import { snapshotData } from '../plainSnapshot.js';
import { reviewedUnitChecks } from './reviewedV2.js';

export const SCHEMA_VERSION = 'b3.interpretation-v3/1';
const names = ['common', 'interpretation-unit', 'synthesis', 'natal-fact'];
const schemas = names.map(name => JSON.parse(readFileSync(new URL(`./schemas/${name}.v1.schema.json`, import.meta.url), 'utf8')));
export const REVIEWED_SCHEMA_VERSION = 'b3.interpretation-v3/2';
const reviewedSchemas = ['common', 'interpretation-unit'].map(name => JSON.parse(readFileSync(new URL(`./schemas/${name}.v2.schema.json`, import.meta.url), 'utf8')));
const ajv = new Ajv({ strict: true, allErrors: true, ownProperties: true });
[...schemas, ...reviewedSchemas].forEach(s => ajv.addSchema(s));
const compiled = Object.fromEntries(names.slice(1).map((name, i) => [name, ajv.getSchema(schemas[i + 1].$id)]));
compiled['interpretation-unit-v2'] = ajv.getSchema(reviewedSchemas[1].$id);
export const REVIEWED_SCHEMA_IDS = Object.freeze(Object.fromEntries(['common', 'interpretation-unit'].map((name, i) => [name, reviewedSchemas[i].$id])));
export const SCHEMA_IDS = Object.freeze(Object.fromEntries(names.map((name, i) => [name, schemas[i].$id])));
const LIMIT = Object.freeze({ nodes: 65536, depth: 32, keys: 1024, string: 24000 });
const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const banned = /^(?:score|evidencescore|weight|weights|points|rank|ranking|probability|confidence|strength|percentage|percent|ratio)$/i;
const ptr = s => String(s).replaceAll('~', '~0').replaceAll('/', '~1');
const keyOf = s => `${s.sourceId}|${s.editionId}`;
const error = (path, code, message) => ({ path: path || '/', code, message });
const finish = errors => {
    const unique = [...new Map(errors.map(e => [`${e.path}|${e.code}|${e.message}`, e])).values()];
    unique.sort((a, b) => { const x = `${a.path}|${a.code}|${a.message}`, y = `${b.path}|${b.code}|${b.message}`; return x < y ? -1 : x > y ? 1 : 0; });
    const bounded = unique.slice(0, 255);
    if (unique.length > 255) bounded.push(error('/', 'VALIDATION_ERROR_LIMIT', 'Additional errors omitted.'));
    return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(bounded.map(Object.freeze)) });
};
const safe = (value, reviewed = false) => {
    const snap = snapshotData(value, reviewed ? { ...LIMIT, depth: 48 } : LIMIT);
    if (!snap.ok) return snap;
    let size = 0;
    const visit = v => {
        if (typeof v === 'string') size += v.length;
        if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
            if (k.length > 256) throw Error('key_limit');
            size += k.length; if (size > (2 << 20)) throw Error('text_limit'); visit(x);
        }
        if (size > (2 << 20)) throw Error('text_limit');
    };
    try { visit(snap.value); return snap; } catch { return { ok: false }; }
};
function scoring(value, path, errors, reviewed = false) {
    // Exact schema-constrained provenance slots retain research values; never executable strength.
    if (reviewed && ['/provenance/researchConfidence', '/provenance/evidenceExplicitness'].includes(path)) return;
    if (typeof value === 'string' && /^\s*\d+(?:\.\d+)?\s*(?:%|[:/]\s*\d+)\s*$/.test(value)) errors.push(error(path, 'FORBIDDEN_NUMERIC_SCORING', 'Numeric percentages and strength ratios are forbidden.'));
    if (!value || typeof value !== 'object') return;
    for (const [k, v] of Object.entries(value)) {
        const at = `${path}/${ptr(k)}`;
        if (banned.test(k.replaceAll('_', '').replaceAll('-', ''))) errors.push(error(at, 'FORBIDDEN_NUMERIC_SCORING', 'Evaluative scoring fields are forbidden.'));
        scoring(v, at, errors, reviewed);
    }
}
function shape(kind, value, errors) {
    const valid = compiled[kind](value);
    if (valid) return true;
    for (const e of compiled[kind].errors) {
        const field = e.params.missingProperty ?? e.params.additionalProperty;
        const at = `${e.instancePath}${field ? `/${ptr(field)}` : ''}`;
        let code = 'SCHEMA_VIOLATION';
        if (e.keyword === 'required' && field === 'origin') code = 'MISSING_NODE_ORIGIN';
        if (e.keyword === 'required' && field === 'evidence') code = 'MISSING_NODE_EVIDENCE';
        if (/\/op$/.test(at)) code = 'UNKNOWN_PREDICATE';
        if (/functionPalaceId|\/target$|\/palaceId$/.test(at)) code = 'INVALID_PALACE_ANCHOR';
        if (/\/starId$/.test(at)) code = 'INVALID_STAR_IDENTITY';
        if (at.startsWith('/status')) code = 'INVALID_STATUS';
        if (at.endsWith('/hash')) code = 'INVALID_SOURCE_HASH';
        errors.push(error(at, code, e.message || 'Invalid contract shape.'));
    }
    return false;
}
function begin(kind, value) {
    let snap = safe(value, kind === 'interpretation-unit');
    const reviewed = kind === 'interpretation-unit' && snap.ok && snap.value?.schemaVersion === REVIEWED_SCHEMA_VERSION;
    if (!reviewed && kind === 'interpretation-unit') snap = safe(value);
    const errors = [];
    if (!snap.ok) return { errors: [error('/', 'INVALID_DATA', 'Expected bounded plain JSON data; no accessors, proxies, cycles or unsafe keys.')], value: null, shaped: false };
    scoring(snap.value, '', errors, reviewed);
    return { errors, value: snap.value, shaped: shape(reviewed ? 'interpretation-unit-v2' : kind, snap.value, errors) };
}
function contextOf(input, errors) {
    const snap = safe(input);
    const keys = ['sources', 'schools', 'schoolProfiles', 'engines', 'nodeOrigins', 'unitIds', 'relations', 'decisions', 'units', 'applicability', 'temporalContexts', 'materials'];
    if (!snap.ok || !snap.value || Array.isArray(snap.value) || typeof snap.value !== 'object' || Object.keys(snap.value).some(k => !keys.includes(k))
        || Object.values(snap.value).some(v => !Array.isArray(v))) {
        errors.push(error('/context', 'INVALID_REGISTRY', 'Context must contain only documented bounded registry arrays.')); return null;
    }
    // Registries are caller-supplied reviewed data, not inferred from prose or legacy flags.
    const c = Object.fromEntries(keys.map(k => [k, snap.value[k] || []]));
    if (!Object.hasOwn(snap.value, 'materials')) delete c.materials;
    const specifications = {
        sources: ['sourceId', 'editionId', 'witnessFamily'], schools: ['schoolId', 'schoolStatus'], schoolProfiles: ['schoolId', 'profileId'], engines: ['engineVersion', 'calendarConvention'],
        nodeOrigins: ['ruleCode', 'origin'], relations: ['fromUnitId', 'type', 'targetUnitId', 'decisionRef'],
        decisions: ['decisionRef', 'actorType', 'chosenForm'], temporalContexts: ['contextRef', 'kind', 'schoolId']
    };
    for (const [key, required] of Object.entries(specifications)) for (const [i, r] of c[key].entries()) {
        const optional = key === 'nodeOrigins' ? ['decisionRef', 'alternativeRefs'] : [];
        if (!r || typeof r !== 'object' || Array.isArray(r) || Object.keys(r).some(k => ![...required, ...optional].includes(k))
            || !required.every(k => typeof r[k] === 'string' && (['ruleCode', 'chosenForm'].includes(k) ? r[k].trim().length > 0 && r[k].length <= (k === 'ruleCode' ? 256 : 4096) : k === 'calendarConvention' ? r[k] === 'b3-vietnamese-utc7/v1' : ID.test(r[k])))
            || (Object.hasOwn(r, 'decisionRef') && !ID.test(r.decisionRef))
            || (Object.hasOwn(r, 'alternativeRefs') && (!Array.isArray(r.alternativeRefs) || r.alternativeRefs.length > 16 || !r.alternativeRefs.every(v => typeof v === 'string' && ID.test(v)) || new Set(r.alternativeRefs).size !== r.alternativeRefs.length))) {
            errors.push(error(`/context/${key}/${i}`, 'INVALID_REGISTRY', 'Malformed registry record.'));
        }
    }
    if (!c.unitIds.every(v => typeof v === 'string' && ID.test(v))) errors.push(error('/context/unitIds', 'INVALID_REGISTRY', 'Expected unit identifiers.'));
    if (errors.some(e => e.code === 'INVALID_REGISTRY')) return null;
    for (const [key, identity] of [['sources', keyOf], ['schools', r => r.schoolId], ['schoolProfiles', r => `${r.schoolId}|${r.profileId}`], ['engines', r => r.engineVersion], ['nodeOrigins', r => r.ruleCode], ['decisions', r => r.decisionRef], ['temporalContexts', r => r.contextRef]]) {
        const ids = c[key].map(identity);
        if (new Set(ids).size !== ids.length) errors.push(error(`/context/${key}`, 'INVALID_REGISTRY', 'Ambiguous duplicate registry identity.'));
    }
    return errors.some(e => e.code === 'INVALID_REGISTRY') ? null : c;
}
function chartReference(ref, c, errors) {
    if (!c.engines.some(e => e.engineVersion === ref.engineVersion && e.calendarConvention === ref.calendarConvention)) errors.push(error('/chartRef/engineVersion', 'INVALID_REGISTRY', 'Unknown calculation engine/calendar identity.'));
    if (!c.schools.some(s => s.schoolId === ref.schoolId && s.schoolStatus === 'CALCULATING')) errors.push(error('/chartRef/schoolId', 'INVALID_SCHOOL_PROFILE', 'Computed chart context requires an explicit calculating school.'));
    for (const [key, id] of [['tuHoaTable', ref.tuHoaTable], ['brightnessProfile', ref.brightnessProfile]]) if (id !== null && !c.schoolProfiles.some(p => p.schoolId === ref.schoolId && p.profileId === id)) errors.push(error(`/chartRef/${key}`, 'INVALID_SCHOOL_PROFILE', 'Unknown school-specific calculation profile.'));
}
function locator(l, at, errors) {
    if (l.file.split('/').some(p => ['', '.', '..'].includes(p)) || l.endLine < l.startLine || l.endLine - l.startLine > 255
        || (l.hashMethod === 'LF_LINE_SHA256' && l.endLine !== l.startLine)) errors.push(error(at, 'INVALID_SOURCE_LOCATOR', 'Unsafe path or inconsistent bounded line range/hash method.'));
}
function starsIn(anchor, at, errors) {
    const ids = anchor.stars.map(s => s.starId);
    if (new Set(ids).size !== ids.length) errors.push(error(`${at}/stars`, 'INVALID_STAR_IDENTITY', 'Duplicate star identity.'));
    anchor.stars.forEach((s, i) => { if (!getStarById(s.starId) || getStarById(s.starId).category === 'marker') errors.push(error(`${at}/stars/${i}/starId`, 'INVALID_STAR_IDENTITY', 'Expected a canonical catalog star identity.')); });
}
function tree(node, at, binding, context, errors, state = { nodes: 0 }, depth = 1) {
    if (node === null) return;
    if (++state.nodes > LIMITS.nodes || depth > LIMITS.depth) { errors.push(error(at, 'TREE_LIMIT', 'Condition tree exceeds existing node/depth bounds.')); return; }
    node.evidence.forEach((l, i) => {
        locator(l, `${at}/evidence/${i}`, errors);
        if (!binding.sources.some(s => s.locator.file === l.file && s.locator.startLine <= l.startLine && s.locator.endLine >= l.endLine)) errors.push(error(`${at}/evidence/${i}`, 'MISSING_NODE_EVIDENCE', 'Node evidence is outside the bound source ranges.'));
    });
    const registered = context.nodeOrigins.find(r => r.ruleCode === node.ruleCode);
    if (!registered || registered.origin !== node.origin) errors.push(error(`${at}/origin`, 'UNSUPPORTED_DOMAIN_MAPPING', 'Node origin must match an explicit reviewed rule-code record; R-P1-1 supplies real mappings.'));
    if (node.decisionRef && node.decisionRef !== registered?.decisionRef) errors.push(error(`${at}/decisionRef`, 'UNSUPPORTED_DOMAIN_MAPPING', 'An asserted decision must match the registered node decision.'));
    if (node.origin !== 'SOURCE_STATED' && (!node.decisionRef || registered?.decisionRef !== node.decisionRef)) errors.push(error(`${at}/decisionRef`, 'UNSUPPORTED_DOMAIN_MAPPING', 'Non-source origin needs its matching reviewed decision reference.'));
    if (node.origin === 'PROJECT_CONVENTION' && !Object.hasOwn(node, 'alternativeRefs')) errors.push(error(`${at}/alternativeRefs`, 'UNSUPPORTED_DOMAIN_MAPPING', 'Record explicit alternative references, including an empty list when none is established.'));
    if (node.origin === 'PROJECT_CONVENTION' && (!Array.isArray(registered?.alternativeRefs) || !node.alternativeRefs || [...node.alternativeRefs].sort().join('|') !== [...registered.alternativeRefs].sort().join('|'))) errors.push(error(`${at}/alternativeRefs`, 'UNSUPPORTED_DOMAIN_MAPPING', 'Alternatives must match the explicit reviewed node record; no heuristic alternatives.'));
    if (['SCHOOL_RULE'].includes(node.origin) || ['brightness', 'tu_hoa'].includes(node.op)) {
        if (!node.schoolRef || node.schoolRef.schoolId !== binding.school.schoolId || !context.schoolProfiles.some(p => p.schoolId === node.schoolRef.schoolId && p.profileId === node.schoolRef.profileId)) errors.push(error(`${at}/schoolRef`, 'INVALID_SCHOOL_PROFILE', 'School-dependent operand requires its explicit registered profile.'));
    }
    if (node.items) node.items.forEach((n, i) => tree(n, `${at}/items/${i}`, binding, context, errors, state, depth + 1));
    else if (node.item) tree(node.item, `${at}/item`, binding, context, errors, state, depth + 1);
    else if (node.op === 'host_stars') {
        if ((node.mode === 'includes' && node.stars.length === 0) || node.stars.some(id => getStarById(id)?.category !== 'chinh_tinh')) errors.push(error(at, 'INVALID_STAR_IDENTITY', 'host_stars uses canonical main stars; includes is nonempty.'));
    } else if (['brightness', 'tu_hoa'].includes(node.op)) {
        if (!getStarById(node.star) || getStarById(node.star).category === 'marker') errors.push(error(`${at}/star`, 'INVALID_STAR_IDENTITY', 'Expected catalog star identity.'));
    } else if (node.op !== 'unresolved' && !['native_sex', 'birth_stem'].includes(node.op)) {
        for (const id of node.starIds ?? [node.starId].filter(Boolean)) if (!getStarById(id) || getStarById(id).category === 'marker') errors.push(error(at, 'INVALID_STAR_IDENTITY', 'Unknown or non-star predicate identity.'));
        const plain = Object.fromEntries(Object.entries(node).filter(([k]) => !['origin', 'ruleCode', 'evidence', 'decisionRef', 'schoolRef', 'alternativeRefs'].includes(k)));
        const checked = validateInternalCondition({ schemaVersion: 'b3.internal-condition/1', conditionId: 'v3-structural-leaf', profile: { sourceId: 'v3', editionId: 'v1', schoolId: null }, evidenceRefs: [], expression: plain });
        if (!checked.ok || checked.unsupported.length) errors.push(error(at, 'INVALID_CONDITION', 'Leaf violates the existing structural predicate contract.'));
    }
}
function unitChecks(u, c, errors, reviewed = false) {
    if (u.provenance.packetRef.split('/').some(p => ['', '.', '..'].includes(p))) errors.push(error('/provenance/packetRef', 'INVALID_SOURCE_LOCATOR', 'Packet provenance must remain a safe relative knowledge path.'));
    starsIn(u.anchors, '/anchors', errors);
    if (u.scope === 'STAR_IDENTITY') {
        if (u.anchors.stars.length !== 1 || Object.hasOwn(u.anchors, 'palace') || Object.hasOwn(u.anchors, 'relation') || u.condition !== null || u.exclusion !== null) errors.push(error('/anchors', 'INVALID_PALACE_ANCHOR', 'Identity units have one star and no chart-placement operands.'));
    } else {
        if (!u.anchors.palace || u.condition === null) errors.push(error('/anchors', 'INVALID_PALACE_ANCHOR', 'Placed units require a function palace and an explicit condition.'));
        if (u.scope === 'STAR_PLACEMENT' && u.anchors.stars.filter(s => s.role === 'host').length !== 1) errors.push(error('/anchors/stars', 'INVALID_STAR_IDENTITY', 'A placement has exactly one host anchor.'));
        if (['STAR_INTERACTION', 'FORMATION'].includes(u.scope) && (u.anchors.stars.length < 2 || !u.anchors.relation)) errors.push(error('/anchors', 'INVALID_RELATION_REFERENCE', 'Interaction/formation requires multiple stars and an explicit relation.'));
    }
    if (!c.schools.some(s => s.schoolId === u.binding.school.schoolId && s.schoolStatus === u.binding.school.schoolStatus)) errors.push(error('/binding/school', 'INVALID_SCHOOL_PROFILE', 'Unknown or inconsistent school identity/status.'));
    if (!u.binding.sources.some(s => s.role === 'primary')) errors.push(error('/binding/sources', 'MISSING_PRIMARY_LOCATOR', 'At least one bound primary locator is required.'));
    u.binding.sources.forEach((s, i) => {
        locator(s.locator, `/binding/sources/${i}/locator`, errors);
        if (!c.sources.some(r => keyOf(r) === keyOf(s) && r.witnessFamily === s.witnessFamily)) errors.push(error(`/binding/sources/${i}`, 'INVALID_SOURCE_IDENTITY', 'Source, edition and witness family must match the explicit registry.'));
    });
    const independent = u.binding.sources.filter(s => !['restating', 'context', 'related'].includes(s.role));
    const families = new Set(independent.map(s => s.witnessFamily));
    const primaryFamilies = new Set(u.binding.sources.filter(s => s.role === 'primary').map(s => s.witnessFamily));
    const corroborating = u.binding.sources.filter(s => s.role === 'corroborating');
    if ((u.binding.witnessIndependence === 'INDEPENDENT' && families.size < 2) || (u.binding.witnessIndependence === 'SAME_FAMILY' && (families.size !== 1 || independent.length < 2))
        || (corroborating.length && (families.size < 2 || u.binding.witnessIndependence !== 'INDEPENDENT' || corroborating.some(s => primaryFamilies.has(s.witnessFamily))))) errors.push(error('/binding/witnessIndependence', 'INVALID_WITNESS_INDEPENDENCE', 'A corroborating witness must be independent of the primary family; unrelated counter-evidence cannot make it independent.'));
    if (!reviewed) {
        tree(u.condition, '/condition', u.binding, c, errors);
        tree(u.exclusion, '/exclusion', u.binding, c, errors);
    }
    const release = u.status.editorialRelease;
    if (release.state === 'RELEASED' && (u.status.sourceFidelity !== 'AI_REVIEW_PASS' || !release.releaseRef || release.contentDigest !== u.provenance.contentDigest)) errors.push(error('/status/editorialRelease', 'INVALID_STATUS', 'Released metadata requires AI fidelity pass, matching digest and existing release reference; validation grants nothing.'));
    if (release.state === 'WITHHELD' && (Object.hasOwn(release, 'releaseRef') || Object.hasOwn(release, 'contentDigest'))) errors.push(error('/status/editorialRelease', 'INVALID_STATUS', 'Withheld metadata cannot carry an asserted release grant.'));
    if (u.status.traditionalValidation !== 'NONE') errors.push(error('/status/traditionalValidation', 'UNSUPPORTED_DOMAIN_MAPPING', 'Human expert attestations require a separately reviewed verification adapter; P1 never fabricates one.'));
    if (reviewed) return; // Reviewed trees, relations and dispute references are checked by reviewedUnitChecks.
    u.relations.forEach((r, i) => {
        if (r.targetUnitId === u.unitId || !c.unitIds.includes(r.targetUnitId) || !c.relations.some(x => x.fromUnitId === u.unitId && x.type === r.type && x.targetUnitId === r.targetUnitId && x.decisionRef === r.decisionRef)) errors.push(error(`/relations/${i}`, 'INVALID_RELATION_REFERENCE', 'Relation must name another known unit and match an explicit reviewed relation record (R-P1-2).'));
    });
    const disputeIds = u.disputes.map(d => d.disputeId);
    if (new Set(disputeIds).size !== disputeIds.length) errors.push(error('/disputes', 'INVALID_DISPUTE', 'Duplicate dispute identity.'));
    u.disputes.forEach((d, i) => {
        const at = `/disputes/${i}`;
        d.alternatives.forEach((a, j) => {
            if (a.unitId && ![u.unitId, ...c.unitIds].includes(a.unitId)) errors.push(error(`${at}/alternatives/${j}`, 'INVALID_RELATION_REFERENCE', 'Unknown alternative unit.'));
            if (a.sourceRefs.some(r => !u.binding.sources.some(s => keyOf(s) === keyOf(r)))) errors.push(error(`${at}/alternatives/${j}/sourceRefs`, 'INVALID_SOURCE_IDENTITY', 'Alternative must cite bound sources.'));
        });
        if (d.state === 'OPEN') {
            if (Object.hasOwn(d, 'chosenForm') || Object.hasOwn(d, 'decisionRef')) errors.push(error(at, 'INVALID_DISPUTE', 'An open dispute has no chosen form or asserted decision.'));
        } else if (!d.chosenForm || !d.decisionRef || !d.alternatives.some(a => (a.unitId ?? a.formText) === d.chosenForm)
            || !c.decisions.some(r => r.decisionRef === d.decisionRef && r.actorType === (d.state === 'DECIDED_BY_OWNER' ? 'OWNER' : 'RESEARCH_AI') && r.chosenForm === d.chosenForm)) errors.push(error(at, 'INVALID_DISPUTE', 'Decided disputes need a matching explicit decision and one recorded alternative.'));
    });
}

export function validateInterpretationUnit(input, context = {}) {
    const b = begin('interpretation-unit', input);
    const reviewed = b.value?.schemaVersion === REVIEWED_SCHEMA_VERSION;
    let registry = context, packet;
    if (reviewed) {
        const snap = safe(context, true);
        if (!snap.ok || !snap.value || typeof snap.value !== 'object' || Array.isArray(snap.value)) {
            b.errors.push(error('/context', 'INVALID_REGISTRY', 'Expected bounded plain reviewed registry data.'));
            return finish(b.errors);
        }
        ({ reviewedPacket: packet, ...registry } = snap.value);
    }
    const c = contextOf(registry, b.errors);
    if (b.shaped && c) {
        unitChecks(b.value, c, b.errors, reviewed);
        if (reviewed) {
            try { reviewedUnitChecks(b.value, packet, b.errors); }
            catch { b.errors.push(error('/context/reviewedPacket', 'INVALID_REGISTRY', 'Malformed reviewed registry data.')); }
        }
        if (Object.hasOwn(c, 'materials')) b.errors.push(...validateSourceIntegrity(b.value, c.materials).errors);
    }
    return finish(b.errors);
}

/** Explicit additive entry point; does not reinterpret an unversioned V1 unit. */
export function validateInterpretationUnitV2(input, context = {}) {
    const snap = safe(input, true);
    if (!snap.ok || snap.value?.schemaVersion !== REVIEWED_SCHEMA_VERSION) return finish([error('/schemaVersion', 'SCHEMA_VIOLATION', 'Expected the reviewed /2 schema version.')]);
    return validateInterpretationUnit(snap.value, context);
}

/** Pure integrity check over caller-supplied local file TEXT. File hashes never authenticate a source. */
export function validateSourceIntegrity(input, materials) {
    const b = begin('interpretation-unit', input);
    if (!b.shaped) return finish(b.errors);
    const snap = snapshotData(materials, { nodes: 128, depth: 3, keys: 32, string: 1 << 20 });
    if (!snap.ok || !Array.isArray(snap.value) || snap.value.some(m => !m || typeof m !== 'object' || Object.keys(m).sort().join(',') !== 'file,text' || typeof m.file !== 'string' || m.file.length > 512 || typeof m.text !== 'string') || snap.value.reduce((n, m) => n + m.text.length, 0) > (4 << 20)
        || new Set(snap.value.map(m => m.file)).size !== snap.value.length) return finish([error('/materials', 'INVALID_DATA', 'Expected unique bounded local file/text pairs (4 MiB total).')]);
    const files = new Map(snap.value.map(m => [m.file, m.text.replace(/\r\n/g, '\n').split('\n')]));
    const check = (l, at) => {
        locator(l, at, b.errors);
        if (b.errors.some(e => e.path === at)) return;
        const lines = files.get(l.file);
        if (!lines) { b.errors.push(error(at, 'SOURCE_MATERIAL_UNAVAILABLE', 'Source material must be supplied for every locator.')); return; }
        const logicalLength = lines.at(-1) === '' ? lines.length - 1 : lines.length;
        if (l.endLine > logicalLength) { b.errors.push(error(at, 'INVALID_SOURCE_LOCATOR', 'Source line range does not exist.')); return; }
        const selected = lines.slice(l.startLine - 1, l.endLine).join('\n');
        // Existing project conventions: LINE includes terminal LF; SPAN does not.
        const hash = createHash('sha256').update(selected + (l.hashMethod === 'LF_LINE_SHA256' ? '\n' : '')).digest('hex');
        if (hash !== l.hash) b.errors.push(error(at, 'INVALID_SOURCE_HASH', 'Source text does not match the bound LF hash.'));
    };
    b.value.binding.sources.forEach((s, i) => check(s.locator, `/binding/sources/${i}/locator`));
    const visit = (n, at) => { if (!n) return; n.evidence.forEach((l, i) => check(l, `${at}/evidence/${i}`)); n.items?.forEach((x, i) => visit(x, `${at}/items/${i}`)); if (n.item) visit(n.item, `${at}/item`); };
    visit(b.value.condition, '/condition'); visit(b.value.exclusion, '/exclusion');
    return finish(b.errors);
}

export function validateSynthesis(input, context = {}) {
    const b = begin('synthesis', input), c = contextOf(context, b.errors);
    if (!b.shaped || !c) return finish(b.errors);
    const s = b.value, units = new Map();
    chartReference(s.chartRef, c, b.errors);
    for (const [i, u] of c.units.entries()) {
        const result = validateInterpretationUnit(u, { ...c, unitIds: c.units.map(x => x?.unitId) });
        if (!result.valid) b.errors.push(...result.errors.map(e => error(`/context/units/${i}${e.path}`, e.code, e.message)));
        else if (units.has(u.unitId)) b.errors.push(error(`/context/units/${i}`, 'INVALID_SYNTHESIS_REFERENCE', 'Duplicate unit identity.'));
        else units.set(u.unitId, u);
    }
    if (s.scope === 'CHART_SYNTHESIS' ? Object.keys(s.anchor).length !== 0 : !s.anchor.palace) b.errors.push(error('/anchor', 'INVALID_PALACE_ANCHOR', 'Chart synthesis has a whole-chart anchor; palace/temporal synthesis names a function palace.'));
    if (s.scope === 'TEMPORAL') {
        if (!s.anchor.period || !c.temporalContexts.some(t => t.contextRef === s.anchor.period.contextRef && t.kind === s.anchor.period.kind && t.schoolId === s.chartRef.schoolId)) b.errors.push(error('/anchor/period', 'UNSUPPORTED_DOMAIN_MAPPING', 'Temporal scope requires an explicit supplied period context; D-7 calculation semantics are not implemented.'));
    } else if (s.anchor.period) b.errors.push(error('/anchor/period', 'INVALID_PALACE_ANCHOR', 'Temporal anchors cannot be used for natal synthesis.'));
    if (s.method.methodId !== 'NONE') b.errors.push(error('/method', 'UNSUPPORTED_DOMAIN_MAPPING', 'No synthesis method is chosen; source-specific methods await D-4.'));
    else if (s.method.sourceRefs.length) b.errors.push(error('/method/sourceRefs', 'INVALID_SOURCE_IDENTITY', 'NONE has no claimed source-stated method.'));
    const results = new Map();
    for (const [i, r] of c.applicability.entries()) {
        if (!r || Object.keys(r).sort().join(',') !== 'chartRef,result,unitId' || typeof r.unitId !== 'string' || !units.has(r.unitId) || !['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'UNRESOLVED', 'CONTESTED', 'EXCLUDED', 'NOT_EVALUABLE'].includes(r.result) || results.has(r.unitId)
            || !r.chartRef || Object.keys(r.chartRef).length !== Object.keys(s.chartRef).length || !Object.entries(s.chartRef).every(([k, v]) => r.chartRef[k] === v)) b.errors.push(error(`/context/applicability/${i}`, 'INVALID_SYNTHESIS_REFERENCE', 'Expected one per-chart result per unit, bound to this synthesis chartRef.'));
        else results.set(r.unitId, r.result);
    }
    const positive = ['APPLIES', 'APPLIES_UNDER_CONVENTION'];
    const kinds = { favourable: ['FAVOURABLE'], unfavourable: ['UNFAVOURABLE'], mixed: ['MIXED'] };
    s.sections.forEach((section, i) => section.citedUnits.forEach((id, j) => {
        const at = `/sections/${i}/citedUnits/${j}`, u = units.get(id), result = results.get(id);
        if (!u || !result) { b.errors.push(error(at, 'INVALID_SYNTHESIS_REFERENCE', 'Every section needs a valid unit and explicit per-chart applicability.')); return; }
        if (u.scope === 'STAR_IDENTITY' && section.kind !== 'context') b.errors.push(error(at, 'INVALID_SYNTHESIS_REFERENCE', 'General identity knowledge is context, never a placement conclusion.'));
        if (s.scope === 'TEMPORAL' && section.kind !== 'context' && u.statement.timing !== 'PERIOD_BOUND') b.errors.push(error(at, 'INVALID_SYNTHESIS_REFERENCE', 'Natal units cannot be relabeled as period readings; temporal evidence must explicitly be PERIOD_BOUND.'));
        const allowed = kinds[section.kind] ? positive.includes(result) && kinds[section.kind].includes(u.statement.valence)
            : section.kind === 'contested' ? result === 'CONTESTED' : section.kind === 'unresolved' ? ['UNRESOLVED', 'NOT_EVALUABLE'].includes(result)
                : section.kind === 'not_applicable' ? ['DOES_NOT_APPLY', 'EXCLUDED'].includes(result) : positive.includes(result);
        if (!allowed) b.errors.push(error(at, 'INVALID_SYNTHESIS_REFERENCE', 'Section kind must preserve the cited valence and applicability state.'));
        if (s.anchor.palace && u.anchors.palace && u.anchors.palace.functionPalaceId !== s.anchor.palace.functionPalaceId
            && !s.crossRefs.some(r => r.palaceId === u.anchors.palace.functionPalaceId && r.citedUnits.includes(id))) b.errors.push(error(at, 'INVALID_SYNTHESIS_REFERENCE', 'Other-palace evidence needs an explicit supported cross-reference.'));
    }));
    s.crossRefs.forEach((r, i) => r.citedUnits.forEach((id, j) => {
        const u = units.get(id);
        if (!u || u.anchors.relation !== r.relation || u.anchors.palace?.functionPalaceId !== r.palaceId || !s.sections.some(section => section.citedUnits.includes(id))) b.errors.push(error(`/crossRefs/${i}/citedUnits/${j}`, 'INVALID_SYNTHESIS_REFERENCE', 'Cross-palace influence requires a cited unit with the same explicit relation and function palace.'));
    }));
    for (const [id, u] of units) {
        if (u.scope === 'STAR_IDENTITY' || (s.anchor.palace && u.anchors.palace?.functionPalaceId !== s.anchor.palace.functionPalaceId && !s.crossRefs.some(r => r.citedUnits.includes(id)))) continue;
        const result = results.get(id);
        const kind = s.scope === 'TEMPORAL' && u.statement.timing !== 'PERIOD_BOUND' && positive.includes(result) ? 'context'
            : result === 'CONTESTED' ? 'contested' : ['UNRESOLVED', 'NOT_EVALUABLE'].includes(result) ? 'unresolved'
            : positive.includes(result) ? ({ FAVOURABLE: 'favourable', UNFAVOURABLE: 'unfavourable', MIXED: 'mixed', NEUTRAL: 'context' }[u.statement.valence]) : null;
        if (!result || (kind && !s.sections.some(section => section.kind === kind && section.citedUnits.includes(id)))) b.errors.push(error('/sections', 'INVALID_SYNTHESIS_REFERENCE', 'Relevant adverse, favourable, contested and unresolved evidence may not be silently omitted.'));
    }
    return finish(b.errors);
}

export function validateNatalFact(input, context = {}) {
    const b = begin('natal-fact', input);
    const c = contextOf(context, b.errors);
    if (b.shaped && c) {
        chartReference(b.value.chartRef, c, b.errors);
        if (b.value.starId && (!getStarById(b.value.starId) || getStarById(b.value.starId).category === 'marker')) b.errors.push(error('/starId', 'INVALID_STAR_IDENTITY', 'Unknown catalog identity.'));
        if (['star_position', 'menh', 'than'].includes(b.value.property) && b.value.value !== b.value.branchId) b.errors.push(error('/value', 'INVALID_PALACE_ANCHOR', 'Position value must agree with the explicit branch coordinate.'));
        if (b.value.property === 'menh' && b.value.functionPalaceId !== 'menh') b.errors.push(error('/functionPalaceId', 'INVALID_PALACE_ANCHOR', 'MÃ¡Â»â€¡nh fact must name the MÃ¡Â»â€¡nh function palace.'));
        if (['tu_hoa', 'chu_menh', 'chu_than'].includes(b.value.property) && !getStarById(b.value.value)) b.errors.push(error('/value', 'INVALID_STAR_IDENTITY', 'Expected canonical star identity as the fact value.'));
        if (b.value.property === 'tu_hoa' && !['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'].includes(b.value.starId)) b.errors.push(error('/starId', 'INVALID_STAR_IDENTITY', 'TÃ¡Â»Â© HÃƒÂ³a fact requires an explicit HÃƒÂ³a identity.'));
        if (['brightness', 'tu_hoa', 'chu_menh'].includes(b.value.property) && b.value.factStatus === 'CALCULATED') b.errors.push(error('/factStatus', 'INVALID_STATUS', 'School-dependent or unsourced facts cannot be relabeled as undisputed calculations.'));
    }
    return finish(b.errors);
}
