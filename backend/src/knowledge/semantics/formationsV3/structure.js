// Structural cách-cục post-processing over evaluateFormationBatch results: thành cách / phá cách classification,
// geometry-derived mutual exclusion and (unauthorised) priority. Pure, deterministic, frozen output. Nothing here produces
// meaning, polarity, grade, score or prose, and nothing changes a result status: interpretationAllowed stays false (D2-R3).
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const isStr = x => typeof x === 'string' && x.length > 0;

/**
 * Structural state labels. THANH_CACH* only says a source-defined configuration is present (and evidence is COMPLETE);
 * PHA_CACH says a defined, source-stated breaking condition matched. Neither is an auspicious or adverse reading.
 */
const CACH_STATE = Object.freeze({
    APPLIES: 'THANH_CACH_STRUCTURAL', APPLIES_UNDER_CONVENTION: 'THANH_CACH_UNDER_CONVENTION', EXCLUDED: 'PHA_CACH_STRUCTURAL',
    DOES_NOT_APPLY: 'KHONG_THANH_CACH', UNRESOLVED: 'CHUA_XAC_DINH', CONTESTED: 'TRANH_CHAP', NOT_EVALUABLE: 'KHONG_DANH_GIA_DUOC'
});
export const CACH_STATES = Object.freeze([...new Set(Object.values(CACH_STATE))]);

/** One formation result -> structural cách state. Pending qualifiers (19.5 "chiết giảm") are disclosed, never applied. */
export function cachStateOf(result) {
    const status = result?.status;
    const state = CACH_STATE[status] ?? 'KHONG_DANH_GIA_DUOC';
    const codes = Array.isArray(result?.reasonCodes) ? result.reasonCodes : [];
    return freeze({
        definitionId: result?.definitionId ?? null, status: status ?? null, cachState: state,
        matchedAnchors: Array.isArray(result?.matchedAnchors) ? [...result.matchedAnchors] : [],
        qualifierPending: codes.some(code => code === 'QUALIFIER_UNRESOLVED' || code === 'QUALIFIER_EFFECT_REQUIRES_D2'),
        qualifierEffect: 'NOT_AUTHORIZED', interpretationAllowed: false
    });
}

/**
 * Geometry-derived exclusions: two definitions whose positive conditions need the same singly-placed star on different
 * branches (or two stars that the casting rules never seat together). Both positive on one chart means the input facts are
 * inconsistent, never that one formation "wins". basis states the placement fact; it is not a source claim.
 */
