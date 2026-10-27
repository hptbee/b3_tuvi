// Preparatory contract only. No evaluator, execution handle, release grant or public consumer.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { snapshotData } from '../plainSnapshot.js';

export const TEMPORAL_CLAUSE_PREPARATION_VERSION = 'b3.temporal-clause-preparation/1';
const root = new URL('../../../../../', import.meta.url);
const pins = Object.freeze({
    'docs/knowledge/research/v3-p7-contract-and-source-hardening/research-evidence.json': 'efe5f08a630cddda6bfffce65922142914f708fbf737770550ef76daadc5c152',
    'docs/knowledge/research/v3-p7-contract-and-source-hardening/source-refs.json': 'e52868f7ca3b12268d13f1e4d75a2da717b4dd6331d35d1ce3c18075a38a3d93',
    'docs/knowledge/research/v3-p7-contract-and-source-hardening/CONTRACT_AMENDMENTS.md': '966bea8e402f0b7c07754467e628b6eab5cec96953747b2fe756953ac0b21670',
    'docs/knowledge/research/v3-p7-contract-and-source-hardening/CANDIDATE_HARDENING.md': '9d192795bba9ea005515adee03ae8ff473b5107f0fbbf00f04fa1cae7a20f668',
    'docs/knowledge/research/v3-p7-temporal-domain/units.authored.json': 'b31cd4ac4953a43ea1eee5d2b49d20bcc47b18b7d7c27547cba41b60ae2908ce',
    'docs/knowledge/research/v3-p7-temporal-domain/sources.authored.json': 'af9763f5f0e2c032aeb55b82c0895ad969eb4c5d3f5ecd2f213f003ed2a06627',
});
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const canonical = x => x && typeof x === 'object' ? Array.isArray(x) ? x.map(canonical) : Object.fromEntries(Object.keys(x).sort().map(k => [k, canonical(x[k])])) : x;
const digest = x => createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const verifiedDocuments = candidateId => {
    const docs = {};
    for (const [path, expected] of Object.entries(pins)) {
        const text = readFileSync(new URL(path, root), 'utf8').replace(/\r\n/g, '\n');
        if (createHash('sha256').update(text).digest('hex') !== expected) throw Error('TEMPORAL_SOURCE_PIN_MISMATCH');
        docs[path] = text;
    }
    const sources = JSON.parse(docs['docs/knowledge/research/v3-p7-temporal-domain/sources.authored.json']);
    const refs = JSON.parse(docs['docs/knowledge/research/v3-p7-contract-and-source-hardening/source-refs.json']);
    const selected = candidateId === 'P7-T01' ? ['Q-TAISUI', 'W1-TAISUI'] : ['T1-ANNUAL'];
    for (const id of selected) {
        const matches = refs.filter(r => r.id === id);
        const ref = matches[0];
        if (matches.length !== 1 || ref.inheritedPath !== 'docs/knowledge/research/v3-p7-temporal-domain/sources.authored.json' || !/^\/(0|[1-9][0-9]*)$/.test(ref.pointer)) throw Error('TEMPORAL_SOURCE_IDENTITY');
        const source = sources[Number(ref.pointer.slice(1))];
        if (!source || source.id !== id || createHash('sha256').update(JSON.stringify(source)).digest('hex') !== ref.targetSha256 || !Number.isInteger(source.startLine) || !Number.isInteger(source.endLine)) throw Error('TEMPORAL_SOURCE_IDENTITY');
        const lines = readFileSync(new URL(source.path, root), 'utf8').replace(/\r\n/g, '\n').split('\n');
        if (source.startLine < 1 || source.endLine < source.startLine || source.endLine > lines.length ||
            createHash('sha256').update(lines.slice(source.startLine - 1, source.endLine).join('\n')).digest('hex') !== source.lfSha256)
            throw Error('TEMPORAL_SOURCE_PIN_MISMATCH');
    }
    return docs;
};

/** Source-pinned, inert definition. Research sample contexts and example results are never imported. */
export function prepareTemporalClauseDefinition(candidateId) {
    if (!['P7-T01', 'P7-T05'].includes(candidateId)) throw Error('UNSUPPORTED_TEMPORAL_CANDIDATE');
    const documents = verifiedDocuments(candidateId);
    const packet = JSON.parse(documents['docs/knowledge/research/v3-p7-contract-and-source-hardening/research-evidence.json']);
    const matches = packet.proposals.filter(p => p.recordType === 'CLAUSE_UNIT_PROPOSAL' && p.priorCandidateId === candidateId);
    if (matches.length !== 1) throw Error('TEMPORAL_SOURCE_IDENTITY');
    const proposal = matches[0];
    // Remove research fixture context/instance identities; a real binding must supply its own context.
    const stripFixture = value => Array.isArray(value) ? value.map(stripFixture) : value && typeof value === 'object'
        ? Object.fromEntries(Object.entries(value).filter(([key]) => !['contextId', 'instanceId'].includes(key)).map(([key, v]) => [key, stripFixture(v)])) : value;
    const condition = stripFixture(proposal.condition);
    if (candidateId === 'P7-T05') condition.items[0].star = { kind: 'ANNUAL_STAR_BRANCH', originLayer: 'ANNUAL',
        calculationProfileId: proposal.calculationProfileId, sourceProfileId: proposal.sourceProfileId,
        starId: 'luu_thien_ma', placementDriver: 'VIEWING_YEAR_BRANCH' };
    const content = {
        schemaVersion: TEMPORAL_CLAUSE_PREPARATION_VERSION,
        unitId: `PREP:${candidateId}`, candidateId, scope: 'TEMPORAL_CLAUSE_PREPARATION',
        proposalStatus: 'PROPOSED_NOT_ADOPTED', executionAuthorization: 'NONE',
        sourceProfileId: proposal.sourceProfileId, calculationProfileId: proposal.calculationProfileId,
        periodKind: proposal.periodKind, sourceRefs: proposal.sourceRefs,
        statement: proposal.statement, condition, exclusion: stripFixture(proposal.exclusion),
        counterfactuals: proposal.counterfactuals, evidenceRevision: digest(pins), sourcePins: pins,
        sourceFidelity: 'NOT_REVIEWED', traditionalValidation: 'NONE',
        interpretation: null, publicRelease: 'WITHHELD', method: 'NONE',
    };
    return freeze({ ...content, contentDigest: digest(content) });
}

/** Exact rederivation prevents callers from mutating polarity, origins, evidence or gates. */
export function validateTemporalClauseDefinition(raw) {
    const snap = snapshotData(raw, { nodes: 4096, depth: 20, keys: 128, string: 4096 });
    try { return freeze({ valid: snap.ok && isDeepStrictEqual(snap.value, prepareTemporalClauseDefinition(snap.value.candidateId)) }); }
    catch { return freeze({ valid: false }); }
}
