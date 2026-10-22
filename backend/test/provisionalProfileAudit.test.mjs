// Independent audit of the internal provisional profile b3-provisional-editorial/v1 (PROVISIONAL_AI_BOARD).
// Spec: docs/engineering/quality/PROVISIONAL_PROFILE_AUDIT.md. Engineering evidence only: the board record is an AI
// record, not a human, expert or owner approval and not a release grant.
//
// The oracle (backend/scripts/provisionalProfileAudit.mjs) reads the raw engine placement (calculateTuVi boxes) with
// literal palace / star-name tables and literal predicates. It shares only the placement engine with the runtime; it
// does not use normalizeChart, the semantic condition / qualifier engines, the claim adapter, the scenario files or
// provisionalProfile.js. Witnesses come from the committed audit JSON (the fixture) and are re-cast here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { toLegacyBoxes } from '../src/engine/normalizeChart.js';
import { DEFAULT_PROVISIONAL_PROFILE, evaluateProvisionalProfile } from '../src/knowledge/semantics/provisionalProfile.js';
import { interpretationApplicabilityReport } from '../scripts/interpretationApplicability.mjs';
import {
    AUDIT_PATH, DEFAULT_PREDICATES, SIX_SAT, castNormalized, computeAudit, flipSex, independentModel, independentProvisional, parseTupleId,
    render, rotateBrightness, staticScan, stripBrightness
} from '../scripts/provisionalProfileAudit.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('../', import.meta.url)), '..');
const AUDIT = JSON.parse(readFileSync(path.join(ROOT, AUDIT_PATH), 'utf8'));
const DECISIONS = JSON.parse(readFileSync(path.join(ROOT, 'docs/engineering/quality/adjudication-board/DECISIONS.json'), 'utf8'));
const CLAIMS = claimsDoc.claims;
const recordOf = (res, n) => res.records.find((r) => r.claimId === CLAIMS[n - 1].claimId);

/** Synthetic independent model: palace function -> star names; branches laid out in palace order. */
function synthetic(stars, { sex = 'male' } = {}) {
    const fns = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
    const byBranch = fns.map((fn, branch) => ({ fn, branch, stars: new Set(stars[fn] || []) }));
    return { byFn: Object.fromEntries(byBranch.map((p) => [p.fn, p])), byBranch, yearStem: 6, sex };
}

