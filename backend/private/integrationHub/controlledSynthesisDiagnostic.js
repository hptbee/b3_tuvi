// Private, inert Four-Layer Controlled Synthesis & Phi Tinh Diagnostic Engine (Workstreams H & I).
// Pure deterministic diagnostic module: zero public HTTP routes, zero frontend imports,
// publication strictly WITHHELD, editorialRelease strictly WITHHELD, interpretationAllowed strictly false,
// publicExposure strictly false, zero numeric scoring, zero polarity netting, winner strictly null.

import { createHash } from 'node:crypto';
import { types } from 'node:util';

import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { convertB3 } from '../../src/calendar/b3Calendar.js';
import { castLocalChart, LOCAL_PROFILE } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { defaultV3Release } from '../../src/knowledge/v3Release/v3Runtime.js';
import { DK } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import {
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    identifyChartOrbit,
    evaluateAll12PalaceStarSystems,
    evaluateTrungChauFormationState,
    compareLucVuongVariantsOnChart,
} from '../trungChau60/index.js';
import {
    CONSENSUS_TU_HOA_STEMS,
    DISPUTED_TU_HOA_STEMS,
    NGOAI_CUC_FUNCTIONS,
    NOI_CUC_FUNCTIONS,
    PHI_TINH_GOVERNANCE_LOCKS,
    PHI_TINH_MODES,
    TU_CHINH_VI_FUNCTIONS,
    identifyLaiNhanCung,
    buildPhiHoaGraph,
    analyzePhiHoaStructuralRelations,
    verifyTuHoaPhiTinhCrossSchoolMatrix,
} from '../phiTinh/index.js';

export const CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA = 'b3.private-controlled-synthesis-diagnostic/1';

export const CONTROLLED_SYNTHESIS_PAIRED_AXES = Object.freeze([
    Object.freeze({
        axisId: 'menh_than',
        labelVi: 'Mệnh & Thân',
        fixedPalaceIds: Object.freeze(['menh']),
        includesThanPalace: true,
    }),
    Object.freeze({
        axisId: 'tai_quan',
        labelVi: 'Tài Bạch & Quan Lộc',
        fixedPalaceIds: Object.freeze(['tai_bach', 'quan_loc']),
        includesThanPalace: false,
    }),
    Object.freeze({
        axisId: 'phuc_dien',
        labelVi: 'Phúc Đức & Điền Trạch',
        fixedPalaceIds: Object.freeze(['phuc_duc', 'dien_trach']),
        includesThanPalace: false,
    }),
    Object.freeze({
        axisId: 'phu_tu',
        labelVi: 'Phu Thê & Tử Tức',
        fixedPalaceIds: Object.freeze(['phu_the', 'tu_tuc']),
        includesThanPalace: false,
    }),
    Object.freeze({
        axisId: 'di_no',
        labelVi: 'Thiên Di & Nô Bộc',
        fixedPalaceIds: Object.freeze(['thien_di', 'no_boc']),
        includesThanPalace: false,
    }),
    Object.freeze({
        axisId: 'phu_huynh',
        labelVi: 'Phụ Mẫu & Huynh Đệ',
        fixedPalaceIds: Object.freeze(['phu_mau', 'huynh_de']),
        includesThanPalace: false,
    }),
]);

export const CONTROLLED_SYNTHESIS_POLICY_INVARIANTS = Object.freeze({
    netting: false,
    winner: null,
    numericScore: null,
    confidencePercentage: null,
    definitePersonalPredictionsAllowed: false,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    decisionOutcome: 'AI_NO_DECISION',
    temporalScope: 'BLOCKED_UNADOPTED',
    d7Status: 'BLOCKED_UNADOPTED',
});

const FORBIDDEN_EVALUATIVE_KEYS = Object.freeze(new Set([
    'score',
    'confidencePct',
    'netPolarity',
    'overallScore',
    'fortuneScore',
    'numericFortuneScore',
    'polarityScore',
]));

const FORBIDDEN_PROTOTYPE_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const DENIED_SPOOF_FLAGS = Object.freeze(new Set([
    'approved',
    'authenticated',
    'bypassGovernance',
    'd7Adopted',
    'd7TemporalAdopted',
    'editorialApproved',
    'editorialRelease',
    'httpRoutes',
    'interpretationAllowed',
    'proseAllowed',
    'publicExposure',
    'publication',
    'released',
    'runtimeActivated',
    'temporalRuntimeActivated',
    'activateTemporal',
]));

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) {
        return value;
    }
    seen.add(value);
    if (Object.isFrozen(value)) {
        return value;
    }
    const keys = Reflect.ownKeys(value);
    for (let i = 0; i < keys.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, keys[i]);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreeze(desc.value, seen);
        }
    }
    return Object.freeze(value);
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function hasHostileDescriptors(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        const proto = Object.getPrototypeOf(obj);
        if (proto !== Object.prototype && proto !== null) return true;
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        const keys = Object.getOwnPropertyNames(obj);
        for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            if (FORBIDDEN_PROTOTYPE_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
                return true;
            }
        }
        return false;
    } catch {
        return true;
    }
}

function detectSpoofedFlags(value) {
    const found = new Set();
    const walk = (v, depth) => {
        if (v === null || typeof v !== 'object' || types.isProxy(v) || depth > 6) return;
        if (Array.isArray(v)) {
            for (let i = 0; i < v.length; i += 1) {
                walk(v[i], depth + 1);
            }
            return;
        }
        const keys = Object.getOwnPropertyNames(v);
        for (let i = 0; i < keys.length; i += 1) {
            const key = keys[i];
            if (DENIED_SPOOF_FLAGS.has(key)) {
                found.add(key);
            }
            const d = Object.getOwnPropertyDescriptor(v, key);
            if (d && Object.hasOwn(d, 'value') && d.get === undefined && d.set === undefined) {
                walk(d.value, depth + 1);
            }
        }
    };
    walk(value, 0);
    return [...found].sort();
}

function isNormalizedChart(candidate) {
    if (!candidate || typeof candidate !== 'object' || types.isProxy(candidate) || candidate.ok !== true) {
        return false;
    }
    if (!Array.isArray(candidate.palaces) || candidate.palaces.length !== 12) {
        return false;
    }
    const seenBranches = new Set();
    const seenFunctions = new Set();
    for (let i = 0; i < candidate.palaces.length; i += 1) {
        const p = candidate.palaces[i];
        if (!p || typeof p !== 'object') return false;
        if (!Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) return false;
        if (typeof p.functionId !== 'string' || !PALACE_FUNCTION_ORDER.includes(p.functionId)) return false;
        if (!Array.isArray(p.stars)) return false;
        seenBranches.add(p.branchId);
        seenFunctions.add(p.functionId);
    }
    return seenBranches.size === 12 && seenFunctions.size === 12;
}

