// Private temporal evaluation (M7 workstream F). Structural/invariant checks only: every position is compared with the
// existing admitted calculation layer or with the natal chart read independently; no position is an expected oracle here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareTemporalNatal, buildTemporalContext, temporalPreviewProfiles } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import { prepareTemporalEvaluationNatal, buildTemporalEvaluation, validateTemporalEvaluation, TEMPORAL_CONVENTIONS, TEMPORAL_LAYERS }
    from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const committed = input => ({ input, chartDigest: chartDigest(castLocalChart(input).normalizedChart), profile: LOCAL_PROFILE });
const request = (date, extra = {}) => ({ schemaVersion: 'b3.temporal-evaluation-request/1', view: { date, timezone: 'Asia/Ho_Chi_Minh' },
    conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' }, ...extra });
const CHARTS = [{ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }, { day: 3, month: 3, year: 1984, hour: 23, gender: -1 }];
const DATES = [{ day: 1, month: 6, year: 2026 }, { day: 16, month: 2, year: 2026 }, { day: 17, month: 2, year: 2026 }];

test('every layer candidate is the unchanged admitted temporal context for the same request', () => {
    for (const input of CHARTS) for (const date of DATES) {
        const e = buildTemporalEvaluation(prepareTemporalEvaluationNatal(committed(input)).handle, request(date));
        const natal = prepareTemporalNatal(committed(input)).handle;
        const candidates = e.layers.flatMap(l => l.candidates);
        assert.equal(candidates.length, temporalPreviewProfiles().length);
        for (const profile of temporalPreviewProfiles()) {
            const c = candidates.find(x => x.sourceProfileId === profile.sourceProfileId);
            const r = { schemaVersion: 'b3.temporal-context-request/1', periodKind: profile.periodKind, calculationProfileId: profile.calculationProfileId,
                sourceProfileId: profile.sourceProfileId, view: { date, timezone: 'Asia/Ho_Chi_Minh' },
                conventions: profile.periodKind === 'luu_thai_tue' ? { yearBoundary: 'lunar_new_year' } : { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' } };
            const ctx = buildTemporalContext(natal, r);
            assert.equal(c.contextId, ctx.contextId);
            assert.deepEqual(c.physicalBranch, ctx.physicalBranch);
            assert.equal(c.calculationStatus, ctx.calculationStatus);
        }
    }
});

test('no unadopted convention resolves a layer; generic Lưu Niên and annual Tứ Hóa stay UNRESOLVED without placement', () => {
    const adopted = new Set(TEMPORAL_CONVENTIONS.filter(c => c.adoption === 'OWNER_ADOPTED').map(c => c.id));
    assert.deepEqual([...adopted].sort(), ['CALENDAR_B3_VIETNAMESE_UTC7_V1', 'TIMEZONE_ASIA_HO_CHI_MINH']);
    for (const input of CHARTS) for (const date of DATES) {
        const e = buildTemporalEvaluation(prepareTemporalEvaluationNatal(committed(input)).handle, request(date));
        assert.ok(e.layers.every(l => l.resolution !== 'RESOLVED' && l.resolvedBranch == null), 'D-7 is open');
        assert.deepEqual(e.layers.map(l => l.layerId), TEMPORAL_LAYERS.map(l => l.layerId));
        const luuNien = e.layers.find(l => l.layerId === 'LUU_NIEN');
        assert.equal(luuNien.resolution, 'UNRESOLVED'); assert.deepEqual(luuNien.candidates, []);
        const annual = e.transformations.find(t => t.transformationId === 'ANNUAL_TU_HOA');
        assert.equal(annual.resolution, 'UNRESOLVED'); assert.deepEqual(annual.mutagens, []);
        assert.ok(e.transformations.every(t => t.resolution !== 'RESOLVED'));
        for (const s of e.annualStars) if (s.profileAdoption === 'BLOCKED') assert.equal(s.branchIndex, null);
    }
});

test('overlays read the natal palace at each pointer branch; decade mutagens sit on their own natal source star', () => {
    for (const input of CHARTS) {
        const chart = castLocalChart(input).normalizedChart;
        const e = buildTemporalEvaluation(prepareTemporalEvaluationNatal(committed(input)).handle, request(DATES[0]));
        for (const o of e.overlays) {
            const palace = chart.palaces.find(p => p.branchId === o.branchIndex + 1);
            assert.equal(o.palaceId, palace.id); assert.equal(o.natalFunctionId, palace.functionId);
            assert.equal(o.geometry.relation, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
            for (const s of o.natalStars) assert.ok(palace.stars.some(x => x.starId === s.starId));
        }
        const decade = e.transformations.find(t => t.transformationId === 'DAI_VAN_TU_HOA');
        const modern = e.layers.find(l => l.layerId === 'DAI_VAN').candidates.find(c => c.sourceProfileId === 'P7-C-IZTRO');
        if (decade.calculationStatus === 'SUPPORTED') {
            assert.equal(decade.decadeBranchIndex, modern.physicalBranch.index);
            for (const m of decade.mutagens) assert.ok(chart.palaces.find(p => p.id === m.palaceId).stars.some(x => x.starId === m.sourceStarId));
        }
        const pointed = new Set(e.overlays.map(o => o.branchIndex));
        for (const c of e.layers.flatMap(l => l.candidates)) if (c.physicalBranch) assert.ok(pointed.has(c.physicalBranch.index));
    }
});

test('prose is gap markers only, never an event date; output is withheld, deterministic and fully rederived', () => {
    const prepared = prepareTemporalEvaluationNatal(committed(CHARTS[0]));
    const r = request(DATES[0]);
    const e = buildTemporalEvaluation(prepared.handle, r);
    assert.deepEqual(e.prose.items, []); assert.equal(e.prose.eventDating, 'NO_EXACT_EVENT_DATES');
    assert.ok(e.prose.gaps.length > 0 && e.prose.gaps.every(g => ['NO_RELEASED_TEMPORAL_CLAUSE', 'RELEASED_CLAUSE_EVALUATOR_NOT_AUTHORIZED'].includes(g.gapCode)));
    assert.equal(e.interpretation, null); assert.equal(e.publicRelease, 'WITHHELD'); assert.equal(e.method, 'NONE'); assert.equal(e.polarityNetting, 'NOT_PERFORMED');
    assert.doesNotMatch(JSON.stringify(e), /[㐀-鿿豈-﫿]/u, 'no Han characters');
    assert.equal(buildTemporalEvaluation(prepareTemporalEvaluationNatal(committed(CHARTS[0])).handle, r).evaluationId, e.evaluationId);
    assert.notEqual(buildTemporalEvaluation(prepared.handle, request(DATES[2])).evaluationId, e.evaluationId);
    assert.equal(validateTemporalEvaluation(structuredClone(e), prepared.handle, r).valid, true);
    for (const change of [x => x.layers[0].resolution = 'RESOLVED', x => x.prose.items.push({ text: 'x' }), x => x.publicRelease = 'RELEASED',
        x => x.overlays[0].branchIndex++, x => x.conventions[7].adoption = 'OWNER_ADOPTED', x => x.signals.pop()]) {
        const x = structuredClone(e); change(x); assert.equal(validateTemporalEvaluation(x, prepared.handle, r).valid, false);
    }
    assert.equal(validateTemporalEvaluation(e, prepareTemporalEvaluationNatal(committed(CHARTS[1])).handle, r).valid, false);
});

test('bare civil years, injected fields, stale charts and foreign handles fail closed', () => {
    const prepared = prepareTemporalEvaluationNatal(committed(CHARTS[0]));
    for (const bad of [{ ...request(DATES[0]), view: { year: 2026, timezone: 'Asia/Ho_Chi_Minh' } }, { ...request(DATES[0]), extra: 1 },
        { ...request(DATES[0]), conventions: { yearBoundary: 'lunar_new_year' } }, { ...request(DATES[0]), schemaVersion: 'other' }])
        assert.throws(() => buildTemporalEvaluation(prepared.handle, bad), /INVALID_TEMPORAL_EVALUATION_REQUEST/);
    assert.throws(() => buildTemporalEvaluation({ kind: 'temporal-evaluation-natal-capability/1' }, request(DATES[0])), /UNTRUSTED/);
    assert.equal(prepareTemporalEvaluationNatal({ ...committed(CHARTS[0]), chartDigest: '0'.repeat(64) }).valid, false);
    assert.equal(prepareTemporalEvaluationNatal({ ...committed(CHARTS[0]), extra: true }).valid, false);
});

test('only the authenticated private preview adapter imports the evaluation module', () => {
    const walk = p => readdirSync(p, { withFileTypes: true }).flatMap(d => d.isDirectory() ? walk(join(p, d.name)) : [join(p, d.name)]);
    const importers = walk(join(root, 'backend/src')).filter(p => /\.m?js$/.test(p) && /(?:from|import\(?)\s*['"][^'"]*temporalEvaluation\.js['"]/.test(readFileSync(p, 'utf8')))
        .map(p => p.replaceAll('\\', '/').split('/src/')[1]).sort();
    assert.deepEqual(importers, ['knowledge/semantics/interpretationV3/preview/temporalEvaluation.js', 'knowledge/semantics/interpretationV3/preview/worker.js']);
    for (const p of walk(join(root, 'frontend/src')).filter(p => /\.[jt]sx?$/.test(p))) assert.doesNotMatch(readFileSync(p, 'utf8'), /temporalEvaluation\.js/);
});
