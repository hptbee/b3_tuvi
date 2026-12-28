// Phase 9F (P9F-01..P9F-04) & Phase 9G (P9G-01..P9G-04) backend verification suite.
// Covers:
// - P9F-01: Per-theme unique-vs-shared evidence map (`uniqueToThemeUnitIds`, `sharedUnitIds`,
//   `sharedWithThemeIds`, `missingPalaceIds`) alongside `uniqueCitedUnitCount` / `totalThemeUnitReferences`.
// - P9G-02 & P9G-03: `evaluatePublicTemporalDisplaySurface` `changedVsInvariant` structural metadata,
//   strict `decadeStem: null`, `WITHHELD_NON_NATAL_L10`, all 10 filtered surfaces locked, and byte cap.
// - P9G-04: Live HTTP `/api/v3/structural-synthesis` `holdScope: 'NONE' | 'VIEW_ONLY' | 'NATAL'`,
//   Theme 7 `viewOnlyTemporalHold: true` / `VIEW_ONLY_TEMPORAL_HOLD` while preserving Themes 1-6 & d5Menh
//   verbatim, plus SEC-01/SEC-02 fail-closed unknown-hold and response-guard enforcement.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { buildReleasedChartSynthesis, SEVEN_THEME_IDS } from '../src/interpretation/releasedSynthesis.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import {
    PUBLIC_TEMPORAL_SURFACE_SCHEMA,
    SHARED_TEMPORAL_DISPLAY_MAX_BYTES,
    TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES,
    evaluatePublicTemporalDisplaySurface,
} from '../src/time/sharedTemporalDisplay.js';
import {
    MAX_RESPONSE_BYTES,
    validatePublicStructuralResponse,
} from '../src/routes/structuralSynthesisRoutes.js';

const authority = loadPublishedDomainAuthority();
const BIRTH_1990 = Object.freeze({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
const BIRTH_1970 = Object.freeze({ day: 15, month: 6, year: 1970, hour: 10, gender: 1 });
const VIEW_2026 = Object.freeze({ date: { year: 2026, month: 6, day: 15 }, timezone: 'Asia/Ho_Chi_Minh', yearBoundary: 'lunar_new_year' });
const VIEW_2027 = Object.freeze({ date: { year: 2027, month: 6, day: 15 }, timezone: 'Asia/Ho_Chi_Minh', yearBoundary: 'lunar_new_year' });

const listen = (app) => new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
});
const closeServer = (srv) => new Promise((resolve) => srv.close(resolve));

async function postJson(origin, route, body) {
    const res = await fetch(origin + route, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, text, json: JSON.parse(text) };
}

