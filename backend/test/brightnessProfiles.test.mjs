// Source-scoped brightness profiles (internal only; docs/engineering/semantic-engine/D_BRIGHTNESS.md).
// Expected values come from starStatus.json read directly, from calculateTuVi output on real charts, and from the
// committed adjudication counts. Approved variants below are SYNTHETIC test fixtures: no real profile is approved.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import {
    brightnessResolver, evaluateBrightnessLeaf, loadBrightnessProfiles, lookupBrightness, profileContentSha256, validateBrightnessProfile
} from '../src/knowledge/semantics/brightnessProfiles.js';
import { buildProfiles, serialize } from '../scripts/buildBrightnessProfiles.mjs';

const backend = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = path.join(backend, '..');
const profiles = loadBrightnessProfiles();
const clone = (v) => structuredClone(v);
const approve = (p, covers = []) => ({ ...clone(p), approval: { status: 'approved', ref: 'synthetic-test-fixture', covers } });
const asRegistered = (p) => { const c = clone(p); c.source.registered = true; return c; };

// Independent of the generator and of starCatalog: starId and runtime name per major star, in matrix order.
const MAJORS = [
    ['tu_vi', 'Tử Vi'], ['thien_co', 'Thiên Cơ'], ['thai_duong', 'Thái Dương'], ['vu_khuc', 'Vũ Khúc'], ['thien_dong', 'Thiên Đồng'],
    ['liem_trinh', 'Liêm Trinh'], ['thien_phu', 'Thiên Phủ'], ['thai_am', 'Thái Âm'], ['tham_lang', 'Tham Lang'], ['cu_mon', 'Cự Môn'],
    ['thien_tuong', 'Thiên Tướng'], ['thien_luong', 'Thiên Lương'], ['that_sat', 'Thất Sát'], ['pha_quan', 'Phá Quân']
];
const STAR_ID = Object.fromEntries(MAJORS.map(([id, name]) => [name, id]));
const cells = (p) => Object.values(p.cells).flatMap((r) => Object.values(r));
const count = (p) => cells(p).reduce((n, c) => ({ ...n, [c.status]: (n[c.status] ?? 0) + 1 }), {});

const CHARTS = Array.from({ length: 36 }, (_, i) => [i % 10, (i * 5) % 12 + 1, (i * 7) % 28 + 1, i % 12 + 1, (i * 5) % 12 + 1, i % 2 ? 1 : -1, i % 9 === 0]);
const run = (a) => calculateTuVi(...a);

test('three profiles load, validate and carry the documented cell counts', () => {
    assert.deepEqual(Object.keys(profiles).sort(), ['rt-engine-convention', 'w2-iztro-juan2', 'wqc-qing-ws2']);
    for (const p of Object.values(profiles)) {
        assert.deepEqual(validateBrightnessProfile(p), []);
        assert.equal(Object.keys(p.cells).length, 14);
        assert.equal(cells(p).length, 168);
        assert.equal(p.approval.status, 'unapproved');
        assert.equal(p.approval.ref, null);
    }
    assert.deepEqual(count(profiles['rt-engine-convention']), { ENGINE_CONVENTION: 168 });
    assert.deepEqual(count(profiles['w2-iztro-juan2']), { DOCUMENTED: 159, UNRESOLVED: 9 });
    assert.deepEqual(count(profiles['wqc-qing-ws2']), { DOCUMENTED: 144, INFERRED: 24 });
    assert.equal(profiles['rt-engine-convention'].source.registered, false);
    assert.equal(profiles['w2-iztro-juan2'].source.registered, true);
    assert.equal(profiles['w2-iztro-juan2'].source.editionId, 'iztro-juan2-2f00e2ab0c80');
    assert.equal(profiles['wqc-qing-ws2'].source.registered, false);
    assert.equal(profiles['wqc-qing-ws2'].source.editionId, null);
});

test('W2 gaps: 7 unmarked, 1 overlay-only, 1 not listed; WQC inferred cells are exactly the Sun and Moon rows', () => {
    const w2 = profiles['w2-iztro-juan2'];
    const reasons = cells(w2).filter((c) => c.status === 'UNRESOLVED').map((c) => c.reason).sort();
    assert.deepEqual(reasons, ['NOT_LISTED', 'OVERLAY_ONLY', ...Array(7).fill('UNMARKED_IN_SOURCE')].sort());
    assert.deepEqual(Object.entries(w2.cells).flatMap(([s, r]) => Object.entries(r).filter(([, c]) => c.status === 'UNRESOLVED').map(([b]) => `${s}${b}`)).sort(),
        ['pha_quan12', 'pha_quan6', 'thien_luong12', 'thien_luong6', 'thien_phu1', 'thien_phu7', 'tu_vi1', 'tu_vi10', 'tu_vi4'].sort());
    const wqc = profiles['wqc-qing-ws2'];
    for (const [s, row] of Object.entries(wqc.cells)) {
        for (const c of Object.values(row)) assert.equal(c.status, ['thai_duong', 'thai_am'].includes(s) ? 'INFERRED' : 'DOCUMENTED');
    }
    assert.ok(wqc.inferences.some((i) => i.id === 'INF-WQC-01' && i.affectedCells === 24));
});

