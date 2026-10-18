import { FORMULA_VERSION, formulaByName, resolveRuntime } from '../data/formulaV1.mjs';
import { getStarById } from './starCatalog.js';

// Structural display eligibility does not authorize any legacy catalog prose.
export const PUBLIC_COMBINATION_TEXT = Object.freeze({
    description: 'Formation identity; catalog interpretation is withheld.',
    formula_text: 'Structural conditions are evaluated under the selected source profile.',
    summary: 'Interpretation withheld. This result describes a structural match only.',
    disclaimer: 'A structural match is not a prediction about a person or their life.'
});

export function publicCatalogCombination(combo, profile) {
    const formula = formulaByName(combo.name);
    const resolved = resolveRuntime(formula, profile);
    return {
        ...(typeof combo._id === 'string' ? { _id: combo._id } : {}),
        name: combo.name,
        type: combo.type,
        catalogId: formula?.id ?? null,
        sourceProfile: formula?.variants.some((variant) => variant.profile === resolved.profile) ? resolved.profile : null,
        formulaVersion: FORMULA_VERSION,
        engineeringState: formula?.engineeringState ?? null,
        identityStatus: formula?.identityStatus ?? null,
        structuralMatchAllowed: resolved.publicInterpretationAllowed === true,
        // This existing field describes matcher display permission, not prose release.
        publicInterpretationAllowed: resolved.publicInterpretationAllowed === true,
        interpretationReleased: false,
        expertVerified: false,
        verification_status: combo.verification_status || 'provisional',
        ...PUBLIC_COMBINATION_TEXT,
        tags: []
    };
}

function palaceIds(values) {
    return Array.isArray(values) ? values.filter((value) => Number.isInteger(value) && value >= 1 && value <= 12) : [];
}

export function publicMatchedCombination(match, combo, profile) {
    const dto = publicCatalogCombination(combo, profile);
    if (!dto.structuralMatchAllowed) return null;
    const placements = (match.placements || []).flatMap((row) => {
        const star = getStarById(row.starId);
        return star ? [{ star: star.displayName, starId: star.starId, palaces: palaceIds(row.palaces) }] : [];
    });
    return {
        ...dto,
        verification_status: dto.verification_status === 'disabled' ? 'provisional' : dto.verification_status,
        formationStatus: 'matched',
        gradeStatus: ['not_applicable', 'not_certified', 'met', 'not_met'].includes(match.gradeStatus) ? match.gradeStatus : 'not_certified',
        certainty: dto.verification_status === 'matching_ok' ? 'rule_match_only' : 'unverified',
        placements,
        // Deliberately omit sourceRef, free text, and the internal evidence object.
        evidence: {
            ruleId: resolveRuntime(formulaByName(combo.name), profile).rule.id,
            palaceId: palaceIds([Number(match.evidence?.palaceId)])[0] ?? null,
            stars: placements.map(({ starId, palaces }) => ({ starId, palaces }))
        }
    };
}
