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
        palaceCount: analysis.palaceCount, statements, time: publicTime(analysis.time)
    };
    // Calendar V4: additive, three allowlisted fields. Absent when the analysis carries no calendar block (never invented).
    const calendar = analysis.calendar && typeof analysis.calendar === 'object'
        ? { calendar: { convention: analysis.calendar.convention, certainty: analysis.calendar.certainty, reason: analysis.calendar.reason ?? null } }
        : {};
    return { ...result, ...calendar, wholeChart: synthesize(result) };
}

// Repository file paths are internal source locators (PUBLIC_API_SECURITY.md): the public time block keeps
// the research status enums but never the excerpt paths.
const TIME_RESEARCH_LOCATOR_KEYS = new Set(['reviewedExcerpt', 'annualStarExcerpt']);
function publicTime(time) {
    if (!time || typeof time !== 'object' || !time.research || typeof time.research !== 'object') return time;
    const research = Object.fromEntries(Object.entries(time.research).filter(([key]) => !TIME_RESEARCH_LOCATOR_KEYS.has(key)));
    return { ...time, research };
}