test('RT profile equals the runtime table, read directly from starStatus.json, on all 168 cells', () => {
    const table = JSON.parse(readFileSync(path.join(backend, 'src/data/starStatus.json'), 'utf8'));
    const rt = profiles['rt-engine-convention'];
    for (const [id, name] of MAJORS) {
        for (let b = 1; b <= 12; b++) assert.deepEqual({ grade: rt.cells[id][b].grade, status: rt.cells[id][b].status }, { grade: table[name][String(b)], status: 'ENGINE_CONVENTION' }, `${id}@${b}`);
    }
});

test('RT profile equals the brightness calculateTuVi puts on real charts (36 charts, every palace star)', () => {
    const rt = profiles['rt-engine-convention'];
    let seen = 0;
    for (const a of CHARTS) {
        const res = run(a);
        for (let b = 1; b <= 12; b++) {
            for (const s of res.boxes[b].majorStars) {
                const m = s.match(/^(.*) \(([MVĐBH])\)$/);
                assert.ok(m, `${s} carries brightness`);
                assert.equal(rt.cells[STAR_ID[m[1]]][b].grade, m[2], `${a.join(',')} ${s} @${b}`);
                seen++;
            }
        }
    }
    assert.ok(seen >= 36 * 14);
});

test('the generator reproduces the committed files and --check passes', () => {
    const built = buildProfiles();
    for (const [file, profile] of Object.entries(built)) {
        assert.equal(serialize(profile), readFileSync(path.join(backend, 'src/data/brightness-profiles', file), 'utf8').replace(/\r/g, ''), file);
    }
    const r = spawnSync(process.execPath, [path.join(backend, 'scripts/buildBrightnessProfiles.mjs'), '--check'], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr + r.stdout);
});

test('validation rejects malformed profiles, forbidden witness codes and long Han runs', () => {
    const base = profiles['w2-iztro-juan2'];
    const bad = (mut) => { const p = clone(base); mut(p); return validateBrightnessProfile(p); };
    assert.ok(bad((p) => { p.cells.tu_vi['2'].grade = '陷'; }).some((e) => e.includes('contentSha256')));
    assert.ok(bad((p) => { p.cells.tu_vi['2'].grade = 'zz'; }).some((e) => e.includes('gradeVocabulary')));
    assert.ok(bad((p) => { delete p.cells.tu_vi['12']; }).some((e) => e.includes('branches 1..12')));
    assert.ok(bad((p) => { p.cells.tu_vi['1'].reason = 'X'; }).some((e) => e.includes('reason')));
    assert.ok(bad((p) => { p.cells.tu_vi['2'] = { grade: null, status: 'UNRESOLVED' }; }).length > 0);
    assert.ok(bad((p) => { p.approval = { status: 'approved', ref: null }; }).some((e) => e.includes('approval.ref')));
    assert.ok(bad((p) => { p.approval = { status: 'unapproved', ref: 'x' }; }).some((e) => e.includes('approval.ref')));
    assert.ok(bad((p) => { p.kind = 'ENGINE_CONVENTION'; }).length > 0);
    assert.ok(bad((p) => { p.source.registered = true; p.source.editionId = null; }).length > 0);
    assert.ok(bad((p) => { p.source.label = 'cites T1 text'; }).some((e) => e.includes('T1')));
    assert.ok(bad((p) => { p.source.label = '一二三四五'; }).some((e) => e.includes('Han run')));
    const wqc = clone(profiles['wqc-qing-ws2']);
    wqc.cells.thai_duong['1'].inferenceIds = ['INF-NOPE'];
    assert.ok(validateBrightnessProfile(wqc).some((e) => e.includes('INFERRED')));
    assert.notEqual(profileContentSha256(base), profileContentSha256(wqc));
    // The approval record is outside the content hash: recording an approval does not invalidate the content.
    assert.deepEqual(validateBrightnessProfile(approve(base)), []);
    for (const p of Object.values(profiles)) {
        const text = JSON.stringify(p);
        assert.ok(!/\b(T1|V1|H1)\b/.test(text));
        assert.ok(!/[㐀-鿿]{5,}/.test(text));
    }
});

