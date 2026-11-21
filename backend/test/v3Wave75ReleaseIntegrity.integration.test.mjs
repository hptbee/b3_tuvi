// Wave 7.5 Anti 1 release integrity, pre-warm & leak-guard parity verification:
// - Backend/frontend leak-guard regex parity across validPublicContent, validPublicEditorial, and normalizeV3PublicInterpretations
// - Deterministic idempotent fail-closed warm() contract on createV3Interpreter
// - Full 218/218 RELEASED real ENGINE_CAST chart serving audit (215 served + exact 3 contract-held not_evaluable; 0/11 WITHHELD served)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PROVENANCE_NOTE_VI, publicProvenance } from '../src/knowledge/stars/starContent.js';
import {
    PUBLIC_V3_SCHEMA,
    createV3Interpreter,
    defaultV3Release,
} from '../src/knowledge/v3Release/v3Runtime.js';
import {
    PRIVATE_PUBLIC_TEXT,
    PUBLIC_MARKUP_CONTROL,
    tokenOf,
    unitIdOf,
    validPublicContent,
    validPublicEditorial,
} from '../src/knowledge/v3Release/v3Content.js';
import { normalizedChartOf } from '../src/routes/contextualRoutes.js';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';
import { m2VuKhucCases } from './fixtures/m2VuKhucFixtures.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(ROOT + rel, 'utf8'));

const artifact = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
const releasedCandidates = artifact.candidates.filter((c) => c.publication === 'released');
const withheldCandidates = artifact.candidates.filter((c) => c.publication !== 'released');

const FORBIDDEN_TOKENS = Object.freeze([
    'P2:tu_vi:menh:1',
    'P2S:foo:bar:1',
    'M3:menh:tu_vi:01',
    'CSI-v',
    'CSI-v1-',
    'CSI-v1-001',
    'CSI-D-',
    'CSI-D-056',
    'CLM-01',
    'DE-P2-06',
    'B3-ADJ-v1-016',
    'MDC-SUPCTX/1',
    'MDC-SUPCTX/1#S1',
    'MDC-P2SETS/1.2',
    'v3u-abc',
    'docs/a.md',
    'ai-reviews',
]);

const FORBIDDEN_MARKUP_CONTROL = Object.freeze([
    '<b>bold</b>',
    '**bold**',
    '[link](x)',
    '\u200b',
    '\u0007',
]);

const ALLOWED_DISCLOSURES = Object.freeze([
    'Theo quy ước MDC-P2SETS/1 đã thông qua.',
    'Theo quy ước MDC-D3/1 đã thông qua.',
    'Theo quy ước MDC-P2BR/1 đã thông qua.',
    'Áp dụng MDC-P2BR/1.',
    'Cát hung đan xen theo nguyên văn, không suy diễn ngoài sách.',
]);

const EXPECTED_HELD_UNITS = Object.freeze([
    'M3:menh:thai_duong:02a',
    'M3:menh:that_sat:02',
    'P2:vu_khuc:tat_ach:1',
]);

function collectSeedInputs() {
    const unique = new Map();
    const addInput = (raw) => {
        if (!raw || !['day', 'month', 'year', 'hour', 'gender'].every((k) => Number.isInteger(raw[k]))) return;
        const clean = { day: raw.day, month: raw.month, year: raw.year, hour: raw.hour, gender: raw.gender };
        unique.set(`${clean.year}-${clean.month}-${clean.day}-${clean.hour}-${clean.gender}`, clean);
    };

    for (const c of m2VuKhucCases) addInput(c?.input);
    const httpCasesSrc = fs.readFileSync(ROOT + 'frontend/src/components/ChartReadings.http.integration.test.jsx', 'utf8');
    for (const match of httpCasesSrc.matchAll(/birth\((\d+),(\d+),(\d+),(\d+),(-?1)\)/g)) {
        addInput({
            day: Number(match[1]),
            month: Number(match[2]),
            year: Number(match[3]),
            hour: Number(match[4]),
            gender: Number(match[5]),
        });
    }
    return [...unique.values()];
}

