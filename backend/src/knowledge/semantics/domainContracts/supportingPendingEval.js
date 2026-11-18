// Fail-closed evaluator for READY_PENDING_DECISION supporting-star cohorts (MDC-SUPCTX/1, MDC-SUPBR/1, MDC-SUPGRP/1, MDC-SUPSET/1).
// Never activates unapproved contracts; returns UNRESOLVED whenever any required decision key is absent from `active`.
import { checkSupCtxGate, evalSupZoneTail, evalSupSolo, evalSupXiangSheng } from './supCtx.js';
import { checkSupportingDualGates, evaluateSupBrLeaf, isSupBrJ2BoundUnit, loadSupportingBrightnessProfile } from './supBr.js';
import { checkSupGrpGate, evalSupGrpCohost, SUPGRP_DECISION_KEY, VALID_FUNCTIONAL_PALACES } from './supGrp.js';
import { checkSupSetGate, evalSupSetMatch, SUPSET_DECISION_KEYS } from './supSet.js';
import { DK } from './contracts.js';

let cachedProfile = null;
const getProfile = () => (cachedProfile ??= loadSupportingBrightnessProfile());

const branchOffset = (branchId, delta) => ((branchId - 1 + delta + 12) % 12) + 1;

const SUPSET_KEY_SET = new Set(Object.values(SUPSET_DECISION_KEYS));
const SUPSET_LEAF_KIND = Object.freeze({
    supset_ji: 'ji',
    supset_sisha: 'sisha',
    supset_sha: 'sha',
});
const SUPSET_LEAF_KEY = Object.freeze({
    supset_ji: SUPSET_DECISION_KEYS.SUP_JI,
    supset_sisha: SUPSET_DECISION_KEYS.SUP_SISHA,
    supset_sha: SUPSET_DECISION_KEYS.SUP_SHA,
});
const SUPSET_VALID_MODES = new Set([undefined, 'exclusion', 'softening', 'adverse_only', 'condition', 'positive']);

function deepFreeze(val) {
    if (!val || typeof val !== 'object' || Object.isFrozen(val)) return val;
    Object.freeze(val);
    if (Array.isArray(val)) {
        for (const item of val) deepFreeze(item);
    } else if (!(val instanceof Set) && !(val instanceof Map)) {
        for (const key of Object.keys(val)) deepFreeze(val[key]);
    }
    return val;
}

function starSet(palace) {
    if (!palace || typeof palace !== 'object' || !Array.isArray(palace.stars)) return new Set();
    const out = new Set();
    for (const s of palace.stars) {
        if (typeof s?.starId === 'string' && s.starId.trim()) {
            out.add(s.starId);
        }
    }
    return out;
}

function zoneStars(p, byBranch) {
    const opp = byBranch.get(branchOffset(p.branchId, 6));
    const tri1 = byBranch.get(branchOffset(p.branchId, 4));
    const tri2 = byBranch.get(branchOffset(p.branchId, 8));
    const tam = new Set([...starSet(p), ...starSet(opp), ...starSet(tri1), ...starSet(tri2)]);
    return { hostStars: starSet(p), oppositeStars: starSet(opp), tamPhuongStars: tam };
}