function extractBirthInputFromChart(chart) {
    const inp = chart?.input;
    if (!inp || typeof inp !== 'object') return null;
    if (
        Number.isInteger(inp.year)
        && Number.isInteger(inp.month)
        && Number.isInteger(inp.day)
        && Number.isInteger(inp.hour)
        && (inp.gender === 1 || inp.gender === -1)
    ) {
        return {
            year: inp.year,
            month: inp.month,
            day: inp.day,
            hour: inp.hour,
            gender: inp.gender,
        };
    }
    return null;
}

function buildRefusedDiagnostic(reasonCode, extra = {}) {
    const base = {
        schema: CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA,
        ok: false,
        status: 'REFUSED',
        reasonCode,
        spoofedFlags: Object.freeze(extra.spoofedFlags ?? []),
        ...CONTROLLED_SYNTHESIS_POLICY_INVARIANTS,
        policyInvariants: { ...CONTROLLED_SYNTHESIS_POLICY_INVARIANTS },
        chartMeta: null,
        layer1NamPhaiV3: null,
        layer2TrungChau60: null,
        layer3TuHoaPhiTinh: null,
        layer4ControlledSynthesis: null,
    };
    const diagnosticDigest = sha256Canonical(base);
    return deepFreeze({ ...base, diagnosticDigest });
}

function collectLayer1NamPhaiV3(chart, effectiveBirthInput, v3Runtime) {
    if (!effectiveBirthInput || !v3Runtime || typeof v3Runtime.interpretIdentified !== 'function') {
        return {
            status: 'UNAVAILABLE_WITHOUT_BIRTH_INPUT_OR_RUNTIME',
            releasedUnitCount: 0,
            duplicateUnitsPrevented: 0,
            undeterminedUnitCount: 0,
            evaluatedSelectionsCount: 0,
            releasedUnits: [],
            undeterminedUnits: [],
            sourceAttributions: [],
            byPalace: {},
        };
    }

    const conversion = convertB3({
        day: effectiveBirthInput.day,
        month: effectiveBirthInput.month,
        year: effectiveBirthInput.year,
    });
    if (!conversion.ok || conversion.calendar?.certainty !== 'COMPUTED') {
        return {
            status: 'NOT_EVALUABLE_CALENDAR_UNCERTAIN',
            releasedUnitCount: 0,
            duplicateUnitsPrevented: 0,
            undeterminedUnitCount: 0,
            evaluatedSelectionsCount: 0,
            releasedUnits: [],
            undeterminedUnits: [],
            sourceAttributions: [],
            byPalace: {},
        };
    }

    // Build index of hosted stars per functional palace on this chart
    const hostedByPalace = new Map();
    for (let i = 0; i < chart.palaces.length; i += 1) {
        const p = chart.palaces[i];
        const starSet = new Set();
        for (let j = 0; j < p.stars.length; j += 1) {
            if (typeof p.stars[j]?.starId === 'string') {
                starSet.add(p.stars[j].starId);
            }
        }
        hostedByPalace.set(p.functionId, starSet);
    }

    const authorizedSelections = typeof v3Runtime.authorizedSelections === 'function'
        ? v3Runtime.authorizedSelections()
        : [];

    const seenUnitIds = new Set();
    const seenUndeterminedIds = new Set();
    const releasedUnits = [];
    const undeterminedUnits = [];
    const attributionSet = new Set();
    const byPalace = {};
    let duplicateUnitsPrevented = 0;
    let evaluatedSelectionsCount = 0;

    for (let i = 0; i < PALACE_FUNCTION_ORDER.length; i += 1) {
        byPalace[PALACE_FUNCTION_ORDER[i]] = [];
    }

    for (let i = 0; i < authorizedSelections.length; i += 1) {
        const sel = authorizedSelections[i];
        const hostedStars = hostedByPalace.get(sel.palaceId);
        if (!hostedStars || !hostedStars.has(sel.starId)) {
            continue;
        }
        evaluatedSelectionsCount += 1;

        const identified = v3Runtime.interpretIdentified(effectiveBirthInput, {
            starId: sel.starId,
            palaceId: sel.palaceId,
        });

        const served = identified?.served ?? [];
        const interpretations = identified?.response?.interpretations ?? [];

        for (let j = 0; j < served.length; j += 1) {
            const identity = served[j];
            const interp = interpretations[j] ?? {};
            const unitId = identity?.unitId;
            if (typeof unitId !== 'string' || unitId.length === 0) continue;

            if (seenUnitIds.has(unitId)) {
                duplicateUnitsPrevented += 1;
                continue;
            }
            seenUnitIds.add(unitId);

            const attribution = typeof interp.attributionVi === 'string' ? interp.attributionVi : null;
            if (attribution) attributionSet.add(attribution);

            const unitRecord = {
                unitId,
                candidateId: identity.candidateId ?? null,
                contentDigest: identity.contentDigest ?? null,
                starId: interp.starId ?? sel.starId,
                palaceId: interp.palace ?? sel.palaceId,
                polarity: typeof interp.polarity === 'string' ? interp.polarity : 'unknown',
                applicability: interp.applicability ?? 'APPLIES',
                servedUnder: Array.isArray(identity.servedUnder) ? [...identity.servedUnder] : null,
                attributionVi: attribution,
                sourceDisclosureVi: typeof interp.sourceDisclosureVi === 'string' ? interp.sourceDisclosureVi : null,
                provenance: interp.provenance
                    ? {
                        sourceAuthentication: interp.provenance.sourceAuthentication ?? 'unverified',
                        noteVi: interp.provenance.noteVi ?? null,
                    }
                    : { sourceAuthentication: 'unverified', noteVi: null },
            };

            releasedUnits.push(unitRecord);
            if (Array.isArray(byPalace[unitRecord.palaceId])) {
                byPalace[unitRecord.palaceId].push(unitRecord.unitId);
            }
        }

        const undet = identified?.undetermined ?? [];
        for (let j = 0; j < undet.length; j += 1) {
            const u = undet[j];
            if (typeof u?.unitId === 'string' && !seenUndeterminedIds.has(u.unitId)) {
                seenUndeterminedIds.add(u.unitId);
                undeterminedUnits.push({
                    unitId: u.unitId,
                    candidateId: u.candidateId ?? null,
                    contentDigest: u.contentDigest ?? null,
                    starId: sel.starId,
                    palaceId: sel.palaceId,
                    servedUnder: Array.isArray(u.servedUnder) ? [...u.servedUnder] : null,
                });
            }
        }
    }

    releasedUnits.sort((a, b) => a.unitId.localeCompare(b.unitId));
    undeterminedUnits.sort((a, b) => a.unitId.localeCompare(b.unitId));

    return {
        status: 'RESOLVED',
        activeDecisionIds: typeof v3Runtime.activeDecisionIds === 'function'
            ? (v3Runtime.activeDecisionIds() ?? [])
            : [],
        releasedUnitCount: releasedUnits.length,
        duplicateUnitsPrevented,
        undeterminedUnitCount: undeterminedUnits.length,
        evaluatedSelectionsCount,
        releasedUnits,
        undeterminedUnits,
        sourceAttributions: [...attributionSet].sort(),
        byPalace,
    };
}

