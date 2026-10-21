// Internal tests for backend/src/knowledge/semantics/shadowRelations.js
// (docs/engineering/semantic-engine/H_SHADOW_RELATIONS.md). Approved declarations and approved profiles below are
// SYNTHETIC in-memory fixtures: nothing real is declared, activated or approved.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import claimsDoc from '../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import { fixedCoverageInputs } from '../scripts/interpretationApplicability.mjs';
import { RELATION_DECLARATION_VERSION, RELATION_STATES } from '../src/knowledge/semantics/contradictionDiagnostics.js';
import { loadBrightnessProfiles, profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import { loadScenarios } from '../src/knowledge/semantics/diagnostics.js';
import {
    MAX_FIRINGS, MAJOR_STAR_LAYOUTS, brightnessDependencies, coHostBranches, relationShadowForChart
} from '../src/knowledge/semantics/shadowRelations.js';

const ROOT = new URL('../../', import.meta.url);
const BACKEND = new URL('../', import.meta.url);
const PROPOSED = JSON.parse(readFileSync(new URL('docs/knowledge/claim-relations.proposed.json', ROOT), 'utf8'));
const CLAIMS = claimsDoc.claims;
const KNOWN = CLAIMS.map((c) => c.claimId);
const PROFILES = loadBrightnessProfiles();
const SCENARIOS = loadScenarios();
const W2 = 'w2-iztro-juan2';
const FOLD = 'INF-W2-FOLD-01';
const TUPLE_TEXT = /\b(?:19|20)\d{2}-\d{2}-\d{2}\b|\bh\d{1,2} g-?1\b/;

const deepFreeze = (v) => { if (v && typeof v === 'object') { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };
function cast({ year, month, day, hour, gender }) {
    const l = solarToLunar(day, month, year);
    return normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth) });
}
const firingsOf = (analysis) => analysis.statements.filter((s) => !s.thanOverlay).flatMap((s) => s.claimApplicability
    .filter((g) => g.eligible && KNOWN.includes(g.claimId)).map((g) => ({ claimId: g.claimId, palace: s.functionId })));

// ---------------------------------------------------------------- state table
const SYN_CLAIMS = deepFreeze([
    { claimId: 'syn-a', relatedPalaces: ['phu_the'], sourceProfile: 'p1' },
    { claimId: 'syn-b', relatedPalaces: ['phu_the'], sourceProfile: 'p1' },
    { claimId: 'syn-c', relatedPalaces: ['phu_the'], sourceProfile: 'p2' },
    { claimId: 'syn-d', relatedPalaces: ['menh'], sourceProfile: 'p1' }
]);
const APPROVAL = { decisionRef: 'D-99', reviewers: ['synthetic-reviewer-a', 'synthetic-reviewer-b'], evidenceTuple: [1988, 8, 15, 6, -1] };
const decl = (claims, state, activation, over = {}) => ({
    version: RELATION_DECLARATION_VERSION, id: `rel-${state.toLowerCase().replace(/_/g, '-')}-${activation}`, claims, state, sourceProfile: 'p1',
    evidenceRefs: ['synthetic'], activation, ...(activation === 'approved' ? { approval: structuredClone(APPROVAL) } : {}),
    ...(state === 'SOURCE_PROFILE_DISAGREEMENT' ? { claimProfiles: ['p1', 'p2'] } : {}), ...over
});