test('lookup rule table', () => {
    const P = { profiles };
    const rt = lookupBrightness({ profileId: 'rt-engine-convention', starId: 'tu_vi', branch: 1 }, P);
    assert.deepEqual([rt.status, rt.grade, rt.diagnosticGrade, rt.diagnosticStatus, rt.reasons], ['UNRESOLVED', null, 'B', 'ENGINE_CONVENTION', ['PROFILE_NOT_APPROVED']]);
    assert.deepEqual(rt.profile, { id: 'rt-engine-convention', version: 1, kind: 'ENGINE_CONVENTION', registered: false, approval: { status: 'unapproved', ref: null } });
    const w2 = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: 3 }, P);
    assert.deepEqual([w2.status, w2.grade, w2.diagnosticGrade, w2.diagnosticStatus, w2.reasons], ['UNRESOLVED', null, '旺', 'DOCUMENTED', ['PROFILE_NOT_APPROVED']]);
    const wqc = lookupBrightness({ profileId: 'wqc-qing-ws2', starId: 'thai_duong', branch: 1 }, P);
    assert.equal(wqc.status, 'UNRESOLVED');
    assert.deepEqual(wqc.reasons, ['PROFILE_NOT_APPROVED', 'EDITION_NOT_REGISTERED']);
    assert.equal(wqc.diagnosticStatus, 'INFERRED');

    const A = { profiles: { 'rt-engine-convention': approve(profiles['rt-engine-convention']), 'w2-iztro-juan2': approve(profiles['w2-iztro-juan2']), 'wqc-qing-ws2': approve(profiles['wqc-qing-ws2']) } };
    const ok = lookupBrightness({ profileId: 'rt-engine-convention', starId: 'tu_vi', branch: 1 }, A);
    assert.deepEqual([ok.status, ok.grade, ok.reasons, ok.profile.approval.status], ['ENGINE_CONVENTION', 'B', [], 'approved']);
    assert.deepEqual(lookupBrightness({ profileId: 'rt-engine-convention', starId: 'tu_vi', branch: '3' }, A).grade, 'M');
    const doc = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: 3 }, A);
    assert.deepEqual([doc.status, doc.grade, doc.reasons], ['DOCUMENTED', '旺', []]);
    // UNRESOLVED cell in an approved, registered profile
    const gap = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: 1 }, A);
    assert.deepEqual([gap.status, gap.grade, gap.reasons, gap.diagnosticGrade], ['UNRESOLVED', null, ['CELL_UNRESOLVED', 'UNMARKED_IN_SOURCE'], undefined]);
    // approved but edition unregistered: still blocked
    const unreg = lookupBrightness({ profileId: 'wqc-qing-ws2', starId: 'thai_duong', branch: 1 }, A);
    assert.deepEqual([unreg.status, unreg.grade, unreg.reasons, unreg.diagnosticStatus], ['UNRESOLVED', null, ['EDITION_NOT_REGISTERED'], 'INFERRED']);
    // INFERRED is never reported as DOCUMENTED
    const reg = { profiles: { 'wqc-qing-ws2': asRegistered(approve(profiles['wqc-qing-ws2'])) } };
    const inf = lookupBrightness({ profileId: 'wqc-qing-ws2', starId: 'thai_duong', branch: 1 }, reg);
    assert.equal(inf.status, 'INFERRED'); assert.ok(inf.grade); assert.deepEqual(inf.reasons, ['CELL_INFERRED']);
    assert.equal(lookupBrightness({ profileId: 'wqc-qing-ws2', starId: 'tu_vi', branch: 1 }, reg).status, 'DOCUMENTED');
    // not found, bad input, version
    assert.deepEqual(lookupBrightness({ profileId: 'nope', starId: 'tu_vi', branch: 1 }, P).reasons, ['PROFILE_NOT_FOUND']);
    assert.equal(lookupBrightness({ profileId: 'nope', starId: 'tu_vi', branch: 1 }, P).status, 'UNRESOLVED');
    assert.deepEqual(lookupBrightness({ profileId: 'toString', starId: 'tu_vi', branch: 1 }, P).reasons, ['PROFILE_NOT_FOUND']);
    assert.deepEqual(lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'nope', branch: 1 }, A).reasons, ['STAR_NOT_IN_PROFILE']);
    assert.deepEqual(lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'constructor', branch: 1 }, A).reasons, ['STAR_NOT_IN_PROFILE']);
    for (const branch of [0, 13, 1.5, 'x', null, undefined]) assert.deepEqual(lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch }, A).reasons, ['INVALID_BRANCH']);
    assert.deepEqual(lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: 3, version: 2 }, A).reasons, ['PROFILE_VERSION_MISMATCH']);
    assert.equal(lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: 3, version: 1 }, A).status, 'DOCUMENTED');
    assert.equal(lookupBrightness(undefined, undefined).status, 'UNRESOLVED');
});

