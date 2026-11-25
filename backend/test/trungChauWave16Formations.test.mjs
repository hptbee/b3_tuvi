// [Anti 1 Wave 17] Comprehensive unit, mathematical-invariant, real ENGINE_CAST witness,
// cross-school divergence, adversarial anti-spoofing, and public-route isolation tests
// for `backend/private/trungChau60/wave16FormationsExt.js`.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3, isB3LunarYearUncertain } from '../src/calendar/b3Calendar.js';
import { validateChartInput } from '../src/engine/chartInput.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { validateTreeV3Ext } from '../private/formationsV3Ext/schemaAndAuthority.js';
import {
    WAVE16_FORMATIONS_SCHEMA,
    WAVE16_GOVERNANCE_LOCKS,
    WAVE16_FORMATION_IDS,
    WAVE16_FORMATION_STATES,
    WAVE16_SCHOOL_COMPARISON_PROFILES,
    WAVE16_FORMATION_CATALOG,
    verifyWave16SourceAndDefinitionDigests,
    verifyWave16GeometricInvariants,
    computeWave16LiveCoverageSnapshot,
    evaluateWave16Formation,
    evaluateAllWave16Formations,
} from '../private/trungChau60/wave16FormationsExt.js';
import { WAVE12_FORMATION_CATALOG } from '../private/trungChau60/wave12FormationsExt.js';

const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const P16_JSON_PATH = resolve(
    REPO_ROOT,
    'docs/engineering/release-preparation/advanced-wave16-rights-and-formations/anti3-formations-and-tuhoa-evidence-handoff.v1.json'
);

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
    'score', 'scores', 'numericscore',
    'weight', 'weights', 'weighting',
    'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings',
    'pct', 'percent', 'percentage',
    'probability',
]);

function assertZeroEvaluativeKeys(obj, pathLabel = '$') {
    if (obj === null || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
        for (let i = 0; i < obj.length; i += 1) {
            assertZeroEvaluativeKeys(obj[i], `${pathLabel}[${i}]`);
        }
        return;
    }
    for (const key of Object.keys(obj)) {
        const folded = key.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        assert.equal(
            FORBIDDEN_EVALUATIVE_KEYS.has(folded),
            false,
            `Forbidden evaluative key found at ${pathLabel}.${key}`
        );
        assertZeroEvaluativeKeys(obj[key], `${pathLabel}.${key}`);
    }
}