test('state table: five relation states, only an approved in-profile same-palace APPROVED_CONTRADICTION is active', () => {
    assert.deepEqual([...RELATION_STATES], ['COMPLEMENTARY', 'DISTINCT_CONTEXT', 'UNRESOLVED', 'SOURCE_PROFILE_DISAGREEMENT', 'APPROVED_CONTRADICTION']);
    // Structural states without declarations.
    const s = relationShadowForChart(['syn-a', 'syn-b', 'syn-c', 'syn-d'], { claims: SYN_CLAIMS });
    const state = (pair) => s.find((r) => r.pair.join() === pair).structuralState;
    assert.equal(state('syn-a,syn-b'), 'UNRESOLVED');
    assert.equal(state('syn-a,syn-c'), 'SOURCE_PROFILE_DISAGREEMENT');
    assert.equal(state('syn-a,syn-d'), 'DISTINCT_CONTEXT');
    assert.equal(state('syn-c,syn-d'), 'DISTINCT_CONTEXT', 'cross-palace stays DISTINCT_CONTEXT whatever the profiles (C19)');
    assert.ok(s.every((r) => r.activeEffect === 'NONE' && r.declaredState === null));
    assert.ok(s.find((r) => r.pair.join() === 'syn-a,syn-c').reasons.includes('cross_profile_same_palace_resolved_by_profile_selection'));

    // Declared state x activation. SOURCE_PROFILE_DISAGREEMENT sits on the cross-profile pair, everything else in p1.
    const rows = [];
    for (const declared of RELATION_STATES) for (const activation of ['inactive', 'approved']) {
        if (declared === 'APPROVED_CONTRADICTION' && activation === 'inactive') continue; // rejected by the schema
        const spd = declared === 'SOURCE_PROFILE_DISAGREEMENT';
        const pair = spd ? ['syn-a', 'syn-c'] : ['syn-a', 'syn-b'];
        const [r] = relationShadowForChart(pair, { claims: SYN_CLAIMS, declarations: [decl(pair, declared, activation)] });
        rows.push([declared, activation, r.structuralState, r.declaredState, r.declaredActivation, r.activeEffect]);
    }
    assert.deepEqual(rows, [
        ['COMPLEMENTARY', 'inactive', 'UNRESOLVED', 'COMPLEMENTARY', 'inactive', 'NONE'],
        ['COMPLEMENTARY', 'approved', 'UNRESOLVED', 'COMPLEMENTARY', 'approved', 'NONE'],
        ['DISTINCT_CONTEXT', 'inactive', 'UNRESOLVED', 'DISTINCT_CONTEXT', 'inactive', 'NONE'],
        ['DISTINCT_CONTEXT', 'approved', 'UNRESOLVED', 'DISTINCT_CONTEXT', 'approved', 'NONE'],
        ['UNRESOLVED', 'inactive', 'UNRESOLVED', 'UNRESOLVED', 'inactive', 'NONE'],
        ['UNRESOLVED', 'approved', 'UNRESOLVED', 'UNRESOLVED', 'approved', 'NONE'],
        ['SOURCE_PROFILE_DISAGREEMENT', 'inactive', 'SOURCE_PROFILE_DISAGREEMENT', 'SOURCE_PROFILE_DISAGREEMENT', 'inactive', 'NONE'],
        ['SOURCE_PROFILE_DISAGREEMENT', 'approved', 'SOURCE_PROFILE_DISAGREEMENT', 'SOURCE_PROFILE_DISAGREEMENT', 'approved', 'NONE'],
        ['APPROVED_CONTRADICTION', 'approved', 'UNRESOLVED', 'APPROVED_CONTRADICTION', 'approved', 'CONTRADICTION']
    ]);
    // SOURCE_PROFILE_DISAGREEMENT approved-shaped, recorded from either profile: never active.
    for (const sourceProfile of ['p1', 'p2']) {
        const [r] = relationShadowForChart(['syn-a', 'syn-c'], { claims: SYN_CLAIMS,
            declarations: [decl(['syn-a', 'syn-c'], 'SOURCE_PROFILE_DISAGREEMENT', 'approved', { sourceProfile })] });
        assert.equal(r.activeEffect, 'NONE');
        assert.ok(r.reasons.includes('source_profile_disagreement_never_active'));
    }
    // An approved contradiction on the cross-profile pair or across palaces stays NONE.
    const cross = relationShadowForChart(['syn-a', 'syn-c'], { claims: SYN_CLAIMS,
        declarations: [decl(['syn-a', 'syn-c'], 'APPROVED_CONTRADICTION', 'approved')] })[0];
    assert.equal(cross.activeEffect, 'NONE');
    assert.equal(cross.structuralState, 'SOURCE_PROFILE_DISAGREEMENT');
    const apart = relationShadowForChart(['syn-a', 'syn-d'], { claims: SYN_CLAIMS,
        declarations: [decl(['syn-a', 'syn-d'], 'APPROVED_CONTRADICTION', 'approved')] })[0];
    assert.equal(apart.activeEffect, 'NONE');
    // profiles: a profile outside the selection is unverified, so the pair is not called cross-profile.
    const narrowed = relationShadowForChart(['syn-a', 'syn-c'], { claims: SYN_CLAIMS, profiles: ['p1'] })[0];
    assert.equal(narrowed.structuralState, 'UNRESOLVED');
    assert.deepEqual(narrowed.sourceProfiles, ['p1', null]);
    assert.ok(narrowed.reasons.includes('source_profile_unknown_structure_only'));
});

