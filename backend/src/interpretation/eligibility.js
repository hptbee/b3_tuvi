import { evaluateRule } from '../engine/ruleEngine.js';
import { verifyInterpretationBinding } from '../knowledge/interpretationBinding.js';
import { evaluateCondition } from '../engine/conditionEval.js';
import { DIA_CHI } from '../engine/constants.js';
import { normalizeChi } from '../engine/starNames.js';
import { SOURCE_PALACE_KIND } from '../knowledge/sourcePalaceBinding.js';

function listedIds(value) {
    if (!Array.isArray(value)) return [];
    return value.filter((item) => typeof item === 'string' && item.trim() !== '');
}

function palaceStars(palace) {
    return new Set((palace?.stars || []).map((star) => star.starId).filter(Boolean));
}

function targetsFor(claim, chart, palace) {
    if (palace) return [palace];
    const ids = listedIds(claim?.relatedPalaces);
    return (chart?.palaces || []).filter((item) => ids.includes(item.functionId));
}

const RULE_KEYS = new Set([
    'samePalace', 'giap', 'clauses', 'countAtLeast', 'linked', 'noMajor',
    'anyOf', 'branches', 'brightHost', 'soleMajor', 'absent', 'excluded',
    'splitPalaces', 'brightness'
]);

function ruleBody(rule) {
    if (!rule || typeof rule !== 'object') return false;
    const keys = Object.keys(rule).filter((key) => key !== 'id' && key !== 'target');
    if (keys.some((key) => !RULE_KEYS.has(key))) return 'unknown';
    return keys.length > 0;
}

/**
 * A condition evaluation is non-empty only when at least one star check
 * actually ran against a palace. Unknown prose in `conditions` is not a pass.
 */
export function evaluateClaimConditions(claim, chart = {}, palace = null) {
    const stars = listedIds(claim?.relatedStars);
    const phrases = Array.isArray(claim?.conditions) ? claim.conditions : null;
    const rule = claim?.rule && typeof claim.rule === 'object' ? claim.rule : null;
    const targets = targetsFor(claim, chart, palace);
    if (phrases && phrases.some((item) => typeof item !== 'string' || item.trim() === '')) {
        return { evaluated: false, holds: false };
    }
    const executablePhrases = phrases ? phrases.map((item) => item.trim()).filter(Boolean) : [];
    const parsed = [];
    for (const phrase of executablePhrases) {
        const match = /^starId=([a-z0-9_]+)$/.exec(phrase);
        if (!match) return { evaluated: false, holds: false };
        parsed.push(match[1]);
    }
    const hasRule = ruleBody(rule);
    if (hasRule === 'unknown') return { evaluated: false, holds: false };
    if (stars.length === 0 && parsed.length === 0 && !hasRule) {
        return { evaluated: false, holds: false };
    }
    if ((stars.length > 0 || parsed.length > 0) && targets.length === 0) {
        return { evaluated: false, holds: false };
    }
    const required = [...stars, ...parsed];
    if (required.length > 0) {
        const holds = targets.every((target) => {
            const present = palaceStars(target);
            return required.every((starId) => present.has(starId));
        });
        if (!holds) return { evaluated: true, holds: false };
    }
    if (hasRule) {
        const hit = evaluateRule(chart, {
            ...rule,
            id: rule.id || claim.claimId || 'claim-rule',
            target: rule.target || palace?.functionId || claim.relatedPalaces?.[0] || 'menh'
        });
        if (!hit) return { evaluated: true, holds: false };
        if (palace && String(hit.evidence?.palaceId) !== String(palace.id)) {
            return { evaluated: true, holds: false };
        }
    }
    return { evaluated: true, holds: true };
}

function sourcePalaceConditions(claim, binding, chart, palace) {
    const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
    const validPalaceId = (value) => ['string', 'number'].includes(typeof value) && /^(?:[1-9]|1[0-2])$/.test(String(value));
    const palaces = Array.isArray(chart?.palaces) ? chart.palaces : [];
    const targets = palaces.filter((item) => item?.functionId === binding.target);
    const target = targets[0];
    if (chart?.ok !== true || targets.length !== 1 || !Array.from(palaces).every(record) || target.functionStatus !== 'known'
        || !validPalaceId(target.branchId) || !validPalaceId(target.id) || String(target.id) !== String(target.branchId)
        || typeof target.branchName !== 'string' || normalizeChi(target.branchName) !== DIA_CHI[Number(target.branchId)]
        || !Array.isArray(target.stars) || !Array.from(target.stars).every(record) || !record(chart.byStarId)
        || !Object.values(chart.byStarId).every((instances) => Array.isArray(instances)
            && Array.from(instances).every((hit) => record(hit) && validPalaceId(hit.palaceId)))) {
        return { status: 'unknown', op: 'source_palace', reason: 'missing_or_ambiguous_palace', children: [] };
    }
    // conditionEval reads the star index; inconsistent host/index data cannot
    // establish the source predicate. This check never changes placements.
    const hostStars = new Set(target.stars.map((star) => star?.starId).filter(Boolean));
    const indexedStars = Object.entries(chart.byStarId).filter(([, instances]) => instances.some((star) => String(star?.palaceId) === String(target.id)))
        .map(([starId]) => starId);
    if (hostStars.size !== indexedStars.length || indexedStars.some((starId) => !hostStars.has(starId))) {
        return { status: 'unknown', op: 'source_palace', reason: 'inconsistent_star_index', children: [] };
    }
    if (palace && (palace.functionId !== binding.target || String(palace.id) !== String(target.id))) {
        return { status: 'not_satisfied', op: 'source_palace', reason: 'statement_palace_mismatch', children: [] };
    }
    return evaluateCondition(claim.conditionTree, chart, { schoolId: chart.schoolId, profile: binding.sourceProfile });
}

