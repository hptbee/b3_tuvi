import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import shipped from '../src/knowledge/tuHoa/profiles.v1.json' with { type: 'json' };
import * as mod from '../src/knowledge/tuHoa/tuHoaProfiles.js';

const {
    TU_HOA_PROFILE_IDS, DEFAULT_CHART_CASTING_PROFILE_ID, validateTuHoaProfileSet, getTuHoaProfile, tuHoaRow, tuHoaCarrier,
    tuHoaConventionIdentity, placeTuHoa, tuHoaCarriersAcrossProfiles, verifyRuntimeEngineProfile
} = mod;
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replaceAll('\r\n', '\n');
const IDS = ['quanshu-ming-w1-ai', 'quanshu-qing-ws2', 't1-tan-bien-8-23', 'iztro-nanpai-2f00e2ab', 'RUNTIME_ENGINE'];

test('T-01 shipped set validates', () => {
    assert.deepEqual(validateTuHoaProfileSet(shipped), { ok: true, errors: [] });
    assert.deepEqual([...TU_HOA_PROFILE_IDS], IDS);
    assert.equal(DEFAULT_CHART_CASTING_PROFILE_ID, 'RUNTIME_ENGINE');
});

test('T-02 each validator rule rejects exactly its violation', () => {
    const cases = [
        ['TOP_KEYS', (d) => { d.extra = 1; }],
        ['SCHEMA', (d) => { d.schema = 'x'; }],
        ['STEMS', (d) => { d.stems = [d.stems[1], d.stems[0], ...d.stems.slice(2)]; }],
        ['PROFILE_KEYS', (d) => { delete d.profiles[1].trace; }],
        ['VERSION', (d) => { d.profiles[1].version = 0; }],
        ['ROWS', (d) => { d.profiles[1].rows['Giáp'] = d.profiles[1].rows['Giáp'].slice(0, 3); }],
        ['CARRIER', (d) => { d.profiles[1].rows['Giáp'][3] = 'hoa_ky'; }],
        ['CARRIER', (d) => { d.profiles[1].rows['Giáp'][3] = 'not_a_star'; }],
        ['ROW_DISTINCT', (d) => { d.profiles[1].rows['Giáp'][1] = d.profiles[1].rows['Giáp'][0]; }],
        ['CONTENT_HASH', (d) => { d.profiles[1].rows['Nhâm'][2] = 'ta_phu'; }],
        ['DEFAULT', (d) => { d.profiles[1].status = 'DEFAULT_CHART_CASTING_UNCHANGED'; }],
        ['DUPLICATE_ID', (d) => { d.profiles[1].profileId = d.profiles[0].profileId; }],
        ['SOURCE', (d) => { d.profiles[1].sourceId = null; }],
        ['SLOTS', (d) => { d.slots = d.slots.slice().reverse(); }],
        ['STATUS', (d) => { d.status = 'WIRED'; }],
        ['PROFILE_ID', (d) => { d.profiles[1].profileId = ' bad id'; }],
        ['PROFILE_STATUS', (d) => { d.profiles[1].status = 'ADOPTED'; }],
        ['TRACE', (d) => { d.profiles[1].trace.rowLines['Giáp'].line = 0; }],
        ['FLAGS', (d) => { d.profiles[1].flags = ['']; }],
        ['DUPLICATE_CONTENT', (d) => { d.profiles[1].rows = structuredClone(d.profiles[0].rows); d.profiles[1].contentSha256 = d.profiles[0].contentSha256; }]
    ];
    for (const [code, mutate] of cases) {
        const d = structuredClone(shipped);
        mutate(d);
        const r = validateTuHoaProfileSet(d);
        assert.equal(r.ok, false, code);
        assert.ok(r.errors.some((e) => e.startsWith(code)), `${code} missing in ${JSON.stringify(r.errors)}`);
    }
    for (const bad of [null, undefined, 3, 'x', [], {}]) assert.equal(validateTuHoaProfileSet(bad).ok, false);
});

test('T-03 getTuHoaProfile rejects unknown, wrong-case and alias ids', () => {
    for (const bad of [undefined, null, '', 'runtime_engine', ' RUNTIME_ENGINE', 'quanshu', 42, {}, 'iztro']) {
        assert.throws(() => getTuHoaProfile(bad), RangeError, String(bad));
    }
    for (const id of IDS) assert.equal(getTuHoaProfile(id).profileId, id);
});

test('T-04 stem and slot rejection', () => {
    for (const s of [-1, 10, 1.5, NaN, '6', null]) {
        assert.throws(() => tuHoaRow('RUNTIME_ENGINE', s), RangeError);
        assert.throws(() => tuHoaCarrier('RUNTIME_ENGINE', s, 'hoa_loc'), RangeError);
    }
    for (const sl of ['loc', 'Hóa Lộc', undefined, 3]) assert.throws(() => tuHoaCarrier('RUNTIME_ENGINE', 0, sl), RangeError);
});

