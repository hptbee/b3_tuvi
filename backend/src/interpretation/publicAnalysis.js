import { synthesize } from './wholeChart.js';

// Public chart structure is independent of internal claim applicability. Never spread
// an internal statement: new internal fields must not become public by default.
export function publicAnalysis(analysis) {
    const statements = analysis.statements.map(s => ({
        statementId: s.statementId, palaceId: s.palaceId, functionId: s.functionId,
        topic: s.topic, thanOverlay: s.thanOverlay, schoolId: s.schoolId,
        stars: s.stars, coLocatedStarIds: s.coLocatedStarIds,
        markers: s.markers, relations: s.relations,
        formulaEvaluations: s.formulaEvaluations,
        runtimeMatchStatus: s.runtimeMatchStatus,
        formationConditions: s.formationConditions, breakingConditions: s.breakingConditions,
        claimIds: [], claimApplicability: [], ruleEvidence: [], sourceReferences: [],
        supportingEvidence: [], contradictoryEvidence: [],
        availabilityStatus: 'insufficient_evidence',
        limitations: ['public_interpretation_withheld'],
        prose: null, publicInterpretationReleased: false, usage: 'structured_analysis'
    }));
    const result = {
        ok: analysis.ok, usage: analysis.usage, schoolId: analysis.schoolId,
        chartSource: analysis.chartSource, palaceFunctions: analysis.palaceFunctions,
        palaceCount: analysis.palaceCount, statements, time: analysis.time
    };
    return { ...result, wholeChart: synthesize(result) };
}
