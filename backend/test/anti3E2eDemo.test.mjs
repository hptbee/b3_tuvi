// Private end-to-end structural demonstration tests (Phase E).
// Validates determinism, governance locks, absence of interpretation, school isolation, and boundary handling.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
    runDemo,
    runE2eStructuralDemonstration,
    DEMO_VERSION,
    DEMO_GOVERNANCE,
    DEMO_CLASSIFICATIONS,
} from '../private/integrationHub/index.js';

const DEFAULT_INPUT = Object.freeze({ day: 15, month: 1, year: 1990, hour: 7, gender: 1 });
const GOVERNANCE_CLASSIFICATIONS = [...DEMO_CLASSIFICATIONS];

// Forbidden tokens that must NEVER appear in output (interpretation / prose)
const INTERPRETATION_TOKENS = [
    'tốt', 'xấu', 'giàu', 'nghèo', 'thuận lợi', 'bất lợi',
    'may mắn', 'rủi ro', 'điểm:', 'score:', 'grade:',
    'favorable', 'unfavorable', 'auspicious', 'inauspicious',
];

describe('[Anti3] E2E Structural Demo (Phase E)', () => {
    it('runs without error on default input and matches DEMO_VERSION', () => {
        const result = runDemo(DEFAULT_INPUT);
        assert.ok(result, 'result should be truthy');
        assert.strictEqual(result.schemaVersion, DEMO_VERSION);
        assert.strictEqual(result.schemaVersion, 'b3.private-e2e-structural-demo/1');
        assert.strictEqual(runDemo, runE2eStructuralDemonstration);
    });

    it('produces strictly identical deterministic output across runs', () => {
        const run1 = runDemo(DEFAULT_INPUT);
        const run2 = runDemo(DEFAULT_INPUT);
        assert.deepStrictEqual(run1, run2, 'two runs should produce identical structural output');
    });

    it('returns deeply frozen output and governance constants', () => {
        const result = runDemo(DEFAULT_INPUT);
        assert.ok(Object.isFrozen(DEMO_GOVERNANCE));
        assert.ok(Object.isFrozen(DEMO_CLASSIFICATIONS));
        assert.ok(Object.isFrozen(result));
        assert.ok(Object.isFrozen(result.governance));
        assert.ok(Object.isFrozen(result.sections));
        assert.ok(Object.isFrozen(result.sectionClassifications));
    });

    it('all governance locks are present in output', () => {
        const result = runDemo(DEFAULT_INPUT);
        assert.strictEqual(result.governance.publication, 'WITHHELD');
        assert.strictEqual(result.governance.editorialRelease, 'WITHHELD');
        assert.strictEqual(result.governance.interpretationAllowed, false);
        assert.strictEqual(result.governance.proseAllowed, false);
        assert.strictEqual(result.governance.authorityStatus, 'NONE_CLAIMED');
        assert.strictEqual(result.governance.runtimeActivated, false);
    });

    it('no interpretation content is included', () => {
        const result = runDemo(DEFAULT_INPUT);
        const jsonStr = JSON.stringify(result).toLowerCase();
        for (const token of INTERPRETATION_TOKENS) {
            assert.ok(
                !jsonStr.includes(token.toLowerCase()),
                `output must not contain interpretation token "${token}"`
            );
        }
    });

    it('all school-specific results are properly isolated across all 4 classifications', () => {
        const result = runDemo(DEFAULT_INPUT);
        const { sectionClassifications } = result;

        // Verify every section has a valid classification
        for (const key of Object.keys(result.sections)) {
            const sec = result.sections[key];
            assert.ok(
                GOVERNANCE_CLASSIFICATIONS.includes(sec.classification),
                `section "${key}" has invalid classification "${sec.classification}"`
            );
        }

        // All 4 classifications should be non-empty and reference existing sections
        for (const cls of GOVERNANCE_CLASSIFICATIONS) {
            const names = sectionClassifications[cls] || [];
            assert.ok(names.length > 0, `classification "${cls}" should contain at least one section`);
            for (const name of names) {
                assert.ok(result.sections[name], `classification "${cls}" references non-existent section "${name}"`);
                assert.strictEqual(result.sections[name].classification, cls);
            }
        }
    });

    it('works with female gender (gender: 0)', () => {
        const input = { day: 15, month: 1, year: 1990, hour: 7, gender: 0 };
        const result = runDemo(input);
        assert.ok(result);
        assert.strictEqual(result.schemaVersion, 'b3.private-e2e-structural-demo/1');
        assert.strictEqual(result.governance.publication, 'WITHHELD');
    });

    it('works with different chart inputs', () => {
        const inputs = [
            { day: 1, month: 6, year: 1985, hour: 1, gender: 1 },
            { day: 20, month: 12, year: 2000, hour: 23, gender: 0 },
            { day: 10, month: 3, year: 1975, hour: 12, gender: 1 },
        ];
        for (const input of inputs) {
            const result = runDemo(input);
            assert.ok(result, `demo failed for input ${JSON.stringify(input)}`);
            assert.strictEqual(result.governance.publication, 'WITHHELD');
            assert.strictEqual(result.governance.interpretationAllowed, false);
        }
    });

    it('handles boundary date: year 1900', () => {
        const input = { day: 15, month: 6, year: 1900, hour: 7, gender: 1 };
        let result;
        try {
            result = runDemo(input);
        } catch (e) {
            assert.ok(
                e.message.includes('INVALID_CALENDAR_INPUT') || e.message.includes('INVALID_BIRTH_INPUT'),
                `unexpected error for year 1900: ${e.message}`
            );
            return;
        }
        assert.ok(result);
        assert.strictEqual(result.governance.publication, 'WITHHELD');
    });

    it('handles boundary date: year 2100', () => {
        const input = { day: 15, month: 6, year: 2100, hour: 7, gender: 1 };
        let result;
        try {
            result = runDemo(input);
        } catch (e) {
            assert.ok(
                e.message.includes('INVALID_CALENDAR_INPUT') || e.message.includes('INVALID_BIRTH_INPUT'),
                `unexpected error for year 2100: ${e.message}`
            );
            return;
        }
        assert.ok(result);
        assert.strictEqual(result.governance.publication, 'WITHHELD');
    });

    it('handles all valid gender values (0, 1)', () => {
        for (const gender of [0, 1]) {
            const input = { day: 15, month: 1, year: 1990, hour: 7, gender };
            const result = runDemo(input);
            assert.ok(result, `demo failed for gender ${gender}`);
            assert.strictEqual(result.governance.publication, 'WITHHELD');
        }
    });

    it('rejects invalid inputs: missing fields', () => {
        assert.throws(() => runDemo({}), /INVALID_INPUT/);
        assert.throws(() => runDemo({ day: 15 }), /INVALID_INPUT/);
        assert.throws(() => runDemo(null), /INVALID_INPUT/);
        assert.throws(() => runDemo(undefined), /INVALID_INPUT/);
    });

    it('rejects invalid inputs: non-integer values', () => {
        assert.throws(
            () => runDemo({ day: 15.5, month: 1, year: 1990, hour: 7, gender: 1 }),
            /INVALID_INPUT/
        );
        assert.throws(
            () => runDemo({ day: 'abc', month: 1, year: 1990, hour: 7, gender: 1 }),
            /INVALID_INPUT/
        );
    });

    it('every section has governance block with WITHHELD publication', () => {
        const result = runDemo(DEFAULT_INPUT);
        for (const [key, sec] of Object.entries(result.sections)) {
            assert.ok(sec.governance, `section "${key}" missing governance`);
            assert.strictEqual(sec.governance.publication, 'WITHHELD', `section "${key}" publication not WITHHELD`);
            assert.strictEqual(sec.governance.interpretationAllowed, false, `section "${key}" interpretationAllowed not false`);
        }
    });

    it('contains all 14 expected section keys across verified, disputed, research, and unsupported', () => {
        const result = runDemo(DEFAULT_INPUT);
        const expected = [
            'natalChart',
            'm5p3Baseline',
            'm6Baseline',
            'formationsV3Ext',
            'trungChau60StarSystems',
            'trungChau60FormationState',
            'trungChau60VcdVirtual',
            'phiTinhPalaceStemsAndLaiNhan',
            'phiHoaGraph',
            'd3NatalGuard',
            'crossSchoolComparison',
            'conflictGroupVerification',
            'witnessPerturbationHistograms',
            'unsupportedAndDeprecatedCatalogGate',
        ];
        for (const key of expected) {
            assert.ok(result.sections[key], `missing expected section: ${key}`);
        }
    });

    it('chart digest is a 64-char hex string', () => {
        const result = runDemo(DEFAULT_INPUT);
        assert.ok(/^[a-f0-9]{64}$/.test(result.chartDigest), 'chartDigest should be 64-char hex');
    });

    it('natal chart section has correct structural data', () => {
        const result = runDemo(DEFAULT_INPUT);
        const natal = result.sections.natalChart.data;
        assert.strictEqual(natal.palaceCount, 12);
        assert.ok(natal.starCount > 0, 'should have stars');
        assert.ok(natal.menhPalaceId, 'should have menh palace');
    });
});