test('P9F-01: buildControlledSevenThemesSynthesis exposes exact per-theme unique-vs-shared evidence map and missingPalaceIds', () => {
    const syn = buildReleasedChartSynthesis(BIRTH_1990, { v3Runtime: defaultV3Release, authority });
    assert.equal(syn.ok, true);
    const st = syn.phase4WholeChartIntelligence?.sevenThemes;
    assert.ok(st && st.ok === true);
    assert.equal(st.overlapDisclosed, true);
    assert.ok(st.themeEvidenceMap && typeof st.themeEvidenceMap === 'object');
    assert.deepEqual(Object.keys(st.themeEvidenceMap), [...SEVEN_THEME_IDS]);
    assert.ok(st.uniqueCitedUnitCount > 0, 'real 1990 chart must cite released V3 units');
    assert.ok(st.totalThemeUnitReferences >= st.uniqueCitedUnitCount, 'cross-theme references >= unique units');

    const releasedPalaces = new Set(
        syn.palaces.filter((p) => (p.evidence ?? []).some((e) => Boolean(e.unitId))).map((p) => p.functionId),
    );
    const allUnion = new Set();

    for (const themeId of SEVEN_THEME_IDS) {
        const theme = st.themesById[themeId];
        const mapEntry = st.themeEvidenceMap[themeId];
        assert.ok(theme && mapEntry, themeId);
        assert.deepEqual(mapEntry.uniqueToThemeUnitIds, theme.uniqueToThemeUnitIds, themeId);
        assert.deepEqual(mapEntry.sharedUnitIds, theme.sharedUnitIds, themeId);
        assert.deepEqual(mapEntry.sharedWithThemeIds, theme.sharedWithThemeIds, themeId);
        assert.deepEqual(mapEntry.missingPalaceIds, theme.missingPalaceIds, themeId);

        // Exact disjoint partition of citedV3UnitIds
        const uniqueSet = new Set(theme.uniqueToThemeUnitIds);
        const sharedSet = new Set(theme.sharedUnitIds);
        for (const uid of uniqueSet) {
            assert.equal(sharedSet.has(uid), false, `${themeId}: ${uid} cannot be both unique and shared`);
        }
        assert.equal(
            theme.uniqueToThemeUnitIds.length + theme.sharedUnitIds.length,
            theme.citedV3UnitIds.length,
            `${themeId}: unique + shared === citedV3UnitIds`,
        );

        // Every sharedWithThemeId actually shares at least one unit and never equals themeId
        for (const otherId of theme.sharedWithThemeIds) {
            assert.notEqual(otherId, themeId);
            const otherCited = new Set(st.themesById[otherId].citedV3UnitIds);
            assert.ok(
                theme.sharedUnitIds.some((uid) => otherCited.has(uid)),
                `${themeId} must share at least one unit with ${otherId}`,
            );
        }

        // Every missingPalaceId is in palaceScope and has zero released units on this chart
        for (const fn of theme.missingPalaceIds) {
            assert.ok(theme.palaceScope.includes(fn), `${themeId}: ${fn} in palaceScope`);
            assert.equal(releasedPalaces.has(fn), false, `${themeId}: ${fn} must have zero released units`);
        }
        for (const fn of theme.palaceScope) {
            if (!releasedPalaces.has(fn)) {
                assert.ok(theme.missingPalaceIds.includes(fn), `${themeId}: missing ${fn} must be disclosed`);
            }
        }
        for (const uid of theme.citedV3UnitIds) allUnion.add(uid);
    }

    assert.equal(allUnion.size, st.uniqueCitedUnitCount);
    assert.deepEqual([...allUnion].sort(), [...st.uniqueCitedUnitIds].sort());
});