test('relation shadow is deterministic, bounded, pure and fails closed', () => {
    const declarations = deepFreeze([decl(['syn-a', 'syn-b'], 'COMPLEMENTARY', 'inactive')]);
    const one = relationShadowForChart(['syn-d', 'syn-b', 'syn-a', 'syn-c'], { claims: SYN_CLAIMS, declarations });
    const two = relationShadowForChart(deepFreeze(['syn-a', 'syn-c', 'syn-b', 'syn-d', 'syn-a']), { claims: SYN_CLAIMS, declarations });
    assert.deepEqual(one, two);
    assert.deepEqual(one.map((r) => r.pair.join()), ['syn-a,syn-b', 'syn-a,syn-c', 'syn-a,syn-d', 'syn-b,syn-c', 'syn-b,syn-d', 'syn-c,syn-d']);
    assert.deepEqual(Object.keys(one[0]), ['pair', 'sharedPalaces', 'sourceProfiles', 'structuralState', 'declarationId', 'declaredState',
        'declaredActivation', 'activeEffect', 'reasons']);
    assert.equal(MAX_FIRINGS, 64);
    const many = Array.from({ length: 65 }, (_, i) => ({ claimId: `syn-${i}`, relatedPalaces: ['menh'], sourceProfile: 'p1' }));
    assert.throws(() => relationShadowForChart(many.map((c) => c.claimId), { claims: many }), /too many firings: 65 > 64/);
    assert.equal(relationShadowForChart(many.slice(0, 64).map((c) => c.claimId), { claims: many }).length, 64 * 63 / 2);
    assert.throws(() => relationShadowForChart('syn-a', { claims: SYN_CLAIMS }), TypeError);
    assert.throws(() => relationShadowForChart([], {}), /claims/);
    assert.throws(() => relationShadowForChart(['syn-z'], { claims: SYN_CLAIMS }), RangeError);
    assert.throws(() => relationShadowForChart([], { claims: SYN_CLAIMS, profiles: 'p1' }), TypeError);
    assert.throws(() => relationShadowForChart([], { claims: SYN_CLAIMS, declarations: [{ id: 'bad' }] }), /invalid relation declaration/);
});