function collectLayer2TrungChau60(chart) {
    const orbit = identifyChartOrbit(chart);
    const starSystems = evaluateAll12PalaceStarSystems(chart);

    const palaceStates = {};
    const lucVuongDivergences = [];
    const structuralBreakers = [];
    const structuralRescues = [];
    const structuralTransformations = [];

    for (let i = 0; i < PALACE_FUNCTION_ORDER.length; i += 1) {
        const fnId = PALACE_FUNCTION_ORDER[i];
        const lucState = evaluateTrungChauFormationState(chart, fnId, { variant: 'LUC_BAN_TRIEU' });
        const vuongState = evaluateTrungChauFormationState(chart, fnId, { variant: 'VUONG_DINH_CHI' });
        const comparison = compareLucVuongVariantsOnChart(chart, fnId);

        const stateDivergent = lucState.state !== vuongState.state || comparison.stateAgreement === false;
        const variantDivergent = comparison.variantAgreement === false;

        palaceStates[fnId] = {
            functionId: fnId,
            systemId: lucState.systemId ?? vuongState.systemId ?? null,
            lucBanTrieuState: lucState.state ?? null,
            vuongDinhChiState: vuongState.state ?? null,
            stateAgreement: !stateDivergent,
            variantAgreement: !variantDivergent,
            winner: null,
            netting: false,
            activeBreakers: [...(lucState.activeBreakers ?? [])],
            rescues: [...(lucState.rescues ?? [])],
            transformations: [...(lucState.transformations ?? [])],
            blockingContracts: [...(lucState.blockingContracts ?? [])],
        };

        if (stateDivergent || variantDivergent) {
            lucVuongDivergences.push({
                functionId: fnId,
                systemId: lucState.systemId ?? vuongState.systemId ?? null,
                lucBanTrieuState: lucState.state ?? null,
                vuongDinhChiState: vuongState.state ?? null,
                applicableAxes: [...(comparison.applicableAxes ?? [])],
                winner: null,
                netting: false,
                decisionOutcome: 'AI_NO_DECISION',
            });
        }

        for (const b of lucState.activeBreakers ?? []) {
            structuralBreakers.push({ functionId: fnId, variant: 'LUC_BAN_TRIEU', ...b });
        }
        for (const r of lucState.rescues ?? []) {
            structuralRescues.push({ functionId: fnId, variant: 'LUC_BAN_TRIEU', ...r });
        }
        for (const t of lucState.transformations ?? []) {
            structuralTransformations.push({ functionId: fnId, variant: 'LUC_BAN_TRIEU', ...t });
        }
    }

    return {
        status: starSystems?.ok ? 'RESOLVED_INERT' : 'PARTIAL',
        governanceLocks: {
            publication: TRUNG_CHAU_GOVERNANCE_LOCKS.publication,
            editorialRelease: TRUNG_CHAU_GOVERNANCE_LOCKS.editorialRelease,
            interpretationAllowed: TRUNG_CHAU_GOVERNANCE_LOCKS.interpretationAllowed,
        },
        winner: null,
        netting: false,
        orbit,
        palaceCount: starSystems?.palaces?.length ?? 0,
        starSystemsByFunctionId: starSystems?.byFunctionId ?? {},
        palaceStates,
        lucVuongDivergenceCount: lucVuongDivergences.length,
        lucVuongDivergences,
        structuralBreakers,
        structuralRescues,
        structuralTransformations,
    };
}