test('P9G-02 & P9G-03: evaluatePublicTemporalDisplaySurface exposes changedVsInvariant metadata, null decadeStem, and all 10 locked surfaces', () => {
    const pub2026 = evaluatePublicTemporalDisplaySurface(BIRTH_1990, { ...VIEW_2026, nominalAge: 37 }, { authority });
    const pub2027 = evaluatePublicTemporalDisplaySurface(BIRTH_1990, { ...VIEW_2027, nominalAge: 38 }, { authority });

    assert.equal(pub2026.schema, PUBLIC_TEMPORAL_SURFACE_SCHEMA);
    assert.equal(pub2026.held, false);
    assert.equal(pub2027.held, false);
    assert.equal(pub2026.datedEventProblemsCount, 0);
    assert.equal(pub2027.datedEventProblemsCount, 0);
    assert.equal(TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES.length, 10);
    assert.deepEqual(pub2026.filteredOutSurfaces, [...TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES]);

    // changedVsInvariant metadata: natal invariants stay identical across adjacent years while Lưu Thái Tuế / nominalAge change
    assert.ok(pub2026.changedVsInvariant && pub2027.changedVsInvariant);
    assert.deepEqual(pub2026.changedVsInvariant.invariantNatalFields, pub2027.changedVsInvariant.invariantNatalFields);
    assert.deepEqual(pub2026.changedVsInvariant.viewDependentFields, pub2027.changedVsInvariant.viewDependentFields);
    assert.equal(pub2026.changedVsInvariant.natalChartStableAcrossViewDates, true);
    assert.equal(pub2026.changedVsInvariant.luuThaiTueVariesWithViewingLunarYear, true);
    assert.equal(pub2026.changedVsInvariant.activeDecadeVariesWithNominalAge, true);
    assert.equal(pub2026.changedVsInvariant.cucNumber, pub2027.changedVsInvariant.cucNumber);
    assert.notEqual(
        pub2026.changedVsInvariant.activeLuuThaiTueBranch,
        pub2027.changedVsInvariant.activeLuuThaiTueBranch,
        'adjacent viewing years must advance Lưu Thái Tuế branch',
    );
    assert.equal(pub2026.changedVsInvariant.activeNominalAge, 37);
    assert.equal(pub2027.changedVsInvariant.activeNominalAge, 38);

    // Strict null decadeStem and WITHHELD_NON_NATAL_L10
    assert.equal(pub2026.changedVsInvariant.decadeStem, null);
    assert.equal(pub2026.changedVsInvariant.temporalTuHoaStatus, 'WITHHELD_NON_NATAL_L10');
    assert.equal(pub2026.dv5Parallel.dv1Candidate.decadeStem, null);
    assert.equal(pub2026.dv5Parallel.dv4Candidate.decadeStem, null);
    assert.equal(pub2026.dv5Parallel.dv1Candidate.decadeTuHoaStatus, 'WITHHELD_NON_NATAL_L10');
    assert.equal(pub2026.dv5Parallel.dv4Candidate.decadeTuHoaStatus, 'WITHHELD_NON_NATAL_L10');

    // Held view date (E-4b 2024-02-08) clears active pointers inside changedVsInvariant too
    const heldE4b = evaluatePublicTemporalDisplaySurface(
        BIRTH_1990,
        { date: { year: 2024, month: 2, day: 8 }, timezone: 'Asia/Ho_Chi_Minh', yearBoundary: 'lunar_new_year' },
        { authority },
    );
    assert.equal(heldE4b.held, true);
    assert.equal(heldE4b.luuThaiTue, null);
    assert.equal(heldE4b.dv5Parallel, null);
    assert.equal(heldE4b.changedVsInvariant.activeLuuThaiTueBranch, null);
    assert.equal(heldE4b.changedVsInvariant.activeNominalAge, null);
    assert.equal(heldE4b.changedVsInvariant.decadeStem, null);
    assert.ok(Buffer.byteLength(JSON.stringify(pub2026), 'utf8') <= SHARED_TEMPORAL_DISPLAY_MAX_BYTES);
    assert.ok(Buffer.byteLength(JSON.stringify(heldE4b), 'utf8') <= SHARED_TEMPORAL_DISPLAY_MAX_BYTES);
});

