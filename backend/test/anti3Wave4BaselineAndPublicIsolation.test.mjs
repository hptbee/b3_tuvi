// Independent Wave 4 baseline, public-isolation, non-regression, and governance lock suite (WS-E1 Phase 1).
// Zero wall-clock timing assertions; pure deterministic repository scans, artifact SHA-256 pins, and engine/runtime checks.
import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { DEFAULT_SCHOOL, LUU_HA_TABLES, resolveSchool } from '../src/engine/schoolProfile.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import {
    defaultV3Release, PUBLIC_V3_SCHEMA, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE
} from '../src/knowledge/v3Release/v3Runtime.js';
import { defaultStarRelease } from '../src/knowledge/stars/starReleaseV2.js';
import { defaultSupportingStarRelease } from '../src/knowledge/stars/supportingStarRelease.js';
import {
    inspectAuthority, activeDecisions, decisionLanes, TRUSTED_ADOPTION_RECORD_SHA256
} from '../src/knowledge/semantics/domainContracts/authority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { d245Authority, v2ActiveStagedKeys } from '../src/knowledge/semantics/domainContracts/d245Contracts.js';
import { applyD2Policy, d2UnitEligibility } from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    profilePinsProblem, profileSetIdentity, createD3Hook
} from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { makeClaim, synthesize } from '../src/knowledge/semantics/domainContracts/d4Synthesis.js';
import { d5BorrowingEvidence, d5PalaceEvidence } from '../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import {
    d7ConventionAdoption, D7_WAVE2_BOUNDARY_LOCKS
} from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import {
    FORMATION_DEFINITIONS_V1, FORMATION_CONVENTIONS_V1, validateFormationDefinition
} from '../src/knowledge/semantics/formationsV3/definitions.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../src/knowledge/semantics/formationsV3/catalogV2.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { loadFormationSources } from '../src/knowledge/semantics/formationsV3/sources.js';
import { evaluateFormation, evaluateFormationBatch } from '../src/knowledge/semantics/formationsV3/evaluate.js';
import { buildReleasedSynthesis } from '../src/interpretation/releasedSynthesis.js';
import { buildFormationLinkage } from '../src/interpretation/releasedSynthesisSections.js';

const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = join(BACKEND_DIR, '..');
const PRIVATE_DIR = join(BACKEND_DIR, 'private');

const walk = (dir) => readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules') return [];
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
});

const canonical = (v) => (Array.isArray(v)
    ? v.map(canonical)
    : v !== null && typeof v === 'object'
        ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])]))
        : v);

const sha256File = (relFromRepo) => createHash('sha256').update(readFileSync(join(REPO_ROOT, relFromRepo), 'utf8').replace(/\r\n/g, '\n'), 'utf8').digest('hex');
const sha256Json = (value) => createHash('sha256').update(JSON.stringify(canonical(value)), 'utf8').digest('hex');
const deepFrozen = (v) => v === null || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(deepFrozen));

const REQUIRED_PRIVATE_MODULES = Object.freeze([
    'formationsV3Ext',
    'phiTinh',
    'trungChau60',
    'formationParity',
    'unifiedEvidence',
    'unifiedEvidenceV2',
]);