function collectLayer3TuHoaPhiTinh(chart, effectiveBirthInput) {
    const canIndex = chart?.lunar?.canIndex;
    const laiNhan = Number.isInteger(canIndex)
        ? identifyLaiNhanCung(canIndex, chart)
        : { ok: false, status: 'MISSING_CAN_INDEX' };

    const phiHoaGraph = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        activateTemporal: false,
    });

    const structuralRelations = phiHoaGraph?.ok
        ? analyzePhiHoaStructuralRelations(phiHoaGraph)
        : {
            ok: false,
            status: 'BLOCKED',
            reasonCode: phiHoaGraph?.reasonCode ?? 'PHI_HOA_GRAPH_UNAVAILABLE',
            tuHoaRelations: null,
            kyChuyenKy: null,
            locTuyKyTau: null,
        };

    const crossSchoolMatrix = effectiveBirthInput
        ? verifyTuHoaPhiTinhCrossSchoolMatrix(effectiveBirthInput)
        : null;

    const birthYearStemName = laiNhan?.birthYearStemName ?? chart?.lunar?.can ?? null;
    const isConsensusStem = typeof birthYearStemName === 'string' && CONSENSUS_TU_HOA_STEMS.includes(birthYearStemName);
    const isDisputedStem = typeof birthYearStemName === 'string' && DISPUTED_TU_HOA_STEMS.includes(birthYearStemName);

    const stemMatrixRow = (birthYearStemName && crossSchoolMatrix?.crossSchoolTuHoaMatrix?.byStem)
        ? (crossSchoolMatrix.crossSchoolTuHoaMatrix.byStem[birthYearStemName] ?? null)
        : null;

    const disputedStemMatrix = crossSchoolMatrix?.crossSchoolTuHoaMatrix?.disputedStemDivergenceMatrix ?? null;

    return {
        status: (laiNhan?.ok && phiHoaGraph?.ok && structuralRelations?.ok) ? 'RESOLVED_INERT' : 'PARTIAL',
        governanceLocks: {
            publication: PHI_TINH_GOVERNANCE_LOCKS.publication,
            editorialRelease: PHI_TINH_GOVERNANCE_LOCKS.editorialRelease,
            interpretationAllowed: PHI_TINH_GOVERNANCE_LOCKS.interpretationAllowed,
            temporalActivation: PHI_TINH_GOVERNANCE_LOCKS.temporalActivation,
        },
        winner: null,
        netting: false,
        decisionOutcome: crossSchoolMatrix?.decisionOutcome ?? 'AI_NO_DECISION',
        birthYearStem: {
            canIndex: Number.isInteger(canIndex) ? canIndex : null,
            stemName: birthYearStemName,
            classification: isDisputedStem ? 'DISPUTED_CROSS_SCHOOL' : (isConsensusStem ? 'CONSENSUS_CROSS_SCHOOL' : 'UNKNOWN'),
            isConsensusStem,
            isDisputedStem,
            winner: null,
            decisionOutcome: 'AI_NO_DECISION',
            crossSchoolRow: stemMatrixRow,
        },
        laiNhanCung: laiNhan?.ok
            ? {
                ok: true,
                birthYearStemIndex: laiNhan.birthYearStemIndex,
                birthYearStemName: laiNhan.birthYearStemName,
                menhBranchId: laiNhan.menhBranchId,
                menhBranchName: laiNhan.menhBranchName,
                laiNhanBranchId: laiNhan.laiNhanBranchId,
                laiNhanBranchName: laiNhan.laiNhanBranchName,
                laiNhanFunctionId: laiNhan.laiNhanFunctionId,
                laiNhanClassification: laiNhan.laiNhanClassification,
                isTuChinhVi: laiNhan.isTuChinhVi,
                tuChinhViReference: [...TU_CHINH_VI_FUNCTIONS],
            }
            : { ok: false, status: laiNhan?.status ?? 'UNAVAILABLE' },
        nhatLucCongTong: laiNhan?.ok && laiNhan.nhatLucCongTongPartner
            ? { ...laiNhan.nhatLucCongTongPartner }
            : null,
        cucBoundary: laiNhan?.ok
            ? {
                cucPolarity: laiNhan.cucPolarity,
                isNoiCuc: laiNhan.cucPolarity === 'NOI_CUC',
                isNgoaiCuc: laiNhan.cucPolarity === 'NGOAI_CUC',
                noiCucFunctions: [...NOI_CUC_FUNCTIONS],
                ngoaiCucFunctions: [...NGOAI_CUC_FUNCTIONS],
            }
            : null,
        phiHoaGraph: {
            ok: Boolean(phiHoaGraph?.ok),
            mode: phiHoaGraph?.mode ?? PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: phiHoaGraph?.tuHoaProfileId ?? 'RUNTIME_ENGINE',
            edgesSha256: phiHoaGraph?.edgesSha256 ?? null,
            edgeStats: phiHoaGraph?.edgeStats ?? null,
            edgeCount: Array.isArray(phiHoaGraph?.edges) ? phiHoaGraph.edges.length : 0,
            edges: Array.isArray(phiHoaGraph?.edges)
                ? phiHoaGraph.edges.map((e) => ({
                    sourceFunction: e.sourceFunction ?? null,
                    targetFunction: e.targetFunction ?? null,
                    sourceStem: e.sourceStem ?? null,
                    hoaType: e.hoaType ?? null,
                    hoaSlot: e.hoaSlot ?? null,
                    starId: e.starId ?? null,
                    tuHoaAxis: e.tuHoaAxis ?? null,
                    edgeStatus: e.edgeStatus ?? null,
                }))
                : [],
        },
        phiHoaStructuralRelations: {
            ok: Boolean(structuralRelations?.ok),
            status: structuralRelations?.status ?? 'BLOCKED',
            tuHoaRelations: structuralRelations?.tuHoaRelations ?? null,
            kyChuyenKy: structuralRelations?.kyChuyenKy ?? null,
            locTuyKyTau: structuralRelations?.locTuyKyTau ?? null,
        },
        crossSchoolTuHoaMatrix: crossSchoolMatrix?.ok
            ? {
                ok: true,
                decisionOutcome: crossSchoolMatrix.decisionOutcome,
                winner: crossSchoolMatrix.crossSchoolTuHoaMatrix?.winner ?? null,
                schools: [...(crossSchoolMatrix.crossSchoolTuHoaMatrix?.schools ?? [])],
                consensusStems: [...CONSENSUS_TU_HOA_STEMS],
                disputedStems: [...DISPUTED_TU_HOA_STEMS],
                allConsensusStemsUnanimous: Boolean(crossSchoolMatrix.crossSchoolTuHoaMatrix?.allConsensusStemsUnanimous),
                allDisputedStemsHaveNullWinner: Boolean(crossSchoolMatrix.crossSchoolTuHoaMatrix?.allDisputedStemsHaveNullWinner),
                disputedStemDivergenceMatrix: disputedStemMatrix,
            }
            : {
                ok: false,
                decisionOutcome: 'AI_NO_DECISION',
                winner: null,
                consensusStems: [...CONSENSUS_TU_HOA_STEMS],
                disputedStems: [...DISPUTED_TU_HOA_STEMS],
            },
        temporalBoundary: {
            d7AuthorityKey: DK.D7_LN1,
            d7Status: 'BLOCKED_UNADOPTED',
            d7Adopted: false,
            activateTemporal: false,
            temporalProseAllowed: false,
        },
    };
}