test('P9G-04: /api/v3/structural-synthesis enforces holdScope (NONE / VIEW_ONLY / NATAL), Theme 7 annotation, and fail-closed unknown-hold SEC-01/SEC-02', async () => {
    const realLog = console.log;
    const realError = console.error;
    console.log = () => {};
    console.error = () => {};

    const srv = await listen(createApp({ publicRateLimit: { limit: 1000, windowMs: 60000 } }));
    const origin = `http://127.0.0.1:${srv.address().port}`;
    try {
        // 1. Clean baseline -> holdScope: 'NONE', Theme 7 STRUCTURAL_SUMMARY_ONLY, themeEvidenceMap exposed
        const clean = await postJson(origin, '/api/v3/structural-synthesis', {
            birth: BIRTH_1990,
            view: { year: 2026, month: 6, day: 15, nominalAge: 37 },
        });
        assert.equal(clean.status, 200);
        assert.equal(clean.json.held, false);
        assert.equal(clean.json.holdScope, 'NONE');
        assert.equal(clean.json.d4Summary.availability, 'released');
        assert.ok(clean.json.d4Summary.sevenThemes.themeEvidenceMap);
        assert.equal(clean.json.d4Summary.sevenThemes.themesById.life_period_tendencies.status, 'STRUCTURAL_SUMMARY_ONLY');
        assert.equal(clean.json.d4Summary.sevenThemes.themesById.life_period_tendencies.viewOnlyTemporalHold, undefined);
        assert.ok(Buffer.byteLength(clean.text, 'utf8') <= MAX_RESPONSE_BYTES);
        assert.equal(validatePublicStructuralResponse(clean.json).ok, true);

        // 2. View-only holds (E-4b, view leap day 15, 1984 divergent) -> holdScope: 'VIEW_ONLY',
        //    Themes 1-6 + summary + d5Menh preserved verbatim, Theme 7 annotated VIEW_ONLY_TEMPORAL_HOLD
        const viewHoldCases = [
            { label: 'E-4b view', birth: BIRTH_1990, cleanView: { year: 2026, month: 6, day: 15 }, heldView: { year: 2024, month: 2, day: 8 }, reason: 'E4B_TET_VS_LAP_XUAN_HOLD' },
            { label: 'view leap day 15', birth: BIRTH_1990, cleanView: { year: 2026, month: 6, day: 15 }, heldView: { year: 2023, month: 4, day: 5 }, reason: 'VIEW_LEAP_MONTH_DAY15_SPLIT_CONFLICT' },
            { label: '1984 view divergent', birth: BIRTH_1970, cleanView: { year: 2026, month: 6, day: 15 }, heldView: { year: 1984, month: 6, day: 15 }, reason: 'CALENDAR_1984_UTC7_VS_UTC8_HOLD' },
        ];
        for (const tc of viewHoldCases) {
            const base = await postJson(origin, '/api/v3/structural-synthesis', { birth: tc.birth, view: tc.cleanView });
            const res = await postJson(origin, '/api/v3/structural-synthesis', { birth: tc.birth, view: tc.heldView });
            assert.equal(res.status, 200, tc.label);
            assert.equal(res.json.held, true, tc.label);
            assert.equal(res.json.holdScope, 'VIEW_ONLY', tc.label);
            assert.ok(res.json.holdReasons.includes(tc.reason), tc.label);
            assert.equal(res.json.d4Summary.availability, 'released', tc.label);
            assert.deepEqual(res.json.d4Summary.summary, base.json.d4Summary.summary, tc.label);
            for (const tid of SEVEN_THEME_IDS.filter((id) => id !== 'life_period_tendencies')) {
                assert.deepEqual(
                    res.json.d4Summary.sevenThemes.themesById[tid],
                    base.json.d4Summary.sevenThemes.themesById[tid],
                    `${tc.label}: ${tid}`,
                );
            }
            const t7ById = res.json.d4Summary.sevenThemes.themesById.life_period_tendencies;
            const t7InArr = res.json.d4Summary.sevenThemes.themes.find((t) => t.themeId === 'life_period_tendencies');
            assert.equal(t7ById.viewOnlyTemporalHold, true, tc.label);
            assert.equal(t7ById.status, 'VIEW_ONLY_TEMPORAL_HOLD', tc.label);
            assert.ok(t7ById.viewHoldReasons.includes(tc.reason), tc.label);
            assert.equal(
                t7ById.counts.unresolvedAssumptions,
                t7ById.unresolvedAssumptionIds.length,
                `${tc.label}: counts.unresolvedAssumptions must match unresolvedAssumptionIds.length`,
            );
            assert.deepEqual(t7InArr, t7ById, `${tc.label}: themes array synced with themesById`);
            assert.deepEqual(res.json.d5Menh, base.json.d5Menh, tc.label);
            assert.equal(res.json.d7Temporal.held, true, tc.label);
            assert.equal(res.json.d7Temporal.luuThaiTue, null, tc.label);
            assert.equal(res.json.d7Temporal.dv5Parallel, null, tc.label);
            assert.equal(validatePublicStructuralResponse(res.json).ok, true, tc.label);
        }

        // 3. Natal hold (late Ty hour 23) -> holdScope: 'NATAL', d4Summary withheld, d5Menh held
        const natalHold = await postJson(origin, '/api/v3/structural-synthesis', {
            birth: { ...BIRTH_1990, hour: 23 },
            view: { year: 2026, month: 6, day: 15 },
        });
        assert.equal(natalHold.status, 200);
        assert.equal(natalHold.json.held, true);
        assert.equal(natalHold.json.holdScope, 'NATAL');
        assert.equal(natalHold.json.d4Summary.availability, 'withheld');
        assert.equal(natalHold.json.d5Menh.held, true);
        assert.equal(natalHold.json.d7Temporal.held, true);
        assert.equal(validatePublicStructuralResponse(natalHold.json).ok, true);
    } finally {
        await closeServer(srv);
    }

    // 4. SEC-01 fail-closed: unknown d7Temporal hold reason must default to holdScope: 'NATAL' and withhold d4Summary/d5Menh
    const hostileSrv = await listen(createApp({
        publicRateLimit: { limit: 100, windowMs: 60000 },
        structuralSynthesis: {
            authority,
            evaluateTemporalSurface: () => ({
                schema: PUBLIC_TEMPORAL_SURFACE_SCHEMA,
                ok: false,
                held: true,
                status: 'HELD',
                availability: 'withheld',
                reasonCodes: ['UNKNOWN_FUTURE_HOLD_REASON'],
                scoring: 'NONE',
                netting: false,
                winner: null,
                publication: 'WITHHELD',
                luuThaiTue: null,
                dv5Parallel: null,
            }),
        },
    }));
    try {
        const res = await postJson(`http://127.0.0.1:${hostileSrv.address().port}`, '/api/v3/structural-synthesis', {
            birth: BIRTH_1990,
            view: { year: 2026, month: 6, day: 15 },
        });
        assert.equal(res.status, 200);
        assert.equal(res.json.held, true);
        assert.equal(res.json.holdScope, 'NATAL');
        assert.ok(res.json.holdReasons.includes('UNKNOWN_FUTURE_HOLD_REASON'));
        assert.equal(res.json.d4Summary.availability, 'withheld');
        assert.equal(res.json.d5Menh.held, true);
        assert.equal(validatePublicStructuralResponse(res.json).ok, true);
    } finally {
        await closeServer(hostileSrv);
        console.log = realLog;
        console.error = realError;
    }

    // 5. Response guard validates holdScope consistency
    const baseValid = {
        held: false,
        holdScope: 'NONE',
        scoring: 'NONE',
        netting: false,
        winner: null,
        d7Temporal: { schema: PUBLIC_TEMPORAL_SURFACE_SCHEMA },
    };
    assert.equal(validatePublicStructuralResponse(baseValid).ok, true);
    assert.equal(validatePublicStructuralResponse({ ...baseValid, holdScope: 'VIEW_ONLY' }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...baseValid, held: true, holdScope: 'NONE', d7Temporal: { schema: PUBLIC_TEMPORAL_SURFACE_SCHEMA, held: true, luuThaiTue: null, dv5Parallel: null } }).ok, false);
    assert.equal(validatePublicStructuralResponse({ ...baseValid, holdScope: 'INVALID_SCOPE' }).ok, false);
    // F-03: changedVsInvariant decadeStem & held active pointers strictly enforced by response guard
    assert.equal(validatePublicStructuralResponse({
        ...baseValid,
        d7Temporal: { schema: PUBLIC_TEMPORAL_SURFACE_SCHEMA, changedVsInvariant: { decadeStem: 'Giáp' } },
    }).ok, false);
    assert.equal(validatePublicStructuralResponse({
        ...baseValid,
        held: true,
        holdScope: 'VIEW_ONLY',
        d7Temporal: {
            schema: PUBLIC_TEMPORAL_SURFACE_SCHEMA,
            held: true,
            luuThaiTue: null,
            dv5Parallel: null,
            changedVsInvariant: { decadeStem: null, activeLuuThaiTueBranch: 'Ngọ', activeNominalAge: null, cucNumber: null },
        },
    }).ok, false);
    assert.equal(validatePublicStructuralResponse({
        ...baseValid,
        held: true,
        holdScope: 'VIEW_ONLY',
        d7Temporal: {
            schema: PUBLIC_TEMPORAL_SURFACE_SCHEMA,
            held: true,
            luuThaiTue: null,
            dv5Parallel: null,
            changedVsInvariant: { decadeStem: null, activeLuuThaiTueBranch: null, activeNominalAge: null, cucNumber: null },
        },
    }).ok, true);
});
