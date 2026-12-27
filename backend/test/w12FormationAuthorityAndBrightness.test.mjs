// Regression tests for Wave 12.1 review closures:
// - F-01 / F2: S6-D1-MENH formations (nhat_sinh_co_ban:1, quyen_loc_sinh_phung:1) evaluate brightness strictly
//   against J2 w2-iztro-juan2 via createD1Hook (never T1 Tan Bien star.brightness), failing closed without D1 / BR-MV-PAIR.
// - F-03 / F1: loc_ma_boi_an:1 (TIER_3_SCOPE007_W1EXT) enforces isScope007FormationAuthorized and all 7 required V2 keys.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { SCOPE007_REQUIRED_AUTHORITY_KEYS, isScope007FormationAuthorized } from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { FORMATION_DEFINITIONS_SCOPE007_MING_W1 } from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import { normalizedChartOf } from '../src/routes/contextualRoutes.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const liveCap = loadPublishedDomainAuthority();
const liveExec = createPublishedP2Executor(root, { capability: liveCap });
const chartOf = (b) => normalizedChartOf({ ...b, name: '' });

test('F-01: nhat_sinh_co_ban:1 uses J2 w2-iztro-juan2 brightness (APPLIES at Mao/Dau, DOES_NOT_APPLY at Dan, UNRESOLVED at Ty/Than/Hoi)', () => {
    const cases = [
        ['Dau (CASES[4], J2 Ham)', { day: 26, month: 8, year: 1964, hour: 21, gender: 1 }, 'APPLIES_UNDER_CONVENTION'],
        ['Mao (1970-01-20 h20, J2 Ham)', { day: 20, month: 1, year: 1970, hour: 20, gender: 1 }, 'APPLIES_UNDER_CONVENTION'],
        ['Dan (1977-12-15 h20, T1 H vs J2 Dac dia)', { day: 15, month: 12, year: 1977, hour: 20, gender: 1 }, 'DOES_NOT_APPLY'],
        ['Ty (1976-05-15 h0, J2 UNMARKED_IN_SOURCE)', { day: 15, month: 5, year: 1976, hour: 0, gender: 1 }, 'UNRESOLVED'],
        ['Than (1975-10-15 h4, J2 idle overlay)', { day: 15, month: 10, year: 1975, hour: 4, gender: 1 }, 'UNRESOLVED'],
        ['Hoi (CASES[6], J2 UNMARKED_IN_SOURCE)', { day: 21, month: 8, year: 1993, hour: 17, gender: 1 }, 'UNRESOLVED'],
    ];
    for (const [label, birth, expected] of cases) {
        const res = liveExec(chartOf(birth), 'P3:formation:nhat_sinh_co_ban:1', 'COMPUTED', { underDecision: true });
        assert.ok(res, label);
        assert.equal(res.result, expected, label);
    }
    const noCapExec = createPublishedP2Executor(root, { capability: null });
    assert.equal(noCapExec(chartOf(cases[0][1]), 'P3:formation:nhat_sinh_co_ban:1', 'COMPUTED', { underDecision: true }), null);
});

test('F-01: quyen_loc_sinh_phung:1 rejects T1-only 1985-02-15 h8 (thien_co J2 Loi ich) and applies on J2-verified Dinh-year witness', () => {
    const t1Only = liveExec(chartOf({ day: 15, month: 2, year: 1985, hour: 8, gender: 1 }), 'P3:formation:quyen_loc_sinh_phung:1', 'COMPUTED', { underDecision: true });
    assert.ok(t1Only);
    assert.equal(t1Only.result, 'DOES_NOT_APPLY');

    const j2Pos = liveExec(chartOf({ day: 15, month: 9, year: 1967, hour: 18, gender: 1 }), 'P3:formation:quyen_loc_sinh_phung:1', 'COMPUTED', { underDecision: true });
    assert.ok(j2Pos);
    assert.equal(j2Pos.result, 'APPLIES_UNDER_CONVENTION');

    // Without MDC-D1-D6/1#D1, createPublishedP2Executor refuses simulated capability (and fails closed).
    const simWithoutD1 = createSimulatedAdoption([...activeDecisions(liveCap)].filter((k) => k !== DK.D1));
    const simExec = createPublishedP2Executor(root, { capability: simWithoutD1 });
    assert.equal(simExec(chartOf({ day: 15, month: 9, year: 1967, hour: 18, gender: 1 }), 'P3:formation:quyen_loc_sinh_phung:1', 'COMPUTED', { underDecision: true }), null);
});

test('F-03: loc_ma_boi_an:1 requires all 7 SCOPE007_REQUIRED_AUTHORITY_KEYS in AUTHORITY_V2 via isScope007FormationAuthorized', () => {
    const def = FORMATION_DEFINITIONS_SCOPE007_MING_W1.find((d) => d.definitionId === 'W3-DISP-22-DINGGUI_08_V2');
    assert.ok(def);
    assert.equal(SCOPE007_REQUIRED_AUTHORITY_KEYS.length, 7);
    assert.equal(isScope007FormationAuthorized(def, liveCap), true);
    assert.equal(isScope007FormationAuthorized(def, null), false);

    // Tampered definition digest fails closed.
    const tampered = { ...def, anchors: ['tai_bach'] };
    assert.equal(isScope007FormationAuthorized(tampered, liveCap), false);

    // Simulated authority lacking S6-EXT07-OFFSET (or any other required key) fails closed.
    const simMissingOffset = createSimulatedAdoption(SCOPE007_REQUIRED_AUTHORITY_KEYS.filter((k) => k !== 'MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET'));
    assert.equal(isScope007FormationAuthorized(def, simMissingOffset), false);
    const simExec = createPublishedP2Executor(root, { capability: simMissingOffset });
    assert.equal(simExec(chartOf({ day: 5, month: 6, year: 1993, hour: 12, gender: 1 }), 'P3:formation:loc_ma_boi_an:1', 'COMPUTED', { underDecision: true }), null);

    // Live capability serves positive witness.
    const pos = liveExec(chartOf({ day: 5, month: 6, year: 1993, hour: 12, gender: 1 }), 'P3:formation:loc_ma_boi_an:1', 'COMPUTED', { underDecision: true });
    assert.ok(pos);
    assert.equal(pos.result, 'APPLIES_UNDER_CONVENTION');
});