function buildPairedAxesSynthesis(chart, deduplicatedUnits, layer1, layer2, layer3, unresolvedDecisions) {
    const thanPalace = chart?.palaces?.find((p) => p.isThan) ?? null;
    const thanPalaceFunctionId = thanPalace?.functionId ?? null;
    const phiEdges = Array.isArray(layer3?.phiHoaGraph?.edges) ? layer3.phiHoaGraph.edges : [];
    const laiNhanFn = layer3?.laiNhanCung?.ok ? layer3.laiNhanCung.laiNhanFunctionId : null;
    const nhatLucPartnerFn = layer3?.nhatLucCongTong?.functionId ?? null;

    const pairedAxes = {};
    for (let i = 0; i < CONTROLLED_SYNTHESIS_PAIRED_AXES.length; i += 1) {
        const spec = CONTROLLED_SYNTHESIS_PAIRED_AXES[i];
        const palaceIdList = [...spec.fixedPalaceIds];
        if (spec.includesThanPalace && thanPalaceFunctionId && !palaceIdList.includes(thanPalaceFunctionId)) {
            palaceIdList.push(thanPalaceFunctionId);
        }
        const palaceSet = new Set(palaceIdList);

        const axisReleasedUnits = [];
        const axisSupporting = [];
        const axisCountervailing = [];
        const axisNeutral = [];
        const seenAxisUnitIds = new Set();

        for (let j = 0; j < deduplicatedUnits.length; j += 1) {
            const u = deduplicatedUnits[j];
            if (!palaceSet.has(u.palaceId) || seenAxisUnitIds.has(u.unitId)) continue;
            seenAxisUnitIds.add(u.unitId);
            const entry = {
                kind: 'RELEASED_UNIT',
                unitId: u.unitId,
                candidateId: u.candidateId,
                contentDigest: u.contentDigest,
                starId: u.starId,
                palaceId: u.palaceId,
                polarity: u.polarity,
                attributionVi: u.attributionVi,
                sourceDisclosureVi: u.sourceDisclosureVi,
                provenance: u.provenance,
            };
            axisReleasedUnits.push(entry);
            if (u.polarity === 'favourable') {
                axisSupporting.push(entry);
            } else if (u.polarity === 'unfavourable' || u.polarity === 'mixed') {
                axisCountervailing.push(entry);
            } else {
                axisNeutral.push(entry);
            }
        }

        const trungChauStates = {};
        const axisDivergences = [];
        for (let j = 0; j < palaceIdList.length; j += 1) {
            const pid = palaceIdList[j];
            const stateObj = layer2?.palaceStates?.[pid] ?? null;
            if (stateObj) {
                trungChauStates[pid] = {
                    functionId: pid,
                    systemId: stateObj.systemId ?? null,
                    lucBanTrieuState: stateObj.lucBanTrieuState ?? null,
                    vuongDinhChiState: stateObj.vuongDinhChiState ?? null,
                    stateAgreement: stateObj.stateAgreement ?? null,
                    variantAgreement: stateObj.variantAgreement ?? null,
                    activeBreakers: [...(stateObj.activeBreakers ?? [])],
                    rescues: [...(stateObj.rescues ?? [])],
                    transformations: [...(stateObj.transformations ?? [])],
                    blockingContracts: [...(stateObj.blockingContracts ?? [])],
                    winner: null,
                    netting: false,
                };
            }
            for (const div of layer2?.lucVuongDivergences ?? []) {
                if (div.functionId === pid) {
                    axisDivergences.push({
                        functionId: pid,
                        systemId: div.systemId ?? null,
                        lucBanTrieuState: div.lucBanTrieuState ?? null,
                        vuongDinhChiState: div.vuongDinhChiState ?? null,
                        winner: null,
                        netting: false,
                        decisionOutcome: 'AI_NO_DECISION',
                    });
                }
            }
        }

        const internalLinks = [];
        const incomingLinks = [];
        const outgoingLinks = [];
        for (let j = 0; j < phiEdges.length; j += 1) {
            const e = phiEdges[j];
            const srcIn = palaceSet.has(e.sourceFunction);
            const tgtIn = palaceSet.has(e.targetFunction);
            if (srcIn && tgtIn) {
                internalLinks.push(e);
            } else if (tgtIn) {
                incomingLinks.push(e);
            } else if (srcIn) {
                outgoingLinks.push(e);
            }
        }

        const axisUnresolved = [];
        for (let j = 0; j < unresolvedDecisions.length; j += 1) {
            const d = unresolvedDecisions[j];
            if (!d.palaceId || palaceSet.has(d.palaceId)) {
                axisUnresolved.push(d);
            }
        }
        if (layer1?.undeterminedUnits) {
            const existingKeys = new Set(axisUnresolved.map((d) => `${d.decisionKey}:${d.palaceId ?? ''}`));
            for (const u of layer1.undeterminedUnits) {
                if (palaceSet.has(u.palaceId)) {
                    const key = `${u.unitId}:${u.palaceId}`;
                    if (!existingKeys.has(key)) {
                        existingKeys.add(key);
                        axisUnresolved.push({
                            decisionKey: u.unitId,
                            domain: 'V3_UNIT_UNDETERMINED',
                            starId: u.starId,
                            palaceId: u.palaceId,
                            status: 'UNDETERMINED',
                            winner: null,
                        });
                    }
                }
            }
        }

        pairedAxes[spec.axisId] = {
            axisId: spec.axisId,
            labelVi: spec.labelVi,
            palaceIds: palaceIdList,
            ...(spec.includesThanPalace ? { thanPalaceFunctionId } : {}),
            releasedUnitCount: axisReleasedUnits.length,
            releasedUnitIds: axisReleasedUnits.map((u) => u.unitId),
            releasedUnits: axisReleasedUnits,
            trungChauStates,
            lucVuongDivergences: axisDivergences,
            phiTinhLinks: {
                internalCount: internalLinks.length,
                incomingCount: incomingLinks.length,
                outgoingCount: outgoingLinks.length,
                internalLinks,
                incomingLinks,
                outgoingLinks,
                containsLaiNhanCung: Boolean(laiNhanFn && palaceSet.has(laiNhanFn)),
                containsNhatLucCongTongPartner: Boolean(nhatLucPartnerFn && palaceSet.has(nhatLucPartnerFn)),
            },
            supportingEvidence: axisSupporting,
            countervailingEvidence: axisCountervailing,
            neutralEvidence: axisNeutral,
            unresolvedDecisions: axisUnresolved,
            netting: false,
            winner: null,
            numericScore: null,
            confidencePercentage: null,
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            publicExposure: false,
            decisionOutcome: 'AI_NO_DECISION',
        };
    }

    return pairedAxes;
}