test('backend/frontend leak-guard parity rejects private/internal tokens and preserves allowlisted disclosures', () => {
    const cleanCandidate = releasedCandidates.find((c) => !/MDC-/.test(JSON.stringify(c.publicContent)));
    assert.ok(cleanCandidate, 'clean released candidate present');
    const unitId = unitIdOf(cleanCandidate.candidateId);
    const baseContent = structuredClone(cleanCandidate.publicContent);
    const selection = { starId: baseContent.starId, palaceId: baseContent.palace };
    const baseEditorial = {
        paragraphs: [...baseContent.paragraphs],
        conditionVi: baseContent.conditionVi,
        exclusionVi: baseContent.exclusionVi,
        cautionVi: baseContent.cautionVi,
        detailVi: baseContent.sourceExplanationVi,
        relationNoticeVi: baseContent.relationNoticeVi,
        attributionVi: baseContent.attributionVi,
        sourceDisclosureVi: baseContent.sourceDisclosureVi,
    };
    const asDto = (content) => ({
        schema: PUBLIC_V3_SCHEMA,
        availability: 'released',
        selection,
        interpretations: [{ ...content, applicability: 'APPLIES', provenance: cleanCandidate.provenance }],
        undetermined: false,
    });

    assert.equal(validPublicContent(baseContent, unitId), true);
    assert.equal(validPublicEditorial(baseEditorial), true);
    assert.equal(normalizeV3PublicInterpretations(asDto(baseContent), selection).status, 'available');

    for (const token of FORBIDDEN_TOKENS) {
        assert.match(token, PRIVATE_PUBLIC_TEXT, `PRIVATE_PUBLIC_TEXT must reject ${token}`);
        const badContent = { ...baseContent, cautionVi: `${baseContent.cautionVi} (${token})` };
        const badEditorial = { ...baseEditorial, cautionVi: `${baseEditorial.cautionVi} (${token})` };
        assert.equal(validPublicContent(badContent, unitId), false, `validPublicContent rejects ${token}`);
        assert.equal(validPublicEditorial(badEditorial), false, `validPublicEditorial rejects ${token}`);
        assert.equal(
            normalizeV3PublicInterpretations(asDto(badContent), selection).status,
            'invalid_response',
            `frontend normalizeV3PublicInterpretations rejects ${token}`,
        );
    }

    for (const markupOrControl of FORBIDDEN_MARKUP_CONTROL) {
        assert.match(markupOrControl.replace(/[\t\n\r]/g, ''), PUBLIC_MARKUP_CONTROL, `PUBLIC_MARKUP_CONTROL must reject ${JSON.stringify(markupOrControl)}`);
        const badContent = { ...baseContent, cautionVi: `${baseContent.cautionVi} (${markupOrControl})` };
        const badEditorial = { ...baseEditorial, cautionVi: `${baseEditorial.cautionVi} (${markupOrControl})` };
        assert.equal(validPublicContent(badContent, unitId), false, `validPublicContent rejects ${JSON.stringify(markupOrControl)}`);
        assert.equal(validPublicEditorial(badEditorial), false, `validPublicEditorial rejects ${JSON.stringify(markupOrControl)}`);
        assert.equal(
            normalizeV3PublicInterpretations(asDto(badContent), selection).status,
            'invalid_response',
            `frontend normalizeV3PublicInterpretations rejects ${JSON.stringify(markupOrControl)}`,
        );
    }

    for (const prose of ALLOWED_DISCLOSURES) {
        assert.doesNotMatch(prose, PRIVATE_PUBLIC_TEXT, `PRIVATE_PUBLIC_TEXT must allow ${prose}`);
        const okContent = { ...baseContent, relationNoticeVi: `${baseContent.relationNoticeVi} ${prose}` };
        const okEditorial = { ...baseEditorial, relationNoticeVi: `${baseEditorial.relationNoticeVi} ${prose}` };
        assert.equal(validPublicContent(okContent, unitId), true, `validPublicContent accepts ${prose}`);
        assert.equal(validPublicEditorial(okEditorial), true, `validPublicEditorial accepts ${prose}`);
        assert.equal(
            normalizeV3PublicInterpretations(asDto(okContent), selection).status,
            'available',
            `frontend normalizeV3PublicInterpretations accepts ${prose}`,
        );
    }
});

