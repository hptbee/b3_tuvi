// Synthetic adapter fixtures, not historical evidence or expert-verified formulas.
import { makeRepo, fixtureRecord } from './knowledgeProjectionRepo.mjs';
import { WAVE3_FILES } from '../../src/knowledge/projection/wave3Formation.js';
export function formationDocs() {
    const meta = { packet: 'Synthetic formation packet', baseline: 'fixture', status: 'research only', locatorConventions: { S: 'fixture source' } };
    return [
        { meta, counts: { entries: 1 }, entries: [{
            combinationId: 'combo_01', catalogName: 'Fixture formation',
            evidenceClass: { title: 'EXACT_NAMED', runtimePredicate: 'SOURCE_VARIANT', changedFromWave2: false },
            sourceSupport: { summary: 'RELATED_LINES_ONLY', note: 'Dependent quotation, not independent evidence' },
            semanticClarity: 'CONTRADICTORY', profileComparison: { qing: 'one witness', t1: 'different scope' },
            governingPassages: [{ witness: 'S', locator: 'S:1', ref: 'combo_01.governingPassages[0]' }], w1CommentaryLoci: [],
            semanticGaps: ['Unresolved operand'], crossDomainDependencies: ['Unresolved source grouping'], humanReviewRequests: ['HW-fixture'],
            observationIds: ['combo_01-o1'], predicateSpecIds: ['PS-A-01', 'PS-A-02'],
            unverifiedInterpretationClaims: ['INTERPRETIVE-PROSE-MUST-NOT-LEAK']
        }] },
        { meta, counts: { total: 1 }, overlaps: [], entries: [{
            id: 'combo_01-o1', formation: 'combo_01', category: 'UNRESOLVED', kind: 'OPERAND', priority: 'P1',
            duplicateOf: null, flags: [], evidence: ['S:1'], wave2Locator: 'fixture.md:1', disposition: 'Exact operand remains unknown'
        }] },
        { meta, counts: { specs: 2 }, specs: [
            { specId: 'PS-A-01', formation: 'combo_01', profile: 'Fixture Qing', status: 'PROPOSAL', notRuntimeAuthorization: true,
                note: 'Polarity conflicts with another named formation; unresolved', conditions: [{ stars: ['RAW-PREDICATE-MUST-NOT-LEAK'], relation: 'SAME_PALACE' }], evidence: ['S:1'], openQuestions: ['Unknown operand'] },
            { specId: 'PS-A-02', formation: 'combo_01 (separately named: fixture)', profile: 'Fixture modern', status: 'PROPOSAL', notRuntimeAuthorization: true,
                completeness: 'PARTIAL', conditions: [], evidence: ['S:2'], openQuestions: [] }
        ] }
    ];
}
export function makeFormationRepo(mutate = () => {}) {
    const repo = makeRepo({ files: { 'docs/knowledge/research/batch-1/knowledge-records.json': { batchId: 'fixture', records: [fixtureRecord('R-1')] } } });
    const docs = formationDocs();
    mutate(docs);
    docs.forEach((doc, index) => { repo.write(WAVE3_FILES[index], JSON.stringify(doc)); repo.refreeze(WAVE3_FILES[index]); });
    return { ...repo, docs };
}