test('T-05 determinism and immutability', () => {
    const p = getTuHoaProfile('quanshu-ming-w1-ai');
    for (let i = 0; i < 1000; i++) assert.equal(getTuHoaProfile('quanshu-ming-w1-ai'), p);
    assert.ok(Object.isFrozen(p) && Object.isFrozen(p.rows) && Object.isFrozen(p.rows['Giáp']) && Object.isFrozen(p.trace));
    const row = tuHoaRow('quanshu-ming-w1-ai', 6);
    assert.ok(Object.isFrozen(row));
    for (const e of row) assert.ok(Object.isFrozen(e));
    assert.throws(() => { 'use strict'; row[0].starId = 'x'; }, TypeError);
    assert.throws(() => { 'use strict'; p.rows['Giáp'][0] = 'x'; }, TypeError);
});

test('T-06 no contamination API', () => {
    assert.deepEqual(Object.keys(mod).sort(), [
        'DEFAULT_CHART_CASTING_PROFILE_ID', 'TU_HOA_PROFILE_IDS', 'TU_HOA_SLOTS', 'TU_HOA_STEMS', 'getTuHoaProfile', 'placeTuHoa',
        'tuHoaCarrier', 'tuHoaCarriersAcrossProfiles', 'tuHoaConventionIdentity', 'tuHoaRow', 'validateTuHoaProfileSet', 'verifyRuntimeEngineProfile'
    ].sort());
    assert.equal(tuHoaRow('quanshu-ming-w1-ai', 8)[2].starId, 'thien_phu');
    assert.equal(tuHoaRow('RUNTIME_ENGINE', 8)[2].starId, 'ta_phu');
    assert.equal(tuHoaRow('quanshu-ming-w1-ai', 8)[2].starId, 'thien_phu');
});

test('T-07 convention identity', () => {
    const packet = JSON.parse(read('docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json'));
    for (const [i, id] of IDS.entries()) {
        const ident = tuHoaConventionIdentity(id);
        assert.deepEqual(Object.keys(ident).sort(), ['contentSha256', 'profileId', 'sourceId', 'status', 'version', 'witness']);
        assert.equal(packet.profiles[i].profileId, id);
        assert.equal(ident.contentSha256, packet.profiles[i].contentSha256);
        assert.ok(Object.isFrozen(ident));
    }
});

test('T-08 tuHoaCarriersAcrossProfiles', () => {
    for (const bad of [undefined, [], ['RUNTIME_ENGINE', 'RUNTIME_ENGINE'], ['nope']]) {
        assert.throws(() => tuHoaCarriersAcrossProfiles(0, 'hoa_ky', bad), RangeError);
    }
    const all = [...TU_HOA_PROFILE_IDS];
    let r = tuHoaCarriersAcrossProfiles(0, 'hoa_ky', all);
    assert.deepEqual([r.determinate, r.carrier], [true, 'thai_duong']);
    r = tuHoaCarriersAcrossProfiles(6, 'hoa_ky', all);
    assert.deepEqual([r.determinate, r.carrier, [...r.carriers]], [false, null, ['thien_dong', 'thien_tuong']]);
    assert.deepEqual([...tuHoaCarriersAcrossProfiles(8, 'hoa_khoa', all).carriers], ['ta_phu', 'thien_phu']);
    assert.deepEqual([...tuHoaCarriersAcrossProfiles(7, 'hoa_quyen', all).carriers], ['thai_duong', 'thien_luong']);
    r = tuHoaCarriersAcrossProfiles(6, 'hoa_ky', ['quanshu-qing-ws2', 'RUNTIME_ENGINE']);
    assert.deepEqual([r.determinate, r.carrier], [true, 'thien_dong']);
    assert.ok(Object.isFrozen(r) && Object.isFrozen(r.byProfile));
});

test('T-09 placeTuHoa', () => {
    const stars = { A: ['thai_am', 'thien_dong'], B: ['thien_tuong'] };
    const ming = placeTuHoa('quanshu-ming-w1-ai', 6, stars);
    assert.deepEqual(ming.find((x) => x.slot === 'hoa_khoa'), { slot: 'hoa_khoa', carrierStarId: 'thien_dong', palaceKey: 'A' });
    assert.deepEqual(ming.find((x) => x.slot === 'hoa_ky'), { slot: 'hoa_ky', carrierStarId: 'thien_tuong', palaceKey: 'B' });
    const rt = placeTuHoa('RUNTIME_ENGINE', 6, new Map(Object.entries(stars)));
    assert.equal(rt.find((x) => x.slot === 'hoa_khoa').palaceKey, 'A');
    assert.equal(rt.find((x) => x.slot === 'hoa_ky').palaceKey, 'A');
    assert.equal(rt.length, 4);
    assert.ok(Object.isFrozen(rt));
    const absent = placeTuHoa('RUNTIME_ENGINE', 6, { A: ['thai_am'] });
    assert.equal(absent.find((x) => x.slot === 'hoa_ky').palaceKey, null);
    assert.throws(() => placeTuHoa('RUNTIME_ENGINE', 6, { A: ['thien_dong'], B: ['thien_dong'] }), /Carrier in more than one palace: thien_dong/);
});