test('createV3Interpreter.warm() is idempotent, lazy-free, and fails closed once on executor error', () => {
    let emptyCalls = 0;
    const empty = createV3Interpreter([], {
        root: ROOT,
        executorFactory: () => {
            emptyCalls += 1;
            return () => null;
        },
    });
    assert.equal(empty.warm(), false);
    assert.equal(emptyCalls, 0);

    const sample = releasedCandidates.find((c) => c.candidateId === tokenOf('P2:vu_khuc:thien_di:2'));
    assert.ok(sample, 'pilot record present');
    const selection = { starId: sample.publicContent.starId, palaceId: sample.publicContent.palace };
    const input = { day: 10, month: 3, year: 1993, hour: 12, gender: 1 };

    let okFactoryCalls = 0;
    const okRuntime = createV3Interpreter([sample], {
        root: ROOT,
        executorFactory: () => {
            okFactoryCalls += 1;
            return () => ({ unitId: 'P2:vu_khuc:thien_di:2', result: 'APPLIES', conventions: [] });
        },
    });
    assert.equal(okFactoryCalls, 0);
    assert.equal(okRuntime.warm(), true);
    assert.equal(okFactoryCalls, 1);
    assert.equal(okRuntime.warm(), true);
    assert.equal(okFactoryCalls, 1);
    const hit = okRuntime.interpret(input, selection);
    assert.equal(okFactoryCalls, 1);
    assert.equal(hit.availability, 'released');

    let failFactoryCalls = 0;
    const warnings = [];
    const origError = console.error;
    console.error = (...args) => warnings.push(args.join(' '));
    try {
        const failRuntime = createV3Interpreter([sample], {
            root: ROOT,
            executorFactory: () => {
                failFactoryCalls += 1;
                throw new Error('SYNTHETIC_EXECUTOR_FAILURE');
            },
        });
        assert.equal(failRuntime.warm(), false);
        assert.equal(failRuntime.warm(), false);
        const failHit = failRuntime.interpret(input, selection);
        assert.equal(failFactoryCalls, 1);
        assert.equal(warnings.length, 1);
        assert.match(warnings[0], /SYNTHETIC_EXECUTOR_FAILURE/);
        assert.equal(failHit.availability, 'not_evaluable');
        assert.deepEqual(failHit.interpretations, []);
    } finally {
        console.error = origError;
    }

    for (const invalidReturn of [null, {}]) {
        let calls = 0;
        const badWarnings = [];
        const prevError = console.error;
        console.error = (...args) => badWarnings.push(args.join(' '));
        try {
            const badRuntime = createV3Interpreter([sample], {
                root: ROOT,
                executorFactory: () => {
                    calls += 1;
                    return invalidReturn;
                },
            });
            assert.equal(badRuntime.warm(), false);
            assert.equal(badRuntime.warm(), false);
            const badHit = badRuntime.interpret(input, selection);
            assert.equal(calls, 1);
            assert.equal(badWarnings.length, 1);
            assert.match(badWarnings[0], /V3_EXECUTOR_INVALID/);
            assert.equal(badHit.availability, 'not_evaluable');
            assert.deepEqual(badHit.interpretations, []);
        } finally {
            console.error = prevError;
        }
    }
});

