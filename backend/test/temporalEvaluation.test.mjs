// Private temporal evaluation (M7 workstream F). Structural/invariant checks only: every position is compared with the
// existing admitted calculation layer or with the natal chart read independently; no position is an expected oracle here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareTemporalNatal, buildTemporalContext, temporalPreviewProfiles } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import { prepareTemporalEvaluationNatal, buildTemporalEvaluation, validateTemporalEvaluation, TEMPORAL_CONVENTIONS, TEMPORAL_LAYERS, TEMPORAL_EVALUATION_VALIDATION_LIMITS }
    from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { createTemporalEvaluationPreview, boundedTemporalEvaluationDto, TEMPORAL_EVALUATION_PREVIEW_LIMIT }
    from '../src/knowledge/semantics/interpretationV3/preview/temporalEvaluation.js';
import { PUBLISHED_DOMAIN_AUTHORITY_BASE, PUBLISHED_DOMAIN_AUTHORITY_V2_BASE }
    from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { startLocalPreview } from '../src/knowledge/semantics/interpretationV3/preview/transport.js';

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
        // No RESOLVED* value anywhere (layer, transformation, placement, pointer, signal) without an OWNER_ADOPTED convention.
        const owner = id => TEMPORAL_CONVENTIONS.find(c => c.id === id)?.adoption === 'OWNER_ADOPTED';
        const walk = (node, at) => {
            if (!node || typeof node !== 'object') return;
            if (typeof node.resolution === 'string' && /^RESOLVED/.test(node.resolution))
                assert.ok(owner(node.conventionId) || node.profileAdoption === 'OWNER_ADOPTED' || node.candidates?.some(c => c.profileAdoption === 'OWNER_ADOPTED'), `${at} resolved without adoption`);
            for (const [k, v] of Object.entries(node)) walk(v, `${at}.${k}`);
        };
        walk(e, '$');
        // Today only calendar conventions are owner-adopted, so no RESOLVED* value may appear at all.
        assert.doesNotMatch(JSON.stringify(e), /"RESOLVED/);
        for (const sig of e.signals.filter(x => x.kind === 'POINTER_OVERLAP')) {
            assert.equal(sig.resolution, 'UNRESOLVED'); assert.ok(sig.provenance.every(p => p.resolution === 'UNRESOLVED'));
        }
        for (const o of e.overlays) assert.ok(o.pointers.every(p => p.resolution === 'UNRESOLVED'));
        for (const id of ['thien_duc', 'nguyet_duc']) {
            const s = e.annualStars.find(x => x.annualStarId === id);
            assert.ok(['UNRESOLVED', 'NOT_EVALUABLE'].includes(s.resolution)); assert.equal(s.profileAdoption, 'NOT_ADOPTED');
            if (s.resolution === 'UNRESOLVED') assert.ok(Number.isInteger(s.branchIndex), 'placement stays visible as a candidate');
        }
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

test('the preview adapter wires live Scope-004 D7-LN1 calculation pointer only, fails closed on null/forged authority, refuses oversized DTOs and over-cap candidates', () => {
    const c = committed(CHARTS[0]);
    const selection = { kind: 'temporal-evaluation', chartId: 'chart-1', requestId: 'req-1', evaluation: request(DATES[0]) };
    const dto = createTemporalEvaluationPreview({ ...c, selection });
    assert.equal(dto.schemaVersion, 'v3-temporal-evaluation-preview/1'); assert.equal(dto.state, 'ready');
    assert.ok(Buffer.byteLength(JSON.stringify(dto)) <= TEMPORAL_EVALUATION_PREVIEW_LIMIT);
    // Live Scope-004 MDC-D7/1#D7-LN1 resolves LUU_THAI_TUE calculation pointer ONLY (3/20 conventions, 1/4 layer, 0 prose).
    const adopted = dto.evaluation.conventions.filter(x => x.adoption === 'OWNER_ADOPTED').map(x => x.id).sort();
    assert.deepEqual(adopted, ['CALENDAR_B3_VIETNAMESE_UTC7_V1', 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'TIMEZONE_ASIA_HO_CHI_MINH']);
    const resolvedLayers = dto.evaluation.layers.filter(l => l.resolution === 'RESOLVED').map(l => l.layerId);
    assert.deepEqual(resolvedLayers, ['LUU_THAI_TUE']);
    assert.deepEqual(dto.evaluation.prose.items, []);
    assert.equal(dto.evaluation.interpretation, null);
    assert.equal(dto.evaluation.publicRelease, 'WITHHELD');
    // Pin parity guard: publishedAuthority.js must match v3Runtime.js accepted bases verbatim.
    const rtText = readFileSync(join(root, 'backend/src/knowledge/v3Release/v3Runtime.js'), 'utf8');
    assert.equal(rtText.match(/V3_DOMAIN_AUTHORITY_BASE\s*=\s*'([a-f0-9]{40})'/)?.[1], PUBLISHED_DOMAIN_AUTHORITY_BASE);
    assert.equal(rtText.match(/V3_DOMAIN_AUTHORITY_V2_BASE\s*=\s*'([a-f0-9]{40})'/)?.[1], PUBLISHED_DOMAIN_AUTHORITY_V2_BASE);
    // Server-only authority seam fails closed on null or forged capability (never lifts LUU_THAI_TUE).
    for (const fake of [null, {}, { kind: 'b3-domain-contract-authority', decisions: ['MDC-D7/1#D7-LN1'] }]) {
        const closed = createTemporalEvaluationPreview({ ...c, selection }, { authority: fake });
        assert.equal(closed.evaluation.conventions.find(x => x.id === 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH').adoption, 'NOT_ADOPTED');
        assert.equal(closed.evaluation.layers.find(l => l.layerId === 'LUU_THAI_TUE').resolution, 'UNRESOLVED');
        assert.equal(validateTemporalEvaluation(closed.evaluation, prepareTemporalEvaluationNatal(c).handle, selection.evaluation).valid, true);
    }
    // 64 KiB response cap: refused, never truncated; an unserializable DTO is refused the same way.
    assert.throws(() => boundedTemporalEvaluationDto({ ...dto, padding: 'x'.repeat(TEMPORAL_EVALUATION_PREVIEW_LIMIT) }), /RESPONSE_LIMIT/);
    const cyclic = { ...dto }; cyclic.self = cyclic;
    assert.throws(() => boundedTemporalEvaluationDto(cyclic), /RESPONSE_LIMIT/);
    for (const bad of [{ ...c, selection: { ...selection, kind: 'temporal' } }, { ...c, selection: { ...selection, extra: 1 } }, { ...c, selection: { ...selection, chartId: '' } },
        { ...c, selection, extra: 1 }, { ...c, chartDigest: '0'.repeat(64), selection },
        { ...c, selection: { ...selection, evaluation: { ...selection.evaluation, view: { year: 2026 } } } },
        { ...c, selection: { ...selection, evaluation: { ...selection.evaluation, padding: Array.from({ length: 300 }, () => 0) } } }])
        assert.throws(() => createTemporalEvaluationPreview(bad));
    // 16384-node validation cap: an over-cap or over-deep candidate is invalid, never partially compared.
    const prepared = prepareTemporalEvaluationNatal(c);
    const e = buildTemporalEvaluation(prepared.handle, selection.evaluation);
    const over = structuredClone(e); over.prose.items = Array.from({ length: TEMPORAL_EVALUATION_VALIDATION_LIMITS.nodes + 1 }, () => 0);
    assert.equal(validateTemporalEvaluation(over, prepared.handle, selection.evaluation).valid, false);
    const deep = structuredClone(e); let node = deep;
    for (let i = 0; i < TEMPORAL_EVALUATION_VALIDATION_LIMITS.depth + 2; i++) node = node.nested = {};
    assert.equal(validateTemporalEvaluation(deep, prepared.handle, selection.evaluation).valid, false);
});

test('worker dispatch: the authenticated loopback serves temporal-evaluation; inherited or unknown kinds never reach it', async () => {
    const service = await startLocalPreview(root);
    const post = (body, headers = { authorization: `Bearer ${service.token}` }) =>
        fetch(service.url, { method: 'POST', headers: { ...headers, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    try {
        const c = committed(CHARTS[0]);
        const selection = { kind: 'temporal-evaluation', chartId: 'chart-1', requestId: 'req-1', evaluation: request(DATES[0]) };
        const ok = await post({ ...c, selection });
        assert.equal(ok.status, 200);
        const dto = await ok.json();
        assert.equal(dto.schemaVersion, 'v3-temporal-evaluation-preview/1'); assert.equal(dto.evaluation.publicRelease, 'WITHHELD');
        for (const kind of ['toString', 'constructor', '__proto__', 'hasOwnProperty', 'temporal-evaluation ']) {
            const res = await post({ ...c, selection: { ...selection, kind } });
            assert.notEqual(res.status, 200, kind);
            assert.doesNotMatch(await res.text(), /b3\.temporal-evaluation\/1/, kind);
        }
        assert.notEqual((await post({ ...c, selection }, {})).status, 200, 'bearer token required');
    } finally { await service.close(); }
    const worker = readFileSync(join(root, 'backend/src/knowledge/semantics/interpretationV3/preview/worker.js'), 'utf8');
    assert.match(worker, /Object\.hasOwn\(kinds, kind\)/);
    assert.match(worker, /'temporal-evaluation': createTemporalEvaluationPreview/);
});

test('non-genuine authority capabilities cannot lift D-7 LUU_THAI_TUE adoption in buildTemporalEvaluation', () => {
    const prepared = prepareTemporalEvaluationNatal(committed(CHARTS[0]));
    const r = request(DATES[0]);
    const baseline = buildTemporalEvaluation(prepared.handle, r);
    for (const fake of [null, undefined, {}, { kind: 'b3-domain-contract-authority', decisions: ['MDC-D7/1#D7-LN1'] }]) {
        const out = buildTemporalEvaluation(prepared.handle, r, { authority: fake });
        assert.equal(out.evaluationId, baseline.evaluationId);
        assert.equal(out.conventions.find(c => c.id === 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH').adoption, 'NOT_ADOPTED');
        assert.equal(out.layers.find(l => l.layerId === 'LUU_THAI_TUE').resolution, 'UNRESOLVED');
        assert.equal(validateTemporalEvaluation(out, prepared.handle, r, { authority: fake }).valid, true);
    }
});

test('only the authenticated private preview adapter imports the evaluation module', () => {
    const walk = p => readdirSync(p, { withFileTypes: true }).flatMap(d => d.isDirectory() ? walk(join(p, d.name)) : [join(p, d.name)]);
    const importers = walk(join(root, 'backend/src')).filter(p => /\.m?js$/.test(p) && /(?:from|import\(?)\s*['"][^'"]*temporalEvaluation\.js['"]/.test(readFileSync(p, 'utf8')))
        .map(p => p.replaceAll('\\', '/').split('/src/')[1]).sort();
    assert.deepEqual(importers, ['knowledge/semantics/interpretationV3/preview/temporalEvaluation.js', 'knowledge/semantics/interpretationV3/preview/temporalNatalOverlay.js',
        'knowledge/semantics/interpretationV3/preview/worker.js', 'knowledge/semantics/interpretationV3/temporalNatalOverlay.js']);
    for (const p of walk(join(root, 'frontend/src')).filter(p => /\.[jt]sx?$/.test(p))) assert.doesNotMatch(readFileSync(p, 'utf8'), /temporalEvaluation\.js/);
});