/** Only an explicit owner_released value releases a claim; anything else (absent, unknown) is withheld. */
export function releasePermissionOf(claim) {
    return claim?.releasePermission === 'owner_released' ? 'owner_released' : 'withheld';
}

/**
 * Separate gates. Formula MATCH and AI formula review do not approve interpretation.
 * Public release stays withheld unless releasePermission is owner_released.
 */
export function claimEligibility(claim, chart = {}, palace = null, runtime = {}) {
    const reasons = [];
    if (!claim || typeof claim !== 'object' || !claim.claimId) reasons.push('missing_claim');
    if (claim?.usage === 'synthetic_test_fixture') reasons.push('synthetic_fixture');
    const hasSource = Boolean(claim?.sourceId) || (claim?.sourceReferences || []).length > 0;
    const sourceReview = claim?.sourceReviewStatus === 'AI_CROSS_REVIEWED' && hasSource
        ? 'traceable'
        : (claim?.sourceReviewStatus === 'contradictory' ? 'contradictory' : 'missing');
    if (!hasSource) reasons.push('missing_source');
    if (claim?.sourceReviewStatus === 'contradictory') reasons.push('source_review_contradictory');
    else if (claim?.sourceReviewStatus !== 'AI_CROSS_REVIEWED') reasons.push('source_review_not_recorded');
    if (claim?.formulaComparisonStatus !== 'MATCH') {
        reasons.push(claim?.formulaComparisonStatus ? 'formula_not_matched' : 'formula_status_missing');
    }
    if (claim?.approvedForInterpretation !== true) reasons.push('not_approved_for_interpretation');
    if (claim?.interpretationStatus !== 'sourced') reasons.push('interpretation_not_sourced');
    const binding = verifyInterpretationBinding(claim);
    if (!binding.ok) reasons.push(binding.reason);
    if (claim?.schoolId && claim.schoolId !== chart.schoolId) {
        reasons.push('school_mismatch');
    }
    const sourcePalace = binding.ok && binding.kind === SOURCE_PALACE_KIND;
    const conditionTrace = sourcePalace ? sourcePalaceConditions(claim, binding, chart, palace) : null;
    const conditions = sourcePalace
        ? { evaluated: ['satisfied', 'not_satisfied'].includes(conditionTrace.status), holds: conditionTrace.status === 'satisfied' }
        : evaluateClaimConditions(claim, chart, palace);
    const formulaIsCondition = Boolean(claim?.formulaCatalogId) && !claim?.conditions && !(claim?.relatedStars || []).length && !claim?.rule;
    if (!formulaIsCondition && !conditions.evaluated) reasons.push('conditions_not_evaluated');
    else if (!formulaIsCondition && conditions.evaluated && !conditions.holds) reasons.push('conditions_not_met');
    if (claim?.yearStem) {
        const stem = chart?.lunar?.canName || null;
        if (stem !== claim.yearStem) reasons.push('year_stem_not_met');
    }
    const hits = Array.isArray(runtime.formulaHits) ? runtime.formulaHits : [];
    const bound = claim?.formulaCatalogId
        ? hits.find((hit) => hit.catalogId === claim.formulaCatalogId
            && (!palace || String(hit.palaceId) === String(palace.id))
            && (!claim.sourceProfile || hit.sourceProfile === claim.sourceProfile))
        : null;
    if (claim?.formulaCatalogId && !bound) reasons.push('formula_runtime_not_matched');
    if (claim?.approvedForInterpretation === true && !claim?.formulaCatalogId && !sourcePalace) reasons.push('formula_runtime_unbound');
    if (bound && (bound.gradeStatus === 'satisfied' || bound.formationStatus === 'satisfied')) {
        reasons.push('formation_or_grade_promoted');
    }
    if (claim?.breakingDependency === 'must_be_evaluated' && bound?.breakingStatus !== 'checked_clear' && bound?.breakingStatus !== 'checked_broken') {
        reasons.push('breaking_not_evaluated');
    }
    const releasePermission = releasePermissionOf(claim);
    const layers = {
        sourceReview,
        formulaComparison: claim?.formulaComparisonStatus === 'MATCH' ? 'match' : 'not_match',
        runtimeConditions: formulaIsCondition
            ? 'deferred_to_formula_runtime'
            : (!conditions.evaluated ? 'not_evaluated' : (conditions.holds ? 'satisfied' : 'unsatisfied')),
        formulaRuntime: sourcePalace ? 'not_applicable_source_predicate' : (claim?.formulaCatalogId ? (bound ? 'matched' : 'not_matched') : 'unbound'),
        grade: bound?.gradeStatus || 'not_recorded',
        breaking: bound?.breakingStatus || 'not_implemented',
        interpretationBinding: binding.ok ? 'verified' : 'not_verified',
        interpretationApproval: binding.ok && claim?.approvedForInterpretation === true && claim?.interpretationStatus === 'sourced'
            ? 'approved'
            : 'not_approved',
        releasePermission
    };
    return {
        claimId: claim?.claimId || null,
        eligible: reasons.length === 0,
        reasons,
        layers,
        ...(sourcePalace ? { conditionTrace } : {}),
        publicRelease: releasePermission === 'owner_released' && reasons.length === 0
    };
}
