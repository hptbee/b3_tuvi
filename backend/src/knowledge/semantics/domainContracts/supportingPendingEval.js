// Fail-closed evaluator for READY_PENDING_DECISION supporting-star cohorts (MDC-SUPCTX/1, MDC-SUPBR/1, MDC-SUPGRP/1).
// Never activates unapproved contracts; returns UNRESOLVED whenever any required decision key is absent from `active`.
import { checkSupCtxGate, evalSupZoneTail, evalSupSolo } from './supCtx.js';
import { checkSupportingDualGates, evaluateSupBrLeaf, loadSupportingBrightnessProfile } from './supBr.js';
import { checkSupGrpGate, evalSupGrpCohost, SUPGRP_DECISION_KEY, VALID_FUNCTIONAL_PALACES } from './supGrp.js';
import { DK } from './contracts.js';

let cachedProfile = null;
const getProfile = () => (cachedProfile ??= loadSupportingBrightnessProfile());

const branchOffset = (branchId, delta) => ((branchId - 1 + delta + 12) % 12) + 1;

function starSet(palace) {
    return new Set((palace?.stars ?? []).map((s) => s.starId));
}

function normalizeGender(raw) {
    if (raw === 1 || raw === '1' || raw === 'nam' || raw === 'male') return 'male';
    if (raw === 0 || raw === '0' || raw === 'nu' || raw === 'female') return 'female';
    return null;
}

function evalLeaves(items, { byFunc, byBranch, chart, active, profile }) {
    const results = [];
    for (const leaf of items) {
        if (leaf.op === 'or') {
            const branchOutcomes = (leaf.items ?? []).map((sub) =>
                evalLeaves(sub.op === 'and' ? sub.items : [sub], { byFunc, byBranch, chart, active, profile }),
            );
            const matched = branchOutcomes.find((o) => o.status === 'MATCH');
            if (matched) {
                results.push({ op: 'or', status: 'MATCH', leaves: matched.leaves });
                continue;
            }
            const unresolved = branchOutcomes.find((o) => o.status === 'UNRESOLVED');
            if (unresolved) return unresolved;
            const excluded = branchOutcomes.find((o) => o.status === 'EXCLUDED');
            if (excluded) return excluded;
            return branchOutcomes[0] ?? Object.freeze({ status: 'NO_MATCH', reasons: Object.freeze(['OR_NO_MATCH']) });
        }

        if (leaf.op === 'star_present') {
            if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
                return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze([`INVALID_TARGET_PALACE:${String(leaf.target)}`]) });
            }
            const p = byFunc.get(leaf.target);
            const hit = p ? starSet(p).has(leaf.starId) : false;
            if (!hit) return Object.freeze({ status: 'NO_MATCH', reasons: Object.freeze([`HOST_ABSENT:${leaf.starId}@${leaf.target}`]) });
            results.push({ op: leaf.op, status: 'MATCH' });
        } else if (leaf.op === 'native_sex') {
            const g = normalizeGender(chart?.input?.gender);
            if (!g) return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze(['GENDER_UNKNOWN']) });
            if (g !== leaf.sex) return Object.freeze({ status: 'NO_MATCH', reasons: Object.freeze([`GENDER_MISMATCH:${g}`]) });
            results.push({ op: leaf.op, status: 'MATCH' });
        } else if (leaf.op === 'brightness') {
            const p = byFunc.get(leaf.target);
            const present = p ? starSet(p).has(leaf.star) : false;
            if (!present) return Object.freeze({ status: 'NO_MATCH', reasons: Object.freeze([`HOST_ABSENT:${leaf.star}@${leaf.target}`]) });
            const r = evaluateSupBrLeaf({
                starId: leaf.star,
                branchId: p.branchId,
                grades: leaf.grades,
                profile: profile ?? getProfile(),
                active,
                unit: { source: 'J2' },
                starPresentAtTarget: true,
            });
            if (r.status === 'UNRESOLVED') {
                return Object.freeze({ status: 'UNRESOLVED', reasons: r.detail.reasons });
            }
            if (r.status === 'NO_MATCH') {
                return Object.freeze({ status: 'NO_MATCH', reasons: Object.freeze([`BRIGHTNESS_MISMATCH:${r.detail.evaluatedGrade.grade}`]) });
            }
            results.push({ op: leaf.op, status: 'MATCH', grade: r.detail.evaluatedGrade.grade });
        } else if (leaf.op === 'supctx_zone_tail') {
            const p = byFunc.get(leaf.target);
            if (!p) return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze([`PALACE_NOT_FOUND:${leaf.target}`]) });
            const opp = byBranch.get(branchOffset(p.branchId, 6));
            const tri1 = byBranch.get(branchOffset(p.branchId, 4));
            const tri2 = byBranch.get(branchOffset(p.branchId, 8));
            const tam = new Set([...starSet(p), ...starSet(opp), ...starSet(tri1), ...starSet(tri2)]);
            const tail = evalSupZoneTail({
                verb: leaf.verb,
                tailStars: leaf.tailStars,
                hostStarId: leaf.hostStarId,
                hostStars: starSet(p),
                oppositeStars: starSet(opp),
                tamPhuongStars: tam,
            });
            if (tail.result === 'UNRESOLVED') {
                return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze([tail.reason ?? 'SUPCTX_TAIL_UNRESOLVED']) });
            }
            if (leaf.mode === 'adverse_only') {
                if (tail.result !== 'MATCH') {
                    return Object.freeze({ status: 'NO_MATCH', reasons: Object.freeze(['ADVERSE_TAIL_ABSENT']) });
                }
                results.push({ op: leaf.op, status: 'MATCH', reason: tail.reason });
            } else {
                if (tail.result === 'MATCH') {
                    return Object.freeze({
                        status: 'EXCLUDED',
                        reasons: Object.freeze(['SUP_EX1_ADVERSE_TAIL_IN_HOST']),
                        leaves: Object.freeze([...results, { op: leaf.op, status: 'EXCLUDED', reason: tail.reason }]),
                    });
                }
                results.push({ op: leaf.op, status: tail.result, reason: tail.reason });
            }
        } else if (leaf.op === 'supctx_solo') {
            const p = byFunc.get(leaf.target);
            if (!p) return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze([`PALACE_NOT_FOUND:${leaf.target}`]) });
            const solo = evalSupSolo({ hostStarId: leaf.hostStarId, hostStars: starSet(p) });
            if (solo.result === 'UNRESOLVED') {
                return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze([solo.reason]) });
            }
            if (solo.result === 'NO_MATCH') {
                return Object.freeze({ status: 'NO_MATCH', reasons: Object.freeze(['NOT_SOLO']) });
            }
            results.push({ op: leaf.op, status: 'MATCH', reason: solo.reason });
        } else if (leaf.op === 'supgrp_cohost') {
            if (!active?.has(SUPGRP_DECISION_KEY)) {
                return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze([`P2_DECISION_NOT_ACTIVE:${SUPGRP_DECISION_KEY}`]) });
            }
            if (typeof leaf.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(leaf.target)) {
                return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze([`INVALID_TARGET_PALACE:${String(leaf.target)}`]) });
            }
            const p = byFunc.get(leaf.target);
            if (!p) return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze([`PALACE_NOT_FOUND:${leaf.target}`]) });
            const grp = evalSupGrpCohost({ stars: leaf.stars, hostStars: starSet(p), target: leaf.target, active });
            if (grp.result === 'UNRESOLVED') {
                return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze([grp.reason]) });
            }
            if (grp.result === 'NO_MATCH') {
                return Object.freeze({ status: 'NO_MATCH', reasons: Object.freeze([grp.reason]) });
            }
            results.push({ op: leaf.op, status: 'MATCH' });
        } else {
            return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze([`UNSUPPORTED_OP:${leaf.op}`]) });
        }
    }
    return Object.freeze({ status: 'MATCH', reasons: Object.freeze([]), leaves: Object.freeze(results) });
}

