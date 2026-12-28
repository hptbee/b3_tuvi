import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { normalizeChi } from '../src/engine/starNames.js';
import { buildFormationLinkage } from '../src/interpretation/releasedSynthesisSections.js';
import { TRUSTED_FORMATION_CONVENTIONS, TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { inspectFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { validateFormationDefinition } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { evaluateFormation } from '../src/knowledge/semantics/formationsV3/evaluate.js';

import {
    CONFLICT_REPLACEMENT_GROUPS_9,
    EXPECTED_55_DISPOSITIONS,
    EXT_EXTENSION_IDS,
    SCHEMA_ID_V3_EXT,
    SEXAGENARY_TOTAL_STATES,
    SPEC_ARTIFACT_SCHEMA,
    SPEC_CORPUS_ADAPTER_VERSION,
    UPSTREAM_PREDICATES_SCHEMA,
    WITNESS_ARTIFACT_SCHEMA,
    castWitnessChart,
    loadFormationsAstExtCorpus,
    validateFormationsAstExtBundle,
    verifyMinimalPerturbationPairs,
    verifySexagenaryHistogramMetadata
} from '../private/formationsV3Ext/specCorpusAdapter.js';
import { createInertSpecProbeToken, evaluateFormationV3ExtSpecProbe } from '../private/formationsV3Ext/index.js';

const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const ADAPTER_FILE = join(BACKEND_DIR, 'private', 'formationsV3Ext', 'specCorpusAdapter.js');

const SPECS_JSON_PATH = join(
    REPO_ROOT,
    'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json'
);
const WITNESSES_JSON_PATH = join(
    REPO_ROOT,
    'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/boundary-negative-witnesses-and-histograms.json'
);
const UPSTREAM_JSON_PATH = join(
    REPO_ROOT,
    'docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-predicate-specs.json'
);

const FORBIDDEN_EVALUATIVE_TOKENS = new Set([
    'score', 'scores', 'weight', 'weights', 'weighting',
    'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings', 'ratio', 'ratios',
    'pct', 'percent', 'percentage', 'percentages',
    'point', 'points', 'prob', 'probability',
    'confidence', 'strength',
    'netpolarity', 'fortune', 'meaning', 'prose', 'advice'
]);

function walkFiles(dir) {
    return readdirSync(dir).flatMap((name) => {
        if (name === 'node_modules' || name.startsWith('.')) return [];
        const full = join(dir, name);
        return statSync(full).isDirectory() ? walkFiles(full) : [full];
    });
}

function isDeepFrozen(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object') return true;
    if (seen.has(value)) return true;
    seen.add(value);
    if (!Object.isFrozen(value)) return false;
    for (const key of Object.keys(value)) {
        if (!isDeepFrozen(value[key], seen)) return false;
    }
    return true;
}

function collectForbiddenKeys(value, pathLabel = '$', out = []) {
    if (value === null || typeof value !== 'object') return out;
    if (Array.isArray(value)) {
        value.forEach((item, idx) => collectForbiddenKeys(item, `${pathLabel}[${idx}]`, out));
        return out;
    }
    for (const key of Object.keys(value)) {
        const folded = key.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const tokens = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
        if (FORBIDDEN_EVALUATIVE_TOKENS.has(folded) || tokens.some((tok) => FORBIDDEN_EVALUATIVE_TOKENS.has(tok))) {
            out.push(`${pathLabel}.${key}`);
        }
        collectForbiddenKeys(value[key], `${pathLabel}.${key}`, out);
    }
    return out;
}

function rawBundleFixture() {
    return {
        specs: JSON.parse(readFileSync(SPECS_JSON_PATH, 'utf8')),
        witnesses: JSON.parse(readFileSync(WITNESSES_JSON_PATH, 'utf8')),
        upstreamPredicates: JSON.parse(readFileSync(UPSTREAM_JSON_PATH, 'utf8'))
    };
}

test('isolation & module hygiene: unwired from public src/server, read-only imports, LF clean, frozen constants', () => {
    const publicFiles = [
        join(BACKEND_DIR, 'server.js'),
        ...walkFiles(join(BACKEND_DIR, 'src')),
        ...walkFiles(join(REPO_ROOT, 'frontend', 'src'))
    ];
    assert.ok(publicFiles.length > 100);
    // Defensive blocklist entry `'formationsV3Ext',` in structuralSynthesisRoutes.js FORBIDDEN_PUBLIC_LEAK_KEYS is permitted; specCorpusAdapter stays strictly 0 hits.
    const synthRoute = join(BACKEND_DIR, 'src', 'routes', 'structuralSynthesisRoutes.js');
    const hits = publicFiles.filter((f) => {
        const lines = readFileSync(f, 'utf8').split('\n');
        if (lines.some((l) => l.includes('specCorpusAdapter'))) return true;
        const extHits = lines.filter((l) => l.includes('formationsV3Ext'));
        if (!extHits.length) return false;
        return f !== synthRoute || !extHits.every((l) => /^\s*'formationsV3Ext',?\s*$/.test(l));
    });
    assert.deepEqual(hits, []);

    const sourceText = readFileSync(ADAPTER_FILE, 'utf8');
    assert.equal(sourceText.includes('\r'), false, 'adapter must use LF line endings only');
    for (const [idx, line] of sourceText.split('\n').entries()) {
        assert.equal(/[ \t]+$/.test(line), false, `trailing whitespace on line ${idx + 1}`);
    }

    const bannedPatterns = [
        /\bexpress\b/,
        /\bfetch\s*\(/,
        /process\.env/,
        /console\./,
        /localStorage/,
        /sessionStorage/,
        /\b(app|router)\.(get|post|put|delete|patch|use|all)\s*\(/,
        /from\s+['"](node:)?(http|https|net|child_process)['"]/,
        /\brequire\s*\(/,
        /\bimport\s*\(/,
        /\bcreateRequire\b/,
        /\beval\s*\(/,
        /new Function\s*\(/,
        /\b(writeFileSync|appendFileSync|writeFile|rmSync|unlinkSync|mkdirSync|openSync)\b/
    ];
    for (const pattern of bannedPatterns) {
        assert.equal(pattern.test(sourceText), false, `specCorpusAdapter.js matched banned pattern ${pattern}`);
    }

    assert.equal(isDeepFrozen(EXT_EXTENSION_IDS), true);
    assert.equal(isDeepFrozen(CONFLICT_REPLACEMENT_GROUPS_9), true);
    assert.equal(isDeepFrozen(EXPECTED_55_DISPOSITIONS), true);
});

test('loadFormationsAstExtCorpus rejects any caller override argument before returning data', () => {
    for (const arg of [undefined, null, '', '/tmp', { specsPath: '/etc/passwd' }, ['override'], 0, false, true]) {
        assert.throws(
            () => loadFormationsAstExtCorpus(arg),
            (err) => err?.code === 'SPEC_CORPUS_OVERRIDES_FORBIDDEN' && /SPEC_CORPUS_OVERRIDES_FORBIDDEN/.test(err.message)
        );
    }
});

test('loadFormationsAstExtCorpus loads, cross-checks, locks governance, and deep-freezes the committed corpus', () => {
    const corpus = loadFormationsAstExtCorpus();
    const again = loadFormationsAstExtCorpus();
    assert.equal(corpus, again, 'cached corpus reference is deterministic');
    assert.equal(isDeepFrozen(corpus), true, 'entire returned corpus is deeply frozen');
    assert.deepEqual(collectForbiddenKeys(corpus), []);

    assert.equal(corpus.version, SPEC_CORPUS_ADAPTER_VERSION);
    assert.equal(corpus.publication, 'WITHHELD');
    assert.equal(corpus.editorialRelease, 'WITHHELD');
    assert.equal(corpus.promotedToCatalog, false);
    assert.equal(corpus.expertVerified, false);
    assert.equal(corpus.interpretationAllowed, false);
    assert.equal(corpus.sourceAuthentication, 'UNRESOLVED');
    assert.equal(corpus.rights, 'UNRESOLVED');
    assert.equal(corpus.sourceFidelity, 'NOT_REVIEWED');
    assert.equal(corpus.traditionalValidation, 'NONE');
    assert.equal(corpus.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
    assert.equal(corpus.schoolProfileIsolation, 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI');

    assert.deepEqual(corpus.schemas, {
        specs: SPEC_ARTIFACT_SCHEMA,
        witnesses: WITNESS_ARTIFACT_SCHEMA,
        upstreamPredicates: UPSTREAM_PREDICATES_SCHEMA,
        astExt: SCHEMA_ID_V3_EXT
    });
    for (const k of ['specsLfSha256', 'witnessesLfSha256', 'upstreamPredicatesLfSha256', 'corpusRevision']) {
        assert.match(corpus.digests[k], /^[0-9a-f]{64}$/, k);
    }

    assert.equal(corpus.extensions.length, 10);
    assert.deepEqual(corpus.extensions.map((e) => e.extensionId), [...EXT_EXTENSION_IDS]);

    assert.equal(corpus.accounting55.totalCandidatesAccounted, 55);
    assert.equal(corpus.accounting55.p1aCount, 26);
    assert.equal(corpus.accounting55.p1bCount, 29);
    assert.equal(corpus.accounting55.upstreamCrossCheckPassed, true);
    assert.deepEqual(corpus.accounting55.dispositions, EXPECTED_55_DISPOSITIONS);

    assert.equal(corpus.collisionAudit.trustedDefinitionCount, TRUSTED_FORMATION_DEFINITIONS.length);
    assert.equal(corpus.collisionAudit.candidateDefinitionIdCollisions, 0);
    assert.equal(corpus.collisionAudit.candidateFormationIdCollisions, 0);
    assert.equal(corpus.collisionAudit.zeroUnexpectedCollisions, true);
    assert.deepEqual(corpus.collisionAudit.conflictReplacementGroupIds, [...CONFLICT_REPLACEMENT_GROUPS_9]);
    assert.equal(corpus.collisionAudit.conflictReplacementDefinitionIds.length, 18);
    for (const id of corpus.collisionAudit.conflictReplacementDefinitionIds) {
        assert.match(id, /^FD-V\d{2}-CLEAN-[A-Z0-9-]+$/);
    }

    assert.equal(corpus.chartRegistry.length, 86);
    assert.equal(corpus.boundaryNegativeFixtures.length, 14);
    assert.equal(corpus.minimalPerturbationWitnesses.pairs.length, 44);
    assert.equal(corpus.sexagenaryHistograms.length, 85);

    assert.throws(() => { corpus.publication = 'RELEASED'; }, TypeError);
    assert.throws(() => { corpus.specs.editorialRelease = 'RELEASED'; }, TypeError);
    assert.throws(() => { corpus.extensions.push({}); }, TypeError);
    assert.throws(() => { corpus.sexagenaryHistograms[0].matchCount = 999; }, TypeError);
});

test('validateFormationsAstExtBundle fails closed on schema drift, governance spoofing, evaluative keys, and ID collisions', () => {
    const base = rawBundleFixture();
    const okOut = validateFormationsAstExtBundle(base);
    assert.equal(isDeepFrozen(okOut), true);
    assert.equal(okOut.publication, 'WITHHELD');
    assert.equal(okOut.interpretationAllowed, false);

    assert.throws(() => validateFormationsAstExtBundle(), { code: 'SPEC_CORPUS_INVALID_BUNDLE' });
    assert.throws(() => validateFormationsAstExtBundle(base, {}), { code: 'SPEC_CORPUS_OVERRIDES_FORBIDDEN' });

    let getterTriggered = false;
    const trapped = Object.defineProperty({ ...base }, 'specs', {
        enumerable: true,
        get() {
            getterTriggered = true;
            return base.specs;
        }
    });
    assert.throws(() => validateFormationsAstExtBundle(trapped), { code: 'SPEC_CORPUS_INVALID_BUNDLE' });
    assert.equal(getterTriggered, false, 'getter on caller bundle must never be invoked');
    assert.throws(() => validateFormationsAstExtBundle(new Proxy(base, {})), { code: 'SPEC_CORPUS_INVALID_BUNDLE' });

    const cases = [
        ['bad specs.schema', (b) => { b.specs.schema = 'wrong/1'; }, 'SPEC_CORPUS_SCHEMA_MISMATCH'],
        ['bad astExtSchemaId', (b) => { b.specs.astExtSchemaId = 'wrong/ext'; }, 'SPEC_CORPUS_SCHEMA_MISMATCH'],
        ['bad witnesses.schema', (b) => { b.witnesses.schema = 'wrong/1'; }, 'SPEC_CORPUS_SCHEMA_MISMATCH'],
        ['bad upstream.schema', (b) => { b.upstreamPredicates.schema = 'wrong/2'; }, 'SPEC_CORPUS_SCHEMA_MISMATCH'],
        ['editorialRelease RELEASED', (b) => { b.specs.editorialRelease = 'RELEASED'; }, 'SPEC_CORPUS_GOVERNANCE_VIOLATION'],
        ['promotedToCatalog true', (b) => { b.specs.promotedToCatalog = true; }, 'SPEC_CORPUS_GOVERNANCE_VIOLATION'],
        ['interpretationAllowed true', (b) => { b.witnesses.interpretationAllowed = true; }, 'SPEC_CORPUS_GOVERNANCE_VIOLATION'],
        ['spoofed approved:true', (b) => { b.specs.pureGeometrySpecs7[0].approved = true; }, 'SPEC_CORPUS_GOVERNANCE_VIOLATION'],
        ['spoofed d3TuHoaActive:true', (b) => { b.specs.safeGatedSpecs9[0].d3TuHoaActive = true; }, 'SPEC_CORPUS_GOVERNANCE_VIOLATION'],
        ['spoofed d7TemporalAdopted:true', (b) => { b.specs.temporalGatedSpecs8[0].d7TemporalAdopted = true; }, 'SPEC_CORPUS_GOVERNANCE_VIOLATION'],
        ['unsanctioned external sourceId', (b) => { b.specs.catalogV2ConflictReplacements9[0].cleanReplacementDefinitions[0].source.sourceId = 'external-unapproved-book'; }, 'SPEC_CORPUS_UNSANCTIONED_SOURCE'],
        ['forbidden score key', (b) => { b.specs.pureGeometrySpecs7[0].score = 10; }, 'SPEC_CORPUS_FORBIDDEN_EVALUATIVE_KEY'],
        ['forbidden netPolarity key', (b) => { b.witnesses.boundaryNegativeFixtures[0].netPolarity = 'good'; }, 'SPEC_CORPUS_FORBIDDEN_EVALUATIVE_KEY'],
        ['forbidden confidence key', (b) => { b.specs.safeGatedSpecs9[0].confidence = 0.9; }, 'SPEC_CORPUS_FORBIDDEN_EVALUATIVE_KEY'],
        ['missing EXT-10', (b) => { b.specs.extensions.pop(); }, 'SPEC_CORPUS_EXTENSIONS_INVALID'],
        ['swapped EXT order', (b) => { const t = b.specs.extensions[0]; b.specs.extensions[0] = b.specs.extensions[1]; b.specs.extensions[1] = t; }, 'SPEC_CORPUS_EXTENSIONS_INVALID'],
        ['55-accounting count drift', (b) => { b.specs.complete55CandidateAccounting.totalCandidatesAccounted = 54; }, 'SPEC_CORPUS_ACCOUNTING_MISMATCH'],
        ['55-accounting upstream bucket mismatch', (b) => { b.specs.complete55CandidateAccounting.candidatesByDisposition.SAFE_PURE_GEOMETRY_NOW[0].bucket = 'P1A_UNENCODED_26'; }, 'SPEC_CORPUS_ACCOUNTING_MISMATCH'],
        ['definitionId collision with FD-01', (b) => { b.specs.pureGeometrySpecs7[0].definitionId = 'FD-01'; }, 'SPEC_CORPUS_ID_COLLISION'],
        ['definitionId collision with FD-V05A', (b) => { b.specs.catalogV2ConflictReplacements9[0].cleanReplacementDefinitions[0].definitionId = 'FD-V05A'; }, 'SPEC_CORPUS_ID_COLLISION'],
        ['formationId collision with combo_01', (b) => { b.specs.pureGeometrySpecs7[0].formationId = 'combo_01'; }, 'SPEC_CORPUS_ID_COLLISION'],
        ['conflict replacement wrong variantOf', (b) => { b.specs.catalogV2ConflictReplacements9[0].cleanReplacementDefinitions[0].variantOf = 'combo_07'; }, 'SPEC_CORPUS_CONFLICT_REPLACEMENTS_INVALID'],
        ['conflict replacement decided:true', (b) => { b.specs.catalogV2ConflictReplacements9[0].cleanReplacementDefinitions[0].conflictHold.decided = true; }, 'SPEC_CORPUS_CONFLICT_REPLACEMENTS_INVALID'],
        ['conflict replacement bad definitionId pattern', (b) => { b.specs.catalogV2ConflictReplacements9[0].cleanReplacementDefinitions[0].definitionId = 'CUSTOM-V05'; }, 'SPEC_CORPUS_CONFLICT_REPLACEMENTS_INVALID']
    ];
    for (const [label, mutate, expectedCode] of cases) {
        const copy = rawBundleFixture();
        mutate(copy);
        assert.throws(() => validateFormationsAstExtBundle(copy), { code: expectedCode }, label);
    }
});

test('castWitnessChart casts all 86 CW-01..CW-86 witness charts with exact metadata parity, governance locks, and deep freeze', () => {
    const corpus = loadFormationsAstExtCorpus();
    assert.equal(corpus.chartRegistry.length, 86);

    for (const cw of corpus.chartRegistry) {
        const bundle = castWitnessChart(cw.birthInput);
        assert.equal(isDeepFrozen(bundle), true, `${cw.chartWitnessId} bundle frozen`);
        assert.equal(bundle.publication, 'WITHHELD');
        assert.equal(bundle.editorialRelease, 'WITHHELD');
        assert.equal(bundle.promotedToCatalog, false);
        assert.equal(bundle.interpretationAllowed, false);
        assert.deepEqual(collectForbiddenKeys(bundle), []);

        assert.equal(bundle.meta.inputKind, 'SOLAR_CIVIL');
        assert.equal(bundle.meta.canName, cw.expectedCanYear, `${cw.chartWitnessId} canYear`);
        assert.equal(bundle.meta.canYear, cw.expectedCanYear);
        assert.equal(normalizeChi(bundle.meta.menhBranchName), normalizeChi(cw.expectedMenhBranch), `${cw.chartWitnessId} menhBranch`);
        assert.equal(normalizeChi(bundle.meta.thanBranchName), normalizeChi(cw.expectedThanBranch), `${cw.chartWitnessId} thanBranch`);
        assert.equal(bundle.calendar.certainty, 'COMPUTED');
        assert.equal(bundle.calendar.lunarYearUncertain, false);

        const inspected = inspectFormationChart(bundle.handle);
        assert.ok(inspected && inspected.chart.ok === true);
        assert.deepEqual(inspected.provenance, { kind: 'ENGINE_CAST' });
    }
});

test('castWitnessChart supports direct lunar tuples, pre-1960 solar fallback, and B3 lunar-year-uncertain dates', () => {
    const cw01Solar = castWitnessChart({ year: 1984, month: 2, day: 15, hour: 0, gender: 1 });
    const cw01Lunar = castWitnessChart({
        lunarYear: cw01Solar.lunar.lunarYear,
        lunarMonth: cw01Solar.lunar.lunarMonth,
        lunarDay: cw01Solar.lunar.lunarDay,
        isLeapMonth: false,
        hour: 0,
        gender: 1
    });
    const cw01LunarImplicitLeap = castWitnessChart({
        lunarYear: cw01Solar.lunar.lunarYear,
        lunarMonth: cw01Solar.lunar.lunarMonth,
        lunarDay: cw01Solar.lunar.lunarDay,
        hour: 0,
        gender: 1
    });
    assert.equal(cw01Lunar.meta.inputKind, 'DIRECT_LUNAR');
    assert.equal(cw01Lunar.meta.canName, cw01Solar.meta.canName);
    assert.equal(cw01Lunar.meta.menhBranchId, cw01Solar.meta.menhBranchId);
    assert.equal(cw01Lunar.meta.thanBranchId, cw01Solar.meta.thanBranchId);
    assert.equal(cw01Lunar.meta.cucName, cw01Solar.meta.cucName);
    assert.deepEqual(cw01Lunar.chart.byStarId, cw01Solar.chart.byStarId);
    assert.deepEqual(cw01LunarImplicitLeap.meta, cw01Lunar.meta);

    // Leap-month day < 15 vs day >= 15 exercises resolveAnSaoMonth shift.
    const leapEarly = castWitnessChart({ lunarYear: 1984, lunarMonth: 10, lunarDay: 10, isLeapMonth: true, hour: 6, gender: 1 });
    const leapLate = castWitnessChart({ lunarYear: 1984, lunarMonth: 10, lunarDay: 20, isLeapMonth: true, hour: 6, gender: 1 });
    assert.notEqual(leapEarly.meta.menhBranchId, leapLate.meta.menhBranchId);
    assert.equal(isDeepFrozen(leapEarly), true);
    assert.equal(isDeepFrozen(leapLate), true);

    // Pre-1960 solar fallback (1800..1959) uses solarToLunar cleanly.
    const pre1960 = castWitnessChart({ year: 1954, month: 5, day: 7, hour: 8, gender: 1 });
    assert.equal(pre1960.calendar.convention, 'LEGACY_SOLAR_TO_LUNAR_1800_1959');
    assert.equal(pre1960.calendar.certainty, 'OUTSIDE_B3_CONVENTION_RANGE');
    assert.equal(pre1960.meta.canName, 'Giáp');
    assert.equal(pre1960.publication, 'WITHHELD');
    assert.equal(pre1960.interpretationAllowed, false);

    // Leap-year Feb 29 valid on 1984.
    const leapSolar = castWitnessChart({ year: 1984, month: 2, day: 29, hour: 12, gender: -1 });
    assert.equal(leapSolar.chart.ok, true);

    // B3 lunar-year-uncertain civil date propagates lunarYearUncertain into provenance for EXT-04 fail-closed gating.
    const uncertainIso = b3LunarYearUncertainDates()[0];
    assert.match(uncertainIso, /^\d{4}-\d{2}-\d{2}$/);
    const [uYear, uMonth, uDay] = uncertainIso.split('-').map(Number);
    const uncertainBundle = castWitnessChart({ year: uYear, month: uMonth, day: uDay, hour: 10, gender: 1 });
    assert.equal(uncertainBundle.calendar.certainty, 'BOUNDARY_UNCERTAIN');
    assert.equal(uncertainBundle.calendar.lunarYearUncertain, true);
    assert.deepEqual(inspectFormationChart(uncertainBundle.handle).provenance, {
        kind: 'ENGINE_CAST',
        lunarYearUncertain: true
    });
});

test('castWitnessChart defensively rejects Proxies, getters, prototype pollution, spoofing flags, and out-of-range dates', () => {
    assert.throws(() => castWitnessChart(), { code: 'SPEC_CORPUS_INVALID_BIRTH_INPUT' });
    assert.throws(() => castWitnessChart({ year: 1984, month: 2, day: 15, hour: 0, gender: 1 }, {}), {
        code: 'SPEC_CORPUS_OVERRIDES_FORBIDDEN'
    });

    let getterRan = false;
    const getterInput = Object.defineProperty({ year: 1984, month: 2, day: 15, hour: 0 }, 'gender', {
        enumerable: true,
        get() {
            getterRan = true;
            return 1;
        }
    });
    assert.throws(() => castWitnessChart(getterInput), { code: 'SPEC_CORPUS_INVALID_BIRTH_INPUT' });
    assert.equal(getterRan, false, 'caller getter must never run');

    const proxyInput = new Proxy({ year: 1984, month: 2, day: 15, hour: 0, gender: 1 }, {
        get() { throw new Error('proxy trap should not fire'); }
    });
    assert.throws(() => castWitnessChart(proxyInput), { code: 'SPEC_CORPUS_INVALID_BIRTH_INPUT' });

    const protoPolluted = JSON.parse('{"year":1984,"month":2,"day":15,"hour":0,"gender":1,"__proto__":{"polluted":true}}');
    assert.throws(() => castWitnessChart(protoPolluted), { code: 'SPEC_CORPUS_INVALID_BIRTH_INPUT' });

    const badInputs = [
        null,
        undefined,
        '1984-02-15',
        [{ year: 1984, month: 2, day: 15, hour: 0, gender: 1 }],
        new Date('1984-02-15T00:00:00Z'),
        { year: 1984, month: 2, day: 15, hour: 0, gender: 1, approved: true },
        { year: 1984, month: 2, day: 15, hour: 0, gender: 1, d3TuHoaActive: true },
        { year: 1984, month: 2, day: 15, hour: 0, gender: 1, d7TemporalAdopted: true },
        { year: 1984, month: 2, day: 15, lunarYear: 1984, hour: 0, gender: 1 },
        { year: 1985, month: 2, day: 29, hour: 0, gender: 1 },
        { year: 1984, month: 4, day: 31, hour: 0, gender: 1 },
        { year: 1984, month: 0, day: 15, hour: 0, gender: 1 },
        { year: 1984, month: 13, day: 15, hour: 0, gender: 1 },
        { year: 1799, month: 12, day: 31, hour: 0, gender: 1 },
        { year: 2200, month: 1, day: 1, hour: 0, gender: 1 },
        { year: 1984, month: 2, day: 15, hour: -1, gender: 1 },
        { year: 1984, month: 2, day: 15, hour: 24, gender: 1 },
        { year: 1984, month: 2, day: 15, hour: 1.5, gender: 1 },
        { year: 1984, month: 2, day: 15, hour: 0, gender: 0 },
        { year: 1984, month: 2, day: 15, hour: 0, gender: 2 },
        { year: 1984, month: 2, day: 15, hour: 0, gender: '1' },
        { lunarYear: 1984, lunarMonth: 13, lunarDay: 15, hour: 0, gender: 1 },
        { lunarYear: 1984, lunarMonth: 2, lunarDay: 31, hour: 0, gender: 1 },
        { lunarYear: 1799, lunarMonth: 2, lunarDay: 15, hour: 0, gender: 1 },
        { lunarYear: 1984, lunarMonth: 2, lunarDay: 15, isLeapMonth: 1, hour: 0, gender: 1 }
    ];
    for (const bad of badInputs) {
        assert.throws(() => castWitnessChart(bad), { code: 'SPEC_CORPUS_INVALID_BIRTH_INPUT' });
    }
});

test('verifyMinimalPerturbationPairs verifies all 44 pairs (28 DNA + 16 EXCL) with default and custom evaluators', () => {
    const corpus = loadFormationsAstExtCorpus();
    const report = verifyMinimalPerturbationPairs(corpus);
    assert.equal(isDeepFrozen(report), true);
    assert.equal(report.ok, true);
    assert.equal(report.verifiedPairCount, 44);
    assert.equal(report.dnaVerifiedCount, 28);
    assert.equal(report.exclVerifiedCount, 16);
    assert.equal(report.publication, 'WITHHELD');
    assert.equal(report.editorialRelease, 'WITHHELD');
    assert.equal(report.promotedToCatalog, false);
    assert.equal(report.interpretationAllowed, false);
    assert.deepEqual(collectForbiddenKeys(report), []);

    let callCount = 0;
    const customReport = verifyMinimalPerturbationPairs(corpus, (def, witnessBundle, probeMode) => {
        callCount += 1;
        assert.equal(isDeepFrozen(def), true);
        assert.equal(isDeepFrozen(witnessBundle), true);
        assert.ok(probeMode === 'WITHOUT_SOURCE' || probeMode === 'WITH_COMPLETE_SOURCE');
        const v1Def = { ...def, usage: 'synthetic_test_fixture' };
        const sources = probeMode === 'WITH_COMPLETE_SOURCE'
            ? new Map([[v1Def.definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true }]])
            : [];
        const v1Res = evaluateFormation(v1Def.definitionId, witnessBundle.handle, { definitions: [v1Def], sources });
        if (
            probeMode === 'WITH_COMPLETE_SOURCE'
            && Array.isArray(v1Res.blockedOperands)
            && v1Res.blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa')
        ) {
            const probeRes = evaluateFormationV3ExtSpecProbe(v1Def, witnessBundle, {
                sources,
                probeToken: createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true }),
            });
            if (
                probeRes.status === 'UNRESOLVED'
                && Array.isArray(probeRes.reasonCodes)
                && probeRes.reasonCodes.includes('TU_HOA_PROFILE_DEPENDENT')
                && witnessBundle?.meta?.canName === 'Canh'
            ) {
                return evaluateFormationV3ExtSpecProbe(v1Def, witnessBundle, {
                    sources,
                    tuHoaProfileId: 'quanshu-ming-w1-ai',
                    probeToken: createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true }),
                });
            }
            return probeRes;
        }
        return v1Res;
    });
    assert.equal(callCount, 44 * 3);
    assert.deepEqual(customReport, report);
});

test('verifyMinimalPerturbationPairs fails closed on bad evaluator outputs, transitions, metadata drift, and bad corpus', () => {
    const corpus = loadFormationsAstExtCorpus();

    assert.throws(() => verifyMinimalPerturbationPairs(), { code: 'SPEC_CORPUS_INVALID_CORPUS' });
    assert.throws(() => verifyMinimalPerturbationPairs(corpus, undefined, {}), { code: 'SPEC_CORPUS_OVERRIDES_FORBIDDEN' });
    assert.throws(() => verifyMinimalPerturbationPairs(corpus, null), { code: 'SPEC_CORPUS_INVALID_EVALUATOR' });
    assert.throws(() => verifyMinimalPerturbationPairs(corpus, 'not-a-fn'), { code: 'SPEC_CORPUS_INVALID_EVALUATOR' });

    assert.throws(
        () => verifyMinimalPerturbationPairs(corpus, () => ({ status: 'UNRESOLVED', interpretationAllowed: true })),
        { code: 'SPEC_CORPUS_MP_GOVERNANCE_VIOLATION' }
    );
    assert.throws(
        () => verifyMinimalPerturbationPairs(corpus, () => ({ status: 'UNRESOLVED', interpretationAllowed: false, publication: 'RELEASED' })),
        { code: 'SPEC_CORPUS_MP_GOVERNANCE_VIOLATION' }
    );
    assert.throws(
        () => verifyMinimalPerturbationPairs(corpus, () => ({ status: 'UNRESOLVED', interpretationAllowed: false, score: 0.5 })),
        { code: 'SPEC_CORPUS_FORBIDDEN_EVALUATIVE_KEY' }
    );
    assert.throws(
        () => verifyMinimalPerturbationPairs(corpus, () => new Proxy({ status: 'UNRESOLVED', interpretationAllowed: false }, {})),
        { code: 'SPEC_CORPUS_MP_EVALUATOR_INVALID_OUTPUT' }
    );
    assert.throws(
        () => verifyMinimalPerturbationPairs(corpus, (_def, _bundle, mode) => ({
            status: mode === 'WITHOUT_SOURCE' ? 'APPLIES' : 'APPLIES',
            interpretationAllowed: false
        })),
        { code: 'SPEC_CORPUS_MP_TRANSITION_MISMATCH' }
    );
    assert.throws(
        () => verifyMinimalPerturbationPairs(corpus, (_def, _bundle, mode) => ({
            status: mode === 'WITHOUT_SOURCE' ? 'UNRESOLVED' : 'APPLIES',
            interpretationAllowed: false
        })),
        { code: 'SPEC_CORPUS_MP_TRANSITION_MISMATCH' }
    );

    const metaTampered = JSON.parse(JSON.stringify({ minimalPerturbationWitnesses: corpus.minimalPerturbationWitnesses }));
    metaTampered.minimalPerturbationWitnesses.pairs[0].posCastMeta.menhBranch = 'Hợi';
    assert.throws(() => verifyMinimalPerturbationPairs(metaTampered), { code: 'SPEC_CORPUS_MP_METADATA_MISMATCH' });

    const identicalCharts = JSON.parse(JSON.stringify({ minimalPerturbationWitnesses: corpus.minimalPerturbationWitnesses }));
    identicalCharts.minimalPerturbationWitnesses.pairs[0].negChart = {
        ...identicalCharts.minimalPerturbationWitnesses.pairs[0].posChart
    };
    assert.throws(() => verifyMinimalPerturbationPairs(identicalCharts), { code: 'SPEC_CORPUS_MP_IDENTICAL_CHARTS' });
});

test('verifySexagenaryHistogramMetadata verifies all 85 histograms and cross-checks disputed24 & conflict9 counts', () => {
    const corpus = loadFormationsAstExtCorpus();
    const outFromArray = verifySexagenaryHistogramMetadata(corpus.sexagenaryHistograms);
    const outFromCorpus = verifySexagenaryHistogramMetadata(corpus);
    const rawHist = JSON.parse(readFileSync(WITNESSES_JSON_PATH, 'utf8')).sexagenaryHistograms;
    const outFromRawClone = verifySexagenaryHistogramMetadata(rawHist);

    assert.equal(outFromArray, outFromCorpus);
    assert.deepEqual(outFromRawClone, outFromArray);
    assert.equal(isDeepFrozen(outFromRawClone), true);
    assert.equal(outFromRawClone.ok, true);
    assert.equal(outFromRawClone.histogramCount, 85);
    assert.equal(outFromRawClone.totalStates, SEXAGENARY_TOTAL_STATES);
    assert.equal(outFromRawClone.disputedProfileCrossChecks, 53);
    assert.equal(outFromRawClone.conflictReplacementCrossChecks, 25);
    assert.equal(outFromRawClone.publication, 'WITHHELD');
    assert.equal(outFromRawClone.interpretationAllowed, false);
    assert.deepEqual(collectForbiddenKeys(outFromRawClone), []);
    assert.equal(/%/.test(JSON.stringify(outFromRawClone.byKey)), false, 'normalized histogram map omits formatted share percentages');

    for (const zeroKey of [
        'V05_impossible_suu_ty_hoi',
        'V38A_suu_ty_hoi_only_impossible',
        'V48A_tuong_flank_impossible',
        'V48B_quoc_an_flank_impossible',
        'C04_all_miao_impossible',
        'C30_b3_default_impossible',
        'C56_b3_same_impossible',
        'DP07_literal_4sat_impossible'
    ]) {
        assert.ok(outFromRawClone.zeroMatchHistogramKeys.includes(zeroKey), zeroKey);
        assert.equal(outFromRawClone.byKey[zeroKey].matchCount, 0);
    }
});

test('verifySexagenaryHistogramMetadata fails closed on sum mismatches, bounds violations, evaluative keys, and cross-check drift', () => {
    const cloneHist = () => JSON.parse(readFileSync(WITNESSES_JSON_PATH, 'utf8')).sexagenaryHistograms;

    assert.throws(() => verifySexagenaryHistogramMetadata(), { code: 'SPEC_CORPUS_INVALID_HISTOGRAMS' });
    assert.throws(() => verifySexagenaryHistogramMetadata(cloneHist(), {}), { code: 'SPEC_CORPUS_OVERRIDES_FORBIDDEN' });
    assert.throws(() => verifySexagenaryHistogramMetadata(new Proxy(cloneHist(), {})), { code: 'SPEC_CORPUS_INVALID_HISTOGRAMS' });

    const cases = [
        ['84 histograms', (list) => { list.pop(); }, 'SPEC_CORPUS_HISTOGRAM_COUNT_MISMATCH'],
        ['duplicate histogramKey', (list) => { list[1].histogramKey = list[0].histogramKey; }, 'SPEC_CORPUS_DUPLICATE_HISTOGRAM_KEY'],
        ['wrong totalStates', (list) => { list[0].totalStates = 518399; }, 'SPEC_CORPUS_HISTOGRAM_TOTAL_STATES_MISMATCH'],
        ['negative matchCount', (list) => { list[0].matchCount = -1; }, 'SPEC_CORPUS_HISTOGRAM_MATCH_COUNT_INVALID'],
        ['matchCount > 518400', (list) => { list[0].matchCount = 518401; }, 'SPEC_CORPUS_HISTOGRAM_MATCH_COUNT_INVALID'],
        ['menhBranches sum mismatch', (list) => { list[1].menhBranches['Sửu'] += 1; }, 'SPEC_CORPUS_HISTOGRAM_SUM_MISMATCH'],
        ['cucCounts sum mismatch', (list) => { list[1].cucCounts['Thủy nhị cục'] += 1; }, 'SPEC_CORPUS_HISTOGRAM_SUM_MISMATCH'],
        ['missing menhBranches key', (list) => { delete list[0].menhBranches['Hợi']; }, 'SPEC_CORPUS_HISTOGRAM_BRANCHES_INVALID'],
        ['missing cucCounts key', (list) => { delete list[0].cucCounts['Hỏa lục cục']; }, 'SPEC_CORPUS_HISTOGRAM_CUCS_INVALID'],
        ['injected percentage key', (list) => { list[0].percentage = 0; }, 'SPEC_CORPUS_FORBIDDEN_EVALUATIVE_KEY'],
        [
            'internally consistent sums that drift from specs cross-check',
            (list) => {
                const target = list.find((h) => h.histogramKey === 'C02_108s_menh_tptc');
                target.matchCount += 12;
                target.menhBranches['Tý'] += 12;
                target.cucCounts['Thủy nhị cục'] += 12;
            },
            'SPEC_CORPUS_HISTOGRAM_CROSSCHECK_MISMATCH'
        ]
    ];
    for (const [label, mutate, expectedCode] of cases) {
        const list = cloneHist();
        mutate(list);
        assert.throws(() => verifySexagenaryHistogramMetadata(list), { code: expectedCode }, label);
    }
});

test('boundary negative V1 validation & PR #728/#741 Thân anchor witness checks remain verified', () => {
    const corpus = loadFormationsAstExtCorpus();
    const temporalReject = corpus.boundaryNegativeFixtures.find((f) => f.fixtureId === 'BN-V1-TEMPORAL-REJECT');
    const v1TemporalCheck = validateFormationDefinition(temporalReject.definition, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    assert.equal(v1TemporalCheck.valid, false, 'unmodified V1 validateFormationDefinition still rejects temporal_limit');

    const thanGap = corpus.boundaryNegativeFixtures.find((f) => f.fixtureId === 'BN-PR728-THAN-PALACELINKS-GAP');
    const cw01 = castWitnessChart(corpus.chartByWitnessId[thanGap.chartWitnessId].birthInput);
    const linkage = buildFormationLinkage(cw01.chart, () => ({
        status: 'EVALUATED',
        reasonCodes: [],
        results: [thanGap.syntheticItem]
    }));
    const totalLinked = Object.values(linkage.palaceLinks).reduce((acc, arr) => acc + arr.length, 0);
    assert.equal(totalLinked, thanGap.expectedPalaceLinksCount, 'buildFormationLinkage still emits 0 palaceLinks for anchors:[than]');
    assert.equal(linkage.interpretationAllowed, false);
});