function evalSupSetLeaf(leaf, { byFunc, byBranch, active, results, p2Unit }) {
    const gate = checkSupSetGate([SUPSET_LEAF_KEY[leaf.op]], active);
    if (!gate.ok) {
        return { done: deepFreeze({ status: 'UNRESOLVED', reasons: [...gate.reasons] }) };
    }
    if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
        return { done: deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`] }) };
    }
    const p = byFunc.get(leaf.target);
    if (!p) {
        return { done: deepFreeze({ status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${leaf.target}`] }) };
    }
    if (!Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) {
        return { done: deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_PALACE_BRANCH:${leaf.target}`] }) };
    }
    if (!SUPSET_VALID_MODES.has(leaf.mode)) {
        return { done: deepFreeze({ status: 'UNRESOLVED', reasons: [`UNSUPPORTED_SUPSET_MODE:${String(leaf.mode)}`] }) };
    }
    const { hostStars, oppositeStars, tamPhuongStars } = zoneStars(p, byBranch);
    const effectiveHostStarId = leaf.hostStarId === undefined ? p2Unit?.starId : leaf.hostStarId;
    const setRes = evalSupSetMatch({
        kind: SUPSET_LEAF_KIND[leaf.op],
        ...(leaf.verb !== undefined ? { verb: leaf.verb } : {}),
        hostStarId: effectiveHostStarId,
        cohostStarIds: leaf.cohostStarIds,
        hostStars,
        oppositeStars,
        tamPhuongStars,
        target: leaf.target,
        active,
    });
    const widerExtra = setRes.disclosedWiderArm ? { disclosedWiderArm: [...setRes.disclosedWiderArm] } : {};
    if (setRes.result === 'UNRESOLVED') {
        return {
            done: deepFreeze({
                status: 'UNRESOLVED',
                reasons: [setRes.reason ?? 'SUPSET_UNRESOLVED'],
                ...widerExtra,
            }),
        };
    }
    if (leaf.mode === 'adverse_only' || leaf.mode === 'condition' || leaf.mode === 'positive') {
        if (setRes.result !== 'MATCH') {
            const fallback = leaf.mode === 'adverse_only' ? 'ADVERSE_TAIL_ABSENT' : 'SUPSET_CONDITION_ABSENT';
            return {
                done: deepFreeze({
                    status: 'NO_MATCH',
                    reasons: [setRes.reason ?? fallback],
                    ...widerExtra,
                }),
            };
        }
        return {
            entry: { op: leaf.op, status: 'MATCH', reason: setRes.reason, matchedStars: [...setRes.matchedStars], ...widerExtra },
        };
    }
    if (setRes.result === 'MATCH') {
        const reason = leaf.mode === 'softening' ? 'SUPSET_SOFTENING_TAIL_IN_HOST' : 'SUPSET_EXCLUSION_IN_HOST';
        return {
            done: deepFreeze({
                status: 'EXCLUDED',
                reasons: [reason],
                ...widerExtra,
                leaves: [
                    ...results,
                    { op: leaf.op, status: 'EXCLUDED', reason: setRes.reason, matchedStars: [...setRes.matchedStars], ...widerExtra },
                ],
            }),
        };
    }
    return {
        entry: { op: leaf.op, status: setRes.result, reason: setRes.reason, ...widerExtra },
    };
}

function normalizeGender(raw) {
    if (raw === 1) return 'male';
    if (raw === 0 || raw === -1) return 'female';
    if (typeof raw === 'string') {
        const norm = raw.normalize('NFC').trim().toLowerCase();
        if (norm === '1' || norm === 'nam' || norm === 'male') return 'male';
        if (norm === '0' || norm === '-1' || norm === 'nu' || norm === 'nữ' || norm === 'female') return 'female';
    }
    return null;
}

function validatePredicateItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
        return deepFreeze({ status: 'UNRESOLVED', reasons: ['EMPTY_PREDICATE'] });
    }
    for (const leaf of items) {
        if (!leaf || typeof leaf !== 'object' || Array.isArray(leaf) || typeof leaf.op !== 'string' || !leaf.op.trim()) {
            return deepFreeze({ status: 'UNRESOLVED', reasons: ['INVALID_PREDICATE_LEAF'] });
        }
        if (leaf.op === 'and') {
            const subErr = validatePredicateItems(leaf.items);
            if (subErr) return subErr;
        } else if (leaf.op === 'or') {
            if (!Array.isArray(leaf.items) || leaf.items.length === 0) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: ['EMPTY_OR_PREDICATE'] });
            }
            const subErr = validatePredicateItems(leaf.items);
            if (subErr) return subErr;
        }
    }
    return null;
}

function evalLeaves(items, { byFunc, byBranch, chart, active, profile, p2Unit }) {
    const structErr = validatePredicateItems(items);
    if (structErr) return structErr;

    const results = [];
    for (const leaf of items) {
        if (leaf.op === 'and') {
            const subRes = evalLeaves(leaf.items, { byFunc, byBranch, chart, active, profile, p2Unit });
            if (subRes.status !== 'MATCH') {
                if (subRes.status === 'EXCLUDED' && results.length > 0) {
                    return deepFreeze({
                        ...subRes,
                        leaves: [...results, ...(Array.isArray(subRes.leaves) ? subRes.leaves : [])],
                    });
                }
                return subRes;
            }
            results.push({ op: 'and', status: 'MATCH', leaves: subRes.leaves });
            continue;
        }

        if (leaf.op === 'or') {
            const branchOutcomes = leaf.items.map((sub) =>
                evalLeaves(sub.op === 'and' ? sub.items : [sub], { byFunc, byBranch, chart, active, profile, p2Unit }),
            );
            const matched = branchOutcomes.find((o) => o.status === 'MATCH');
            if (matched) {
                results.push({ op: 'or', status: 'MATCH', leaves: matched.leaves });
                continue;
            }
            const unresolved = branchOutcomes.find((o) => o.status === 'UNRESOLVED');
            if (unresolved) return unresolved;
            const triggeredExcluded = branchOutcomes.find(
                (o) => o.status === 'EXCLUDED' && Array.isArray(o.leaves) && o.leaves.length > 1,
            );
            if (triggeredExcluded) return triggeredExcluded;
            const noMatch = branchOutcomes.find((o) => o.status === 'NO_MATCH');
            if (noMatch) return noMatch;
            const excluded = branchOutcomes.find((o) => o.status === 'EXCLUDED');
            if (excluded) return excluded;
            return deepFreeze({ status: 'UNRESOLVED', reasons: ['EMPTY_OR_PREDICATE'] });
        }

        if (leaf.op === 'star_present') {
            if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`] });
            }
            if (typeof leaf.starId !== 'string' || !leaf.starId.trim()) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: ['INVALID_STAR_ID'] });
            }
            const p = byFunc.get(leaf.target);
            const hit = p ? starSet(p).has(leaf.starId) : false;
            if (!hit) return deepFreeze({ status: 'NO_MATCH', reasons: [`HOST_ABSENT:${leaf.starId}@${leaf.target}`] });
            results.push({ op: leaf.op, status: 'MATCH' });
        } else if (leaf.op === 'native_sex') {
            if (leaf.sex !== 'male' && leaf.sex !== 'female') {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_NATIVE_SEX:${String(leaf.sex)}`] });
            }
            const rawGender = chart?.input?.gender ?? chart?.gender ?? chart?.meta?.gender;
            const g = normalizeGender(rawGender);
            if (!g) return deepFreeze({ status: 'UNRESOLVED', reasons: ['GENDER_UNKNOWN'] });
            if (g !== leaf.sex) return deepFreeze({ status: 'NO_MATCH', reasons: [`GENDER_MISMATCH:${g}`] });
            results.push({ op: leaf.op, status: 'MATCH' });
        } else if (leaf.op === 'brightness') {
            if (!active.has(DK.SUP_BR)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_BR}`] });
            }
            if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`] });
            }
            const p = byFunc.get(leaf.target);
            if (!p) return deepFreeze({ status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${leaf.target}`] });
            if (typeof leaf.star !== 'string' || !leaf.star.trim() || leaf.starId !== undefined) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: ['UNSUPPORTED_LEAF_ENCODING'] });
            }
            const hasExplicitSource = Boolean(
                p2Unit && (
                    p2Unit.source !== undefined
                    || p2Unit.locator?.source !== undefined
                    || p2Unit.binding?.clauseSource !== undefined
                    || Array.isArray(p2Unit.binding?.sources)
                ),
            );
            const unitForBr = hasExplicitSource ? p2Unit : { source: 'J2' };
            if (!isSupBrJ2BoundUnit(unitForBr)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: ['PROFILE_NOT_BOUND'] });
            }
            const present = starSet(p).has(leaf.star);
            if (!present) return deepFreeze({ status: 'NO_MATCH', reasons: [`HOST_ABSENT:${leaf.star}@${leaf.target}`] });
            const r = evaluateSupBrLeaf({
                starId: leaf.star,
                branchId: p.branchId,
                grades: leaf.grades,
                profile: profile ?? getProfile(),
                active,
                unit: unitForBr,
                starPresentAtTarget: true,
            });
            if (r.status === 'UNRESOLVED') {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [...r.detail.reasons] });
            }
            if (r.status === 'NO_MATCH') {
                return deepFreeze({ status: 'NO_MATCH', reasons: [`BRIGHTNESS_MISMATCH:${r.detail.evaluatedGrade.grade}`] });
            }
            results.push({ op: leaf.op, status: 'MATCH', grade: r.detail.evaluatedGrade.grade });
        } else if (leaf.op === 'supctx_zone_tail') {
            if (!active.has(DK.SUP_ZONE)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`] });
            }
            if (leaf.mode !== undefined && leaf.mode !== 'exclusion' && leaf.mode !== 'adverse_only') {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`UNSUPPORTED_SUPCTX_MODE:${String(leaf.mode)}`] });
            }
            if (leaf.mode !== 'adverse_only' && !active.has(DK.SUP_EX1)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_EX1}`] });
            }
            if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`] });
            }
            const p = byFunc.get(leaf.target);
            if (!p) return deepFreeze({ status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${leaf.target}`] });
            if (!Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_PALACE_BRANCH:${leaf.target}`] });
            }
            const { hostStars, oppositeStars, tamPhuongStars } = zoneStars(p, byBranch);
            const effectiveHostStarId = leaf.hostStarId === undefined ? p2Unit?.starId : leaf.hostStarId;
            const tail = evalSupZoneTail({
                verb: leaf.verb,
                tailStars: leaf.tailStars,
                hostStarId: effectiveHostStarId,
                cohostStarIds: leaf.cohostStarIds,
                hostStars,
                oppositeStars,
                tamPhuongStars,
            });
            if (tail.result === 'UNRESOLVED') {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [tail.reason ?? 'SUPCTX_TAIL_UNRESOLVED'] });
            }
            if (leaf.mode === 'adverse_only') {
                if (tail.result !== 'MATCH') {
                    return deepFreeze({ status: 'NO_MATCH', reasons: [tail.reason ?? 'ADVERSE_TAIL_ABSENT'] });
                }
                results.push({ op: leaf.op, status: 'MATCH', reason: tail.reason });
            } else {
                if (tail.result === 'MATCH') {
                    return deepFreeze({
                        status: 'EXCLUDED',
                        reasons: ['SUP_EX1_ADVERSE_TAIL_IN_HOST'],
                        leaves: [...results, { op: leaf.op, status: 'EXCLUDED', reason: tail.reason }],
                    });
                }
                results.push({ op: leaf.op, status: tail.result, reason: tail.reason });
            }
        } else if (leaf.op === 'supctx_solo') {
            if (!active.has(DK.SUP_SOLO)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_SOLO}`] });
            }
            if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`] });
            }
            const p = byFunc.get(leaf.target);
            if (!p) return deepFreeze({ status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${leaf.target}`] });
            const effectiveHostStarId = leaf.hostStarId === undefined ? p2Unit?.starId : leaf.hostStarId;
            const solo = evalSupSolo({
                hostStarId: effectiveHostStarId,
                hostStars: starSet(p),
                ...(leaf.entryExtraStars !== undefined ? { entryExtraStars: leaf.entryExtraStars } : {}),
            });
            if (solo.result === 'UNRESOLVED') {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [solo.reason] });
            }
            if (solo.result === 'NO_MATCH') {
                return deepFreeze({ status: 'NO_MATCH', reasons: [solo.reason ?? 'NOT_SOLO'] });
            }
            results.push({ op: leaf.op, status: 'MATCH', reason: solo.reason });
        } else if (leaf.op === 'supctx_xiangsheng') {
            if (!active.has(DK.SUP_XIANGSHENG)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_XIANGSHENG}`] });
            }
            if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`] });
            }
            const p = byFunc.get(leaf.target);
            if (!p) return deepFreeze({ status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${leaf.target}`] });
            if (!Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_PALACE_BRANCH:${leaf.target}`] });
            }
            const starId = leaf.starId !== undefined
                ? leaf.starId
                : (leaf.hostStarId !== undefined ? leaf.hostStarId : p2Unit?.starId);
            if (typeof starId !== 'string' || !starId.trim()) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: ['INVALID_STAR_ID'] });
            }
            if (!starSet(p).has(starId)) {
                return deepFreeze({ status: 'NO_MATCH', reasons: [`HOST_ABSENT:${starId}@${leaf.target}`] });
            }
            const xs = evalSupXiangSheng({ starId, branchId: p.branchId });
            if (xs.result === 'UNRESOLVED') {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [xs.reason ?? 'XIANGSHENG_OPEN'] });
            }
            if (xs.result === 'NO_MATCH') {
                return deepFreeze({ status: 'NO_MATCH', reasons: [`XIANGSHENG_MISMATCH:${String(starId)}@${p.branchId}`] });
            }
            results.push({ op: leaf.op, status: 'MATCH', reason: xs.reason });
        } else if (leaf.op === 'supgrp_cohost') {
            if (!active.has(SUPGRP_DECISION_KEY)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${SUPGRP_DECISION_KEY}`] });
            }
            if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [`INVALID_TARGET_PALACE:${String(leaf.target)}`] });
            }
            const p = byFunc.get(leaf.target);
            if (!p) return deepFreeze({ status: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${leaf.target}`] });
            if (leaf.hostStarId !== undefined && (typeof leaf.hostStarId !== 'string' || !leaf.hostStarId.trim())) {
                return deepFreeze({ status: 'UNRESOLVED', reasons: ['HOST_NOT_IN_GROUP_PAIR'] });
            }
            const grp = evalSupGrpCohost({
                stars: leaf.stars,
                hostStars: starSet(p),
                target: leaf.target,
                hostStarId: leaf.hostStarId === undefined ? (p2Unit?.starId ?? null) : leaf.hostStarId,
                active,
            });
            if (grp.result === 'UNRESOLVED') {
                return deepFreeze({ status: 'UNRESOLVED', reasons: [grp.reason] });
            }
            if (grp.result === 'NO_MATCH') {
                return deepFreeze({ status: 'NO_MATCH', reasons: [grp.reason] });
            }
            results.push({ op: leaf.op, status: 'MATCH' });
        } else if (Object.hasOwn(SUPSET_LEAF_KIND, leaf.op)) {
            const outcome = evalSupSetLeaf(leaf, { byFunc, byBranch, active, results, p2Unit });
            if (outcome.done) return outcome.done;
            results.push(outcome.entry);
        } else if (leaf.op === 'unresolved') {
            const reason = typeof leaf.reason === 'string' && leaf.reason.trim()
                ? leaf.reason
                : typeof leaf.key === 'string' && leaf.key.trim()
                    ? `UNRESOLVED_OPERAND:${leaf.key}`
                    : typeof leaf.operand === 'string' && leaf.operand.trim()
                        ? `UNRESOLVED_OPERAND:${leaf.operand}`
                        : 'UNRESOLVED_OPERAND';
            return deepFreeze({
                status: 'UNRESOLVED',
                reasons: [reason],
                ...(typeof leaf.key === 'string' && leaf.key.trim() ? { key: leaf.key } : {}),
            });
        } else {
            return deepFreeze({ status: 'UNRESOLVED', reasons: [`UNSUPPORTED_OP:${leaf.op}`] });
        }
    }
    return deepFreeze({ status: 'MATCH', reasons: [], leaves: results });
}