test('T-10 runtime engine profile matches tuHoaMap', () => {
    assert.deepEqual(verifyRuntimeEngineProfile(), { ok: true, mismatches: [] });
});

test('T-11 sources exist', () => {
    const ids = new Set(JSON.parse(read('docs/knowledge/sources.json')).sources.map((s) => s.sourceId));
    for (const p of shipped.profiles) if (p.sourceId !== null) assert.ok(ids.has(p.sourceId), p.sourceId);
});

test('T-12 module is not wired into src or scripts', () => {
    const roots = [path.join(ROOT, 'backend/src'), path.join(ROOT, 'backend/scripts')];
    const offenders = [];
    const walk = (d) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
            const p = path.join(d, e.name);
            if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p); continue; }
            if (!/\.(?:js|mjs)$/.test(e.name)) continue;
            if (p.replaceAll('\\', '/').includes('/backend/src/knowledge/tuHoa/')) continue;
            // The authority-gated M3 domain-contract runtime is the one reviewed consumer of the profiles (MDC-D3/1 L-10).
            if (p.replaceAll('\\', '/').includes('/backend/src/knowledge/semantics/domainContracts/')) continue;
            // The isolated That Sat 19 successor seam (PR #935) uses tuHoaCarrier without activating public routes.
            if (p.replaceAll('\\', '/').includes('wave2ThatSat19IsolatedSuccessor.js')) continue;
            // Shared W1 formation AST catalog reads only TU_HOA_SLOTS constants (no RUNTIME_ENGINE casting mutation).
            if (p.replaceAll('\\', '/').endsWith('/backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js')) {
                const src = fs.readFileSync(p, 'utf8');
                assert.equal(src.includes('RUNTIME_ENGINE'), false, 'catalogW1Ext.js must not reference RUNTIME_ENGINE');
                assert.equal(src.includes('tuHoaCarrier'), false, 'catalogW1Ext.js must not import tuHoaCarrier');
                assert.equal(src.includes('TU_HOA_PROFILE_IDS'), false, 'catalogW1Ext.js must not import TU_HOA_PROFILE_IDS');
                continue;
            }
            // Authority-gated shared Tu Hoa / Phi Tinh structural runtime (MDC-D3-TUHOA/1) reads pinned profile helpers without activating public routes.
            if (p.replaceAll('\\', '/').endsWith('/backend/src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js')) {
                const src = fs.readFileSync(p, 'utf8');
                assert.equal(src.includes('MDC-D3-TUHOA/1#OD-D3-TUHOA-AB'), true, 'sharedTuHoaPhiTinhRuntime.js must remain gated behind MDC-D3-TUHOA/1');
                assert.equal(
                    src.includes('DK.OD_D3_TUHOA_AB') && src.includes('inspectAuthority') && src.includes('activeDecisions'),
                    true,
                    'sharedTuHoaPhiTinhRuntime.js must enforce authority gate via DK.OD_D3_TUHOA_AB, inspectAuthority, and activeDecisions',
                );
                continue;
            }
            // Authority-gated M3/P2 batch evaluator uses TU_HOA_SLOTS / tuHoaCarrier solely inside evalD3Profiles under MDC-D3/1#L-10.
            if (p.replaceAll('\\', '/').endsWith('/backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js')) {
                const src = fs.readFileSync(p, 'utf8');
                assert.match(src, /import \{ TU_HOA_SLOTS, tuHoaCarrier \} from '\.\.\/\.\.\/tuHoa\/tuHoaProfiles\.js';/);
                assert.equal(src.includes('getTuHoaProfile'), false, 'domainContractBatch.js must not import getTuHoaProfile');
                assert.equal(src.includes('placeTuHoa'), false, 'domainContractBatch.js must not import placeTuHoa');
                assert.equal(src.includes('TU_HOA_PROFILE_IDS'), false, 'domainContractBatch.js must not reference TU_HOA_PROFILE_IDS');
                assert.equal(
                    src.includes('DK.L10') && src.includes('D3_PROFILE_ORDER'),
                    true,
                    'domainContractBatch.js must gate D3 profile memoization behind DK.L10 and D3_PROFILE_ORDER',
                );
                continue;
            }
            const t = fs.readFileSync(p, 'utf8');
            if (t.includes('knowledge/tuHoa/') || t.includes('tuHoaProfiles')) offenders.push(p);
        }
    };
    roots.forEach(walk);
    assert.deepEqual(offenders, []);
});

