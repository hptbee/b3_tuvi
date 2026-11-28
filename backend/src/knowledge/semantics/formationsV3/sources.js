// Evidence binding for formation V3. The only module in formationsV3 that touches the file system (read-only).
// Passage digest = sha256 of the TRIMMED span text with CRLF normalised (a raw-file hash does not match; Windows autocrlf).
// Trust model: only loadFormationSources (pinned repository files) stamps evidence as trusted. bindEvidence is a pure
// helper whose output is NOT trusted by the evaluator, so a caller cannot manufacture COMPLETE evidence for a real definition.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sha256Text } from '../../sourceBinding.js';
import { FORMATION_DEFINITIONS_V1 } from './definitions.js';

const PATH = /^(docs|backend)\/[A-Za-z0-9_./-]+$/;
const trusted = new WeakSet();
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const normalizeSpan = text => String(text).replace(/\r\n/g, '\n').trim();
const safePath = path => typeof path === 'string' && PATH.test(path) && !path.split('/').includes('..');

const incomplete = (definition, research, extra = {}) => freeze({
    researchId: definition.source?.researchId ?? research?.combinationId ?? definition.researchRef ?? null,
    sourceId: definition.source?.sourceId ?? null, editionId: definition.source?.editionId ?? null,
    locator: definition.source?.locator ?? null, passageDigest: research?.evidence?.passageDigest ?? null,
    digestVerified: false, literalFound: false, state: 'INCOMPLETE',
    limitations: [...(research?.limitations ?? [])], ...extra
});

/** Every condition of the accepted decision is encoded or explicitly non-gating with a justification; no extras, no gaps. */
function decisionAccountedFor(definition, readText, research) {
    const file = definition.source?.decisionFile, table = definition.decisionConditions;
    if (!safePath(file) || !table || typeof table !== 'object') return false;
    let decision;
    try { decision = JSON.parse(readText(file)); } catch { return false; }
    // The accepted decision must be for exactly this pinned passage.
    if (decision?.decision !== 'AI_ACCEPTED' || decision.locator !== definition.source.locator || decision.sourceDigest !== definition.source.passageDigest
        || (research && (decision.locator !== research.evidence?.locator || decision.sourceDigest !== research.evidence?.passageDigest))) return false;
    const conditions = decision.conditions;
    if (!Array.isArray(conditions)) return false;
    const keys = Object.keys(table);
    if (keys.length !== conditions.length || !conditions.every(c => keys.includes(c))) return false;
    return keys.every(key => {
        const row = table[key];
        return typeof row?.ref === 'string' && row.ref.length > 0 && (row.disposition === 'ENCODED' || row.disposition === 'QUALIFIER'
            || (row.disposition === 'NON_GATING' && typeof row.justification === 'string' && row.justification.length > 0));
    });
}

/**
 * Pure binding of one definition to its research entry and passage entry. readSpan(path) returns file text.
 * state: COMPLETE iff located + AI_ACCEPTED + MATCH/PARTIAL + verified digest + literals found + identity match
 * + every condition of the accepted decision accounted for. The result is frozen but NOT trusted by the evaluator.
 */
export function bindEvidence(definition, research, passage, readSpan) {
    if (definition.usage !== 'source_bound' || !definition.source) return incomplete(definition, research);
    const source = definition.source;
    if (!research || research.combinationId !== source.researchId) return incomplete(definition, research);
    const conflict = research.decision === 'CONFLICT' || research.formulaComparison === 'CONFLICT';
    let text = null;
    if (passage?.located === true && passage.spanFile === source.spanFile && safePath(source.spanFile)) {
        try { text = normalizeSpan(readSpan(source.spanFile)); } catch { text = null; }
    }
    // The digest must match the span, the research table AND the pin carried by the frozen definition.
    const digestVerified = text !== null && typeof source.passageDigest === 'string' && research.evidence?.passageDigest === source.passageDigest && sha256Text(text) === source.passageDigest;
    const literalFound = text !== null && source.literal.every(piece => text.includes(piece));
    const bindsIdentity = research.evidence?.sourceId === source.sourceId && research.evidence?.editionId === source.editionId && research.evidence?.locator === source.locator;
    const complete = research.sourceStatus === 'SOURCE_LOCATED' && research.decision === 'AI_ACCEPTED'
        && ['MATCH', 'PARTIAL'].includes(research.formulaComparison) && digestVerified && literalFound && bindsIdentity
        && decisionAccountedFor(definition, readSpan, research)
        // A definition may hold its own evidence below COMPLETE (never raise it): e.g. an anchor or context the source does not state.
        && !(Array.isArray(definition.evidenceHolds) && definition.evidenceHolds.length > 0);
    return freeze({
        researchId: source.researchId, sourceId: source.sourceId, editionId: source.editionId, locator: source.locator,
        passageDigest: research.evidence?.passageDigest ?? null, digestVerified, literalFound,
        state: conflict ? 'CONFLICT' : complete ? 'COMPLETE' : 'INCOMPLETE',
        limitations: [...(research.limitations ?? []), ...(Array.isArray(definition.evidenceHolds) ? definition.evidenceHolds.map(h => `EVIDENCE_HOLD:${h}`) : [])]
    });
}

/**
 * capture_bound: verify the pinned excerpt digest of a research capture. The state is INCOMPLETE whatever the result: a capture
 * is located evidence without an accepted review, so it can disclose but never authorise a positive status.
 */
