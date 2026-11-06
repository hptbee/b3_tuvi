// Source-scoped brightness profiles (internal only; docs/engineering/semantic-engine/D_BRIGHTNESS.md).
// Expected values come from starStatus.json read directly, from calculateTuVi output on real charts, and from the
// committed adjudication counts. Approved variants below are SYNTHETIC test fixtures: no real profile is approved.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import {
    brightnessResolver, describeBrightnessCell, evaluateBrightnessLeaf, loadBrightnessProfiles, lookupBrightness, profileContentSha256, validateBrightnessProfile
} from '../src/knowledge/semantics/brightnessProfiles.js';
import { buildProfiles, serialize } from '../scripts/buildBrightnessProfiles.mjs';

const backend = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = path.join(backend, '..');
const profiles = loadBrightnessProfiles();
const clone = (v) => structuredClone(v);
// Synthetic approval in the full shape (decision ref, two reviewers, pinned to version and content hash).
const approve = (p, covers = []) => ({
    ...clone(p),
    approval: { status: 'approved', ref: 'synthetic-test-fixture', decisionRef: 'Q-BR-99', reviewers: ['synthetic-reviewer-a', 'synthetic-reviewer-b'], version: p.version, contentSha256: profileContentSha256(p), covers }
});
// Registering changes content, so an approved fixture is re-pinned; the pin itself stays honest.
const asRegistered = (p) => { const c = clone(p); c.source.registered = true; if (c.approval.status === 'approved') c.approval.contentSha256 = profileContentSha256(c); return c; };
const FOLD = 'INF-W2-FOLD-01';
const W2_EXPECTED = { sourceId: 'ziwei-quanshu-iztro-transcription', editionId: 'iztro-juan2-2f00e2ab0c80' };
// A W2 cell that is printed in the short form (not folded) and one printed in a long form (folded).
const w2Cells = Object.entries(profiles['w2-iztro-juan2'].cells).flatMap(([s, r]) => Object.entries(r).map(([b, c]) => ({ s, b: Number(b), c })));
const PLAIN = w2Cells.find((x) => x.c.status === 'DOCUMENTED' && x.c.foldedGrade === undefined);
const FOLDED = w2Cells.find((x) => x.c.foldedGrade !== undefined);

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
    // W2: the 111 long-form cells keep the printed label, carry the folded grade and name the fold inference; the other 48 do not.
    const folded = w2Cells.filter((x) => x.c.foldedGrade !== undefined);
    assert.equal(folded.length, 111);
    assert.equal(w2Cells.filter((x) => x.c.status === 'DOCUMENTED' && x.c.foldedGrade === undefined).length, 48);
    const w2 = profiles['w2-iztro-juan2'];
    for (const { c } of folded) {
        assert.deepEqual(c.inferenceIds, [FOLD]);
        assert.equal(c.grade, c.rawLabel);
        assert.equal(w2.normalisation.gradeFolds[c.rawLabel], c.foldedGrade);
    }
    assert.equal(w2.inferences.find((i) => i.id === FOLD).affectedCells, 111);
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
    assert.ok(bad((p) => { p.source.label = 'edited without regenerating'; }).some((e) => e.includes('contentSha256 does not match')));
    assert.ok(bad((p) => { p.cells.tu_vi['2'].grade = 'zz'; }).some((e) => e.includes('gradeVocabulary')));
    // fold rules
    assert.ok(FOLDED.c.rawLabel && bad((p) => { p.cells[FOLDED.s][FOLDED.b].grade = 'zz'; }).some((e) => e.includes('grade must equal rawLabel')));
    assert.ok(bad((p) => { delete p.cells[FOLDED.s][FOLDED.b].inferenceIds; }).some((e) => e.includes('folded cell needs inferenceIds')));
    assert.ok(bad((p) => { p.cells[FOLDED.s][FOLDED.b].inferenceIds = ['INF-NOPE']; }).some((e) => e.includes('folded cell needs inferenceIds')));
    assert.ok(bad((p) => { p.cells[FOLDED.s][FOLDED.b].foldedGrade = 'zz'; }).some((e) => e.includes('foldedGrade')));
    assert.ok(bad((p) => { p.cells[PLAIN.s][PLAIN.b].status = 'ENGINE_CONVENTION'; }).length > 0);
    assert.ok(bad((p) => { delete p.cells.tu_vi['12']; }).some((e) => e.includes('branches 1..12')));
    assert.ok(bad((p) => { p.cells.tu_vi['1'].reason = 'X'; }).some((e) => e.includes('reason')));
    assert.ok(bad((p) => { p.cells.tu_vi['2'] = { grade: null, status: 'UNRESOLVED' }; }).length > 0);
    assert.ok(bad((p) => { p.approval = { status: 'approved', ref: null }; }).some((e) => e.includes('approval.ref')));
    assert.ok(bad((p) => { p.approval = { status: 'unapproved', ref: 'x' }; }).some((e) => e.includes('approval.ref')));
    // full approval shape (decision ref Q-BR-nn, at least 2 distinct reviewers, version and content pin)
    const goodApproval = approve(base).approval;
    const badApproval = (mut) => bad((p) => { p.approval = { ...goodApproval, reviewers: [...goodApproval.reviewers], covers: [] }; mut(p.approval); });
    assert.deepEqual(badApproval(() => {}), []);
    assert.ok(badApproval((a) => { a.decisionRef = 'Q-BR-1'; }).some((e) => e.includes('decisionRef')));
    assert.ok(badApproval((a) => { delete a.decisionRef; }).some((e) => e.includes('decisionRef')));
    assert.ok(badApproval((a) => { a.reviewers = ['solo']; }).some((e) => e.includes('reviewers')));
    assert.ok(badApproval((a) => { a.reviewers = ['same', 'same']; }).some((e) => e.includes('reviewers')));
    assert.ok(badApproval((a) => { a.version = 0; }).some((e) => e.includes('approval.version')));
    assert.ok(badApproval((a) => { a.contentSha256 = 'abc'; }).some((e) => e.includes('approval.contentSha256')));
    assert.ok(bad((p) => { p.approval = { ...goodApproval, status: 'unapproved', ref: null }; }).some((e) => e.includes('unapproved profile carries no')));
    // Han runs: unified, compatibility (U+F900-FAFF) and supplementary-plane (U+20000-2FA1F) ideographs all count
    const cp = (...n) => String.fromCodePoint(...n);
    for (const run5 of [cp(0x4e00, 0x4e8c, 0x4e09, 0x56db, 0x4e94), cp(0xf900, 0xf901, 0xf902, 0xf903, 0xf904), cp(0x20000, 0x20001, 0x20002, 0x20003, 0x20004), cp(0x2f800, 0x2f801, 0x2f802, 0x2f803, 0x2f804), cp(0x4e00, 0xf900, 0x20000, 0x4e8c, 0x4e09)]) {
        assert.ok(bad((p) => { p.source.label = run5; }).some((e) => e.includes('Han run')), run5);
    }
    assert.ok(!bad((p) => { p.source.label = `${cp(0x4e00, 0x4e8c, 0x4e09, 0x56db)} ${cp(0x4e00, 0x4e8c, 0x4e09, 0x56db)}`; }).some((e) => e.includes('Han run')));
    assert.ok(bad((p) => { p.kind = 'ENGINE_CONVENTION'; }).length > 0);
    assert.ok(bad((p) => { p.source.registered = true; p.source.editionId = null; }).length > 0);
    assert.ok(bad((p) => { p.source.label = 'cites T1 text'; }).some((e) => e.includes('T1')));
    assert.ok(bad((p) => { p.source.label = cp(0x4e00, 0x4e8c, 0x4e09, 0x56db, 0x4e94); }).some((e) => e.includes('Han run')));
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
    assert.deepEqual([w2.status, w2.grade, w2.diagnosticGrade, w2.diagnosticStatus, w2.diagnosticRawLabel, w2.reasons], ['UNRESOLVED', null, '旺', 'DOCUMENTED', '旺地', ['PROFILE_NOT_APPROVED']]);
    const wqc = lookupBrightness({ profileId: 'wqc-qing-ws2', starId: 'thai_duong', branch: 1 }, P);
    assert.equal(wqc.status, 'UNRESOLVED');
    assert.deepEqual(wqc.reasons, ['PROFILE_NOT_APPROVED', 'EDITION_NOT_REGISTERED']);
    assert.equal(wqc.diagnosticStatus, 'INFERRED');

    const A = { profiles: { 'rt-engine-convention': approve(profiles['rt-engine-convention']), 'w2-iztro-juan2': approve(profiles['w2-iztro-juan2'], [FOLD]), 'wqc-qing-ws2': approve(profiles['wqc-qing-ws2']) } };
    const ok = lookupBrightness({ profileId: 'rt-engine-convention', starId: 'tu_vi', branch: 1 }, A);
    assert.deepEqual([ok.status, ok.grade, ok.reasons, ok.profile.approval.status], ['ENGINE_CONVENTION', 'B', [], 'approved']);
    assert.deepEqual(lookupBrightness({ profileId: 'rt-engine-convention', starId: 'tu_vi', branch: '3' }, A).grade, 'M');
    // W2: a folded cell is served as its folded grade only when the approval covers the fold inference.
    const doc = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: 3 }, A);
    assert.deepEqual([doc.status, doc.grade, doc.reasons], ['DOCUMENTED', '旺', ['FOLD_APPLIED']]);
    const noFold = { profiles: { 'w2-iztro-juan2': approve(profiles['w2-iztro-juan2']) } };
    const nf = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: FOLDED.s, branch: FOLDED.b }, noFold);
    assert.deepEqual([nf.status, nf.grade, nf.reasons, nf.diagnosticRawLabel, nf.diagnosticGrade, nf.diagnosticStatus], ['UNRESOLVED', null, ['FOLD_NOT_APPROVED'], FOLDED.c.rawLabel, FOLDED.c.foldedGrade, 'DOCUMENTED']);
    assert.equal(nf.profile.approval.status, 'approved');
    // Raw labels only (Q-BR-04 option B): the printed label is served with no fold, folded or not.
    const raw = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: FOLDED.s, branch: FOLDED.b, useRawLabel: true }, noFold);
    assert.deepEqual([raw.status, raw.grade, raw.reasons], ['DOCUMENTED', FOLDED.c.rawLabel, ['RAW_LABEL']]);
    assert.equal(lookupBrightness({ profileId: 'w2-iztro-juan2', starId: PLAIN.s, branch: PLAIN.b, useRawLabel: true }, noFold).grade, PLAIN.c.grade);
    // a short-form cell needs no fold approval
    const plain = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: PLAIN.s, branch: PLAIN.b }, noFold);
    assert.deepEqual([plain.status, plain.grade, plain.reasons], ['DOCUMENTED', PLAIN.c.grade, []]);
    // an unapproved profile never serves a raw label either
    assert.equal(lookupBrightness({ profileId: 'w2-iztro-juan2', starId: FOLDED.s, branch: FOLDED.b, useRawLabel: true }, P).status, 'UNRESOLVED');

    // M4a: approval pinned to version and content hash
    const w2p = profiles['w2-iztro-juan2'];
    const staleHash = approve(w2p, [FOLD]); staleHash.approval.contentSha256 = '0'.repeat(64);
    const staleVer = approve(w2p, [FOLD]); staleVer.approval.version = 2;
    const edited = approve(w2p, [FOLD]); edited.cells[PLAIN.s][PLAIN.b].grade = 'zz'; // content changed after the approval was pinned
    for (const stale of [staleHash, staleVer, edited]) {
        const r = lookupBrightness({ profileId: 'w2-iztro-juan2', starId: PLAIN.s, branch: PLAIN.b }, { profiles: { 'w2-iztro-juan2': stale } });
        assert.deepEqual([r.status, r.grade, r.reasons], ['UNRESOLVED', null, ['APPROVAL_STALE']]);
        assert.equal(brightnessResolver('w2-iztro-juan2', { profiles: { 'w2-iztro-juan2': stale } })({ op: 'brightness_in', star: PLAIN.s, grades: [PLAIN.c.grade] }, adaptChartFacts({ tuviInfo: run(CHARTS[0]) })), 'UNRESOLVED');
    }

    // M4b: a clause bound to one source and edition can only read a profile with the same source and edition
    const hit = (profileId, expected, extra = {}) => lookupBrightness({ profileId, starId: 'tu_vi', branch: 3, expected, ...extra }, A);
    assert.equal(hit('w2-iztro-juan2', W2_EXPECTED).status, 'DOCUMENTED');
    assert.deepEqual(hit('w2-iztro-juan2', { ...W2_EXPECTED, editionId: 'other-edition' }).reasons, ['PROFILE_MISMATCH']);
    assert.deepEqual(hit('w2-iztro-juan2', { ...W2_EXPECTED, sourceId: 'other-source' }).reasons, ['PROFILE_MISMATCH']);
    for (const bad of [{}, { sourceId: W2_EXPECTED.sourceId }, { sourceId: '', editionId: '' }, null, 'w2']) assert.deepEqual(hit('w2-iztro-juan2', bad).reasons, ['PROFILE_MISMATCH']);
    // a W2 clause can never read WQC (even an approved, registered copy), nor the engine convention
    const wqcReg = { profiles: { 'wqc-qing-ws2': asRegistered(approve(profiles['wqc-qing-ws2'], ['INF-WQC-01'])), 'rt-engine-convention': approve(profiles['rt-engine-convention']) } };
    for (const id of ['wqc-qing-ws2', 'rt-engine-convention']) {
        const r = lookupBrightness({ profileId: id, starId: 'tu_vi', branch: 3, expected: W2_EXPECTED }, wqcReg);
        assert.deepEqual([r.status, r.grade, r.reasons, r.diagnosticGrade], ['UNRESOLVED', null, ['PROFILE_MISMATCH'], undefined], id);
    }
    // mismatch is reported before any diagnostics, even for an unapproved profile
    assert.deepEqual(lookupBrightness({ profileId: 'w2-iztro-juan2', starId: 'tu_vi', branch: 3, expected: { sourceId: 'x', editionId: 'y' } }, P).diagnosticGrade, undefined);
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
    const w2 = approve(profiles['w2-iztro-juan2'], [FOLD]);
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
        if (c) assert.equal(c, (w2.cells[id][b].foldedGrade ?? w2.cells[id][b].grade));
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
    const w2 = approve(profiles['w2-iztro-juan2'], [FOLD]);
    const w2NoFold = approve(profiles['w2-iztro-juan2']);
    const resolve = brightnessResolver('w2-iztro-juan2', { profiles: { 'w2-iztro-juan2': w2 }, expected: W2_EXPECTED });
    const resolveNoFold = brightnessResolver('w2-iztro-juan2', { profiles: { 'w2-iztro-juan2': w2NoFold } });
    let match = 0, unresolved = 0, foldBlocked = 0;
    for (const a of CHARTS) {
        const facts = adaptChartFacts({ tuviInfo: run(a) });
        for (const p of facts.palaces) for (const s of p.starIds) {
            const cell = w2.cells[s]?.[p.branchId];
            if (!cell) continue;
            const served = cell.foldedGrade ?? cell.grade;
            const r = resolve({ op: 'brightness_in', star: s, grades: served ? [served] : ['廟'] }, facts);
            if (cell.status === 'UNRESOLVED') { assert.equal(r, 'UNRESOLVED'); unresolved++; } else { assert.equal(r, 'MATCH'); match++; }
            // without the fold approved a folded cell is UNRESOLVED, a short-form cell still resolves
            const rn = resolveNoFold({ op: 'brightness_in', star: s, grades: served ? [served] : ['廟'] }, facts);
            if (cell.foldedGrade !== undefined) { assert.equal(rn, 'UNRESOLVED'); foldBlocked++; } else assert.equal(rn, r);
        }
    }
    assert.ok(match > 400 && unresolved > 0 && foldBlocked > 200);
    // the clause's expected source/edition is checked by the resolver, per call or at construction
    const factsP = adaptChartFacts({ tuviInfo: run(CHARTS[0]) });
    const here = factsP.palaces.flatMap((p) => p.starIds.filter((s) => w2.cells[s]?.[p.branchId]?.status === 'DOCUMENTED').map((s) => [s, w2.cells[s][p.branchId]]))[0];
    const leafP = { op: 'brightness_in', star: here[0], grades: [here[1].foldedGrade ?? here[1].grade] };
    const withProfile = (call) => brightnessResolver('w2-iztro-juan2', { profiles: { 'w2-iztro-juan2': w2 } })(leafP, factsP, call);
    assert.equal(withProfile({ expected: W2_EXPECTED }), 'MATCH');
    assert.equal(withProfile({}), 'MATCH');
    assert.equal(withProfile({ expected: { sourceId: W2_EXPECTED.sourceId, editionId: 'wikisource-quanshu-juan2-1963110' } }), 'UNRESOLVED');
    assert.equal(brightnessResolver('wqc-qing-ws2', { profiles: { 'wqc-qing-ws2': asRegistered(approve(profiles['wqc-qing-ws2'], ['INF-WQC-01'])) }, expected: W2_EXPECTED })(leafP, factsP), 'UNRESOLVED');
    assert.deepEqual(evaluateBrightnessLeaf('wqc-qing-ws2', leafP, factsP, { profiles: { 'wqc-qing-ws2': asRegistered(approve(profiles['wqc-qing-ws2'], ['INF-WQC-01'])) }, expected: W2_EXPECTED }).reasons, ['PROFILE_MISMATCH']);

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
    // V3 H-P0-3 permits exactly one provenance-comment correction. Keep a whole-file
    // pin AND reconstruct the original 0161af3 LF pin: no executable byte may change.
    const PINNED = {
        'src/engine/tuviRules.mjs': '38b34638d584f491fe7fc5fb24f1e32d2d85eb8cee2c6d48db88ed4621a597ec',
        'src/data/starStatus.json': '2e354de35dd18d3157ba197b0f2339bcc094247987ad3a0bef043f1276b8be3f'
    };
    for (const [f, expected] of Object.entries(PINNED)) {
        const lf = readFileSync(path.join(backend, f), 'utf8').replace(/\r/g, '');
        assert.equal(createHash('sha256').update(lf).digest('hex'), expected, `${f} changed`);
    }
    const oldComment = '// Vị trí 1 = Tí … 12 = Hợi. Bảng 14 chính tinh theo Tử Vi Đẩu Số Toàn Thư (tách Miếu và Vượng).';
    const correctedComment = '// Vị trí 1 = Tí … 12 = Hợi. 14 chính tinh khớp Tân Biên (T1 §3), không phải bảng Toàn Thư; 8 hàng phụ không có cùng nguồn. Xem docs/knowledge/research/knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.md; chưa xác thực nguồn hoặc duyệt dùng độ sáng để luận.';
    // OD-CALC-LH-01 (issue #236) changed only the Lưu Hà lookup and the stem guard. Reverting exactly those
    // edits must give back the earlier whole-file pin, so no brightness byte changed with them.
    const luuHaEdits = [
        ['import { DEFAULT_SCHOOL, LUU_HA_TABLES, resolveSchool }', 'import { DEFAULT_SCHOOL, resolveSchool }'],
        ["\n    // Stem-based placements (Lưu Hà among them) need a valid birth-year stem; never guess one.\n    if (!Number.isInteger(canYearIndex) || canYearIndex < 0 || canYearIndex > 9) throw new RangeError('calculateTuVi needs a birth-year stem index 0..9');", ''],
        ['    // Lưu Hà: tra theo can năm sinh trong bảng của hồ sơ (mặc định Tân Biên §8.31, OD-CALC-LH-01).\n    addBad(LUU_HA_TABLES[school.luuHaTable][canYearIndex], "Lưu Hà");',
            '    const lHMap = { 0: 10, 1: 11, 2: 8, 3: 9, 4: 6, 5: 7, 6: 4, 7: 5, 8: 12, 9: 3 };\n    addBad(lHMap[canYearIndex], "Lưu Hà");'],
        ['schoolId: school.id,\n        // Calculation-convention identity: a chart states which Lưu Hà table placed the star.\n        luuHaTable: school.luuHaTable\n', 'schoolId: school.id\n']
    ];
    let engineLf = readFileSync(path.join(backend, 'src/engine/tuviRules.mjs'), 'utf8').replace(/\r/g, '');
    for (const [current, previous] of luuHaEdits) {
        assert.equal(engineLf.split(current).length - 1, 1, 'exactly one OD-CALC-LH-01 edit');
        engineLf = engineLf.replace(current, () => previous);
    }
    assert.equal(createHash('sha256').update(engineLf).digest('hex'), 'd9f2fbcd3a3877eccfe10ce83485d9c50d1ab63b1bfdab93da4a6f6876c8b343', 'only the OD-CALC-LH-01 edits changed');
    assert.equal(engineLf.split(correctedComment).length - 1, 1, 'exactly the approved comment exists');
    assert.equal(createHash('sha256').update(engineLf.replace(correctedComment, oldComment)).digest('hex'),
        '99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1', 'all bytes outside the approved comment remain identical');
    // Import-graph reachability from the server entry. The generator and the profile data are never reachable. Since the
    // gateway amendment of 2026-11-05 (INTERPRETATION_F_PUBLIC_GATEWAY.md, "Served under an owner-adopted decision") the
    // profiles module is reachable through exactly one path: the domain-contract batch's D-1 hook (domainContracts/
    // d1Brightness.js), which is built only when D-1 is an active owner decision. The published capability carries no
    // D-1 decision (v3DomainServed.integration.test.mjs pins it to exactly MDC-D8A/1#D8A-SOLO), so the code stays inert.
    const reached = reachableFiles(path.join(backend, 'server.js'));
    assert.ok(reached.size > 20 && [...reached].some((f) => f.endsWith(path.join('src', 'app.js'))) && [...reached].some((f) => f.endsWith('tuviRules.mjs')), 'the walk sees the real server graph');
    const D1 = path.join(backend, 'src', 'knowledge', 'semantics', 'domainContracts', 'd1Brightness.js');
    const PROFILES = path.join(backend, 'src', 'knowledge', 'semantics', 'brightnessProfiles.js');
    for (const f of reached) {
        assert.ok(!/buildBrightnessProfiles/.test(f), `${f} is reachable from server.js`);
        assert.ok(!f.includes(`${path.sep}brightness-profiles${path.sep}`), `${f} is reachable from server.js`);
        if (/brightnessProfiles/.test(f)) assert.equal(f, PROFILES, `${f} is reachable from server.js`);
    }
    const importers = [...reached].filter((f) => /\.(?:m?js)$/.test(f) && f !== PROFILES && /brightnessProfiles\.js['"]/.test(readFileSync(f, 'utf8')));
    if (reached.has(PROFILES)) assert.ok(importers.includes(D1), 'the profiles module is reached through the D-1 hook');
    assert.ok(!readFileSync(path.join(backend, 'src', 'engine', 'tuviRules.mjs'), 'utf8').split(String.fromCharCode(10)).some((line) => /^\s*import.*brightnessProfiles/.test(line)), 'the chart engine never imports the profiles');
});