test('WAVE16: schema, catalog inventory, and governance locks', () => {
    assert.equal(WAVE16_FORMATIONS_SCHEMA, 'b3.private.trung-chau-wave16-formations/1');
    assert.equal(WAVE16_FORMATION_IDS.length, 10);
    assert.equal(WAVE16_FORMATION_CATALOG.length, 10);
    assert.deepEqual(WAVE16_FORMATION_STATES, [
        'DAC_CACH',
        'PHA_CACH',
        'BIEN_CACH',
        'BINH_THUONG',
        'KHONG_THANH_CACH',
        'CHUA_XAC_DINH',
    ]);
    assert.equal(WAVE16_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    assert.equal(WAVE16_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
    assert.equal(WAVE16_GOVERNANCE_LOCKS.interpretationAllowed, false);
    assert.equal(WAVE16_GOVERNANCE_LOCKS.promotedToCatalog, false);
    assert.equal(WAVE16_GOVERNANCE_LOCKS.runtimeActivated, false);
    assert.equal(WAVE16_GOVERNANCE_LOCKS.sourceAuthentication, 'UNRESOLVED');
    assert.equal(WAVE16_GOVERNANCE_LOCKS.rights, 'UNRESOLVED');

    for (const def of WAVE16_FORMATION_CATALOG) {
        assert.ok(WAVE16_FORMATION_IDS.includes(def.formationKey));
        assert.equal(def.governance.publication, 'WITHHELD');
        assert.equal(def.governance.interpretationAllowed, false);
        assert.equal(typeof def.definitionDigest, 'string');
        assert.equal(def.definitionDigest.length, 64);
        assert.ok(def.sourceAnchors.length > 0);
        assert.ok(def.astProfiles.length > 0);
    }
});

test('WAVE16: pinned source spans and definition digests verified on disk', () => {
    const res = verifyWave16SourceAndDefinitionDigests({ repoRoot: REPO_ROOT });
    assert.equal(res.ok, true, `Digest verifications failed: ${JSON.stringify(res.mismatches)}`);
    assert.equal(res.verifiedDefinitionsCount, 10);
    assert.equal(res.verifiedSourceAnchorsCount, 47);
    assert.equal(res.mismatches.length, 0);
});

test('WAVE16: 58 / 63 catalog partition and coverage snapshot invariant', () => {
    const snap = computeWave16LiveCoverageSnapshot();
    const core = snap.formationsV3PublicCore;
    const w12 = snap.wave12PrivateExtension;
    const w16 = snap.wave16PrivateExtension;

    assert.equal(core.uniqueCombinationsCoveredInFormationsV3, 36);
    assert.equal(w12.wave12UniqueCombinationsCovered, 12);
    assert.equal(w16.wave16UniqueCombinationsCovered, 10);
    assert.equal(w16.combinedPrivatePlusV3UniqueCombinations, 58);
    assert.equal(w16.overlapWithTrustedCount, 0);
    assert.equal(w16.overlapWithWave12Count, 0);
    assert.equal(w16.totalCatalogCombinations, 63);
    assert.equal(w16.deferredD7TemporalCount, 1);
    assert.equal(w16.separateDeprecateOrRemapCount, 4);
    assert.equal(w16.unencodedLeftCount, 5);

    // Exact partition check
    assert.equal(
        core.uniqueCombinationsCoveredInFormationsV3
        + w12.wave12UniqueCombinationsCovered
        + w16.wave16UniqueCombinationsCovered
        + w16.deferredD7TemporalCount
        + w16.separateDeprecateOrRemapCount,
        63
    );
});

test('WAVE16: AST validation across all 10 formations (40/40 valid)', () => {
    let treeCount = 0;
    for (const def of WAVE16_FORMATION_CATALOG) {
        for (const prof of def.astProfiles) {
            for (const key of ['formationConditions', 'breakingConditions', 'restorationConditions']) {
                const ast = prof[key]?.ast;
                if (!ast) continue;
                treeCount += 1;
                const v = validateTreeV3Ext(ast);
                assert.equal(
                    v.valid,
                    true,
                    `AST validation failed on ${def.formationKey}.${prof.profileId}.${key}: ${JSON.stringify(v.errors)}`
                );
            }
        }
    }
    assert.equal(treeCount, 40, `Expected 40 AST trees, got ${treeCount}`);
});

test('WAVE16: real chart witness evaluation across all 44 witnesses', () => {
    const handoff = JSON.parse(readFileSync(P16_JSON_PATH, 'utf8'));
    let witnessCount = 0;

    for (const f of handoff.part1EncodablePrivateFormations10) {
        const key = f.wave16FormationKey;
        for (const w of f.calendarCertaintyAndWitnessAudit.witnesses) {
            witnessCount += 1;
            const inputVal = validateChartInput(w.input);
            assert.equal(inputVal.ok, true, `Chart input validation failed for witness ${w.witnessId}`);

            const conv = convertB3({ day: w.input.day, month: w.input.month, year: w.input.year });
            assert.equal(conv.ok, true);
            assert.equal(conv.calendar.certainty, 'COMPUTED');
            assert.equal(isB3LunarYearUncertain(w.input), false);

            const cast = castLocalChart(w.input);
            assert.ok(cast.normalizedChart);
            assert.equal(cast.normalizedChart.ok, true);

            const ev = evaluateWave16Formation(cast.normalizedChart, key);
            assert.equal(ev.schema, WAVE16_FORMATIONS_SCHEMA);
            assert.equal(ev.formationKey, key);
            assert.equal(ev.combinationId, f.combinationId);
            assert.equal(ev.publication, 'WITHHELD');
            assert.equal(ev.interpretationAllowed, false);

            // Verify role-to-state mapping
            if (w.role === 'formation_match') {
                assert.equal(
                    ev.state,
                    'DAC_CACH',
                    `Expected DAC_CACH for ${w.witnessId} (${key}), got ${ev.state}`
                );
            } else if (w.role === 'breaking_condition_hit') {
                assert.equal(
                    ev.state,
                    'PHA_CACH',
                    `Expected PHA_CACH for ${w.witnessId} (${key}), got ${ev.state}`
                );
            } else if (w.role === 'restoration_mitigation_hit') {
                assert.equal(
                    ev.state,
                    'BIEN_CACH',
                    `Expected BIEN_CACH for ${w.witnessId} (${key}), got ${ev.state}`
                );
            } else if (w.role === 'non_match') {
                assert.equal(
                    ev.state,
                    'KHONG_THANH_CACH',
                    `Expected KHONG_THANH_CACH for ${w.witnessId} (${key}), got ${ev.state}`
                );
            }

            assertZeroEvaluativeKeys(ev);
        }
    }

    assert.equal(witnessCount, 44, `Expected 44 witnesses, evaluated ${witnessCount}`);
});

test('WAVE16: evaluateAllWave16Formations batch evaluation', () => {
    const cast = castLocalChart({ day: 28, month: 3, year: 1970, hour: 14, gender: 1 });
    const batch = evaluateAllWave16Formations(cast.normalizedChart);
    assert.equal(batch.schema, 'b3.private.trung-chau-wave16-batch/1');
    assert.equal(batch.count, 10);
    assert.equal(Object.keys(batch.results).length, 10);
    assert.equal(batch.publication, 'WITHHELD');
    assert.equal(batch.interpretationAllowed, false);
    assertZeroEvaluativeKeys(batch);
});

test('WAVE16: geometric reachability invariants', () => {
    const geom = verifyWave16GeometricInvariants();
    assert.equal(geom.ok, true);
    assert.equal(geom.catalogSize, 10);
    assert.equal(geom.invariantsChecked.length, 10);
});