// ---------------------------------------------------------------- cohort
test('1152 cohort charts: activeEffect NONE on every pair; no SOURCE_PROFILE_DISAGREEMENT; major-star layouts match', () => {
    const layoutKeys = new Set(MAJOR_STAR_LAYOUTS.map((l) => JSON.stringify(Object.entries(l).sort())));
    let charts = 0, withAny = 0, hits = 0, records = 0;
    const structural = {}, declared = {};
    const liemCohost = {};
    for (const input of fixedCoverageInputs()) {
        const chart = cast(input);
        // The ring table used for co-host branches equals the engine's placement on every chart.
        const majors = chart.palaces.flatMap((p) => p.stars.filter((st) => st.category === 'chinh_tinh').map((st) => [st.starId, p.branchId]));
        assert.ok(layoutKeys.has(JSON.stringify(majors.sort())), JSON.stringify(input));
        const phuThe = chart.palaces.find((p) => p.functionId === 'phu_the');
        const ids = phuThe.stars.map((st) => st.starId);
        if (ids.includes('liem_trinh') && ids.includes('thien_tuong')) liemCohost[phuThe.branchId] = (liemCohost[phuThe.branchId] || 0) + 1;

        const analysis = interpretChart(chart, { includeInternal: true });
        const firings = firingsOf(analysis);
        charts++; hits += firings.length; if (firings.length) withAny++;
        const out = relationShadowForChart(firings, { claims: CLAIMS, declarations: PROPOSED.declarations });
        for (const r of out) {
            records++;
            assert.equal(r.activeEffect, 'NONE', JSON.stringify(input));
            structural[r.structuralState] = (structural[r.structuralState] || 0) + 1;
            if (r.declaredState) declared[`${r.declaredState}/${r.declaredActivation}`] = (declared[`${r.declaredState}/${r.declaredActivation}`] || 0) + 1;
            assert.equal(TUPLE_TEXT.test(JSON.stringify(r)), false);
        }
    }
    assert.equal(charts, 1152);
    assert.equal(withAny, 647);
    assert.equal(hits, 770);
    assert.deepEqual(structural, { UNRESOLVED: 2, DISTINCT_CONTEXT: 121 });
    assert.equal(records, 123);
    assert.deepEqual(declared, { 'COMPLEMENTARY/inactive': 2 });
    // BRIGHTNESS_ADJUDICATION: 18 Liêm co-host hits, Liêm at Tí on 6 and at Ngọ on 12.
    assert.deepEqual(liemCohost, { 1: 6, 7: 12 });
});

// ---------------------------------------------------------------- brightness dependencies
const EXPECTED_CELLS = {
    '14L': 'liem_trinh', '14T': 'thien_tuong', '14P-T': 'thien_tuong', '14P-L': 'liem_trinh'
};