/** Evaluate a READY_PENDING_DECISION supporting p2Unit against a real cast chart and an explicit `active` Set. */
export function evaluateSupportingPendingUnit({ p2Unit, chart, active = new Set(), profile = null }) {
    const req = p2Unit?.requiredDecisions ?? [];
    const nonGrpReq = req.filter((k) => k !== SUPGRP_DECISION_KEY);
    const dual = checkSupportingDualGates(nonGrpReq, active);
    if (!dual.allowed) {
        return Object.freeze({
            status: 'UNRESOLVED',
            reasons: Object.freeze([
                ...dual.unknown.map((k) => `UNKNOWN_DECISION_KEY:${k}`),
                ...dual.missing.map((k) => `P2_DECISION_NOT_ACTIVE:${k}`),
            ]),
        });
    }
    const grpGate = checkSupGrpGate(req, active);
    if (!grpGate.ok) {
        return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze(grpGate.reasons) });
    }
    const supCtxKeys = nonGrpReq.filter((k) => k !== DK.SUP_BR);
    if (supCtxKeys.length) {
        const ctxGate = checkSupCtxGate(supCtxKeys, active);
        if (!ctxGate.ok) {
            return Object.freeze({ status: 'UNRESOLVED', reasons: Object.freeze(ctxGate.reasons) });
        }
    }

    const palaces = chart?.palaces ?? [];
    const byFunc = new Map(palaces.map((p) => [p.functionId, p]));
    const byBranch = new Map(palaces.map((p) => [p.branchId, p]));
    const items = p2Unit?.predicate?.items ?? [];

    return evalLeaves(items, { byFunc, byBranch, chart, active, profile });
}