export const FORMATION_EXCLUSIONS_V1 = freeze([
    { exclusionId: 'FX-01', left: 'FD-04', right: 'FD-P3-06', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Thái Âm is placed once: FD-04 needs it at Hợi, FD-P3-06 at Tý (Mệnh or Quan Lộc in both)' },
    { exclusionId: 'FX-02', left: 'FD-P3-27', right: 'FD-P3-28', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Cự Môn and Tham Lang sit on adjacent branches of the Thiên Phủ series, so both are never seated in Mệnh' }
]);

export const FORMATION_EXCLUSIONS_EXT_V2 = freeze([
    { exclusionId: 'FX-03', left: 'FD-01', right: 'FD-V55A', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Mệnh has a single branch: FD-01 needs Dần/Thân while FD-V55A needs Ngọ' },
    { exclusionId: 'FX-04', left: 'FD-P3-28', right: 'FD-V12A', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Tham Lang is placed once and Mệnh has a single branch: FD-P3-28 needs Hợi/Tý while FD-V12A needs Sửu/Mùi' },
    { exclusionId: 'FX-05', left: 'FD-02', right: 'FD-01', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'FD-02 requires zero major stars in Mệnh while FD-01 requires Tử Vi and Thiên Phủ in Mệnh' },
    { exclusionId: 'FX-06', left: 'FD-02', right: 'FD-V55A', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'FD-02 requires zero major stars in Mệnh while FD-V55A requires Thái Dương in Mệnh' },
    { exclusionId: 'FX-07', left: 'W3-PURE-05-DINGGUI-18', right: 'FD-V12A', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Vũ Khúc is placed once: W3-PURE-05-DINGGUI-18 needs Mão while FD-V12A needs Sửu/Mùi' },
    { exclusionId: 'FX-08', left: 'W3-PURE-03-DINGGUI-04', right: 'FD-04', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Thái Âm is placed once: W3-PURE-03-DINGGUI-04 needs Tý while FD-04 needs Hợi' }
]);

export const FORMATION_EXCLUSIONS_VARIANT_B_V1 = freeze([
    { exclusionId: 'FX-03B', left: 'FD-01', right: 'FD-V55B', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Mệnh has a single branch: FD-01 needs Dần/Thân while FD-V55B needs Ngọ' },
    { exclusionId: 'FX-04B', left: 'FD-P3-28', right: 'FD-V12B', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Tham Lang is placed once and Mệnh has a single branch: FD-P3-28 needs Hợi/Tý while FD-V12B needs Sửu' },
    { exclusionId: 'FX-06B', left: 'FD-02', right: 'FD-V55B', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'FD-02 requires zero major stars in Mệnh while FD-V55B requires Thái Dương in Mệnh' },
    { exclusionId: 'FX-07B', left: 'W3-PURE-05-DINGGUI-18', right: 'FD-V12B', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Vũ Khúc is placed once: W3-PURE-05-DINGGUI-18 needs Mão while FD-V12B needs Sửu' }
]);

/**
 * Priority between formations (one superseding another) needs a source-stated relation AND an adopted decision record.
 * None exists: the list is empty and any supplied priority is reported NOT_APPLIED.
 */
export const FORMATION_PRIORITIES_V1 = freeze([]);

const POSITIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);

/**
 * results: evaluateFormationBatch(...).results. Returns per-result cách state, exclusion checks and priority notes.
 * A violated exclusion marks both sides FACT_CONFLICT in `conflicts`; statuses are never rewritten here.
 */
export function analyzeFormationSet(results, { exclusions = FORMATION_EXCLUSIONS_V1, extendedExclusions = FORMATION_EXCLUSIONS_EXT_V2, variantBExclusions = FORMATION_EXCLUSIONS_VARIANT_B_V1, priorities = FORMATION_PRIORITIES_V1, lifecycles = [] } = {}) {
    const list = Array.isArray(results) ? results : [];
    const lifecycleList = Array.isArray(lifecycles) ? lifecycles : [];
    const byId = new Map();
    const seenIds = new Set();
    const duplicateDefinitionIdSet = new Set();
    const positiveAnchorsById = new Map();
    const extractResultAnchors = (r) => {
        if (Array.isArray(r?.matchedAnchors) && r.matchedAnchors.length > 0) return r.matchedAnchors.filter(isStr);
        if (Array.isArray(r?.activeAnchors) && r.activeAnchors.length > 0) return r.activeAnchors.filter(isStr);
        if (Array.isArray(r?.anchors) && r.anchors.length > 0) return r.anchors.filter(isStr);
        return [];
    };
    for (const r of list) {
        const id = r?.definitionId;
        if (!isStr(id)) continue;
        if (seenIds.has(id)) {
            duplicateDefinitionIdSet.add(id);
            const prev = byId.get(id);
            if (!POSITIVE.has(prev?.status) && POSITIVE.has(r?.status)) {
                byId.set(id, r);
            }
        } else {
            seenIds.add(id);
            byId.set(id, r);
        }
        if (POSITIVE.has(r?.status)) {
            const set = positiveAnchorsById.get(id) ?? new Set();
            for (const anc of extractResultAnchors(r)) set.add(anc);
            positiveAnchorsById.set(id, set);
        }
    }
    const duplicateDefinitionIds = [...duplicateDefinitionIdSet].sort();
    const checkRules = (rules) => rules.map(rule => {
        const left = byId.get(rule.left), right = byId.get(rule.right);
        if (!left || !right) return { exclusionId: rule.exclusionId, state: 'NOT_CHECKED', reason: 'MEMBER_NOT_IN_BATCH' };
        const both = POSITIVE.has(left.status) && POSITIVE.has(right.status);
        return { exclusionId: rule.exclusionId, state: both ? 'VIOLATED' : 'CONSISTENT', left: rule.left, right: rule.right };
    });
    const exclusionChecks = checkRules(Array.isArray(exclusions) ? exclusions : []);
    const extendedExclusionChecks = checkRules(Array.isArray(extendedExclusions) ? extendedExclusions : []);
    const variantBExclusionChecks = checkRules(Array.isArray(variantBExclusions) ? variantBExclusions : []);
    const conflicts = exclusionChecks.filter(c => c.state === 'VIOLATED').flatMap(c => [c.left, c.right]);
    const extendedConflicts = extendedExclusionChecks.filter(c => c.state === 'VIOLATED').flatMap(c => [c.left, c.right]);
    const variantBConflicts = variantBExclusionChecks.filter(c => c.state === 'VIOLATED').flatMap(c => [c.left, c.right]);
    const priorityNotes = (Array.isArray(priorities) ? priorities : []).map(p => ({
        priorityId: isStr(p?.priorityId) ? p.priorityId : null, effect: 'NOT_APPLIED',
        reason: isStr(p?.adoptedDecisionRef) ? 'PRIORITY_CONTRACT_NOT_WIRED' : 'PRIORITY_NOT_AUTHORIZED'
    }));

    const simultaneousQualifying = [...new Set(
        list.filter(r => POSITIVE.has(r?.status) && isStr(r?.definitionId)).map(r => r.definitionId)
    )].sort();

    const sharedAnchorOverlaps = [];
    for (let i = 0; i < simultaneousQualifying.length; i += 1) {
        const idA = simultaneousQualifying[i];
        const anchorsA = [...(positiveAnchorsById.get(idA) ?? [])].sort();
        if (anchorsA.length === 0) continue;
        for (let j = i + 1; j < simultaneousQualifying.length; j += 1) {
            const idB = simultaneousQualifying[j];
            const setB = positiveAnchorsById.get(idB);
            if (!setB || setB.size === 0) continue;
            const sharedAnchors = anchorsA.filter(anc => setB.has(anc));
            if (sharedAnchors.length > 0) {
                sharedAnchorOverlaps.push({
                    definitions: [idA, idB],
                    sharedAnchors,
                    precedence: 'NONE',
                    netting: false,
                    winner: null
                });
            }
        }
    }

    const coexistingSupportAndDisruption = [];
    const partialMitigations = [];
    const competingTransformations = [];
    const contestedLifecycles = [];
    const unresolvedConflicts = [...new Set([...conflicts, ...extendedConflicts, ...variantBConflicts, ...duplicateDefinitionIds])];

    for (const lc of lifecycleList) {
        const core = lc?.canonicalLifecycle ?? lc;
        if (!core || typeof core !== 'object') continue;
        const id = core.definitionId ?? core.formationId ?? null;
        if (!id) continue;
        const active = Array.isArray(core.activeStates) ? core.activeStates : [];
        const hasSupport = active.includes('FULLY_SATISFIED_THANH_CACH')
            || active.includes('FAVOURABLE_REINFORCEMENT')
            || active.includes('CUU_GIAI_RESTORED');
        const hasDisruption = active.includes('FORMATION_BROKEN_PHA_CACH')
            || (core.preservedEvidence?.adverseSignalsWithoutBreaker?.length ?? 0) > 0
            || (core.preservedEvidence?.polarityContrastsWithoutTransformation?.length ?? 0) > 0;
        if (hasSupport && hasDisruption) {
            coexistingSupportAndDisruption.push({
                id,
                activeStates: [...active],
                netting: false,
                reason: 'SUPPORT_AND_DISRUPTION_COEXIST_WITHOUT_NETTING'
            });
        }
        if (core.preservedEvidence?.bothBreakAndRescueActive === true) {
            partialMitigations.push({
                id,
                breakerPreserved: active.includes('FORMATION_BROKEN_PHA_CACH'),
                rescuePreserved: active.includes('CUU_GIAI_RESTORED'),
                netting: false
            });
        }
        if (active.includes('FORMATION_TRANSFORMED_BIEN_CACH')) {
            competingTransformations.push({ id, state: 'FORMATION_TRANSFORMED_BIEN_CACH' });
        }
        const isContestedLifecycle = Boolean(
            lc?.contested === true
            || lc?.schoolDisagreement?.divergesOnChart === true
            || core.preservedEvidence?.contradictorySignalsCoexisting === true
        );
        if (isContestedLifecycle) {
            unresolvedConflicts.push(id);
            contestedLifecycles.push({
                id,
                contested: lc?.contested === true,
                schoolDivergence: lc?.schoolDisagreement?.divergesOnChart === true,
                contradictorySignalsCoexisting: core.preservedEvidence?.contradictorySignalsCoexisting === true,
                netting: false,
                winner: null
            });
        }
        if (active.includes('EXPLICITLY_UNRESOLVED')) {
            unresolvedConflicts.push(id);
        }
    }

    for (const r of list) {
        if (r?.status === 'CONTESTED' && isStr(r?.definitionId)) {
            unresolvedConflicts.push(r.definitionId);
            competingTransformations.push({ id: r.definitionId, state: 'CONTESTED' });
        }
    }

    const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
    coexistingSupportAndDisruption.sort((a, b) => (
        cmpStr(a.id, b.id)
        || cmpStr(a.activeStates.join('|'), b.activeStates.join('|'))
        || cmpStr(a.reason, b.reason)
    ));
    partialMitigations.sort((a, b) => (
        cmpStr(a.id, b.id)
        || (Number(a.breakerPreserved) - Number(b.breakerPreserved))
        || (Number(a.rescuePreserved) - Number(b.rescuePreserved))
    ));
    competingTransformations.sort((a, b) => (
        cmpStr(a.id, b.id)
        || cmpStr(a.state, b.state)
    ));
    contestedLifecycles.sort((a, b) => (
        cmpStr(a.id, b.id)
        || (Number(a.contested) - Number(b.contested))
        || (Number(a.schoolDivergence) - Number(b.schoolDivergence))
        || (Number(a.contradictorySignalsCoexisting) - Number(b.contradictorySignalsCoexisting))
    ));

    const interactions = {
        simultaneousQualifying,
        sharedAnchorOverlaps,
        extendedExclusionChecks,
        variantBExclusionChecks,
        duplicateDefinitionIds,
        coexistingSupportAndDisruption,
        partialMitigations,
        competingTransformations,
        contestedLifecycles,
        unresolvedConflicts: [...new Set(unresolvedConflicts)].sort(),
        precedence: 'NONE',
        netting: false
    };

    return freeze({
        states: list.map(cachStateOf), exclusionChecks, conflicts: [...new Set(conflicts)].sort(), priorityNotes,
        interactions,
        precedence: 'NONE', netting: false, interpretationAllowed: false
    });
}