const rehash = (rows) => createHash('sha256').update(JSON.stringify(shipped.stems.map((st) => [st, rows[st]]))).digest('hex');
const errorsOf = (mutate) => { const d = structuredClone(shipped); mutate(d); const r = validateTuHoaProfileSet(d); assert.equal(r.ok, false); return r.errors; };
const hasCode = (errors, code) => assert.ok(errors.some((e) => e.startsWith(code)), `${code} missing in ${JSON.stringify(errors)}`);

test('T-13 hybrid or edited rows with a recomputed hash are rejected by the pinned packet hash', () => {
    // Ming rows with the Qing/T1-style Nhâm Khoa swapped in, hash recomputed to match: self-consistent but not a packet profile.
    let e = errorsOf((d) => {
        const p = d.profiles[0];
        p.rows['Nhâm'][2] = 'ta_phu';
        p.contentSha256 = rehash(p.rows);
    });
    hasCode(e, 'PINNED_HASH');
    assert.ok(!e.some((x) => x.startsWith('CONTENT_HASH')), 'recomputed hash is self-consistent');
    // RUNTIME_ENGINE edited with a recomputed hash: pinned hash and engine parity both reject it.
    e = errorsOf((d) => {
        const p = d.profiles[4];
        p.rows['Canh'][3] = 'thien_tuong';
        p.contentSha256 = rehash(p.rows);
    });
    hasCode(e, 'PINNED_HASH');
    hasCode(e, 'RUNTIME_PARITY');
    // A research profile edited to equal the default is still not its own pinned profile.
    hasCode(errorsOf((d) => { d.profiles[1].rows = structuredClone(d.profiles[4].rows); d.profiles[1].contentSha256 = d.profiles[4].contentSha256; }), 'PINNED_HASH');
});

test('T-14 identity, enum, shape and path rules', () => {
    hasCode(errorsOf((d) => { d.profiles[1].profileId = 'QUANSHU-MING-W1-AI'; }), 'DUPLICATE_ID');
    hasCode(errorsOf((d) => { d.defaultChartCastingProfileId = 'iztro-nanpai-2f00e2ab'; d.profiles[3].status = 'DEFAULT_CHART_CASTING_UNCHANGED'; d.profiles[4].status = 'RESEARCH_PROFILE_NOT_ADOPTED'; }), 'DEFAULT_ID');
    hasCode(errorsOf((d) => { d.profiles[1].witness = 'MADE_UP'; }), 'WITNESS');
    hasCode(errorsOf((d) => { d.profiles[1].sourceClass = 'PEER_REVIEWED'; }), 'SOURCE_CLASS');
    hasCode(errorsOf((d) => { d.authority = 'adopted'; }), 'AUTHORITY');
    hasCode(errorsOf((d) => { d.evidencePacket.path = 'docs/other.json'; }), 'EVIDENCE_PACKET');
    hasCode(errorsOf((d) => { d.evidencePacket.lfSha256 = 'abc'; }), 'EVIDENCE_PACKET');
    hasCode(errorsOf((d) => { delete d.profiles[1].trace.lfSha256; }), 'TRACE');
    hasCode(errorsOf((d) => { delete d.profiles[4].trace.lfSha256; }), 'TRACE');
    for (const bad of ['docs/../backend/x.txt', 'docs//x.txt', 'docs/./x.txt', 'docs\\x.txt', 'backend/x.txt']) {
        hasCode(errorsOf((d) => { d.profiles[1].trace.rowLines['Giáp'].path = bad; }), 'TRACE');
    }
    for (const bad of ['loc_ton', 'thien_khoi', 'thien_ma']) {
        hasCode(errorsOf((d) => { d.profiles[1].rows['Giáp'][3] = bad; }), 'CARRIER');
    }
});

test('T-15 placeTuHoa never returns a __proto__ palace key', () => {
    const fromJson = JSON.parse('{"__proto__":["thai_duong"],"A":["liem_trinh"]}');
    assert.throws(() => placeTuHoa('RUNTIME_ENGINE', 0, fromJson), RangeError);
    assert.throws(() => placeTuHoa('RUNTIME_ENGINE', 0, new Map([['__proto__', ['thai_duong']]])), RangeError);
    assert.equal(placeTuHoa('RUNTIME_ENGINE', 0, { constructor: ['thai_duong'] }).find((x) => x.slot === 'hoa_ky').palaceKey, 'constructor');
});