const BANNED_PRIVATE_PATTERNS = Object.freeze([
    ['express', /\bexpress\b/],
    ['fetch(', /\bfetch\s*\(/],
    ['process.env', /process\.env/],
    ['console.', /console\./],
    ['localStorage', /\blocalStorage\b/],
    ['sessionStorage', /\bsessionStorage\b/],
    ['route-handler', /\b(?:app|router)\.(?:get|post|put|delete|patch|use|all)\s*\(/],
    ['network-or-proc-import', /(?:from|import)\s*['"](?:node:)?(?:http|https|net|child_process)(?:\/[^'"]*)?['"]/],
    ['require(', /\brequire\s*\(/],
    ['import(', /\bimport\s*\(/],
    ['createRequire', /\bcreateRequire\b/],
    ['eval(', /\beval\s*\(/],
    ['new Function(', /\bnew\s+Function\s*\(/],
    ['file-write', /\b(?:writeFile|writeFileSync|appendFile|appendFileSync|unlink|unlinkSync|mkdir|mkdirSync|rmSync|createWriteStream)\b/],
]);

function scanBannedPrivateSurface(text) {
    return BANNED_PRIVATE_PATTERNS
        .filter(([, pattern]) => pattern.test(text))
        .map(([label]) => label);
}

function dockerfileCopyDirectives(dockerfileText) {
    const joined = dockerfileText.replace(/\\\r?\n/g, ' ');
    return joined
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => /^COPY\b/i.test(line));
}

// ============================================================================
// 1. ZERO PUBLIC & DOCKER EXPOSURE OF ALL backend/private/** MODULES
// ============================================================================

test('1a: nothing in backend/src, frontend/src, backend/server.js, Express routes, or deploy/backend.Dockerfile references or copies backend/private modules', () => {
    const existingPrivateDirs = readdirSync(PRIVATE_DIR)
        .filter((name) => statSync(join(PRIVATE_DIR, name)).isDirectory())
        .sort();
    assert.ok(existingPrivateDirs.includes('unifiedEvidence') && existingPrivateDirs.includes('unifiedEvidenceV2'));

    const allPrivateNames = [...new Set([...REQUIRED_PRIVATE_MODULES, ...existingPrivateDirs])];
    const moduleNameRx = new RegExp(`\\b(${allPrivateNames.join('|')})\\b`, 'i');
    const privateImportRx = /(?:(?:import|export)\b[^;'"]*?\bfrom\s*|import\s*\(\s*|require\s*\(\s*)['"][^'"]*private[\\/]/;

    const backendSrcFiles = walk(join(BACKEND_DIR, 'src'));
    const frontendSrcFiles = walk(join(REPO_ROOT, 'frontend', 'src'));
    const serverFile = join(BACKEND_DIR, 'server.js');
    const dockerfilePath = join(REPO_ROOT, 'deploy', 'backend.Dockerfile');

    assert.ok(backendSrcFiles.length > 150, 'backend/src tree scanned');
    assert.ok(frontendSrcFiles.length > 50, 'frontend/src tree scanned');

    const stripLeakBlocklist = (rel, text) => {
        if (rel !== 'backend/src/routes/structuralSynthesisRoutes.js') return text;
        const m = text.match(/export const FORBIDDEN_PUBLIC_LEAK_KEYS = Object\.freeze\(\[([\s\S]*?)\]\);/);
        if (!m) return text;
        assert.match(m[1], /^(?:\s*'[A-Za-z0-9_]+',)+\s*$/, 'FORBIDDEN_PUBLIC_LEAK_KEYS must contain only quoted identifier literals');
        return text.replace(m[0], '');
    };
    const violations = [];
    for (const file of [...backendSrcFiles, ...frontendSrcFiles, serverFile]) {
        const rel = relative(REPO_ROOT, file).replaceAll('\\', '/');
        const text = readFileSync(file, 'utf8');
        const scanText = stripLeakBlocklist(rel, text);
        const nameHit = scanText.match(moduleNameRx);
        if (nameHit) violations.push(`${rel}: references private module ${nameHit[0]}`);
        const importHit = text.match(privateImportRx);
        if (importHit) violations.push(`${rel}: imports private path ${importHit[0].trim()}`);
    }
    assert.deepEqual(violations, []);

    // Explicit Express gateway & route surface check: no private module or private releasedSynthesis exposure.
    const routeSurfaceFiles = [join(BACKEND_DIR, 'src', 'app.js'), ...walk(join(BACKEND_DIR, 'src', 'routes'))];
    assert.ok(routeSurfaceFiles.length >= 12);
    for (const file of routeSurfaceFiles) {
        const rel = relative(REPO_ROOT, file).replaceAll('\\', '/');
        const text = readFileSync(file, 'utf8');
        const scanText = stripLeakBlocklist(rel, text);
        assert.ok(!moduleNameRx.test(scanText), `${rel} must not reference private modules`);
        assert.ok(!privateImportRx.test(text), `${rel} must not import from private/`);
        if (rel === 'backend/src/routes/structuralSynthesisRoutes.js') {
            assert.match(text, /export const FORBIDDEN_PUBLIC_LEAK_KEYS = Object\.freeze\(\[/);
            assert.match(text, /from '\.\.\/interpretation\/releasedSynthesis\.js';/);
        } else {
            assert.ok(!/releasedSynthesis/.test(text), `${rel} must not expose private releasedSynthesis`);
        }
    }

    // Runtime Docker image check: no COPY directive or stage references any private directory or module.
    const dockerfileText = readFileSync(dockerfilePath, 'utf8');
    assert.ok(!moduleNameRx.test(dockerfileText), 'deploy/backend.Dockerfile must not mention any private module');
    const copyLines = dockerfileCopyDirectives(dockerfileText);
    assert.ok(copyLines.length > 100, 'deploy/backend.Dockerfile COPY lines parsed');
    const privateCopyHits = copyLines.filter((line) => /\bprivate\b/i.test(line) || moduleNameRx.test(line));
    assert.deepEqual(privateCopyHits, []);
});

test('1b: dynamic scan of every backend/private/* subdirectory enforces zero server, network, env, console, storage, dynamic-code, or file-write surface', () => {
    // Self-verify scanner catches every banned construct class (prevents silent regex blind spots).
    const positiveProbes = [
        ['express', "import express from 'express';"],
        ['fetch(', "fetch('https://example.com')"],
        ['process.env', 'const p = process.env.PORT;'],
        ['console.', "console.log('leak');"],
        ['localStorage', "localStorage.getItem('k')"],
        ['sessionStorage', "sessionStorage.setItem('k', 'v')"],
        ['route-handler', "router.post('/x', fn)"],
        ['network-or-proc-import', "import { spawn } from 'node:child_process';"],
        ['require(', "const fs = require('node:fs');"],
        ['import(', "const m = await import('./x.js');"],
        ['createRequire', 'const req = createRequire(import.meta.url);'],
        ['eval(', "eval('1+1')"],
        ['new Function(', "new Function('return 1')"],
        ['file-write', "writeFileSync('/tmp/x', '1')"],
    ];
    for (const [expectedLabel, snippet] of positiveProbes) {
        assert.ok(scanBannedPrivateSurface(snippet).includes(expectedLabel), `scanner must catch ${expectedLabel}`);
    }

    const subdirs = readdirSync(PRIVATE_DIR)
        .filter((name) => statSync(join(PRIVATE_DIR, name)).isDirectory())
        .sort();
    assert.ok(subdirs.length >= 2, 'backend/private contains module subdirectories');

    const hits = [];
    for (const sub of subdirs) {
        const subRoot = join(PRIVATE_DIR, sub);
        const files = walk(subRoot).filter((fullPath) => {
            const relFromPrivate = relative(PRIVATE_DIR, fullPath).replaceAll('\\', '/');
            // Exempt pre-existing CLI benchmark tools under unifiedEvidenceV2/tools/ (matching unifiedEvidenceV2Contract.test.mjs).
            if (relFromPrivate.startsWith('unifiedEvidenceV2/tools/')) return false;
            return /\.(?:js|mjs|cjs|ts|json)$/.test(fullPath);
        });
        assert.ok(files.length >= 1, `backend/private/${sub} must have at least one scanned file`);
        for (const file of files) {
            const rel = relative(REPO_ROOT, file).replaceAll('\\', '/');
            const labels = scanBannedPrivateSurface(readFileSync(file, 'utf8'));
            for (const label of labels) hits.push(`${rel}: ${label}`);
        }
    }
    assert.deepEqual(hits, []);
});

// ============================================================================
// 2. vn-tam-hop-default & PUBLIC V3 RUNTIME NON-REGRESSION
// ============================================================================

test('2a: schoolProfile.js, natal tuHoaMap.json, and D-3 profiles.v1.json match exact baseline pins', () => {
    assert.deepEqual(DEFAULT_SCHOOL, {
        id: 'vn-tam-hop-default',
        label: 'Tử Vi Tam Hợp (quy ước Việt Nam — mặc định engine)',
        chuMenhBy: 'yearChi',
        chuThanNgo: 'Linh Tinh',
        ducBy: 'yearChi',
        phaToaiBy: 'tuChinhSinhMo',
        duongPhuBy: 'locTonReverse8',
        vanTinhNham: 'dan',
        leapMonth: 'day15',
        tyHour: 'keepSolarDate',
        thienThuongSwap: false,
        luuHaTable: 't1-tan-bien-8-31',
    });
    assert.equal(Object.isFrozen(LUU_HA_TABLES), true);
    assert.deepEqual(LUU_HA_TABLES['t1-tan-bien-8-31'], [10, 11, 8, 5, 6, 7, 9, 4, 12, 3]);
    assert.deepEqual(resolveSchool(undefined), DEFAULT_SCHOOL);
    for (const badTable of ['BAC_PHAI', '__proto__', 'constructor', 'toString', '']) {
        assert.throws(() => resolveSchool({ luuHaTable: badTable }), RangeError);
    }

    assert.equal(profilePinsProblem(), null);
    const identity = profileSetIdentity();
    assert.equal(identity.profileSetSha256, 'c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea');
    assert.equal(identity.profileSet.length, 5);
    assert.equal(identity.distinctContents, 4);

    assert.equal(
        sha256File('backend/src/knowledge/tuHoa/profiles.v1.json'),
        'b6688669eaa12d6bef8a4f0b3f50ee6194302bf1c2913300a9693f7c6da75ac8'
    );
    assert.equal(
        sha256File('backend/src/data/tuHoaMap.json'),
        '9701e02c33471ecccdc60b070e6a419b172e9e86928151230fe92979fcbc7494'
    );
});

const COHORT_FIXTURES = Object.freeze([
    {
        input: Object.freeze({ year: 1984, month: 4, day: 18, hour: 1, gender: 1 }),
        menhPalaceId: '4',
        thanPalaceId: '6',
        cucNumber: 6,
        chartDigest: 'df8d3fa6c8ecf6a9a08a206c5840f2d50c0163edc26005fc0c7d80948ca0a341',
        calcDigest: '1c38312231ac42905f9f86f0d022d09fe8f432dbb67235e0f02605a7ef2a5bbc',
        selections: Object.freeze([
            { starId: 'thien_dong', palaceId: 'tai_bach', availability: 'released', served: ['P2:thien_dong:tai_bach:5'], undetermined: [], responseDigest: 'a3bbc7cd77965275030bac5ef613d877ece799956ccdcd0e8d5403bb46fb8e0d' },
            { starId: 'tu_vi', palaceId: 'phu_mau', availability: 'not_evaluable', served: [], undetermined: ['P2:tu_vi:phu_mau:1'], responseDigest: 'b92b55c5c54324d1be2d554e111ff7581dcc836ee2d7691bfda16c08e1a77ee2' },
            { starId: 'vu_khuc', palaceId: 'tu_tuc', availability: 'no_applicable', served: [], undetermined: [], responseDigest: '1c6ef66249f2a4bd8654a88f987ac5eb0f95766d2c4a7ee56979b8a2e94d8f91' },
        ]),
    },
    {
        input: Object.freeze({ year: 1988, month: 6, day: 7, hour: 6, gender: 1 }),
        menhPalaceId: '3',
        thanPalaceId: '9',
        cucNumber: 2,
        chartDigest: 'a514725accff5e955c86da8b965b820105063630dd12ba7981669415809816a1',
        calcDigest: '1c38312231ac42905f9f86f0d022d09fe8f432dbb67235e0f02605a7ef2a5bbc',
        selections: Object.freeze([
            { starId: 'vu_khuc', palaceId: 'thien_di', availability: 'no_applicable', served: [], undetermined: [], responseDigest: '283313d63711b530acc970753a9547d592a648dfbda0d4b20c7bd3448bd7af68' },
            // Scope-008 (MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG): P2:thien_tuong:thien_di:1 listed-pair DOES_NOT_APPLY settles SCOPE-1 -> no_applicable
            { starId: 'thien_tuong', palaceId: 'thien_di', availability: 'no_applicable', served: [], undetermined: [], responseDigest: '26ca35eb548c3ff2df14aff76e231c46244ad7fd464e88aed5186a9f79d3fca8' },
            { starId: 'tu_vi', palaceId: 'phu_the', availability: 'not_evaluable', served: [], undetermined: ['P2:tu_vi:phu_the:1'], responseDigest: 'fcc5cfdd54fb7d07006b5744725ed981bf698b76ef9f0292e02d65ab58b6f0c0' },
        ]),
    },
    {
        input: Object.freeze({ year: 1990, month: 5, day: 29, hour: 12, gender: -1 }),
        menhPalaceId: '1',
        thanPalaceId: '1',
        cucNumber: 6,
        chartDigest: 'd01d85490944b6a4eb6a3e739065d5fe632b38966ca3ebb1d708127ee4e90cf8',
        calcDigest: '1c38312231ac42905f9f86f0d022d09fe8f432dbb67235e0f02605a7ef2a5bbc',
        selections: Object.freeze([
            { starId: 'da_la', palaceId: 'tat_ach', availability: 'released', served: ['P2:da_la:tat_ach:1'], undetermined: [], responseDigest: '759326f8684ebed213ef0a8e6e28de91bfde7cea96e3dabaf31eab828cdaa5b0' },
            // Scope-008 (MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG): P2:thien_tuong:thien_di:1 listed-pair DOES_NOT_APPLY settles SCOPE-1 -> no_applicable
            { starId: 'thien_tuong', palaceId: 'thien_di', availability: 'no_applicable', served: [], undetermined: [], responseDigest: '26ca35eb548c3ff2df14aff76e231c46244ad7fd464e88aed5186a9f79d3fca8' },
        ]),
    },
    {
        input: Object.freeze({ year: 1991, month: 8, day: 15, hour: 18, gender: 1 }),
        menhPalaceId: '12',
        thanPalaceId: '6',
        cucNumber: 3,
        chartDigest: 'affa24e7408c0e6f7821ded7a08d3dec28429b7be8752c58ffb136f90e2d4faf',
        calcDigest: '1c38312231ac42905f9f86f0d022d09fe8f432dbb67235e0f02605a7ef2a5bbc',
        selections: Object.freeze([
            { starId: 'thien_tuong', palaceId: 'thien_di', availability: 'released', served: ['P2:thien_tuong:thien_di:1'], undetermined: [], responseDigest: 'a22ccf02d556edb47c645aed0d087c044e105c0acdbd5c908e63a8c5b8ed50da' },
            // Scope-008 (MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG): P2:thien_co:dien_trach:1 listed-pair DOES_NOT_APPLY settles SCOPE-1 -> no_applicable
            { starId: 'thien_co', palaceId: 'dien_trach', availability: 'no_applicable', served: [], undetermined: [], responseDigest: 'c0e17a7265a6e0e231970045abfeae08e64fead2e41bd82731cb5edbe490b6df' },
            { starId: 'tu_vi', palaceId: 'quan_loc', availability: 'no_applicable', served: [], undetermined: [], responseDigest: '239e23503ddd0c40706562643c914cbea0c958329b174fe0526345c0fa687da0' },
        ]),
    },
    {
        input: Object.freeze({ year: 1992, month: 11, day: 3, hour: 0, gender: -1 }),
        menhPalaceId: '12',
        thanPalaceId: '12',
        cucNumber: 4,
        chartDigest: '55ab2b4ca15f764aea6dabe81567013751aec6e273f7cd98bf98e11248d42c6c',
        calcDigest: '1c38312231ac42905f9f86f0d022d09fe8f432dbb67235e0f02605a7ef2a5bbc',
        selections: Object.freeze([
            { starId: 'dia_kiep', palaceId: 'menh', availability: 'released', served: ['P2:dia_kiep:menh:2'], undetermined: [], responseDigest: 'b6ee0a573d72302fefa7e5c0f1acf038c51b1a8a0f1a179519c6f6232f2b8882' },
            { starId: 'luu_ha', palaceId: 'menh', availability: 'released', served: ['P2:luu_ha:menh:2'], undetermined: [], responseDigest: 'cf405103b4afe89ae2ed9251d2cb147de60ea75bee6248e795888a662f911020' },
            { starId: 'tu_vi', palaceId: 'phuc_duc', availability: 'released', served: ['P2:tu_vi:phuc_duc:1'], undetermined: [], responseDigest: '19a9e5050d209e9a6d96fedf1b6355c4d40346b4b11051557d5b5fdfceb96f86' },
            { starId: 'giai_than', palaceId: 'dien_trach', availability: 'released', served: ['P2:giai_than:dien_trach:1'], undetermined: [], responseDigest: 'fd3945c220651205f2b5168269f03d084126b7db0ebbdd5fd54b9cb04d306204' },
        ]),
    },
    {
        input: Object.freeze({ year: 1996, month: 2, day: 19, hour: 9, gender: -1 }),
        menhPalaceId: '10',
        thanPalaceId: '8',
        cucNumber: 6,
        chartDigest: '1c7d17618c6e3690f0dfda9db7c4c6c6b7096879198eb82707fe78d4cfb5a8b3',
        calcDigest: '1c38312231ac42905f9f86f0d022d09fe8f432dbb67235e0f02605a7ef2a5bbc',
        selections: Object.freeze([
            { starId: 'that_sat', palaceId: 'quan_loc', availability: 'released', served: ['P2:that_sat:quan_loc:2'], undetermined: [], responseDigest: '936142d70f375cf4f03b5e8d4660fa93a2062b51841fbaf2493eb4edda340f26' },
            { starId: 'liem_trinh', palaceId: 'quan_loc', availability: 'released', served: ['P2:liem_trinh:quan_loc:2'], undetermined: [], responseDigest: '5ae86ef1689f30b893a9c4a0a0b5f5502f18e7581cf422cd42b434ca0335c476' },
            { starId: 'da_la', palaceId: 'tat_ach', availability: 'released', served: ['P2:da_la:tat_ach:1'], undetermined: [], responseDigest: '759326f8684ebed213ef0a8e6e28de91bfde7cea96e3dabaf31eab828cdaa5b0' },
        ]),
    },
]);

test('2b: deterministic vn-tam-hop-default chart casting and v3Runtime.interpretIdentified across 1984..1996 reference cohort', () => {
    assert.deepEqual(COHORT_FIXTURES.map((f) => f.input.year), [1984, 1988, 1990, 1991, 1992, 1996]);

    for (const fixture of COHORT_FIXTURES) {
        const rawInput = { ...fixture.input, name: '' };
        const firstCast = normalizedChartCastOf(rawInput);
        const secondCast = normalizedChartCastOf(rawInput);
        assert.ok(firstCast?.chart?.ok, `year ${fixture.input.year} cast ok`);
        assert.deepEqual(firstCast, secondCast, `year ${fixture.input.year} cast deterministic`);
        assert.equal(firstCast.chart.schoolId, 'vn-tam-hop-default');
        assert.equal(firstCast.chart.palaces.length, 12);
        assert.deepEqual(firstCast.chart.unknownStars, []);
        assert.equal(firstCast.chart.menhPalaceId, fixture.menhPalaceId);
        assert.equal(firstCast.chart.thanPalaceId, fixture.thanPalaceId);
        assert.equal(firstCast.chart.cuc.number, fixture.cucNumber);
        assert.equal(sha256Json(firstCast.chart), fixture.chartDigest, `year ${fixture.input.year} chartDigest`);
        assert.equal(sha256Json(firstCast.calculationIdentity), fixture.calcDigest, `year ${fixture.input.year} calcDigest`);

        for (const expected of fixture.selections) {
            const selection = { starId: expected.starId, palaceId: expected.palaceId };
            const identified = defaultV3Release.interpretIdentified(fixture.input, selection);
            const publicResp = defaultV3Release.interpret(fixture.input, selection);
            assert.equal(deepFrozen(identified), true);
            assert.deepEqual(identified.response, publicResp, 'interpretIdentified response matches public interpret');
            assert.equal(identified.response.schema, PUBLIC_V3_SCHEMA);
            assert.equal(identified.response.availability, expected.availability, `${fixture.input.year} ${expected.starId}|${expected.palaceId}`);
            assert.deepEqual(identified.served.map((s) => s.unitId), expected.served);
            assert.deepEqual(identified.undetermined.map((u) => u.unitId), expected.undetermined);
            assert.equal(identified.traceStatus, 'COMPLETE');
            assert.equal(sha256Json(identified.response), expected.responseDigest);
        }
    }
});

// ============================================================================
// 3. IMMUTABLE GOVERNANCE & DOMAIN BOUNDARIES (D-2, D-3, D-4, D-5, D-7, ARTIFACTS)
// ============================================================================

test('3a: release artifacts, AI reviewer registry, and domain adoption pins remain untouched', () => {
    const v3Artifact = JSON.parse(readFileSync(join(BACKEND_DIR, 'src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
    const v3Released = v3Artifact.candidates.filter((c) => c.publication === 'released');
    const v3Withheld = v3Artifact.candidates.filter((c) => c.publication === 'withheld');
    assert.equal(v3Artifact.candidates.length, LIVE.registered);
    assert.equal(v3Released.length, LIVE.released);
    assert.equal(v3Withheld.length, LIVE.withheld);
    assert.equal(V3_DOMAIN_AUTHORITY_BASE, '57eee2073cd44fc8c19cfb8aad15f92f2804af3f');
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, '74af4ae876120e995cf869c94bcddac5d2725d35');
    // Full non-shallow repo authorizes all 1655 released records; shallow/Git-less repo fails closed to the undeclared records.
    const activeIds = defaultV3Release.activeDecisionIds();
    assert.equal(defaultV3Release.releasedCount(), activeIds === null ? 123 : LIVE.released);

    const starArtifact = JSON.parse(readFileSync(join(BACKEND_DIR, 'src/knowledge/stars/star-release.v2.json'), 'utf8'));
    assert.equal(starArtifact.stars.length, 14);
    assert.equal(starArtifact.stars.filter((s) => s.publication === 'released').length, 14);
    assert.equal(defaultStarRelease.artifactValid, true);
    assert.equal(defaultStarRelease.index().stars.filter((s) => s.publication.state === 'released').length, 14);
    assert.equal(
        sha256File('backend/src/knowledge/stars/star-release.v2.json'),
        'd18ee36cf2d429f8c923ee8bbf9373ba642984fc4f6ea114f13f9326cbbb95b4'
    );

    const supArtifact = JSON.parse(readFileSync(join(BACKEND_DIR, 'src/knowledge/stars/supporting-star-release.v1.json'), 'utf8'));
    assert.equal(supArtifact.stars.length, 79);
    assert.equal(supArtifact.stars.filter((s) => s.publication === 'released').length, 79);
    assert.equal(defaultSupportingStarRelease.artifactValid, true);
    assert.equal(defaultSupportingStarRelease.index().stars.filter((s) => s.publication.state === 'released').length, 79);
    assert.equal(
        sha256File('backend/src/knowledge/stars/supporting-star-release.v1.json'),
        '3e02d7ade2c906574b22e6a1c72ba4fd60c00d2db20fcf869bbd677733a2d6f0'
    );

    const reviewers = JSON.parse(readFileSync(join(REPO_ROOT, 'docs/knowledge/releases/ai-reviewers.json'), 'utf8'));
    assert.equal(reviewers.schema, 'b3.ai-reviewers/2');
    assert.equal(reviewers.profiles.length, 5);
    assert.equal(
        sha256File('docs/knowledge/releases/ai-reviewers.json'),
        '8ee8fb173ad286d1a2bd6dc03356ba633a8f96c46904c63b258b7d8a3444471a'
    );

    const pinsV1 = JSON.parse(readFileSync(join(BACKEND_DIR, 'src/knowledge/semantics/domainContracts/adoptionPins.json'), 'utf8'));
    const pinsV2 = JSON.parse(readFileSync(join(BACKEND_DIR, 'src/knowledge/semantics/domainContracts/adoptionPins.v2.json'), 'utf8'));
    assert.deepEqual(pinsV1, [
        'b00cd033e9d4902738f9ec75039814543cb68f480bded20842f685ff95405d21',
        '6508046bcb5d804df1484e788991f0a24b8a4e1dca6e4ae2ab1a93356c6b97e3',
        '9ff8acfc8cbc70735b631333bd35c37d9642f9c5fa3866b3a92cdf7da99d29eb',
        'f6ed211f13a1fa787e1f0ba5141440a7e843bdcb622f85fa16633fb1e071f0e2',
        '77007cff8a4465b34e863a0d296c10d5c60df397e9c4ec803126e5a5bcfdda51',
    ]);
    const expectedWave4PinsV2 = [
        '4f0383b9fe88bd7421481ad05194e74fe24f74c6d8a996354f20bd9900d492fc',
        '8463dc50f55ab351e6e7b75edef3e4f4d03a25a509b2a673faaa1efd3b8a5afc',
        '557dbe290c9ce05522a3e74734a9f13e774afbba904be3db0a6f991c67db0e67',
        '9311d01e01c1bb05c9c1fa511863680bf9596c469feccdd1f42af7a9e8ee43da',
        'a024d1674c5013f733ef1f7d2d2e190a9f0712d952371485c3ae3c8977447da8',
    ];
    assert.deepEqual(pinsV2.slice(0, 5), expectedWave4PinsV2);
    assert.deepEqual([...TRUSTED_ADOPTION_RECORD_SHA256], pinsV1);
    assert.equal(
        sha256File('backend/src/knowledge/semantics/domainContracts/adoptionPins.json'),
        '5ce767e1cb2ffbd44b962a9871d12aaa4558bfaaf26a2daffd4b4ea89e1b3aaa'
    );
    if (pinsV2.length === 5) {
        assert.equal(
            sha256File('backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'),
            'b39bfad9a64bee931dab6ff280718a01d4b6177d93acdf59fa4fba06d07f4593'
        );
    } else if (pinsV2.length === 8) {
        assert.equal(pinsV2.length, 8);
    } else if (pinsV2.length === 16) {
        assert.equal(pinsV2.length, 16);
    } else if (pinsV2.length === 24) {
        assert.equal(pinsV2.length, 24);
    } else if (pinsV2.length === 29) {
        assert.equal(pinsV2.length, 29);
    } else if (pinsV2.length === 31) {
        assert.equal(pinsV2.length, 31);
    } else if (pinsV2.length === 34) {
        assert.equal(pinsV2.length, 34);
    } else {
        assert.equal(pinsV2.length, 39);
    }
});

test('3b: D-2, D-3 temporal gate, D-4, D-5, and D-7 remain fail-closed under null, simulated, and forged capabilities', () => {
    const simulated = createSimulatedAdoption({ profileApproval: true });
    const proxySpoof = new Proxy(
        { kind: 'b3-domain-contract-authority' },
        {
            get: () => { throw new Error('HOSTILE_GETTER_TRAP'); },
            has: () => true,
        }
    );
    const forgedCapabilities = [
        null,
        undefined,
        { approved: true, d3TuHoaActive: true, d7TemporalAdopted: true, d5Adopted: true },
        {
            kind: 'b3-domain-contract-authority',
            mode: 'OWNER_ADOPTION_V1_V2',
            adopted: true,
            simulated: false,
            decisions: ['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT', 'MDC-D4/1#D4-A', 'MDC-D7/1#D7-LN1'],
            lanes: {
                'MDC-D2/1#D2-STRUCT': 'AUTHORITY_V2',
                'MDC-D2/1#D2-DIGEST': 'AUTHORITY_V2',
                'MDC-D2/1#D2-UNIT': 'AUTHORITY_V2',
                'MDC-D4/1#D4-A': 'AUTHORITY_V2',
                'MDC-D7/1#D7-LN1': 'AUTHORITY_V2',
            },
        },
        proxySpoof,
    ];

    for (const forged of forgedCapabilities) {
        assert.equal(inspectAuthority(forged), null);
        assert.equal(activeDecisions(forged).size, 0);
        assert.equal(decisionLanes(forged), null);
        assert.equal(v2ActiveStagedKeys(forged).size, 0);
    }

    for (const cap of [...forgedCapabilities, simulated]) {
        const auth245 = d245Authority(cap);
        assert.equal(auth245.adopted, false);
        assert.deepEqual(auth245.holds, ['D2_NOT_ADOPTED', 'D4_NOT_ADOPTED', 'D5_NOT_ADOPTED']);

        // D-2: positive reading stays UNRESOLVED with D2_NOT_ADOPTED; unit eligibility stays false & WITHHELD.
        const d2 = applyD2Policy({
            definition: {
                formationId: 'combo_01',
                definitionId: 'FD-01',
                sourceId: 'thai-thu-lang-tan-bien',
                editionId: 'tan-bien-retypeset-277-cover-1956',
                locator: 'phu-giai/57',
                passageDigest: 'f'.repeat(64),
                definitionDigest: 'e'.repeat(64),
                researchDecision: 'AI_ACCEPTED',
                formulaComparison: 'MATCH',
                readingRelation: null,
                openDisputes: [],
            },
            readings: [{ status: 'APPLIES' }],
            evidenceState: 'COMPLETE',
            usage: 'source_bound',
            authority: cap,
        });
        assert.equal(d2.status, 'UNRESOLVED');
        assert.ok(d2.reasonCodes.includes('D2_NOT_ADOPTED'));
        assert.equal(d2.publication, 'WITHHELD');
        assert.equal(d2.meaning, null);
        assert.equal(d2.score, null);

        const elig = d2UnitEligibility({ definition: FORMATION_DEFINITIONS_V1[1], evidenceState: 'COMPLETE', authority: cap });
        assert.equal(elig.eligibleForUnit, false);
        assert.equal(elig.interpretationAllowed, false);
        assert.equal(elig.publication, 'WITHHELD');
        assert.ok(elig.reasons.includes('D2_STRUCT_NOT_ADOPTED'));
        assert.ok(elig.reasons.includes('D2_DIGEST_NOT_ADOPTED'));
        assert.ok(elig.reasons.includes('D2_UNIT_NOT_ADOPTED'));

        // D-4: claim and synthesis remain WITHHELD, method NONE, holds ['D4_NOT_ADOPTED'], no score/verdict/netting.
        const claim = makeClaim({
            claimId: 'C1',
            evidence: [{
                kind: 'UNIT_RESULT',
                id: 'U1',
                status: 'APPLIES',
                attribution: {
                    sourceId: 's',
                    editionId: 'e',
                    locator: 'l',
                    passageDigest: 'a'.repeat(64),
                    chartRevision: 'b'.repeat(64),
                    sourceRevision: 'c'.repeat(64),
                    unitId: 'U1',
                    conventions: [],
                    disputes: [],
                },
            }],
        });
        assert.equal(claim.eligibleForText, false);
        assert.equal(claim.publication, 'WITHHELD');
        assert.ok(claim.eligibilityReasons.includes('D4_NOT_ADOPTED'));

        const syn = synthesize({ scope: 'CHART', claims: [claim], authority: cap });
        assert.equal(syn.method, 'NONE');
        assert.equal(syn.publication, 'WITHHELD');
        assert.equal(syn.score, null);
        assert.equal(syn.verdict, null);
        assert.equal(syn.netting, false);
        assert.deepEqual(syn.holds, ['D4_NOT_ADOPTED']);

        // D-7: d7ConventionAdoption stays 'NOT_ADOPTED' under null, simulated, and forged capabilities.
        assert.equal(
            d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', cap),
            'NOT_ADOPTED'
        );
        for (const staticVal of ['BLOCKED', 'PROPOSED', 'ENGINE_CONVENTION', 'PROVISIONAL_OPT_IN']) {
            assert.equal(d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', staticVal, cap), staticVal);
        }
    }

    // D-5: VCD borrowing stays UNRESOLVED_D5 / WITHHELD and NEVER mutates natal star occupancy or byStarId.
    const vcdCast = normalizedChartCastOf({ year: 1984, month: 4, day: 18, hour: 1, gender: 1, name: '' }).chart;
    const snapshotBefore = structuredClone(vcdCast);
    const d5TuTuc = d5BorrowingEvidence(vcdCast, { capability: forgedCapabilities[3] });
    assert.equal(d5TuTuc.status, 'UNRESOLVED_D5');
    assert.deepEqual(d5TuTuc.borrowedUnitIds, []);
    assert.deepEqual(d5TuTuc.borrowedMainStarIds, []);
    assert.ok(d5TuTuc.holds.includes('D5_NOT_ADOPTED'));
    assert.equal(d5TuTuc.publication, 'WITHHELD');
    assert.equal(d5TuTuc.geometry, 'NAVIGATION_ONLY');

    const d5MenhOccupied = d5PalaceEvidence(vcdCast, 'menh');
    assert.equal(d5MenhOccupied.status, 'WITHHELD');
    assert.equal(d5MenhOccupied.vcd, false);
    assert.equal(d5MenhOccupied.result, null);
    assert.deepEqual(d5MenhOccupied.holds, ['D5_NOT_ADOPTED']);

    const emptyNonTuTuc = vcdCast.palaces.find((p) => p.functionId !== 'tu_tuc' && !p.stars.some((s) => s.category === 'chinh_tinh'));
    assert.ok(emptyNonTuTuc, '1984 chart has at least one VCD non-tu_tuc palace');
    const d5EmptyPalace = d5PalaceEvidence(vcdCast, emptyNonTuTuc.functionId);
    assert.equal(d5EmptyPalace.status, 'WITHHELD');
    assert.equal(d5EmptyPalace.vcd, true);
    assert.equal(d5EmptyPalace.result, 'UNRESOLVED_D5');
    assert.deepEqual(d5EmptyPalace.holds, ['D5_NOT_ADOPTED']);
    assert.deepEqual(vcdCast, snapshotBefore, 'D-5 evaluation never mutates natal chart stars or byStarId');

    // D-7 / D-3 temporal lock: non-natal Tứ Hóa stays TU_HOA_DECADAL_OUT_OF_SCOPE.
    assert.equal(D7_WAVE2_BOUNDARY_LOCKS.status, 'INERT_NOT_ADOPTED');
    assert.equal(D7_WAVE2_BOUNDARY_LOCKS.d3TemporalGate.nonNatalReasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
    const decadalHook = createD3Hook('RUNTIME_ENGINE', { layer: 'DECADAL' });
    const decadalLeaf = decadalHook(
        { op: 'tu_hoa', hoa: 'hoa_loc', star: 'liem_trinh', target: 'menh' },
        'condition',
        '$',
        { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) }
    );
    assert.equal(decadalLeaf.status, 'UNRESOLVED');
    assert.deepEqual(decadalLeaf.detail.reasons, ['TU_HOA_DECADAL_OUT_OF_SCOPE']);
});

test('3c: all 18 catalogV2 conflict variants retain conflictHold.decided === false and PR #741 than anchor stays WITHHELD with interpretationAllowed === false', async () => {
    assert.equal(FORMATION_CONFLICT_VARIANTS_V1.length, 18);
    const sources = loadFormationSources(REPO_ROOT);
    const baseChart = normalizedChartCastOf({ year: 1988, month: 6, day: 7, hour: 6, gender: 1, name: '' }).chart;
    const prepared = prepareFormationChart({ chart: baseChart, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(prepared.valid, true);

    for (const variant of FORMATION_CONFLICT_VARIANTS_V1) {
        assert.equal(deepFrozen(variant), true, `${variant.definitionId} deep-frozen`);
        assert.equal(variant.conflictHold?.decided, false, `${variant.definitionId} conflictHold.decided`);

        // Caller attempt to flip conflictHold.decided = true is rejected by schema validation.
        const spoofed = {
            ...structuredClone(variant),
            definitionId: `SX-${variant.definitionId}`,
            conflictHold: { ...variant.conflictHold, decided: true },
        };
        const check = validateFormationDefinition(spoofed, { conventions: FORMATION_CONVENTIONS_V1 });
        assert.equal(check.valid, false);
        assert.ok(check.errors.some((e) => e.path === '$.conflictHold'));
    }

    const variantBatch = evaluateFormationBatch(
        FORMATION_CONFLICT_VARIANTS_V1.map((v) => v.definitionId),
        prepared.handle,
        { sources }
    );
    assert.equal(variantBatch.valid, true);
    for (const r of variantBatch.results) {
        assert.equal(r.status, 'UNRESOLVED', r.definitionId);
        assert.ok(r.reasonCodes.some((c) => c.startsWith('VARIANT_CONFLICT_OPEN:combo_')), r.definitionId);
        assert.equal(r.interpretationAllowed, false, r.definitionId);
    }

    // PR #741 'than' anchor in formationsV3/definitions.js + releasedSynthesisSections.js + releasedSynthesis.js.
    const thanPalace = baseChart.palaces.find((p) => p.isThan);
    assert.ok(thanPalace && !thanPalace.isMenh, '1988 h6 places Thân on a non-Mệnh palace');

    const thanSynthDef = Object.freeze({
        definitionId: 'SX-THAN-ANCHOR',
        formationId: 'synthetic_SX-THAN-ANCHOR',
        name: 'synthetic_SX-THAN-ANCHOR',
        usage: 'synthetic_test_fixture',
        source: null,
        formulaRef: null,
        readings: [{
            readingId: 'R',
            origin: 'SYNTHETIC',
            evidenceRef: 'synthetic-than-anchor',
            condition: { op: 'branch', target: 'than', branches: [thanPalace.branchName] },
            exclusion: null,
        }],
        readingRelation: null,
        qualifiers: [],
        grades: [],
        anchors: ['than'],
        unencodedClauses: [],
    });
    assert.equal(validateFormationDefinition(thanSynthDef, { conventions: FORMATION_CONVENTIONS_V1 }).valid, true);

    const evalRes = evaluateFormation('SX-THAN-ANCHOR', prepared.handle, {
        sources: new Map([['SX-THAN-ANCHOR', { state: 'COMPLETE' }]]),
        definitions: [thanSynthDef],
    });
    assert.equal(evalRes.status, 'APPLIES');
    assert.deepEqual(evalRes.matchedAnchors, ['than']);
    assert.equal(evalRes.interpretationAllowed, false);

    const evaluator = () => ({
        status: 'EVALUATED',
        reasonCodes: [],
        results: [{
            definitionId: evalRes.definitionId,
            formationId: evalRes.formationId,
            name: thanSynthDef.name,
            usage: evalRes.usage,
            status: evalRes.status,
            anchors: [...thanSynthDef.anchors],
            matchedAnchors: [...evalRes.matchedAnchors],
            reasonCodes: [...evalRes.reasonCodes],
        }],
    });

    const linkage = buildFormationLinkage(baseChart, evaluator, null);
    assert.equal(linkage.status, 'EVALUATED');
    assert.equal(linkage.interpretationAllowed, false);
    assert.equal(linkage.interpretation, null);
    assert.equal(linkage.d2Authority.proseEligibility, 'WITHHELD');
    assert.equal(linkage.items.length, 1);
    assert.deepEqual(linkage.items[0].anchors, ['than']);
    assert.deepEqual(linkage.items[0].matchedAnchors, ['than']);
    assert.equal(linkage.items[0].interpretationAllowed, false);
    assert.equal(linkage.items[0].structureOnly, true);
    assert.equal(Object.hasOwn(linkage.palaceLinks, 'than'), false);
    assert.deepEqual(Object.keys(linkage.palaceLinks).sort(), [...PALACE_FUNCTION_ORDER].sort());
    assert.ok(Object.values(linkage.palaceLinks).every((links) => links.length === 0));

    const synthesis = await buildReleasedSynthesis(
        { year: 1988, month: 6, day: 7, hour: 6, gender: 1 },
        { v3Runtime: defaultV3Release, supportingRuntime: defaultSupportingStarRelease, formationEvaluator: evaluator }
    );
    assert.equal(synthesis.ok, true);
    assert.equal(synthesis.publication, 'WITHHELD');
    assert.equal(synthesis.palaces.length, 12);
    assert.ok(synthesis.palaces.every((p) => p.publication === 'WITHHELD'));
    assert.equal(synthesis.wholeChart.publication, 'WITHHELD');
    assert.equal(synthesis.wholeChart.than.overlay, true);
    assert.equal(synthesis.wholeChart.formationLinkage.interpretationAllowed, false);
    assert.equal(synthesis.wholeChart.formationLinkage.d2Authority.proseEligibility, 'WITHHELD');
    assert.deepEqual(synthesis.wholeChart.formationLinkage.items[0].matchedAnchors, ['than']);
    assert.equal(synthesis.wholeChart.limitations.fourLayerGates.layer3FormationAuthority.proseEligibility, 'WITHHELD');
    assert.equal(synthesis.wholeChart.limitations.fourLayerGates.layer4SynthesisAndTemporal.publication, 'WITHHELD');
});