test('oracle: six sát are exactly the board set; look-alike names are not counted', () => {
    assert.deepEqual([...SIX_SAT], ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp']);
    for (const lookAlike of ['Thiên Không', 'Kiếp Sát', 'Phi Liêm', 'Hóa Kỵ', 'Hóa Lộc', 'Địa Kiếp (H)', 'địa kiếp']) {
        const m = synthetic({ huynh_de: ['Tử Vi', lookAlike], phu_the: ['Thiên Tướng', 'Thiên Lương', lookAlike] });
        assert.equal(independentProvisional(12, m).fires, true, lookAlike);
        assert.equal(independentProvisional(13, m).fires, true, lookAlike);
        assert.equal(independentProvisional(14, m).fires, true, lookAlike);
    }
    for (const s of SIX_SAT) {
        const m = synthetic({ huynh_de: ['Tử Vi', s], phu_the: ['Thiên Tướng', 'Thiên Lương', s] });
        assert.deepEqual(independentProvisional(12, m), { fires: false, decisions: ['B3-ADJ-v1-004'], cause: [s] });
        assert.deepEqual(independentProvisional(13, m), { fires: false, decisions: ['B3-ADJ-v1-005'], cause: [s] });
        assert.deepEqual(independentProvisional(14, m), { fires: false, decisions: ['B3-ADJ-v1-006'], cause: [s] });
    }
});

test('oracle: zone is the host palace only; Liêm clause unevaluated; #9 / #14 co-host clauses; #2 sole failure', () => {
    // Sát in the opposite palace (branch + 6) does not withhold.
    const opp = synthetic({ huynh_de: ['Tử Vi'], tu_tuc: ['Kình Dương'] });
    assert.equal(opp.byBranch[(opp.byFn.huynh_de.branch + 6) % 12].fn, 'no_boc');
    assert.equal(independentProvisional(12, synthetic({ huynh_de: ['Tử Vi'], no_boc: ['Kình Dương'] })).fires, true);
    // Liêm Trinh co-host alone keeps the #14 fire (B3-ADJ-v1-008 abstains).
    assert.equal(independentProvisional(14, synthetic({ phu_the: ['Thiên Tướng', 'Liêm Trinh'] })).fires, true);
    assert.deepEqual(independentProvisional(14, synthetic({ phu_the: ['Thiên Tướng', 'Vũ Khúc'] })), { fires: false, decisions: ['B3-ADJ-v1-007'], cause: ['Vũ Khúc'] });
    assert.deepEqual(independentProvisional(14, synthetic({ phu_the: ['Thiên Tướng', 'Vũ Khúc', 'Địa Kiếp'] })).decisions, ['B3-ADJ-v1-006', 'B3-ADJ-v1-007']);
    assert.deepEqual(independentProvisional(9, synthetic({ no_boc: ['Thiên Lương', 'Thiên Cơ'] })), { fires: false, decisions: ['B3-ADJ-v1-003'], cause: ['Thiên Cơ'] });
    assert.equal(independentProvisional(9, synthetic({ no_boc: ['Thiên Lương', 'Thiên Đồng'] })).fires, true);
    // #2: Tử Vi + Địa Không is widened only when the condition is the sole runtime failure.
    const tb = synthetic({ tai_bach: ['Tử Vi', 'Địa Không'] });
    assert.equal(DEFAULT_PREDICATES[2](tb), false);
    assert.deepEqual(independentProvisional(2, tb), { fires: true, decisions: ['B3-ADJ-v1-001'], cause: ['Địa Không'] });
    assert.deepEqual(independentProvisional(2, tb, { conditionOnly: false }), { fires: false, decisions: [], cause: null });
    assert.equal(independentProvisional(2, synthetic({ tai_bach: ['Tử Vi', 'Thiên Không'] })).fires, false);
    assert.equal(independentProvisional(2, synthetic({ tai_bach: ['Địa Không', 'Địa Kiếp'] })).fires, false);
    // The owner sex of the model never changes an outcome.
    for (const n of [2, 9, 12, 13, 14]) for (const stars of [{ phu_the: ['Thiên Tướng', 'Thiên Lương'] }, { phu_the: ['Thiên Tướng', 'Hỏa Tinh'] }]) {
        assert.deepEqual(independentProvisional(n, synthetic(stars, { sex: 'male' })), independentProvisional(n, synthetic(stars, { sex: 'female' })));
    }
});

test('witness fixture: every decision has positive and negative witnesses that reproduce in the oracle and the profile', () => {
    for (const e of DEFAULT_PROVISIONAL_PROFILE.entries) {
        const n = CLAIMS.findIndex((c) => c.claimId === e.claimId) + 1;
        assert.ok(AUDIT.witnesses.filter((w) => w.kind === 'positive' && w.expected.appliedDecisions.includes(e.decisionId)).length >= 2, `${e.decisionId} positive`);
        assert.ok(AUDIT.witnesses.filter((w) => w.kind === 'negative' && w.n === n).length >= 2, `${e.decisionId} negative`);
    }
    assert.ok(AUDIT.witnesses.length >= 40);
    for (const w of AUDIT.witnesses) {
        const input = parseTupleId(w.tuple);
        const m = independentModel(input);
        const ind = independentProvisional(w.n, m);
        assert.equal(DEFAULT_PREDICATES[w.n](m), w.expected.defaultEligible, `${w.tuple} #${w.n} oracle default`);
        assert.deepEqual([ind.fires, [...ind.decisions].sort(), ind.cause], [w.expected.provisionalEligible, w.expected.appliedDecisions, w.expected.stars], `${w.tuple} #${w.n} oracle`);
        assert.equal(m.sex, w.ownerSex);
        const rec = recordOf(evaluateProvisionalProfile(castNormalized(input), { enabled: true }), w.n);
        assert.deepEqual([rec.defaultEligible, rec.provisionalEligible, rec.appliedDecisions], [w.expected.defaultEligible, w.expected.provisionalEligible, w.expected.appliedDecisions], `${w.tuple} #${w.n} profile`);
        if (w.kind === 'positive') assert.ok(w.expected.appliedDecisions.length > 0, `${w.tuple} positive acts`);
        else if (w.n !== 1) assert.deepEqual(w.expected.appliedDecisions, [], `${w.tuple} negative does not act`);
    }
});

test('no owner-sex operand and no brightness operand reach the profile (static scan, mutation controls, invariance)', () => {
    const scan = staticScan();
    assert.equal(scan.evaluatorSexTokenLines, 0);
    assert.equal(scan.evaluatorBrightnessTokenLines, 0);
    assert.equal(scan.profileSexTokens, false);
    assert.equal(scan.profileBrightnessTokens, false);
    assert.deepEqual(scan.leafOps, ['star_present']);
    assert.deepEqual(scan.leafKeys, ['op', 'starId', 'target']);
    assert.equal(scan.liemTrinhInProfile, false);
    assert.equal(scan.thienKhongInProfile, false);
    for (const tuple of [...new Set(AUDIT.witnesses.filter((w) => [13, 14].includes(w.n)).map((w) => w.tuple))].slice(0, 12)) {
        const input = parseTupleId(tuple);
        const chart = castNormalized(input);
        const base = evaluateProvisionalProfile(chart, { enabled: true });
        // Controls: the mutations actually reach the chart the evaluator reads.
        const flipped = flipSex(chart, -input.gender);
        assert.notEqual(flipped.amDuong, chart.amDuong);
        const boxes = (c) => JSON.stringify(Object.values(toLegacyBoxes(c)).map((b) => b.majorStars));
        assert.notEqual(boxes(rotateBrightness(chart)), boxes(chart));
        assert.notEqual(boxes(stripBrightness(chart)), boxes(chart));
        for (const mutated of [flipped, flipSex(chart, input.gender), rotateBrightness(chart), stripBrightness(chart)]) {
            assert.deepEqual(evaluateProvisionalProfile(mutated, { enabled: true }).records, base.records, tuple);
        }
    }
});

test('full-cohort audit: zero independent mismatches, recorded counts reproduced, committed audit JSON current', () => {
    const { audit, problems } = computeAudit();
    assert.deepEqual(problems, []);
    assert.equal(audit.totals.independentMismatches, 0);
    assert.equal(audit.totals.lostCharts, 161);
    assert.equal(audit.totals.gainedCharts, 6);
    const byN = Object.fromEntries(audit.claims.map((c) => [c.n, c]));
    // Board record cohort impact (DECISIONS.json), default = shadow for every claim.
    for (const [n, before, after] of [[1, 2, 0], [2, 22, 28], [9, 92, 74], [12, 88, 45], [13, 96, 56], [14, 114, 56]]) {
        assert.deepEqual([byN[n].default, byN[n].shadow, byN[n].provisional, byN[n].independentDefault, byN[n].independentProvisional], [before, before, after, before, after], `#${n}`);
    }
    for (const c of audit.claims) if (![1, 2, 9, 12, 13, 14].includes(c.n)) assert.deepEqual([c.shadow, c.provisional], [c.default, c.default], `#${c.n}`);
    assert.deepEqual(audit.claims.find((c) => c.n === 14).causeCounts, { 'B3-ADJ-v1-006+B3-ADJ-v1-007': 22, 'B3-ADJ-v1-006': 30, 'B3-ADJ-v1-007': 6 });
    // Named reversal of B3-ADJ-v1-006 reproduced from its own text in DECISIONS.json (114 -> 111, or 83 with -007).
    const d6 = DECISIONS.decisions.find((d) => d.decisionId === 'B3-ADJ-v1-006').reversalConditions;
    const r14 = audit.alternatives.find((a) => a.n === 14).readings;
    assert.match(d6, /114 -> 111, or 83 with -007/);
    assert.deepEqual([r14.find((r) => r.id === '14-LiemScoped').fires, r14.find((r) => r.id === '14-LiemScoped+V').fires], [111, 83]);
    // B3-ADJ-v1-016 host+opposite counts (#12 22, #13 34, #14 30).
    assert.match(DECISIONS.decisions.find((d) => d.decisionId === 'B3-ADJ-v1-016').reading, /#12 22, #13 34, #14 30/);
    for (const [n, id, fires] of [[12, '12B-host+opp', 22], [13, '13B-host+opp', 34], [14, '14B-host+opp+V', 30]]) {
        assert.equal(audit.alternatives.find((a) => a.n === n).readings.find((r) => r.id === id).fires, fires);
    }
    for (const a of audit.alternatives) for (const r of a.readings) if (r.recordedFires !== null) assert.equal(r.matchesRecord, true, `#${a.n} ${r.id}`);
    assert.deepEqual(audit.gender.femaleOwnerProvisionalHits, { 13: 26, 14: 27 });
    assert.deepEqual([audit.gender.sexFlipInvariance.differences, audit.brightness.invariance.rotateDifferences, audit.brightness.invariance.stripDifferences], [0, 0, 0]);
    assert.deepEqual(audit.soleFailure.widenedReasons, { '["conditions_not_met"]': 6 });
    assert.equal(readFileSync(path.join(ROOT, AUDIT_PATH), 'utf8').replace(/\r\n?/g, '\n'), render(audit), 'run node scripts/provisionalProfileAudit.mjs --write');
});

test('default path unchanged: applicability output hash still f6ba17c8', () => {
    const sha = createHash('sha256').update(`${JSON.stringify(interpretationApplicabilityReport(), null, 2)}\n`).digest('hex');
    assert.ok(sha.startsWith('f6ba17c8'), sha);
});