test('brightness dependencies: exactly 14L, 14T, 14P-T, 14P-L, on the W2 Liêm/Tướng cells at the co-host branches, UNRESOLVED', () => {
    assert.deepEqual(coHostBranches(['liem_trinh', 'thien_tuong']), [1, 7]);
    assert.deepEqual(coHostBranches(['tu_vi', 'thien_phu']), [3, 9]);
    assert.deepEqual(coHostBranches(['kinh_duong']), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const report = brightnessDependencies(SCENARIOS, { profiles: PROFILES });
    assert.equal(report.version, 'brightness-dependencies/v1');
    assert.deepEqual(report.readings.map((r) => r.readingId), ['14L', '14T', '14P-T', '14P-L']);
    for (const r of report.readings) {
        const star = EXPECTED_CELLS[r.readingId];
        assert.equal(r.claimId, 'interp-quanshu-phu-the-thien-tuong-host');
        assert.equal(r.profileId, W2);
        assert.deepEqual(r.edition, { sourceId: 'ziwei-quanshu-iztro-transcription', editionId: 'iztro-juan2-2f00e2ab0c80' });
        assert.deepEqual(r.profile, { version: 1, kind: 'SOURCE_TABLE', registered: true, editionMatches: true,
            approval: { status: 'unapproved', decisionRef: null, covers: [] } });
        assert.equal(r.leaves.length, 1);
        assert.deepEqual(r.leaves[0].requiredHostStars, ['liem_trinh', 'thien_tuong']);
        assert.deepEqual(r.leaves[0].branches, [1, 7]);
        assert.deepEqual(r.cells, [1, 7].map((branch) => ({ starId: star, branch, status: 'DOCUMENTED', folded: true, inferenceIds: [FOLD],
            gapReason: null, served: false, lookupReasons: ['PROFILE_NOT_APPROVED'] })), r.readingId);
        assert.equal(r.shadowStatus, 'UNRESOLVED');
        assert.deepEqual(r.reasons, ['PROFILE_NOT_APPROVED']);
    }
    // No birth input in the report (scenario witnesses are never copied).
    const text = JSON.stringify(report);
    assert.equal(TUPLE_TEXT.test(text), false);
    assert.equal(text.includes('witnesses'), false);
    // Array input and object input agree; inputs are not mutated; output is deterministic.
    const frozen = deepFreeze(structuredClone(SCENARIOS));
    assert.deepEqual(brightnessDependencies(Object.values(frozen), { profiles: deepFreeze(structuredClone(PROFILES)) }), report);
});

test('brightness dependencies: only the reading profile is read; WQC never stands in for W2; synthetic approval resolves', () => {
    const touched = new Set();
    const spy = new Proxy(PROFILES, {
        get(t, k) { touched.add(String(k)); return t[k]; },
        has(t, k) { touched.add(String(k)); return k in t; },
        getOwnPropertyDescriptor(t, k) { touched.add(String(k)); return Object.getOwnPropertyDescriptor(t, k); },
        ownKeys() { throw new Error('profiles must not be enumerated'); }
    });
    const report = brightnessDependencies(SCENARIOS, { profiles: spy });
    assert.deepEqual([...touched], [W2]);
    assert.ok(report.readings.every((r) => r.shadowStatus === 'UNRESOLVED'));
    // W2 absent, WQC present: no fallback.
    const onlyWqc = { 'wqc-qing-ws2': PROFILES['wqc-qing-ws2'], 'rt-engine-convention': PROFILES['rt-engine-convention'] };
    const missing = brightnessDependencies(SCENARIOS, { profiles: onlyWqc });
    for (const r of missing.readings) {
        assert.equal(r.profileId, W2);
        assert.equal(r.profile, null);
        assert.equal(r.shadowStatus, 'UNRESOLVED');
        assert.ok(r.cells.every((c) => c.status === null && c.served === false && c.lookupReasons.join() === 'PROFILE_NOT_FOUND'));
    }
    // A reading that names WQC is bound to the claim's edition, so WQC is PROFILE_MISMATCH even when approved.
    const doc = structuredClone(SCENARIOS['interp-quanshu-phu-the-thien-tuong-host']);
    for (const r of doc.readings) if (r.brightnessProfile) r.brightnessProfile = 'wqc-qing-ws2';
    const wqcApproved = { 'wqc-qing-ws2': approveFixture(PROFILES['wqc-qing-ws2'], ['INF-WQC-01']) };
    const mismatched = brightnessDependencies([doc], { profiles: wqcApproved });
    assert.equal(mismatched.readings.length, 4);
    for (const r of mismatched.readings) {
        assert.equal(r.profile.editionMatches, false);
        assert.equal(r.shadowStatus, 'UNRESOLVED');
        assert.ok(r.reasons.includes('PROFILE_MISMATCH'));
    }
    // Non-vacuity: an in-memory approval of W2 that covers the fold makes the four readings resolvable; without the
    // fold covered they stay UNRESOLVED (FOLD_NOT_APPROVED). Neither is a decision; nothing is written.
    const covered = brightnessDependencies(SCENARIOS, { profiles: { [W2]: approveFixture(PROFILES[W2], [FOLD]) } });
    assert.ok(covered.readings.every((r) => r.shadowStatus === 'RESOLVABLE' && r.cells.every((c) => c.served)));
    const uncovered = brightnessDependencies(SCENARIOS, { profiles: { [W2]: approveFixture(PROFILES[W2], []) } });
    assert.ok(uncovered.readings.every((r) => r.shadowStatus === 'UNRESOLVED' && r.reasons.join() === 'FOLD_NOT_APPROVED'));
    assert.equal(PROFILES[W2].approval.status, 'unapproved');
    assert.throws(() => brightnessDependencies('x'), TypeError);
    assert.throws(() => brightnessDependencies(Array.from({ length: 65 }, () => ({}))), RangeError);
});

function approveFixture(p, covers) {
    return { ...structuredClone(p), approval: { status: 'approved', ref: 'synthetic-test-fixture', decisionRef: 'Q-BR-99',
        reviewers: ['synthetic-reviewer-a', 'synthetic-reviewer-b'], version: p.version, contentSha256: profileContentSha256(p), covers } };
}

// ---------------------------------------------------------------- not wired
const CHILD = `
const [backend, mode] = process.argv.slice(1);
const u = (p) => new URL(p, backend).href;
const { createHash } = await import('node:crypto');
const { readFileSync } = await import('node:fs');
let shadow = null, claims = null, declarations = null;
if (mode === 'with') {
    shadow = await import(u('src/knowledge/semantics/shadowRelations.js'));
    claims = JSON.parse(readFileSync(new URL('../docs/knowledge/interpretation-claims.json', backend), 'utf8')).claims;
    declarations = JSON.parse(readFileSync(new URL('../docs/knowledge/claim-relations.proposed.json', backend), 'utf8')).declarations;
    const { loadScenarios } = await import(u('src/knowledge/semantics/diagnostics.js'));
    const { loadBrightnessProfiles } = await import(u('src/knowledge/semantics/brightnessProfiles.js'));
    shadow.brightnessDependencies(loadScenarios(), { profiles: loadBrightnessProfiles() });
}
const { solarToLunar } = await import(u('src/engine/lunar.js'));
const { hourBranchIndex } = await import(u('src/engine/hourBranch.js'));
const { calculateTuVi } = await import(u('src/engine/tuviRules.mjs'));
const { normalizeChart } = await import(u('src/engine/normalizeChart.js'));
const { interpretChart } = await import(u('src/interpretation/pipeline.js'));
const { synthesize } = await import(u('src/interpretation/wholeChart.js'));
const { publicAnalysis } = await import(u('src/interpretation/publicAnalysis.js'));
const { fixedCoverageInputs } = await import(u('scripts/interpretationApplicability.mjs'));
const hash = createHash('sha256');
let n = 0;
for (const i of fixedCoverageInputs()) {
    const l = solarToLunar(i.day, i.month, i.year);
    const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(i.hour), i.gender, l.isLeapMonth) });
    const internal = interpretChart(chart, { includeInternal: true });
    if (shadow) shadow.relationShadowForChart(internal.statements.filter((s) => !s.thanOverlay).flatMap((s) => s.claimApplicability
        .filter((g) => g.eligible && claims.some((c) => c.claimId === g.claimId)).map((g) => ({ claimId: g.claimId, palace: s.functionId }))),
        { claims, declarations });
    hash.update(JSON.stringify([internal, interpretChart(chart), synthesize(internal), publicAnalysis(internal)]));
    n++;
}
process.stdout.write(JSON.stringify({ n, sha: hash.digest('hex'), loaded: Boolean(shadow) }));
`;

function child(mode) {
    const result = spawnSync(process.execPath, ['--input-type=module', '-e', CHILD, BACKEND.href, mode],
        { cwd: fileURLToPath(BACKEND), encoding: 'utf8', maxBuffer: 1 << 20 });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
}

test('pipeline, whole-chart and public output are byte-identical with and without running the shadow reports', () => {
    const without = child('without');
    const withShadow = child('with');
    assert.equal(without.n, 1152);
    assert.equal(without.loaded, false);
    assert.equal(withShadow.loaded, true);
    assert.equal(withShadow.sha, without.sha);
});

test('no runtime source imports the shadow module', () => {
    const src = fileURLToPath(new URL('src/', BACKEND));
    const files = [];
    const walk = (dir) => { for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) walk(full); else if (/\.(m?js|json)$/.test(name)) files.push(full);
    } };
    walk(src);
    const self = join(src, 'knowledge', 'semantics', 'shadowRelations.js');
    assert.ok(files.includes(self));
    for (const file of files) {
        if (file === self) continue;
        const text = readFileSync(file, 'utf8');
        for (const token of ['shadowRelations', 'relation-shadow/v1', 'brightness-dependencies/v1']) assert.equal(text.includes(token), false, `${file}: ${token}`);
    }
});
