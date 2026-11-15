// Expected positions come directly from frozen #223/#226 source-derived fixtures, never this adapter.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { prepareTemporalNatal, buildTemporalContext, validateTemporalContext } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { evaluateV3Batch } from '../src/knowledge/semantics/interpretationV3/applicability.js';
const root = fileURLToPath(new URL('../../', import.meta.url));
const fixtures = JSON.parse(readFileSync(join(root, 'docs/knowledge/research/v3-p7-temporal-domain/fixtures.authored.json')));
const date = solar => { const [year, month, day] = solar.split('-').map(Number); return { year, month, day }; };
const inputOf = f => ({ ...date(f.solar), hour: f.hourIndex * 2, gender: f.sex === 'female' ? -1 : 1 });
const committed = input => ({ input, chartDigest: chartDigest(castLocalChart(input).normalizedChart), profile: LOCAL_PROFILE });
const commits = new Map(fixtures.natal.map(f => [f.id, committed(inputOf(f))]));
const handles = new Map([...commits].map(([id, c]) => { const p = prepareTemporalNatal(c); assert.equal(p.valid, true, id); return [id, p.handle]; }));
const profiles = {
    classical: ['dai_han', 'quanshu-classical-major-v1', 'P7-C-CLASSICAL'],
    major: ['dai_han', 'iztro-pinned-menh-cuc-decadal', 'P7-C-IZTRO'],
    minor: ['tieu_han', 'iztro-pinned-age1-sex-triad', 'P7-C-MINOR-IZTRO'],
    pointer: ['luu_thai_tue', 'quanshu-ming-qing-year-branch-palace-v1', 'P7-C-TAISUI'],
};
const request = (profile, view = {}) => ({ schemaVersion: 'b3.temporal-context-request/1',
    periodKind: profiles[profile][0], calculationProfileId: profiles[profile][1], sourceProfileId: profiles[profile][2],
    view: { timezone: 'Asia/Ho_Chi_Minh', ...view }, conventions: { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' } });
const ref = handles.get('REF001');
const assertClosedInterpretation = c => {
    assert.equal(c.interpretation, null); assert.equal(c.interpretationStatus, 'UNAVAILABLE');
    assert.equal(c.publicRelease, 'WITHHELD'); assert.equal(c.method, 'NONE'); assert.deepEqual(c.annualStarInstances, []);
    assert.ok(!JSON.stringify(c).includes('APPLIES')); assert.ok(Object.isFrozen(c));
};
test('19 independent major contrasts preserve adjacent versus Mệnh start across all5 Cục/four sex-polarity cases', () => {
    assert.equal(fixtures.major.length, 19);
    for (const cell of fixtures.major) for (const [profile, field] of [['classical', 'classicalBranch'], ['major', 'modernBranch']]) {
        const c = buildTemporalContext(handles.get(cell.fixtureId), request(profile, { nominalAge: cell.nominalAge }));
        assert.equal(c.calculationStatus, 'SUPPORTED', `${cell.fixtureId}/${profile}/${cell.nominalAge}: ${c.reasonCodes}`);
        assert.equal(c.physicalBranch.index, cell[field]); assert.equal(c.originLayer, 'DAI_HAN_POINTER');
        assert.equal(c.natalFunctionMapping.originLayer, 'NATAL'); assertClosedInterpretation(c);
        assert.equal(c.evidenceStatus, 'SUPPORTED_WITH_CONVENTION'); assert.ok(c.provenance.sourceRefs.length);
    }
});
test('12 independent minor cells and four viewing-date/Tết controls retain actual positions and derived nominal age', () => {
    assert.equal(fixtures.minor.length, 12); assert.equal(fixtures.views.length, 4);
    for (const cell of fixtures.minor) {
        const c = buildTemporalContext(handles.get(cell.fixtureId), request('minor', { nominalAge: cell.age }));
        assert.equal(c.calculationStatus, 'SUPPORTED'); assert.equal(c.physicalBranch.index, cell.branch); assert.equal(c.originLayer, 'TIEU_HAN_POINTER');
    }
    for (const cell of fixtures.views) {
        const req = request('pointer', { date: date(cell.solar) }); req.conventions.ageConvention = 'lunar_year_difference_plus_one';
        const pointer = buildTemporalContext(handles.get(cell.fixtureId), req);
        assert.equal(pointer.physicalBranch.index, cell.yearBranch); assert.equal(pointer.periodIdentity.viewingLunarYear, cell.lunarYear);
        assert.equal(pointer.periodIdentity.nominalAge, cell.nominalAge); assert.equal(pointer.originLayer, 'LUU_THAI_TUE_POINTER');
        const minorRequest = request('minor', { date: date(cell.solar) }); minorRequest.conventions.ageConvention = 'lunar_year_difference_plus_one';
        const minor = buildTemporalContext(handles.get(cell.fixtureId), minorRequest);
        assert.equal(minor.physicalBranch.index, cell.minorBranch); assert.notEqual(minor.contextId, pointer.contextId);
        assert.notEqual(minor.physicalBranch.index, pointer.physicalBranch.index); assertClosedInterpretation(pointer);
    }
});
test('deterministic identity binds every requested period/profile/convention and chart without exposing birth inputs', () => {
    const req = request('classical', { nominalAge: 13 }); const baseline = buildTemporalContext(ref, req);
    const independent = prepareTemporalNatal(commits.get('REF001')).handle;
    assert.deepEqual(buildTemporalContext(independent, JSON.parse(JSON.stringify(req))), baseline);
    const reordered = { conventions: { ...req.conventions }, view: { nominalAge: 13, timezone: 'Asia/Ho_Chi_Minh' }, sourceProfileId: req.sourceProfileId,
        calculationProfileId: req.calculationProfileId, periodKind: req.periodKind, schemaVersion: req.schemaVersion };
    assert.equal(buildTemporalContext(ref, reordered).contextId, baseline.contextId);
    for (const change of [r => r.view.nominalAge++, r => r.view.year = 2024, r => r.periodKind = 'luu_nien',
        r => r.sourceProfileId = 'P7-C-T1-ADJACENT', r => r.calculationProfileId = 'other',
        r => r.conventions.ageConvention = 'other', r => r.conventions.yearBoundary = 'other', r => r.conventions.leapMonth = 'other',
        r => r.view.timezone = 'UTC']) {
        const r = structuredClone(req); change(r); const c = buildTemporalContext(ref, r);
        assert.notEqual(c.contextId, baseline.contextId); assert.equal(validateTemporalContext(baseline, ref, r).valid, false);
    }
    const other = buildTemporalContext(handles.get('F02-F03-PT'), req);
    assert.notEqual(other.contextId, baseline.contextId); assert.equal(validateTemporalContext(baseline, handles.get('F02-F03-PT'), req).valid, false);
    assert.match(baseline.contextId, /^temporal:[a-f0-9]{64}$/); assert.match(baseline.natal.chartId, /^natal:[a-f0-9]{64}$/);
    assert.equal(Object.hasOwn(baseline.natal, 'input'), false); assert.ok(!JSON.stringify(baseline).includes('1993-03-10'));
});
test('strict recast rejects forged raw charts, stale digest/profile, proxies/accessors and birth data extras', () => {
    const original = commits.get('REF001');
    for (const change of [c => c.chartDigest = '0'.repeat(64), c => c.input.hour = 2, c => c.profile.schoolId = 'other',
        c => c.profile.tuHoaTable = 'other', c => c.chart = {}, c => c.chartDigest = { toString: null, valueOf: null },
        c => c.chartDigest = null, c => c.chartDigest = 123, c => c.chartDigest = [], c => c.input.name = 'PRIVATE', c => c.input.day = 35]) {
        const c = structuredClone(original); change(c); assert.equal(prepareTemporalNatal(c).valid, false);
    }
    let touched = false; const accessor = {}; Object.defineProperty(accessor, 'input', { enumerable: true, get() { touched = true; throw Error('SECRET'); } });
    assert.equal(prepareTemporalNatal(accessor).valid, false); assert.equal(touched, false);
    assert.equal(prepareTemporalNatal(new Proxy(original, { get() { touched = true; throw Error('SECRET'); } })).valid, false); assert.equal(touched, false);
    assert.throws(() => buildTemporalContext({ kind: 'temporal-natal-capability/1' }, request('major')), /UNTRUSTED_TEMPORAL_NATAL/);
});
test('missing age is NOT_EVALUABLE; undefined/unsupported profiles stay blocked without false conditions or fallback', () => {
    for (const p of ['classical', 'major', 'minor']) {
        const c = buildTemporalContext(ref, request(p)); assert.equal(c.availability, 'NOT_EVALUABLE');
        assert.equal(c.evidenceStatus, 'UNRESOLVED'); assert.ok(c.reasonCodes.includes('MISSING_NOMINAL_AGE')); assert.equal(c.physicalBranch, null);
    }
    // No nominal age is needed to calculate a year pointer.
    const year = buildTemporalContext(ref, request('pointer', { yearBranch: 'Thìn' })); assert.equal(year.calculationStatus, 'SUPPORTED');
    assert.equal(year.periodIdentity.nominalAge, null);
    for (const [kind, calc, source] of [
        ['dai_han', profiles.major[1], 'P7-C-T1-MENH'], ['dai_han', profiles.classical[1], 'P7-C-T1-ADJACENT'],
        ['tieu_han', profiles.minor[1], 'P7-C-MINOR-CLASSICAL'], ['tieu_han', profiles.minor[1], 'P7-C-MINOR-T1'],
        ['annual_star', 'PROPOSED-T1-ANNUAL', 'P7-C-T1-ANNUAL'], ['luu_nien', profiles.pointer[1], 'P7-C-TAISUI'],
        ['dai_han', `${profiles.major[1]}-mutagen`, 'P7-C-IZTRO'], ['dai_han', profiles.major[1], 'P7-C-CLASSICAL'],
    ]) {
        const req = request('major', { nominalAge: 13 }); Object.assign(req, { periodKind: kind, calculationProfileId: calc, sourceProfileId: source });
        const c = buildTemporalContext(ref, req); assert.equal(c.calculationStatus, 'UNSUPPORTED_PROFILE'); assert.equal(c.evidenceStatus, 'BLOCKED');
        assert.equal(c.availability, 'NOT_EVALUABLE'); assert.equal(c.physicalBranch, null); assertClosedInterpretation(c);
    }
});
test('calendar/age/leap boundaries preserve native uncertainty and refusal reasons; no modern fallback', () => {
    const before = buildTemporalContext(ref, request('classical', { nominalAge: 2 }));
    assert.equal(before.calculationStatus, 'NOT_APPLIED'); assert.ok(before.reasonCodes.includes('before_first_period'));
    const after = buildTemporalContext(ref, request('classical', { nominalAge: 123 }));
    assert.equal(after.calculationStatus, 'NOT_APPLIED'); assert.ok(after.reasonCodes.includes('after_last_period'));
    const leapInput = { ...date(fixtures.leap.solar), hour: 12, gender: 1 };
    const leap = prepareTemporalNatal(committed(leapInput)); assert.equal(leap.valid, true);
    const blocked = buildTemporalContext(leap.handle, request('classical', { nominalAge: 13 }));
    assert.equal(blocked.calculationStatus, 'UNSUPPORTED_CONVENTION'); assert.ok(blocked.reasonCodes.includes('LEAP_MONTH_NATAL_CONVENTION_CONFLICT')); assert.equal(blocked.physicalBranch, null);
    const bare = buildTemporalContext(ref, request('pointer', { year: 2024 }));
    assert.equal(bare.availability, 'NOT_EVALUABLE'); assert.ok(bare.reasonCodes.includes('CIVIL_YEAR_NOT_ACCEPTED'));
    const uncertain = buildTemporalContext(ref, request('pointer', { date: date('2117-02-01') }));
    assert.equal(uncertain.calculationStatus, 'UNRESOLVED'); assert.equal(uncertain.availability, 'UNRESOLVED'); assert.equal(uncertain.physicalBranch, null);
    const wrong = request('major', { nominalAge: 13 }); wrong.conventions.ageConvention = 'birthday';
    assert.equal(buildTemporalContext(ref, wrong).calculationStatus, 'UNSUPPORTED_CONVENTION');
    const invalidAge = buildTemporalContext(ref, request('minor', { nominalAge: 125 }));
    assert.equal(invalidAge.calculationStatus, 'INVALID_INPUT'); assert.equal(invalidAge.evidenceStatus, 'BLOCKED');
    assert.equal(invalidAge.reasonCodes.includes('MISSING_NOMINAL_AGE'), false);
    const invalidDateRequest = request('major', { date: { day: 31, month: 2, year: 2024 } });
    invalidDateRequest.conventions.ageConvention = 'lunar_year_difference_plus_one';
    const invalidDate = buildTemporalContext(ref, invalidDateRequest);
    assert.equal(invalidDate.calculationStatus, 'INVALID_INPUT'); assert.equal(invalidDate.evidenceStatus, 'BLOCKED');
    assert.equal(invalidDate.reasonCodes.includes('MISSING_NOMINAL_AGE'), false);
});
test('strict request/dossier validator rejects proposal envelopes, tampering, stale source/identity and execution claims', () => {
    const req = request('major', { nominalAge: 13 }), c = buildTemporalContext(ref, req);
    assert.equal(validateTemporalContext(c, ref, req).valid, true);
    for (const change of [r => r.kind = 'CONTEXT_PROPOSAL', r => r.interpretation = {}, r => r.view.nominalAge = null,
        r => r.schemaVersion = 'TEMPORAL_RESEARCH_CANDIDATE', r => r.view.date = { day: 10, month: 2, year: 2024, raw: true }]) {
        const r = structuredClone(req); change(r); assert.throws(() => buildTemporalContext(ref, r), /INVALID_TEMPORAL_REQUEST/);
    }
    for (const change of [x => x.contextId = 'temporal:stale', x => x.natal.revision = '0'.repeat(64), x => x.profileEvidenceDigest = '0'.repeat(64),
        x => x.provenance.sourceRefs = [], x => x.calculationProfileId = 'other', x => x.sourceProfileId = 'other', x => x.physicalBranch.index++,
        x => x.natalFunctionMapping.functionId = 'menh', x => x.interpretation = { result: 'APPLIES' }, x => x.publicRelease = 'RELEASED',
        x => x.annualStarInstances = [{ starId: 'thien_ma', originLayer: 'NATAL' }], x => x.schemaVersion = 'CONTEXT_PROPOSAL']) {
        const x = structuredClone(c); change(x); assert.equal(validateTemporalContext(x, ref, req).valid, false);
    }
    assert.equal(evaluateV3Batch([c], ref).valid, false); // Neither context nor natal handle is an IU/V3 chart capability.
    assert.equal(evaluateV3Batch([{ unitId: 'P7-T01' }], ref).valid, false);
});
test('temporal adapter has only its authenticated private caller and no public executable gateway', () => {
    const walk = path => readdirSync(path, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(path, e.name)) : [join(path, e.name)]);
    const importers = walk(join(root, 'backend/src')).filter(p => /\.m?js$/.test(p) && !p.endsWith('/temporalContext.js')
        && /(?:from|import\(?)\s*['"][^'"]*temporalContext\.js['"]/.test(readFileSync(p, 'utf8')));
    assert.deepEqual(importers.map(p => p.replaceAll('\\', '/').split('/src/')[1]), ['knowledge/semantics/interpretationV3/preview/temporal.js', 'knowledge/semantics/interpretationV3/preview/temporalReadiness.js', 'knowledge/semantics/interpretationV3/temporalCanonicalProposal.js', 'knowledge/semantics/interpretationV3/temporalClauseReadiness.js', 'knowledge/semantics/interpretationV3/temporalEvaluation.js']);
    for (const p of walk(join(root, 'frontend/src')).filter(p => /\.[jt]sx?$/.test(p))) {
        const source = readFileSync(p, 'utf8');
        assert.ok(!/temporalContext\.js/.test(source), p);
        if (/b3\.temporal-context\/1/.test(source)) assert.ok(p.replaceAll('\\', '/').endsWith('/src/preview/temporalPreview.js'), p);
    }
});

// Isolated source-copy mutations: never write to the frozen repository packets or expose a runtime root override.
test('exact source pins bind all four profiles and recheck source drift/missing evidence on every derivation', async () => {
    const sandbox = mkdtempSync(join(tmpdir(), 'b3-temporal-source-'));
    try {
        const manifest = JSON.parse(readFileSync(join(root, 'backend/src/knowledge/semantics/interpretationV3/temporal-evidence-pins.v1.json')));
        const paths = [...new Set(Object.values(manifest.profiles).flat().map(pin => pin.path))];
        for (const path of paths) { mkdirSync(dirname(join(sandbox, path)), { recursive: true }); writeFileSync(join(sandbox, path), readFileSync(join(root, path))); }
        const modulePath = 'backend/src/knowledge/semantics/interpretationV3/temporalContext.js', sourceUrl = pathToFileURL(join(root, modulePath));
        mkdirSync(dirname(join(sandbox, modulePath)), { recursive: true });
        writeFileSync(join(sandbox, 'package.json'), '{"type":"module"}');
        // Keep only the new adapter and its schema/pins local; dependencies use the genuine existing implementation.
        const source = readFileSync(sourceUrl, 'utf8').replace(/from '([^']+)'/g, (match, specifier) => {
            if (specifier.startsWith('./temporal-') || specifier.startsWith('node:')) return match;
            const target = specifier === 'ajv' ? import.meta.resolve('ajv') : new URL(specifier, sourceUrl).href;
            return `from '${target}'`;
        });
        writeFileSync(join(sandbox, modulePath), source);
        for (const file of ['temporal-context.v1.schema.json', 'temporal-evidence-pins.v1.json']) writeFileSync(join(sandbox, 'backend/src/knowledge/semantics/interpretationV3', file), readFileSync(join(root, 'backend/src/knowledge/semantics/interpretationV3', file)));
        const isolated = await import(pathToFileURL(join(sandbox, modulePath)).href);
        const prepared = isolated.prepareTemporalNatal(commits.get('REF001')); assert.equal(prepared.valid, true);
        for (const profile of ['classical', 'major', 'minor', 'pointer']) {
            const req = request(profile, profile === 'pointer' ? { yearBranch: 'Thìn' } : { nominalAge: 13 });
            const good = isolated.buildTemporalContext(prepared.handle, req); assert.equal(good.calculationStatus, 'SUPPORTED');
            assert.equal(good.provenance.sourceEvidenceVerified, true); assert.ok(good.provenance.evidencePins.length > 1);
            const selected = manifest.profiles[req.sourceProfileId].at(-1), path = join(sandbox, selected.path), bytes = readFileSync(path);
            writeFileSync(path, Buffer.concat([bytes, Buffer.from('\nSOURCE DRIFT\n')]));
            const drifted = isolated.buildTemporalContext(prepared.handle, req);
            assert.equal(drifted.calculationStatus, 'BLOCKED_SOURCE'); assert.equal(drifted.evidenceStatus, 'BLOCKED');
            assert.ok(drifted.reasonCodes.includes('SOURCE_EVIDENCE_PIN_MISMATCH')); assert.equal(drifted.physicalBranch, null);
            assert.notEqual(drifted.profileEvidenceDigest, good.profileEvidenceDigest); assert.notEqual(drifted.contextId, good.contextId);
            assert.equal(isolated.validateTemporalContext(good, prepared.handle, req).valid, false);
            unlinkSync(path); assert.equal(isolated.buildTemporalContext(prepared.handle, req).calculationStatus, 'BLOCKED_SOURCE');
            writeFileSync(path, bytes); assert.deepEqual(isolated.buildTemporalContext(prepared.handle, req), good);
        }
        // The shared source-profile record is independently pinned, not just the four algorithm sources.
        const profileRecord = join(sandbox, 'docs/knowledge/research/v3-p7-temporal-domain/profiles.authored.json');
        writeFileSync(profileRecord, readFileSync(profileRecord, 'utf8') + '\n');
        for (const profile of ['classical', 'major', 'minor', 'pointer']) {
            const req = request(profile, profile === 'pointer' ? { yearBranch: 'Thìn' } : { nominalAge: 13 });
            assert.equal(isolated.buildTemporalContext(prepared.handle, req).calculationStatus, 'BLOCKED_SOURCE');
        }
    } finally { rmSync(sandbox, { recursive: true, force: true }); }
});