// Static + literal dynamic imports of relative specifiers, followed transitively.
function reachableFiles(entry) {
    const seen = new Set();
    const stack = [entry];
    const spec = /(?:\bimport|\bexport)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
    while (stack.length) {
        const file = stack.pop();
        if (seen.has(file)) continue;
        seen.add(file);
        if (!/\.(m?js)$/.test(file)) continue;
        const text = readFileSync(file, 'utf8');
        for (const m of text.matchAll(spec)) {
            const s = m[1] ?? m[2] ?? m[3];
            if (!s.startsWith('.')) continue;
            const base = path.resolve(path.dirname(file), s);
            const hit = [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js')].find((c) => { try { return statSync(c).isFile(); } catch { return false; } });
            if (hit) stack.push(hit);
        }
    }
    return seen;
}

test('literal grade samples per profile catch a generator transcription error', () => {
    // Literal values typed from the sources, not computed from the generator:
    // RT from starStatus.json; W2 and WQC from BRIGHTNESS_SOURCE_MATRIX.json (W2 and WQC columns).
    const rt = [['tu_vi', 1, 'B'], ['tu_vi', 2, 'Đ'], ['tu_vi', 3, 'M'], ['tu_vi', 5, 'V'], ['thien_co', 3, 'H'], ['thien_co', 4, 'M'], ['thai_duong', 1, 'H'], ['thai_duong', 6, 'M'], ['vu_khuc', 2, 'M'], ['vu_khuc', 6, 'H']];
    for (const [s, b, g] of rt) assert.equal(profiles['rt-engine-convention'].cells[s][b].grade, g, `rt ${s}@${b}`);
    // [starId, branch, printed label, folded grade or null, overlay]
    const w2 = [
        ['tu_vi', 3, '旺地', '旺'], ['tu_vi', 7, '入廟', '廟'], ['tu_vi', 5, '得地', null, ['閑']], ['thien_co', 4, '旺地', '旺'], ['thai_duong', 5, '旺', null],
        ['thai_duong', 1, '陷', null], ['vu_khuc', 2, '入廟', '廟'], ['liem_trinh', 1, '和平', '平和'], ['cu_mon', 1, '旺地', '旺'], ['pha_quan', 2, '旺地', '旺'],
        ['thai_am', 10, '入廟', '廟'], ['thien_luong', 1, '入廟', '廟'], ['that_sat', 6, '和平', '平和']
    ];
    for (const [s, b, raw, folded, overlay] of w2) {
        const c = profiles['w2-iztro-juan2'].cells[s][b];
        assert.deepEqual([c.status, c.grade, c.rawLabel, c.foldedGrade ?? null, c.overlay], ['DOCUMENTED', raw, raw, folded, overlay], `w2 ${s}@${b}`);
    }
    assert.deepEqual(profiles['w2-iztro-juan2'].cells.tu_vi[1], { grade: null, status: 'UNRESOLVED', reason: 'UNMARKED_IN_SOURCE', overlay: ['閑'] });
    // [starId, branch, grade, printed label, status]; the Sun and Moon rows are inferred (INF-WQC-01)
    const wqc = [
        ['tu_vi', 3, '旺', '旺', 'DOCUMENTED'], ['tu_vi', 7, '廟', '庙', 'DOCUMENTED'], ['tu_vi', 5, '得地', '得地', 'DOCUMENTED'], ['thien_co', 4, '旺', '旺', 'DOCUMENTED'],
        ['liem_trinh', 1, '平和', '平和', 'DOCUMENTED'], ['that_sat', 6, '平和', '平和', 'DOCUMENTED'], ['thien_luong', 1, '廟', '庙', 'DOCUMENTED'], ['pha_quan', 2, '旺', '旺', 'DOCUMENTED'],
        ['thai_duong', 1, '落陷', '落陷', 'INFERRED'], ['thai_duong', 5, '旺', '旺', 'INFERRED'], ['thai_am', 10, '旺', '旺', 'INFERRED']
    ];
    for (const [s, b, grade, raw, status] of wqc) {
        const c = profiles['wqc-qing-ws2'].cells[s][b];
        assert.deepEqual([c.status, c.grade, c.rawLabel], [status, grade, raw], `wqc ${s}@${b}`);
    }
});

test('forged or hand-built chart facts never MATCH', () => {
    const P = approve(profiles['rt-engine-convention']);
    const resolve = brightnessResolver('rt-engine-convention', { profiles: { 'rt-engine-convention': P } });
    const res = run(CHARTS[0]);
    const real = adaptChartFacts({ tuviInfo: res });
    // a major star in the chart and its grade in the (synthetically approved) convention
    const star = real.palaces.flatMap((p) => p.starIds.filter((s) => MAJORS.some(([id]) => id === s)).map((s) => [s, p.branchId]))[0];
    const trueGrade = P.cells[star[0]][star[1]].grade;
    const leaf = { op: 'brightness_in', star: star[0], grades: [trueGrade] };
    assert.equal(resolve(leaf, real), 'MATCH');
    const forgedShapes = [
        JSON.parse(JSON.stringify(real)), // deserialized copy of a genuine snapshot
        { ...real }, // spread copy
        { formatVersion: 'b3.chart-facts/1', ok: true, reasonCodes: [], palaces: real.palaces.map((p) => ({ ...p })) },
        Object.freeze({ ok: true, palaces: Object.freeze([Object.freeze({ functionId: 'menh', branchId: star[1], starIds: Object.freeze([star[0]]) })]) }),
        { ok: true, palaces: [{ functionId: 'menh', branchId: star[1], starIds: [star[0]] }] }
    ];
    for (const forged of forgedShapes) {
        assert.equal(resolve(leaf, forged), 'UNRESOLVED');
        assert.deepEqual(evaluateBrightnessLeaf('rt-engine-convention', leaf, forged, { profiles: { 'rt-engine-convention': P } }).reasons, ['INSUFFICIENT_FACTS']);
        // and a forged snapshot cannot produce NO_MATCH either: it is not evidence in either direction
        assert.equal(resolve({ ...leaf, grades: ['zz'] }, forged), 'UNRESOLVED');
    }
    assert.equal(resolve(leaf, adaptChartFacts({})), 'UNRESOLVED');
});

test('caller-supplied profiles are checked at lookup time; leaf keys and branch text are exact', () => {
    const w2 = approve(profiles['w2-iztro-juan2'], [FOLD]);
    const q = { profileId: 'w2-iztro-juan2', starId: PLAIN.s, branch: PLAIN.b };
    const look = (p) => lookupBrightness(q, { profiles: { 'w2-iztro-juan2': p } });
    assert.equal(look(w2).status, 'DOCUMENTED');
    // approved without the full approval object
    for (const mut of [(p) => { p.approval = { status: 'approved', ref: 'x' }; }, (p) => { delete p.approval; }, (p) => { p.approval = null; },
        (p) => { p.approval.reviewers = ['one']; }, (p) => { p.approval.decisionRef = 'Q-BR-1'; }, (p) => { delete p.approval.contentSha256; }]) {
        const p = clone(w2); mut(p);
        const r = look(p);
        assert.deepEqual([r.status, r.grade, r.reasons], ['UNRESOLVED', null, ['PROFILE_INVALID']]);
    }
    // missing structure: no TypeError, UNRESOLVED
    for (const mut of [(p) => { delete p.cells[PLAIN.s][PLAIN.b]; }, (p) => { p.cells[PLAIN.s][PLAIN.b] = null; }, (p) => { p.cells[PLAIN.s][PLAIN.b] = { grade: 'x' }; },
        (p) => { p.cells[PLAIN.s] = null; }, (p) => { delete p.source; }, (p) => { p.cells = null; }, (p) => { p.kind = 'X'; },
        (p) => { delete p.cells[FOLDED.s][FOLDED.b].inferenceIds; }]) {
        const p = clone(w2); mut(p);
        const r = lookupBrightness(q.starId === FOLDED.s ? { ...q, branch: FOLDED.b } : q, { profiles: { 'w2-iztro-juan2': p } });
        assert.equal(r.status, 'UNRESOLVED');
        assert.equal(r.grade, null);
    }
    assert.equal(lookupBrightness({ ...q, starId: FOLDED.s, branch: FOLDED.b }, { profiles: { 'w2-iztro-juan2': (() => { const p = clone(w2); delete p.cells[FOLDED.s][FOLDED.b].inferenceIds; return p; })() } }).status, 'UNRESOLVED');
    assert.equal(lookupBrightness(q, { profiles: { 'w2-iztro-juan2': 'not a profile' } }).status, 'UNRESOLVED');
    assert.equal(lookupBrightness(q, { profiles: [null, 1, w2] }).status, 'DOCUMENTED');
    // branch: integer 1..12 or its canonical decimal text only
    for (const branch of ['01', '1.0', ' 1', '1 ', '+1', '0x1', '013', '00', '1e0', [1], true]) assert.deepEqual(lookupBrightness({ ...q, branch }, { profiles: { 'w2-iztro-juan2': w2 } }).reasons, ['INVALID_BRANCH'], String(branch));
    assert.equal(lookupBrightness({ ...q, branch: String(PLAIN.b) }, { profiles: { 'w2-iztro-juan2': w2 } }).status, 'DOCUMENTED');
    // leaf: exact keys
    const facts = adaptChartFacts({ tuviInfo: run(CHARTS[0]) });
    const A = { profiles: { 'rt-engine-convention': approve(profiles['rt-engine-convention']) } };
    const resolve = brightnessResolver('rt-engine-convention', A);
    const star = facts.palaces.flatMap((p) => p.starIds.filter((s) => MAJORS.some(([id]) => id === s)).map((s) => [s, p]))[0];
    const grade = A.profiles['rt-engine-convention'].cells[star[0]][star[1].branchId].grade;
    const leaf = { op: 'brightness_in', star: star[0], grades: [grade] };
    assert.equal(resolve(leaf, facts), 'MATCH');
    assert.equal(resolve({ ...leaf, target: star[1].functionId }, facts), 'MATCH');
    for (const bad of [{ ...leaf, extra: 1 }, { ...leaf, expected: W2_EXPECTED }, { ...leaf, target: undefined }, { ...leaf, target: '' }, { op: leaf.op, star: leaf.star }, { ...leaf, grades: [''] },
        { ...leaf, branch: 1 }, Object.assign(Object.create({ star: star[0] }), { op: leaf.op, grades: [grade], x: 1 })]) {
        assert.equal(resolve(bad, facts), 'UNRESOLVED', JSON.stringify(bad));
    }
});

test('describeBrightnessCell reports the cell class without serving a grade, approved or not', () => {
    const w2 = 'w2-iztro-juan2';
    // The Liêm Trinh / Thiên Tướng co-host seats (Tí 1, Ngọ 7) are folded long-form labels in W2.
    for (const starId of ['liem_trinh', 'thien_tuong']) for (const branch of [1, 7]) {
        assert.deepEqual(describeBrightnessCell({ profileId: w2, starId, branch }, { profiles }),
            { starId, branch, status: 'DOCUMENTED', folded: true, inferenceIds: [FOLD], gapReason: null });
    }
    assert.deepEqual(describeBrightnessCell({ profileId: w2, starId: PLAIN.s, branch: PLAIN.b }, { profiles }),
        { starId: PLAIN.s, branch: PLAIN.b, status: 'DOCUMENTED', folded: false, inferenceIds: [], gapReason: null });
    const gap = w2Cells.find((x) => x.c.status === 'UNRESOLVED');
    assert.deepEqual(describeBrightnessCell({ profileId: w2, starId: gap.s, branch: String(gap.b) }, { profiles }),
        { starId: gap.s, branch: gap.b, status: 'UNRESOLVED', folded: false, inferenceIds: [], gapReason: gap.c.reason });
    const sun = describeBrightnessCell({ profileId: 'wqc-qing-ws2', starId: 'thai_duong', branch: 1 }, { profiles });
    assert.equal(sun.status, 'INFERRED');
    assert.equal(describeBrightnessCell({ profileId: 'rt-engine-convention', starId: 'tu_vi', branch: 1 }, { profiles }).status, 'ENGINE_CONVENTION');
    // Approval does not change the description; no grade is ever returned.
    const approvedW2 = { [w2]: approve(profiles[w2], [FOLD]) };
    assert.deepEqual(describeBrightnessCell({ profileId: w2, starId: 'liem_trinh', branch: 1 }, { profiles: approvedW2 }),
        describeBrightnessCell({ profileId: w2, starId: 'liem_trinh', branch: 1 }, { profiles }));
    assert.equal(Object.hasOwn(sun, 'grade'), false);
    for (const bad of [{ profileId: 'nope', starId: 'tu_vi', branch: 1 }, { profileId: w2, starId: 'nope', branch: 1 },
        { profileId: w2, starId: 'tu_vi', branch: 0 }, { profileId: w2, starId: 'tu_vi', branch: '01' }]) {
        assert.equal(describeBrightnessCell(bad, { profiles }), null, JSON.stringify(bad));
    }
    assert.equal(describeBrightnessCell({ profileId: w2, starId: 'tu_vi', branch: 1 }, { profiles: { [w2]: { profileId: w2 } } }), null);
    assert.equal(describeBrightnessCell(), null);
});