test('full 218/218 released V3 units serve on real ENGINE_CAST charts (215 served + 3 contract-held not_evaluable; 0/11 WITHHELD served)', () => {
    assert.equal(defaultV3Release.warm(), true);
    assert.equal(defaultV3Release.warm(), true);
    assert.equal(defaultV3Release.releasedCount(), 218);
    assert.equal(releasedCandidates.length, 218);
    assert.equal(withheldCandidates.length, 11);

    const withheldUnitIds = new Set(withheldCandidates.map((c) => unitIdOf(c.candidateId)));
    const expectedHeldSet = new Set(EXPECTED_HELD_UNITS);
    const unverifiedByCell = new Map();
    const selectionByCell = new Map();
    for (const c of releasedCandidates) {
        const unitId = unitIdOf(c.candidateId);
        const cellKey = `${c.publicContent.starId}|${c.publicContent.palace}`;
        if (!unverifiedByCell.has(cellKey)) {
            unverifiedByCell.set(cellKey, new Set());
            selectionByCell.set(cellKey, { starId: c.publicContent.starId, palaceId: c.publicContent.palace });
        }
        unverifiedByCell.get(cellKey).add(unitId);
    }

    const servedUnits = new Set();
    const hasPendingActionable = (pending) => {
        for (const id of pending) if (!expectedHeldSet.has(id)) return true;
        return false;
    };
    const remainingOutsideHeld = () => {
        const out = [];
        for (const pending of unverifiedByCell.values()) {
            for (const id of pending) if (!expectedHeldSet.has(id)) out.push(id);
        }
        return out;
    };

    const seeds = collectSeedInputs();
    for (const input of seeds) {
        const chart = normalizedChartOf({ ...input, name: '' });
        if (!chart?.ok) continue;
        for (const [cellKey, pending] of unverifiedByCell) {
            if (!hasPendingActionable(pending)) continue;
            const sel = selectionByCell.get(cellKey);
            const palace = chart.palaces.find((p) => p.functionId === sel.palaceId);
            if (!palace?.stars.some((s) => s.starId === sel.starId)) continue;

            const trace = defaultV3Release.interpretIdentified(input, sel);
            for (const row of trace.served) {
                assert.equal(withheldUnitIds.has(row.unitId), false, `WITHHELD unit ${row.unitId} must never be served`);
                servedUnits.add(row.unitId);
                pending.delete(row.unitId);
            }
            if (trace.served.length > 0) {
                assert.equal(trace.response.availability, 'released');
                const dto = normalizeV3PublicInterpretations(JSON.parse(JSON.stringify(trace.response)), sel);
                assert.equal(dto.status, 'available', `${cellKey}: frontend DTO valid`);
                for (const item of trace.response.interpretations) {
                    assert.ok(typeof item.attributionVi === 'string' && item.attributionVi.trim().length > 0, `${cellKey}: attributionVi`);
                    assert.ok(typeof item.sourceDisclosureVi === 'string' && item.sourceDisclosureVi.trim().length > 0, `${cellKey}: sourceDisclosureVi`);
                    assert.deepEqual(item.provenance, publicProvenance('unverified'));
                    assert.equal(item.provenance.noteVi, PROVENANCE_NOTE_VI);
                }
            }
        }
        if (remainingOutsideHeld().length === 0) break;
    }

    const unservedReleased = releasedCandidates
        .map((c) => unitIdOf(c.candidateId))
        .filter((id) => !servedUnits.has(id))
        .sort();
    assert.equal(servedUnits.size, 215, `expected 215 served units; missing ${remainingOutsideHeld().join(', ')}`);
    assert.deepEqual(unservedReleased, [...EXPECTED_HELD_UNITS]);

    // Verify all 3 remaining released units honestly evaluate to not_evaluable on positive host charts
    for (const [unitId, selection, input] of [
        ['M3:menh:that_sat:02', { starId: 'that_sat', palaceId: 'menh' }, { year: 1973, month: 6, day: 23, hour: 16, gender: -1 }],
        ['M3:menh:thai_duong:02a', { starId: 'thai_duong', palaceId: 'menh' }, { day: 19, month: 11, year: 2007, hour: 16, gender: 1 }],
        ['P2:vu_khuc:tat_ach:1', { starId: 'vu_khuc', palaceId: 'tat_ach' }, { day: 15, month: 12, year: 1989, hour: 6, gender: -1 }],
    ]) {
        const res = defaultV3Release.interpret(input, selection);
        assert.equal(res.availability, 'not_evaluable', `${unitId} remains fail-closed not_evaluable`);
        assert.deepEqual(res.interpretations, []);
    }
});