function bindCapture(definition, research, read) {
    const c = definition.sourceCapture;
    let verified = false;
    try {
        const doc = JSON.parse(read(c.file));
        const row = (doc.entries ?? []).find(e => e.combinationId === c.combinationId);
        const passage = row?.governingPassages?.[c.passageIndex];
        verified = Boolean(passage) && passage.witness === c.witness && passage.locator === c.locator && typeof passage.excerpt === 'string' && sha256Text(passage.excerpt) === c.excerptDigest;
    } catch { verified = false; }
    return incomplete(definition, research, {
        locator: c.locator, passageDigest: c.excerptDigest, captureIndex: c.passageIndex, digestVerified: verified, literalFound: verified,
        limitations: [...(research?.limitations ?? []), verified ? 'CAPTURE_DIGEST_VERIFIED' : 'CAPTURE_DIGEST_MISMATCH', 'CAPTURE_NOT_REVIEWED']
    });
}

/** Read-only evidence table: get / has / keys / size only. There is no set, delete or iteration of mutable state. */
const tables = new WeakMap();
// Capture intrinsics so a caller cannot replace a table method or prototype getter.
const weakMapGet = Function.call.bind(WeakMap.prototype.get);
const mapGet = Function.call.bind(Map.prototype.get);
/** A loader-owned table is a data source, never an authority grant. */
export function isFormationEvidenceTable(value) { return weakMapGet(tables, value) !== undefined; }
/** No caller properties are read; return the original frozen, loader-stamped entry. */
export function getFormationEvidence(table, id) {
    const entries = weakMapGet(tables, table);
    return entries === undefined ? undefined : mapGet(entries, id);
}
class FormationEvidence {
    constructor(map) { tables.set(this, map); Object.freeze(this); }
    get(id) { return tables.get(this).get(id); }
    has(id) { return tables.get(this).has(id); }
    keys() { return [...tables.get(this).keys()]; }
    get size() { return tables.get(this).size; }
}

/** Reads the pinned research and passage tables plus each span and decision; returns a read-only evidence table. */
export function loadFormationSources(root, definitions = FORMATION_DEFINITIONS_V1) {
    const read = path => {
        if (!safePath(path)) throw Error('FORMATION_INVALID_INPUT_PATH');
        return readFileSync(resolve(root, path), 'utf8');
    };
    const research = JSON.parse(read('docs/knowledge/combination-research.json')).entries;
    const passages = JSON.parse(read('docs/knowledge/combination-passages.json')).entries;
    const out = new Map();
    for (const definition of definitions) {
        const entry = research.find(row => row.combinationId === (definition.source?.researchId ?? definition.researchRef)) ?? null;
        const passage = entry ? passages.find(row => row.combinationName === entry.combinationName && row.located === true) ?? null : null;
        const evidence = definition.usage === 'capture_bound' ? bindCapture(definition, entry, read) : bindEvidence(definition, entry, passage, read);
        trusted.add(evidence);
        out.set(definition.definitionId, evidence);
    }
    return new FormationEvidence(out);
}

const BLANK = { researchId: null, sourceId: null, editionId: null, locator: null, passageDigest: null, digestVerified: false, literalFound: false, state: 'INCOMPLETE', limitations: [] };

/**
 * Evidence the evaluator will trust. Source-bound: loader-stamped AND bound to this definition's own source identity.
 * Unsourced peers: never positive anyway (capBySource), evidence is disclosed only. Synthetic fixtures: plain objects allowed.
 */
export function normalizeEvidence(definition, raw) {
    return applyEvidenceHolds(definition, normalizeRaw(definition, raw));
}

function normalizeRaw(definition, raw) {
    const own = { researchId: definition.source?.researchId ?? definition.researchRef ?? null };
    if (definition.usage === 'synthetic_test_fixture') {
        return raw && ['COMPLETE', 'INCOMPLETE', 'CONFLICT'].includes(raw.state)
            ? freeze({ ...BLANK, ...raw, limitations: [...(raw.limitations ?? [])] }) : freeze({ ...BLANK });
    }
    const s = definition.source, c = definition.sourceCapture;
    // Source-bound evidence binds to the pinned passage; capture-bound evidence binds to its own capture (digest, locator and
    // passage index), so siblings sharing a research entry (FD-C60A / FD-C60B on combo_60) cannot swap disclosures.
    const matches = raw && trusted.has(raw) && raw.researchId === own.researchId
        && (definition.usage !== 'source_bound' || (raw.passageDigest === s.passageDigest && raw.sourceId === s.sourceId && raw.editionId === s.editionId && raw.locator === s.locator))
        && (definition.usage !== 'capture_bound' || (raw.passageDigest === c.excerptDigest && raw.locator === c.locator && raw.captureIndex === c.passageIndex));
    return matches ? raw : freeze({ ...BLANK, ...own });
}

/**
 * Holds come from the definition the evaluator resolved from its own pool, never from the definition a caller handed to
 * loadFormationSources: a loader-stamped COMPLETE built from a hold-free copy is still lowered here. Holds only lower
 * COMPLETE to INCOMPLETE; CONFLICT and INCOMPLETE keep their state.
 */
function applyEvidenceHolds(definition, evidence) {
    const holds = Array.isArray(definition?.evidenceHolds) ? definition.evidenceHolds.filter(h => typeof h === 'string' && h.length > 0) : [];
    if (!holds.length) return evidence;
    const tags = holds.map(h => `EVIDENCE_HOLD:${h}`);
    const limitations = [...evidence.limitations, ...tags.filter(tag => !evidence.limitations.includes(tag))];
    return freeze({ ...evidence, state: evidence.state === 'COMPLETE' ? 'INCOMPLETE' : evidence.state, limitations });
}