function buildLayer4ControlledSynthesis(chart, layer1, layer2, layer3) {
    // Canonical deduplication by unitId
    const dedupMap = new Map();
    let duplicateUnitsPrevented = layer1.duplicateUnitsPrevented ?? 0;

    for (let i = 0; i < layer1.releasedUnits.length; i += 1) {
        const u = layer1.releasedUnits[i];
        if (dedupMap.has(u.unitId)) {
            duplicateUnitsPrevented += 1;
            continue;
        }
        dedupMap.set(u.unitId, u);
    }

    const deduplicatedUnits = [...dedupMap.values()].sort((a, b) => a.unitId.localeCompare(b.unitId));
    const uniqueUnitIds = deduplicatedUnits.map((u) => u.unitId);

    // Partition into supporting vs countervailing vs neutral (each unique unitId appears in exactly one bucket)
    const supportingEvidence = [];
    const countervailingEvidence = [];
    const neutralEvidence = [];

    const palacePolarities = new Map();

    for (let i = 0; i < deduplicatedUnits.length; i += 1) {
        const u = deduplicatedUnits[i];
        const entry = {
            kind: 'RELEASED_UNIT',
            unitId: u.unitId,
            candidateId: u.candidateId,
            contentDigest: u.contentDigest,
            starId: u.starId,
            palaceId: u.palaceId,
            polarity: u.polarity,
            attributionVi: u.attributionVi,
            sourceDisclosureVi: u.sourceDisclosureVi,
            provenance: u.provenance,
        };

        if (!palacePolarities.has(u.palaceId)) {
            palacePolarities.set(u.palaceId, { favourable: [], unfavourable: [], mixed: [] });
        }
        const bucket = palacePolarities.get(u.palaceId);

        if (u.polarity === 'favourable') {
            supportingEvidence.push(entry);
            bucket.favourable.push(u.unitId);
        } else if (u.polarity === 'unfavourable' || u.polarity === 'mixed') {
            countervailingEvidence.push(entry);
            if (u.polarity === 'unfavourable') {
                bucket.unfavourable.push(u.unitId);
            } else {
                bucket.mixed.push(u.unitId);
            }
        } else {
            neutralEvidence.push(entry);
        }
    }

    // Collect contradictory interpretations without netting or picking a winner
    const contradictoryInterpretations = [];

    // 1. Same-palace opposing polarities across released V3 units
    for (const [palaceId, buckets] of palacePolarities.entries()) {
        if (buckets.favourable.length > 0 && buckets.unfavourable.length > 0) {
            contradictoryInterpretations.push({
                kind: 'SAME_PALACE_OPPOSING_POLARITY',
                palaceId,
                favourableUnitIds: [...buckets.favourable].sort(),
                unfavourableUnitIds: [...buckets.unfavourable].sort(),
                netting: false,
                winner: null,
                decisionOutcome: 'AI_NO_DECISION',
            });
        }
    }

    // 2. Trung Châu Lục Bân Triệu vs Vương Đình Chi divergences
    for (let i = 0; i < layer2.lucVuongDivergences.length; i += 1) {
        const div = layer2.lucVuongDivergences[i];
        contradictoryInterpretations.push({
            kind: 'TRUNG_CHAU_LUC_VUONG_DIVERGENCE',
            palaceId: div.functionId,
            systemId: div.systemId,
            lucBanTrieuState: div.lucBanTrieuState,
            vuongDinhChiState: div.vuongDinhChiState,
            netting: false,
            winner: null,
            decisionOutcome: 'AI_NO_DECISION',
        });
    }

    // 3. Cross-school Tứ Hóa stem dispute for this chart's birth-year stem
    if (layer3.birthYearStem?.isDisputedStem) {
        contradictoryInterpretations.push({
            kind: 'CROSS_SCHOOL_TU_HOA_STEM_DISPUTE',
            stemName: layer3.birthYearStem.stemName,
            schools: layer3.crossSchoolTuHoaMatrix?.schools ?? [],
            crossSchoolRow: layer3.birthYearStem.crossSchoolRow,
            netting: false,
            winner: null,
            decisionOutcome: 'AI_NO_DECISION',
        });
    }

    // Collect unresolved decisions (domain holds + undetermined V3 units + cross-school Tứ Hóa)
    const unresolvedDecisions = [
        {
            decisionKey: 'MDC-D2/1',
            domain: 'FORMATION_PROSE_AUTHORITY',
            status: 'BLOCKED_UNADOPTED',
            winner: null,
        },
        {
            decisionKey: 'MDC-D4/1',
            domain: 'WHOLE_CHART_SYNTHESIS_METHOD',
            status: 'BLOCKED_UNADOPTED',
            winner: null,
        },
        {
            decisionKey: 'MDC-D5/1',
            domain: 'VCD_STAR_BORROWING',
            status: 'BLOCKED_UNADOPTED',
            winner: null,
        },
        {
            decisionKey: DK.D7_LN1,
            domain: 'TEMPORAL_AND_NON_NATAL_PHI_TINH',
            status: 'BLOCKED_UNADOPTED',
            winner: null,
        },
    ];

    if (layer3.birthYearStem?.isDisputedStem) {
        unresolvedDecisions.push({
            decisionKey: 'CROSS-SCHOOL-TU-HOA-STEM',
            domain: `TU_HOA_STEM_${layer3.birthYearStem.stemName}`,
            status: 'AI_NO_DECISION',
            winner: null,
        });
    }

    for (let i = 0; i < layer1.undeterminedUnits.length; i += 1) {
        const u = layer1.undeterminedUnits[i];
        unresolvedDecisions.push({
            decisionKey: u.unitId,
            domain: 'V3_UNIT_UNDETERMINED',
            starId: u.starId,
            palaceId: u.palaceId,
            status: 'UNDETERMINED',
            winner: null,
        });
    }

    const natalVsTemporalScope = {
        natalScope: 'COMPUTED_NATAL_ONLY',
        temporalScope: 'BLOCKED_UNADOPTED',
        d7AuthorityKey: DK.D7_LN1,
        d7Status: 'BLOCKED_UNADOPTED',
        d7Adopted: false,
        temporalProseAllowed: false,
        nonNatalPhiTinhBlocked: true,
        periodRelabelOfNatalUnits: 'FORBIDDEN',
    };

    const limitations = [
        'PRIVATE_DIAGNOSTIC_ONLY: Publication is strictly WITHHELD and publicExposure is false.',
        'NO_POLARITY_NETTING_OR_SCORING: Supporting and countervailing evidence are preserved side-by-side without numeric scores, percentages, or net polarity.',
        'CROSS_SCHOOL_NO_WINNER: Nam Phái, Trung Châu (Lục/Vương), Bắc Phái, and Khâm Thiên divergences remain unresolved (winner: null, decisionOutcome: AI_NO_DECISION).',
        'TEMPORAL_D7_BLOCKED_UNADOPTED: Đại Hạn, Lưu Niên, Tiểu Vận, and non-natal Phi Tinh remain strictly BLOCKED_UNADOPTED under MDC-D7/1.',
        'SOURCE_AUTHENTICATION_UNRESOLVED: Classical source authentication and rights clearance remain unverified/unresolved.',
        'NO_DEFINITE_PERSONAL_PREDICTIONS: Definite medical, mortality, fertility, or personal fate predictions are forbidden.',
    ];

    const pairedAxes = buildPairedAxesSynthesis(
        chart,
        deduplicatedUnits,
        layer1,
        layer2,
        layer3,
        unresolvedDecisions
    );

    return {
        ...CONTROLLED_SYNTHESIS_POLICY_INVARIANTS,
        deduplicatedUnitCount: deduplicatedUnits.length,
        duplicateUnitsPrevented,
        uniqueUnitIds,
        pairedAxes,
        supportingEvidence,
        countervailingEvidence,
        neutralEvidence,
        contradictoryInterpretations,
        unresolvedDecisions,
        natalVsTemporalScope,
        limitations,
    };
}