test('no cross-profile fallback', () => {
    const rt = approve(profiles['rt-engine-convention']);
    const w2 = approve(profiles['w2-iztro-juan2']);
    // W2 gap cell stays unresolved although the runtime profile has a grade for it.
    const both = { profiles: { 'rt-engine-convention': rt, 'w2-iztro-juan2': w2 } };
    assert.equal(rt.cells.tu_vi['1'].grade, 'B');
    const g = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: 1 }, both);
    assert.deepEqual([g.status, g.grade], ['UNRESOLVED', null]);
    // A missing profile never borrows another loaded one.
    const only = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: 3 }, { profiles: { 'rt-engine-convention': rt } });
    assert.deepEqual([only.status, only.reasons], ['UNRESOLVED', ['PROFILE_NOT_FOUND']]);
    // Same cell, different profiles, different answers; each lookup answers from its own table only.
    const differing = [];
    for (const [id] of MAJORS) for (let b = 1; b <= 12; b++) {
        const a = lookupBrightness({ profileId: 'rt-engine-convention', starId: id, branch: b }, both).grade;
        const c = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: id, branch: b }, both).grade;
        assert.equal(a, rt.cells[id][b].grade);
        if (c) assert.equal(c, w2.cells[id][b].grade);
        if (c && a !== c) differing.push(`${id}${b}`);
    }
    assert.ok(differing.length > 100, 'vocabularies differ, nothing is crosswalked');
    // Resolver bound to a profile with a gap does not read the other profile.
    const facts = adaptChartFacts({ tuviInfo: run(CHARTS[0]) });
    const res = brightnessResolver('w2-iztro-juan2', both);
    const gapLeaf = Object.entries(w2.cells).flatMap(([s, r]) => Object.entries(r).filter(([, c]) => c.status === 'UNRESOLVED').map(([b]) => [s, Number(b)]));
    let hit = 0;
    for (const a of CHARTS) {
        const f = adaptChartFacts({ tuviInfo: run(a) });
        for (const [s, b] of gapLeaf) if (f.palaces.find((p) => p.branchId === b).starIds.includes(s)) { assert.equal(res({ op: 'brightness_in', star: s, grades: ['M', '廟'] }, f), 'UNRESOLVED'); hit++; }
    }
    assert.ok(hit > 0 && facts.ok);
});

test('resolver on real charts', () => {
    const rtA = approve(profiles['rt-engine-convention']);
    const A = { profiles: { 'rt-engine-convention': rtA } };
    const resolve = brightnessResolver('rt-engine-convention', A);
    const locked = brightnessResolver('rt-engine-convention', { profiles });
    let n = 0;
    for (const a of CHARTS) {
        const res = run(a);
        const facts = adaptChartFacts({ tuviInfo: res });
        assert.equal(facts.ok, true);
        for (let b = 1; b <= 12; b++) {
            const palace = facts.palaces.find((p) => p.branchId === b);
            for (const s of res.boxes[b].majorStars) {
                const [, name, grade] = s.match(/^(.*) \(([MVĐBH])\)$/);
                const starId = STAR_ID[name];
                const other = ['M', 'V', 'Đ', 'B', 'H'].filter((g) => g !== grade);
                assert.equal(resolve({ op: 'brightness_in', star: starId, grades: [grade] }, facts), 'MATCH');
                assert.equal(resolve({ op: 'brightness_in', star: starId, grades: [grade, other[0]] }, facts), 'MATCH');
                assert.equal(resolve({ op: 'brightness_in', star: starId, grades: other }, facts), 'NO_MATCH');
                assert.equal(resolve({ op: 'brightness_in', target: palace.functionId, star: starId, grades: [grade] }, facts), 'MATCH');
                const elsewhere = facts.palaces.find((p) => p.functionId !== palace.functionId).functionId;
                assert.equal(resolve({ op: 'brightness_in', target: elsewhere, star: starId, grades: [grade] }, facts), 'NO_MATCH');
                // the unapproved convention is never usable
                assert.equal(locked({ op: 'brightness_in', star: starId, grades: [grade] }, facts), 'UNRESOLVED');
                n++;
            }
        }
    }
    assert.ok(n >= 36 * 14);
    const facts = adaptChartFacts({ tuviInfo: run(CHARTS[3]) });
    const leaf = { op: 'brightness_in', star: 'tu_vi', grades: ['M'] };
    for (const bad of [null, {}, { ...leaf, op: 'brightness' }, { ...leaf, grades: [] }, { ...leaf, grades: [1] }, { ...leaf, star: '' }, { ...leaf, target: 7 }]) assert.equal(resolve(bad, facts), 'UNRESOLVED');
    for (const badFacts of [undefined, null, {}, adaptChartFacts({}), { ok: true }]) assert.equal(resolve(leaf, badFacts), 'UNRESOLVED');
    assert.equal(brightnessResolver('nope', A)(leaf, facts), 'UNRESOLVED');
    assert.equal(evaluateBrightnessLeaf('rt-engine-convention', leaf, facts, { profiles }).reasons[0], 'PROFILE_NOT_APPROVED');
});