/** Evaluate a READY_PENDING_DECISION supporting p2Unit against a real cast chart and an explicit `active` Set. */
export function evaluateSupportingPendingUnit(opts = {}) {
    if (!opts || typeof opts !== 'object' || Array.isArray(opts)) {
        return deepFreeze({ status: 'UNRESOLVED', reasons: ['INVALID_EVAL_INPUT'] });
    }
    const { p2Unit, chart, active = new Set(), profile = null } = opts;
    if (active !== undefined && active !== null && !(active instanceof Set)) {
        return deepFreeze({ status: 'UNRESOLVED', reasons: ['INVALID_ACTIVE_AUTHORITY_SET'] });
    }
    const effectiveActive = active ?? new Set();

    const req = p2Unit?.requiredDecisions ?? [];
    if (!Array.isArray(req)) {
        return deepFreeze({ status: 'UNRESOLVED', reasons: ['INVALID_REQUIRED_DECISIONS'] });
    }
    const nonGrpNonSetReq = req.filter((k) => k !== SUPGRP_DECISION_KEY && !SUPSET_KEY_SET.has(k));
    const dual = checkSupportingDualGates(nonGrpNonSetReq, effectiveActive);
    if (!dual.allowed) {
        return deepFreeze({
            status: 'UNRESOLVED',
            reasons: [
                ...dual.unknown.map((k) => `UNKNOWN_DECISION_KEY:${k}`),
                ...dual.missing.map((k) => `P2_DECISION_NOT_ACTIVE:${k}`),
            ],
        });
    }
    const grpGate = checkSupGrpGate(req, effectiveActive);
    if (!grpGate.ok) {
        return deepFreeze({ status: 'UNRESOLVED', reasons: [...grpGate.reasons] });
    }
    const setGate = checkSupSetGate(req, effectiveActive);
    if (!setGate.ok) {
        return deepFreeze({ status: 'UNRESOLVED', reasons: [...setGate.reasons] });
    }
    const supCtxKeys = nonGrpNonSetReq.filter((k) => k !== DK.SUP_BR);
    if (supCtxKeys.length) {
        const ctxGate = checkSupCtxGate(supCtxKeys, effectiveActive);
        if (!ctxGate.ok) {
            return deepFreeze({ status: 'UNRESOLVED', reasons: [...ctxGate.reasons] });
        }
    }

    const pred = p2Unit?.predicate;
    if (!pred || typeof pred !== 'object' || Array.isArray(pred) || typeof pred.op !== 'string' || !pred.op.trim()) {
        return deepFreeze({ status: 'UNRESOLVED', reasons: ['MISSING_PREDICATE'] });
    }
    let items;
    if (pred.op === 'and') {
        if (!Array.isArray(pred.items) || pred.items.length === 0) {
            return deepFreeze({ status: 'UNRESOLVED', reasons: ['EMPTY_PREDICATE'] });
        }
        items = pred.items;
    } else {
        items = [pred];
    }
    const structErr = validatePredicateItems(items);
    if (structErr) return structErr;

    if (
        !chart
        || typeof chart !== 'object'
        || Array.isArray(chart)
        || !Array.isArray(chart.palaces)
        || chart.palaces.length === 0
        || !chart.palaces.some((p) => p && typeof p === 'object' && !Array.isArray(p))
    ) {
        return deepFreeze({ status: 'UNRESOLVED', reasons: ['INVALID_CHART_PALACES'] });
    }

    const byFunc = new Map();
    const byBranch = new Map();
    for (const p of chart.palaces) {
        if (!p || typeof p !== 'object' || Array.isArray(p)) continue;
        if (typeof p.functionId === 'string' && p.functionId) byFunc.set(p.functionId, p);
        if (Number.isInteger(p.branchId) && p.branchId >= 1 && p.branchId <= 12) byBranch.set(p.branchId, p);
    }

    return evalLeaves(items, { byFunc, byBranch, chart, active: effectiveActive, profile, p2Unit });
}