/**
 * Builds a deterministic, deep-frozen, four-layer controlled synthesis & Phi Tinh diagnostic report.
 * Accepts either a birthInput ({ year, month, day, hour, gender }) or a pre-cast normalized chart.
 * Strictly private/inert: publication WITHHELD, interpretationAllowed false, publicExposure false.
 */
export function buildControlledSynthesisDiagnostic(birthInputOrChart, options = {}) {
    if (options !== undefined && (options === null || typeof options !== 'object' || Array.isArray(options) || types.isProxy(options) || hasHostileDescriptors(options))) {
        return buildRefusedDiagnostic('INVALID_OPTIONS');
    }

    const spoofedFlags = [
        ...detectSpoofedFlags(options),
        ...detectSpoofedFlags(birthInputOrChart),
    ];
    if (spoofedFlags.length > 0) {
        return buildRefusedDiagnostic('SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED', { spoofedFlags });
    }

    let chart = null;
    let effectiveBirthInput = null;
    let castProvenance = 'ENGINE_CAST';

    if (isNormalizedChart(birthInputOrChart)) {
        chart = birthInputOrChart;
        effectiveBirthInput = extractBirthInputFromChart(chart);
        castProvenance = 'PRECAST_NORMALIZED_CHART';
    } else if (birthInputOrChart && typeof birthInputOrChart === 'object' && !Array.isArray(birthInputOrChart) && !types.isProxy(birthInputOrChart)) {
        try {
            const cast = castLocalChart(birthInputOrChart);
            if (!cast?.normalizedChart?.ok) {
                return buildRefusedDiagnostic('CHART_CAST_FAILED');
            }
            chart = cast.normalizedChart;
            effectiveBirthInput = extractBirthInputFromChart(chart);
            castProvenance = 'ENGINE_CAST';
        } catch {
            return buildRefusedDiagnostic('INVALID_BIRTH_INPUT');
        }
    } else {
        return buildRefusedDiagnostic('INVALID_INPUT');
    }

    const v3Runtime = options?.v3Runtime ?? defaultV3Release;

    const layer1NamPhaiV3 = collectLayer1NamPhaiV3(chart, effectiveBirthInput, v3Runtime);
    const layer2TrungChau60 = collectLayer2TrungChau60(chart);
    const layer3TuHoaPhiTinh = collectLayer3TuHoaPhiTinh(chart, effectiveBirthInput);
    const layer4ControlledSynthesis = buildLayer4ControlledSynthesis(
        chart,
        layer1NamPhaiV3,
        layer2TrungChau60,
        layer3TuHoaPhiTinh
    );

    const chartMeta = {
        castProvenance,
        engineProfile: { ...LOCAL_PROFILE },
        lunar: {
            canIndex: chart.lunar?.canIndex ?? null,
            can: chart.lunar?.can ?? null,
            chiIndex: chart.lunar?.chiIndex ?? null,
            chi: chart.lunar?.chi ?? null,
            lunarYear: chart.lunar?.lunarYear ?? null,
            lunarMonth: chart.lunar?.lunarMonth ?? null,
            lunarDay: chart.lunar?.lunarDay ?? null,
        },
        menhBranchId: chart.palaces.find((p) => p.functionId === 'menh')?.branchId ?? null,
        thanBranchId: chart.palaces.find((p) => p.isThan)?.branchId ?? null,
    };

    const base = {
        schema: CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA,
        ok: true,
        status: 'DIAGNOSTIC_READY_INERT',
        reasonCode: null,
        spoofedFlags: [],
        ...CONTROLLED_SYNTHESIS_POLICY_INVARIANTS,
        policyInvariants: { ...CONTROLLED_SYNTHESIS_POLICY_INVARIANTS },
        chartMeta,
        layer1NamPhaiV3,
        layer2TrungChau60,
        layer3TuHoaPhiTinh,
        layer4ControlledSynthesis,
    };

    const diagnosticDigest = sha256Canonical(base);
    return deepFreeze({ ...base, diagnosticDigest });
}

/**
 * Fail-closed invariant self-auditor for a Controlled Synthesis Diagnostic report.
 * Detects forbidden evaluative keys (score, confidencePct, netPolarity), non-null winners,
 * non-null numeric scores/confidence percentages, polarity netting, duplicate unit IDs,
 * temporal D-7 boundary violations, and any public/publication leak.
 */