test('resolver: W2 documented cells and gaps, inferred WQC cells need an approval that covers the inference', () => {
    const w2 = approve(profiles['w2-iztro-juan2']);
    const resolve = brightnessResolver('w2-iztro-juan2', { profiles: { 'w2-iztro-juan2': w2 } });
    let match = 0, unresolved = 0;
    for (const a of CHARTS) {
        const facts = adaptChartFacts({ tuviInfo: run(a) });
        for (const p of facts.palaces) for (const s of p.starIds) {
            const cell = w2.cells[s]?.[p.branchId];
            if (!cell) continue;
            const r = resolve({ op: 'brightness_in', star: s, grades: cell.grade ? [cell.grade] : ['廟'] }, facts);
            if (cell.status === 'UNRESOLVED') { assert.equal(r, 'UNRESOLVED'); unresolved++; } else { assert.equal(r, 'MATCH'); match++; }
        }
    }
    assert.ok(match > 400 && unresolved > 0);

    const wqc = asRegistered(approve(profiles['wqc-qing-ws2']));
    const covered = asRegistered(approve(profiles['wqc-qing-ws2'], ['INF-WQC-01']));
    const facts = adaptChartFacts({ tuviInfo: run(CHARTS[5]) });
    const palaceOf = (s) => facts.palaces.find((p) => p.starIds.includes(s)).branchId;
    const sun = wqc.cells.thai_duong[palaceOf('thai_duong')];
    const leaf = { op: 'brightness_in', star: 'thai_duong', grades: [sun.grade] };
    assert.equal(brightnessResolver('wqc-qing-ws2', { profiles: { 'wqc-qing-ws2': wqc } })(leaf, facts), 'UNRESOLVED');
    assert.equal(brightnessResolver('wqc-qing-ws2', { profiles: { 'wqc-qing-ws2': covered } })(leaf, facts), 'MATCH');
    const doc = { op: 'brightness_in', star: 'tu_vi', grades: [wqc.cells.tu_vi[palaceOf('tu_vi')].grade] };
    assert.equal(brightnessResolver('wqc-qing-ws2', { profiles: { 'wqc-qing-ws2': wqc } })(doc, facts), 'MATCH');
    // unregistered edition blocks everything even when approved
    const unreg = approve(profiles['wqc-qing-ws2'], ['INF-WQC-01']);
    assert.equal(brightnessResolver('wqc-qing-ws2', { profiles: { 'wqc-qing-ws2': unreg } })(doc, facts), 'UNRESOLVED');
});

test('default chart brightness path is untouched', () => {
    for (const f of ['backend/src/engine/tuviRules.mjs', 'backend/src/data/starStatus.json']) {
        const r = spawnSync('git', ['diff', '--quiet', 'origin/main', '--', f], { cwd: repo });
        if (r.error || ![0, 1].includes(r.status)) continue; // no origin/main ref in this checkout: nothing to compare
        assert.equal(r.status, 0, `${f} differs from origin/main`);
    }
    const walk = (dir) => spawnSync('git', ['grep', '-l', 'brightnessProfiles', '--', 'backend/src/engine', 'backend/src/routes', 'backend/src/http', 'backend/src/app.js'], { cwd: repo, encoding: 'utf8' });
    const g = walk();
    if (!g.error && [0, 1].includes(g.status)) assert.equal(g.stdout.trim(), '', 'no engine or route code imports the profiles');
});