export function auditControlledSynthesisDiagnostic(report) {
    const violations = [];

    if (!report || typeof report !== 'object' || Array.isArray(report) || types.isProxy(report)) {
        return deepFreeze({
            ok: false,
            status: 'AUDIT_FAILED',
            violationCount: 1,
            violations: ['INVALID_REPORT_OBJECT'],
        });
    }

    // 1. Recursive scan for forbidden keys, forged winners, and public/publication leaks
    const seenObjects = new WeakSet();
    const walk = (node, path) => {
        if (node === null || typeof node !== 'object') return;
        if (seenObjects.has(node)) return;
        seenObjects.add(node);

        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) {
                walk(node[i], `${path}[${i}]`);
            }
            return;
        }

        const keys = Object.keys(node);
        for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            const v = node[k];
            const p = path ? `${path}.${k}` : k;

            if (FORBIDDEN_EVALUATIVE_KEYS.has(k)) {
                violations.push(`FORBIDDEN_KEY:${p}`);
            }
            if (k === 'winner' && v !== null) {
                violations.push(`FORGED_WINNER:${p}=${String(v)}`);
            }
            if (k === 'numericScore' && v !== null) {
                violations.push(`FORGED_NUMERIC_SCORE:${p}=${String(v)}`);
            }
            if (k === 'confidencePercentage' && v !== null) {
                violations.push(`FORGED_CONFIDENCE_PERCENTAGE:${p}=${String(v)}`);
            }
            if (k === 'netting' && v !== false) {
                violations.push(`FORBIDDEN_POLARITY_NETTING:${p}=${String(v)}`);
            }
            if (k === 'definitePersonalPredictionsAllowed' && v !== false) {
                violations.push(`FORBIDDEN_DEFINITE_PREDICTION:${p}=${String(v)}`);
            }
            if (k === 'publicExposure' && v !== false) {
                violations.push(`PUBLIC_EXPOSURE_LEAK:${p}=${String(v)}`);
            }
            if (k === 'interpretationAllowed' && v !== false) {
                violations.push(`INTERPRETATION_ALLOWED_LEAK:${p}=${String(v)}`);
            }
            if (k === 'publication' && v !== 'WITHHELD') {
                violations.push(`PUBLICATION_LEAK:${p}=${String(v)}`);
            }
            if (k === 'editorialRelease' && v !== 'WITHHELD') {
                violations.push(`EDITORIAL_RELEASE_LEAK:${p}=${String(v)}`);
            }
            if (k === 'd7Adopted' && v !== false) {
                violations.push(`TEMPORAL_D7_ADOPTED_LEAK:${p}=${String(v)}`);
            }
            if (k === 'temporalProseAllowed' && v !== false) {
                violations.push(`TEMPORAL_PROSE_LEAK:${p}=${String(v)}`);
            }

            walk(v, p);
        }
    };
    walk(report, '');

    // 2. Top-level mandatory policy invariant checks
    if (report.publicExposure !== false) violations.push('MISSING_OR_INVALID_TOP_PUBLIC_EXPOSURE');
    if (report.publication !== 'WITHHELD') violations.push('MISSING_OR_INVALID_TOP_PUBLICATION');
    if (report.interpretationAllowed !== false) violations.push('MISSING_OR_INVALID_TOP_INTERPRETATION_ALLOWED');
    if (report.netting !== false) violations.push('MISSING_OR_INVALID_TOP_NETTING');
    if (report.winner !== null) violations.push('MISSING_OR_INVALID_TOP_WINNER');
    if (report.numericScore !== null) violations.push('MISSING_OR_INVALID_TOP_NUMERIC_SCORE');
    if (report.confidencePercentage !== null) violations.push('MISSING_OR_INVALID_TOP_CONFIDENCE_PERCENTAGE');
    if (report.definitePersonalPredictionsAllowed !== false) {
        violations.push('MISSING_OR_INVALID_TOP_DEFINITE_PREDICTIONS_FLAG');
    }

    // 3. Layer 1 & Layer 4 duplicate unitId audit
    const l1Units = report.layer1NamPhaiV3?.releasedUnits;
    if (Array.isArray(l1Units)) {
        const seenL1 = new Set();
        for (let i = 0; i < l1Units.length; i += 1) {
            const uid = l1Units[i]?.unitId;
            if (typeof uid !== 'string' || uid.length === 0) {
                violations.push(`INVALID_UNIT_ID:layer1NamPhaiV3.releasedUnits[${i}]`);
            } else if (seenL1.has(uid)) {
                violations.push(`DUPLICATE_UNIT_ID:layer1:${uid}`);
            } else {
                seenL1.add(uid);
            }
        }
    }

    const l4 = report.layer4ControlledSynthesis;
    if (l4 && typeof l4 === 'object') {
        const uniqueIds = l4.uniqueUnitIds;
        if (Array.isArray(uniqueIds)) {
            const seenUnique = new Set();
            for (let i = 0; i < uniqueIds.length; i += 1) {
                const uid = uniqueIds[i];
                if (seenUnique.has(uid)) {
                    violations.push(`DUPLICATE_UNIT_ID:layer4.uniqueUnitIds:${uid}`);
                } else {
                    seenUnique.add(uid);
                }
            }
            if (l4.deduplicatedUnitCount !== seenUnique.size) {
                violations.push(`DEDUP_COUNT_MISMATCH:${l4.deduplicatedUnitCount}!=${seenUnique.size}`);
            }
        }

        const bucketSeen = new Set();
        const buckets = [
            ['supportingEvidence', l4.supportingEvidence],
            ['countervailingEvidence', l4.countervailingEvidence],
            ['neutralEvidence', l4.neutralEvidence],
        ];
        for (let b = 0; b < buckets.length; b += 1) {
            const [bucketName, arr] = buckets[b];
            if (!Array.isArray(arr)) continue;
            for (let i = 0; i < arr.length; i += 1) {
                const uid = arr[i]?.unitId;
                if (typeof uid !== 'string' || uid.length === 0) {
                    violations.push(`INVALID_UNIT_ID:layer4.${bucketName}[${i}]`);
                } else if (bucketSeen.has(uid)) {
                    violations.push(`DUPLICATE_UNIT_ID:layer4.${bucketName}:${uid}`);
                } else {
                    bucketSeen.add(uid);
                }
            }
        }

        const scope = l4.natalVsTemporalScope;
        if (!scope || scope.d7Status !== 'BLOCKED_UNADOPTED' || scope.temporalScope !== 'BLOCKED_UNADOPTED' || scope.d7Adopted !== false) {
            violations.push('TEMPORAL_D7_BOUNDARY_VIOLATION');
        }

        const pairedAxes = l4.pairedAxes;
        if (pairedAxes !== undefined) {
            if (!pairedAxes || typeof pairedAxes !== 'object' || Array.isArray(pairedAxes)) {
                violations.push('INVALID_PAIRED_AXES_OBJECT');
            } else {
                for (let a = 0; a < CONTROLLED_SYNTHESIS_PAIRED_AXES.length; a += 1) {
                    const axisId = CONTROLLED_SYNTHESIS_PAIRED_AXES[a].axisId;
                    const axis = pairedAxes[axisId];
                    if (!axis || typeof axis !== 'object') {
                        violations.push(`MISSING_PAIRED_AXIS:${axisId}`);
                        continue;
                    }
                    if (axis.netting !== false) violations.push(`PAIRED_AXIS_NETTING_VIOLATION:${axisId}`);
                    if (axis.winner !== null) violations.push(`PAIRED_AXIS_WINNER_VIOLATION:${axisId}`);
                    if (axis.numericScore !== null) violations.push(`PAIRED_AXIS_SCORE_VIOLATION:${axisId}`);
                    if (axis.publicExposure !== false) violations.push(`PAIRED_AXIS_PUBLIC_EXPOSURE:${axisId}`);
                    if (Array.isArray(axis.releasedUnitIds)) {
                        const seenAxis = new Set();
                        for (let j = 0; j < axis.releasedUnitIds.length; j += 1) {
                            const uid = axis.releasedUnitIds[j];
                            if (seenAxis.has(uid)) {
                                violations.push(`DUPLICATE_UNIT_ID:pairedAxes.${axisId}:${uid}`);
                            } else {
                                seenAxis.add(uid);
                            }
                        }
                    }
                }
            }
        }
    }

    const sortedViolations = [...new Set(violations)].sort();
    return deepFreeze({
        ok: sortedViolations.length === 0,
        status: sortedViolations.length === 0 ? 'AUDIT_PASSED' : 'AUDIT_FAILED',
        violationCount: sortedViolations.length,
        violations: sortedViolations,
    });
}
