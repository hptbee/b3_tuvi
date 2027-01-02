// Regression parity, fail-closed domain capability, frontend DTO normalization, and boot/chart latency check
// for PR #2 (call-local readV3Inputs/deriveV3Packet deduplication + component-scoped evaluateP2CrossWaveCells).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { CROSS_WAVE_LIMITS, evaluateP2CrossWave, evaluateP2CrossWaveCells } from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import { loadPublishedP2Palaces } from '../src/knowledge/semantics/interpretationV3/p2Palaces.js';
import { loadP2Wave1 } from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import { loadP2Wave2 } from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import { prepareV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculationIdentityFromProducer } from '../src/engine/calculationIdentity.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { releasedChartReadings } from '../src/knowledge/v3Release/v3ChartReadings.js';
import { FORMATION_LIFECYCLE_METADATA_23, FORMATION_LIFECYCLE_METADATA_W1_7 } from '../src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';
import { normalizeChartReadings } from '../../frontend/src/tuvi/chartReadings.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const artifact = JSON.parse(fs.readFileSync(root + 'backend/src/knowledge/v3Release/v3-release.v1.json', 'utf8'));
const released = artifact.candidates.filter((c) => c.publication === 'released');

test('component-scoped evaluateP2CrossWaveCells matches full evaluateP2CrossWave and preserves fail-closed capability checks', () => {
    const loaded = loadPublishedP2Palaces(root, { unitSuccessors: true });
    const inputs = [
        { day: 3, month: 3, year: 1982, hour: 0, gender: -1, name: '' },
        { day: 21, month: 5, year: 1980, hour: 4, gender: -1, name: '' },
        { day: 15, month: 4, year: 1985, hour: 6, gender: 1, name: '' },
    ];
    for (const input of inputs) {
        const cast = normalizedChartCastOf(input);
        const prepared = prepareV3Chart(cast.chart, {
            engineVersion: 'b3-normalized-natal-v1',
            schoolId: DEFAULT_SCHOOL.id,
            calendarConvention: 'b3-vietnamese-utc7/v1',
            brightnessProfile: null,
            tuHoaTable: 'RUNTIME_ENGINE',
            chuMenhBy: DEFAULT_SCHOOL.chuMenhBy,
            hourBranch: hourBranchIndex(input.hour),
            ...calculationIdentityFromProducer(cast.calculationIdentity),
        });
        const full = evaluateP2CrossWave([loaded.registry], prepared.handle);
        assert.equal(full.valid, true);
        const targetCells = [
            { starId: 'thai_am', palaceId: 'huynh_de' },
            { starId: 'thien_luong', palaceId: 'phu_mau' },
            { starId: 'thien_luong', palaceId: 'phuc_duc' }, // unmapped cell inside palace registry
        ];
        const scoped = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, targetCells, { calendarCertainty: 'COMPUTED' });
        assert.equal(scoped.valid, true);
        for (const cell of scoped.cells) {
            for (const u of cell.units) {
                const f = full.units[u.unitId];
                assert.ok(f, `${u.unitId} present in full run`);
                assert.equal(u.applicability.result, f.result, `${u.unitId} result parity`);
                assert.equal(u.applicability.intrinsicResult, f.intrinsicResult, `${u.unitId} intrinsic parity`);
                assert.deepEqual(
                    u.applicability.peers.map((p) => [p.unitId, p.result]),
                    f.peers.map((p) => [p.unitId, p.result]),
                    `${u.unitId} peer parity`,
                );
            }
        }
        // Fail closed on simulated or forged capability even when every requested cell is unmapped in the registry.
        const unmapped = [{ starId: 'thien_luong', palaceId: 'phuc_duc' }];
        const sim = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, unmapped, {
            calendarCertainty: 'COMPUTED',
            capability: createSimulatedAdoption(),
        });
        assert.equal(sim.valid, false);
        assert.equal(sim.state, 'not_evaluable');
        const forged = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, unmapped, {
            calendarCertainty: 'COMPUTED',
            capability: { adopted: true, decisions: ['MDC-P2BR/1#P2-BR'] },
        });
        assert.equal(forged.valid, false);
        assert.equal(forged.state, 'not_evaluable');
        // Active capability on unmapped cell stays valid with empty units.
        const cap = loadPublishedDomainAuthority(root);
        const liveUnmapped = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, unmapped, {
            calendarCertainty: 'COMPUTED',
            capability: cap,
        });
        assert.equal(liveUnmapped.valid, true);
        assert.deepEqual(liveUnmapped.cells[0].units, []);

        // Palace-family unitIds scoping: matches unfiltered run (both default and with capability) while leaving sibling cells/units unevaluated.
        const defaultScoped = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, targetCells, {
            calendarCertainty: 'COMPUTED',
            unitIds: ['P2:thai_am:huynh_de:1'],
        });
        assert.equal(defaultScoped.valid, true);
        assert.equal(
            defaultScoped.cells[0].units.find((u) => u.unitId === 'P2:thai_am:huynh_de:1').applicability.result,
            full.units['P2:thai_am:huynh_de:1'].result,
        );
        const capAll = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, targetCells, {
            calendarCertainty: 'COMPUTED',
            capability: cap,
        });
        const palaceScoped = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, targetCells, {
            calendarCertainty: 'COMPUTED',
            capability: cap,
            unitIds: ['P2:thai_am:huynh_de:1'],
        });
        assert.equal(palaceScoped.valid, true);
        const huynhDeThaiAm = palaceScoped.cells[0].units.find((u) => u.unitId === 'P2:thai_am:huynh_de:1');
        assert.deepEqual(
            huynhDeThaiAm.applicability,
            capAll.cells[0].units.find((u) => u.unitId === 'P2:thai_am:huynh_de:1').applicability,
        );
        const phuMauLuong = palaceScoped.cells[1].units.find((u) => u.unitId === 'P2:thien_luong:phu_mau:1');
        assert.equal(phuMauLuong.applicability.result, 'NOT_EVALUABLE');

        // Same-cell multi-component scoping in palace registry (thien_tuong@tai_bach has :2 and :3 in separate components).
        const taiBachCell = [{ starId: 'thien_tuong', palaceId: 'tai_bach' }];
        const taiBachAll = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, taiBachCell, {
            calendarCertainty: 'COMPUTED',
            capability: cap,
        });
        const taiBachScoped = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, taiBachCell, {
            calendarCertainty: 'COMPUTED',
            capability: cap,
            unitIds: ['P2:thien_tuong:tai_bach:2'],
        });
        assert.equal(
            taiBachScoped.cells[0].units.find((u) => u.unitId === 'P2:thien_tuong:tai_bach:2').applicability.result,
            taiBachAll.cells[0].units.find((u) => u.unitId === 'P2:thien_tuong:tai_bach:2').applicability.result,
        );
        assert.equal(
            taiBachScoped.cells[0].units.find((u) => u.unitId === 'P2:thien_tuong:tai_bach:3').applicability.result,
            'NOT_EVALUABLE',
        );

        // Fail closed on simulated or forged capability with unitIds (both mapped and unmapped / disjoint).
        for (const unitIds of [['P2:thai_am:huynh_de:1'], ['P2:unmapped:unit:1']]) {
            const simUnit = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, targetCells, {
                calendarCertainty: 'COMPUTED',
                capability: createSimulatedAdoption(),
                unitIds,
            });
            assert.equal(simUnit.valid, false);
            assert.equal(simUnit.state, 'not_evaluable');
            const forgedUnit = evaluateP2CrossWaveCells([loaded.registry], prepared.handle, targetCells, {
                calendarCertainty: 'COMPUTED',
                capability: { adopted: true, decisions: ['MDC-P2BR/1#P2-BR'] },
                unitIds,
            });
            assert.equal(forgedUnit.valid, false);
            assert.equal(forgedUnit.state, 'not_evaluable');
        }
    }

    // Malformed unitIds filters throw P2_INVALID_UNIT_FILTER; unitIds: undefined matches omitting it.
    const cast0 = normalizedChartCastOf(inputs[0]);
    const prep0 = prepareV3Chart(cast0.chart, {
        engineVersion: 'b3-normalized-natal-v1',
        schoolId: DEFAULT_SCHOOL.id,
        calendarConvention: 'b3-vietnamese-utc7/v1',
        brightnessProfile: null,
        tuHoaTable: 'RUNTIME_ENGINE',
        chuMenhBy: DEFAULT_SCHOOL.chuMenhBy,
        hourBranch: hourBranchIndex(inputs[0].hour),
        ...calculationIdentityFromProducer(cast0.calculationIdentity),
    });
    const sparse = ['P2:thai_am:huynh_de:1'];
    sparse.length = 2;
    const overLimit = Array.from({ length: CROSS_WAVE_LIMITS.units + 1 }, (_, i) => `U:${i}`);
    for (const bad of [null, 'P2:thai_am:huynh_de:1', [], sparse, [''], ['   '], [' P2:thai_am:huynh_de:1'], ['P2:thai_am:huynh_de:1 '], [123], ['a', 'a'], overLimit]) {
        assert.throws(
            () => evaluateP2CrossWaveCells([loaded.registry], prep0.handle, [{ starId: 'thai_am', palaceId: 'huynh_de' }], {
                calendarCertainty: 'COMPUTED',
                unitIds: bad,
            }),
            /P2_INVALID_UNIT_FILTER/,
        );
    }
    assert.deepEqual(
        evaluateP2CrossWaveCells([loaded.registry], prep0.handle, [{ starId: 'thai_am', palaceId: 'huynh_de' }], {
            calendarCertainty: 'COMPUTED',
            unitIds: undefined,
        }),
        evaluateP2CrossWaveCells([loaded.registry], prep0.handle, [{ starId: 'thai_am', palaceId: 'huynh_de' }], {
            calendarCertainty: 'COMPUTED',
        }),
    );
});

test('wave unitIds scoping isolates M3:menh:thai_am:02 and preserves whole Rule E peer component for M3:menh:that_sat:02 vs 03a', () => {
    const wave1 = loadP2Wave1(root);
    const wave2 = loadP2Wave2(root, wave1);
    const registries = [wave1.registry, wave2.registry];
    const cap = loadPublishedDomainAuthority(root);
    const prepareFor = (input) => {
        const cast = normalizedChartCastOf(input);
        return prepareV3Chart(cast.chart, {
            engineVersion: 'b3-normalized-natal-v1',
            schoolId: DEFAULT_SCHOOL.id,
            calendarConvention: 'b3-vietnamese-utc7/v1',
            brightnessProfile: null,
            tuHoaTable: 'RUNTIME_ENGINE',
            chuMenhBy: DEFAULT_SCHOOL.chuMenhBy,
            hourBranch: hourBranchIndex(input.hour),
            ...calculationIdentityFromProducer(cast.calculationIdentity),
        }).handle;
    };

    // 1) Isolated 1-unit component M3:menh:thai_am:02: matches full cell run while unrelated 59-unit thai_am:05a component stays unevaluated.
    const taHandle = prepareFor({ day: 10, month: 9, year: 1991, hour: 12, gender: -1, name: '' });
    const taCell = [{ palaceId: 'menh', starId: 'thai_am' }];
    const taUnfiltered = evaluateP2CrossWaveCells(registries, taHandle, taCell, { calendarCertainty: 'COMPUTED', capability: cap });
    const taScoped = evaluateP2CrossWaveCells(registries, taHandle, taCell, {
        calendarCertainty: 'COMPUTED',
        capability: cap,
        unitIds: ['M3:menh:thai_am:02'],
    });
    assert.equal(taScoped.valid, true);
    assert.deepEqual(
        taScoped.cells[0].units.find((u) => u.unitId === 'M3:menh:thai_am:02').applicability,
        taUnfiltered.cells[0].units.find((u) => u.unitId === 'M3:menh:thai_am:02').applicability,
    );
    assert.equal(
        taScoped.cells[0].units.find((u) => u.unitId === 'M3:menh:thai_am:05a').applicability.result,
        'NOT_EVALUABLE',
    );

    // 2) Multi-unit Rule E peer component M3:menh:that_sat:02 <-> M3:menh:that_sat:03a:
    // scoping to either unit evaluates BOTH in the same batch with full peer parity.
    const tsHandle = prepareFor({ day: 23, month: 6, year: 1973, hour: 16, gender: -1, name: '' });
    const tsCell = [{ palaceId: 'menh', starId: 'that_sat' }];
    const tsUnfiltered = evaluateP2CrossWaveCells(registries, tsHandle, tsCell, { calendarCertainty: 'COMPUTED', capability: cap });
    const tsExpected02 = tsUnfiltered.cells[0].units.find((u) => u.unitId === 'M3:menh:that_sat:02').applicability;
    const tsExpected03a = tsUnfiltered.cells[0].units.find((u) => u.unitId === 'M3:menh:that_sat:03a').applicability;
    for (const filterId of ['M3:menh:that_sat:02', 'M3:menh:that_sat:03a']) {
        const tsScoped = evaluateP2CrossWaveCells(registries, tsHandle, tsCell, {
            calendarCertainty: 'COMPUTED',
            capability: cap,
            unitIds: [filterId],
        });
        assert.equal(tsScoped.valid, true);
        const got02 = tsScoped.cells[0].units.find((u) => u.unitId === 'M3:menh:that_sat:02').applicability;
        const got03a = tsScoped.cells[0].units.find((u) => u.unitId === 'M3:menh:that_sat:03a').applicability;
        assert.deepEqual(got02, tsExpected02, `${filterId} keeps that_sat:02 peer parity`);
        assert.deepEqual(got03a, tsExpected03a, `${filterId} keeps that_sat:03a peer parity`);
        assert.ok(got02.peers.some((p) => p.unitId === 'M3:menh:that_sat:03a' && p.availability === 'EVALUATED'));
    }
});

test('all committed released records pass strict frontend normalizeV3PublicInterpretations and live chart responses are deterministic', async () => {
    const lifecycleByFormationName = new Map([
        ...FORMATION_LIFECYCLE_METADATA_23,
        ...FORMATION_LIFECYCLE_METADATA_W1_7,
    ].map((e) => [e.nameVi, e.publicLifecycle]));
    for (const cand of released) {
        const pc = cand.publicContent;
        const isFormation = typeof pc.formationName === 'string';
        const lifecycle = isFormation ? lifecycleByFormationName.get(pc.formationName) : null;
        const formationExtras = isFormation
            ? {
                regime: 'formation_peer',
                peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false },
                ...(lifecycle ? { lifecycle } : {}),
            }
            : {};
        const norm = normalizeV3PublicInterpretations(
            {
                schema: 'b3.v3-public-interpretations/2',
                availability: 'released',
                selection: { starId: pc.starId, palaceId: pc.palace },
                interpretations: [{ ...pc, applicability: 'APPLIES', provenance: cand.provenance, ...formationExtras }],
                undetermined: false,
            },
            { starId: pc.starId, palaceId: pc.palace },
        );
        assert.equal(norm.status, 'available', `${cand.candidateId} (${pc.starId}@${pc.palace}) frontend DTO`);
    }

    const t0 = performance.now();
    const { defaultV3Release } = await import('../src/knowledge/v3Release/v3Runtime.js');
    const bootMs = performance.now() - t0;
    const t1 = performance.now();
    const chart1a = releasedChartReadings({ day: 15, month: 4, year: 1985, hour: 6, gender: 1 }, defaultV3Release);
    const firstMs = performance.now() - t1;
    const chart1b = releasedChartReadings({ day: 15, month: 4, year: 1985, hour: 6, gender: 1 }, defaultV3Release);
    const t2 = performance.now();
    const chart2a = releasedChartReadings({ day: 15, month: 5, year: 1986, hour: 12, gender: -1 }, defaultV3Release);
    const secondMs = performance.now() - t2;
    const t3 = performance.now();
    const chart2b = releasedChartReadings({ day: 15, month: 5, year: 1986, hour: 12, gender: -1 }, defaultV3Release);
    const warmMs = performance.now() - t3;
    const t4 = performance.now();
    const menhRes = defaultV3Release.interpret({ day: 15, month: 5, year: 1986, hour: 12, gender: -1 }, { starId: 'thai_am', palaceId: 'menh' });
    const menhMs = performance.now() - t4;
    const t5 = performance.now();
    const palaceRes = defaultV3Release.interpret({ day: 15, month: 5, year: 1986, hour: 12, gender: -1 }, { starId: 'vu_khuc', palaceId: 'dien_trach' });
    const palaceMs = performance.now() - t5;

    assert.deepEqual(chart1a, chart1b);
    assert.deepEqual(chart2a, chart2b);
    assert.equal(menhRes.availability, 'released');
    assert.equal(typeof palaceRes.availability, 'string');
    assert.equal(normalizeChartReadings(JSON.parse(JSON.stringify(chart1a))).status, 'available');
    assert.equal(normalizeChartReadings(JSON.parse(JSON.stringify(chart2a))).status, 'available');
    assert.ok(bootMs >= 0 && firstMs >= 0 && secondMs >= 0 && warmMs < 2500, `expected warmChartMs < 2500ms, got ${Math.round(warmMs)}ms`);
    assert.ok(menhMs < 2500, `expected menhMs < 2500ms, got ${Math.round(menhMs)}ms`);
    assert.ok(palaceMs < 300, `expected palaceMs < 300ms, got ${Math.round(palaceMs)}ms`);
    console.error(JSON.stringify({ bootMs: Math.round(bootMs), firstChartMs: Math.round(firstMs), secondChartMs: Math.round(secondMs), warmChartMs: Math.round(warmMs), menhMs: Math.round(menhMs), palaceMs: Math.round(palaceMs) }));
});

test('direct 1-hop peerClosure matches unfiltered evaluateP2CrossWaveCells for thien_co:03a and that_sat units while isolating unrequested peers', () => {
    const wave1 = loadP2Wave1(root);
    const wave2 = loadP2Wave2(root, wave1);
    const registries = [wave1.registry, wave2.registry];
    const cap = loadPublishedDomainAuthority(root);
    const prepareFor = (input) => {
        const cast = normalizedChartCastOf(input);
        return prepareV3Chart(cast.chart, {
            engineVersion: 'b3-normalized-natal-v1',
            schoolId: DEFAULT_SCHOOL.id,
            calendarConvention: 'b3-vietnamese-utc7/v1',
            brightnessProfile: null,
            tuHoaTable: 'RUNTIME_ENGINE',
            chuMenhBy: DEFAULT_SCHOOL.chuMenhBy,
            hourBranch: hourBranchIndex(input.hour),
            ...calculationIdentityFromProducer(cast.calculationIdentity),
        }).handle;
    };

    const tcHandle = prepareFor({ day: 1, month: 1, year: 2000, hour: 0, gender: 1, name: '' });
    const tcCell = [{ palaceId: 'menh', starId: 'thien_co' }];
    const tcFull = evaluateP2CrossWaveCells(registries, tcHandle, tcCell, { calendarCertainty: 'COMPUTED', capability: cap });
    const tcDirect = evaluateP2CrossWaveCells(registries, tcHandle, tcCell, {
        calendarCertainty: 'COMPUTED',
        capability: cap,
        unitIds: ['M3:menh:thien_co:03a'],
        peerClosure: 'direct',
    });
    assert.equal(tcDirect.valid, true);
    assert.deepEqual(
        tcDirect.cells[0].units.find((u) => u.unitId === 'M3:menh:thien_co:03a').applicability,
        tcFull.cells[0].units.find((u) => u.unitId === 'M3:menh:thien_co:03a').applicability,
    );

    const tsHandle = prepareFor({ day: 23, month: 6, year: 1973, hour: 16, gender: -1, name: '' });
    const tsCell = [{ palaceId: 'menh', starId: 'that_sat' }];
    const tsFull = evaluateP2CrossWaveCells(registries, tsHandle, tsCell, { calendarCertainty: 'COMPUTED', capability: cap });
    const tsDirect02 = evaluateP2CrossWaveCells(registries, tsHandle, tsCell, {
        calendarCertainty: 'COMPUTED',
        capability: cap,
        unitIds: ['M3:menh:that_sat:02'],
        peerClosure: 'direct',
    });
    assert.deepEqual(
        tsDirect02.cells[0].units.find((u) => u.unitId === 'M3:menh:that_sat:02').applicability,
        tsFull.cells[0].units.find((u) => u.unitId === 'M3:menh:that_sat:02').applicability,
    );
    // Partial-peer neighbor 03a (also linked to 08b) must stay NOT_EVALUABLE under direct closure for [02] alone.
    assert.equal(
        tsDirect02.cells[0].units.find((u) => u.unitId === 'M3:menh:that_sat:03a').applicability.result,
        'NOT_EVALUABLE',
    );
    const tsDirect03a = evaluateP2CrossWaveCells(registries, tsHandle, tsCell, {
        calendarCertainty: 'COMPUTED',
        capability: cap,
        unitIds: ['M3:menh:that_sat:03a'],
        peerClosure: 'direct',
    });
    assert.deepEqual(
        tsDirect03a.cells[0].units.find((u) => u.unitId === 'M3:menh:that_sat:03a').applicability,
        tsFull.cells[0].units.find((u) => u.unitId === 'M3:menh:that_sat:03a').applicability,
    );
    assert.throws(
        () => evaluateP2CrossWaveCells(registries, tsHandle, tsCell, { calendarCertainty: 'COMPUTED', peerClosure: 'bad' }),
        /P2_INVALID_PEER_CLOSURE/,
    );
});

test('P14C-2 (P13K-01): releasedChartReadings hydrates explicitSupportingReadings (incl. Menh supporting stars without formation hit), excludes derived cards, and strips deterministically on >256KiB overflow', async () => {
    const { defaultV3Release } = await import('../src/knowledge/v3Release/v3Runtime.js');
    // Scan a small deterministic sample to cover both non-Menh and Menh supporting explicit stars whose P3 formation did not fire (F1 regression guard).
    const samples = [
        { day: 15, month: 5, year: 1986, hour: 12, gender: -1, name: '' },
        { day: 10, month: 3, year: 1993, hour: 12, gender: 1, name: '' },
        { day: 15, month: 1, year: 1984, hour: 0, gender: 1, name: '' },
        { day: 15, month: 4, year: 1985, hour: 6, gender: 1, name: '' },
        { day: 15, month: 7, year: 1987, hour: 14, gender: -1, name: '' },
        { day: 15, month: 11, year: 1990, hour: 20, gender: 1, name: '' },
    ];
    let sawMenhExplicitSup = false;
    let totalExplicitSup = 0;
    for (const input of samples) {
        const out = releasedChartReadings(input, defaultV3Release);
        assert.ok(Buffer.byteLength(JSON.stringify(out)) <= 256 * 1024);
        assert.equal(normalizeChartReadings(JSON.parse(JSON.stringify(out))).status, 'available');
        for (const p of out.palaces) {
            const pushedInReadings = new Set(p.readings.map((r) => r.selection.starId));
            const expList = p.explicitSupportingReadings ?? [];
            const expStarIds = new Set(expList.map((r) => r.selection.starId));
            // Every explicitStar in supportingSummary not already pushed into p.readings MUST be pre-hydrated (F1 invariant).
            for (const es of p.supportingSummary.explicitStars) {
                if (!pushedInReadings.has(es.starId)) {
                    assert.equal(expStarIds.has(es.starId), true, `${p.palaceId}:${es.starId} must be pre-hydrated in explicitSupportingReadings`);
                }
            }
            for (const r of expList) {
                totalExplicitSup += 1;
                if (p.palaceId === 'menh') sawMenhExplicitSup = true;
                assert.equal(pushedInReadings.has(r.selection.starId), false, 'no duplicate across readings and explicitSupportingReadings');
                for (const it of r.interpretations) {
                    assert.ok(it.regime === undefined || it.regime === 'explicit_rule', `derived/formation leaked into explicitSupportingReadings: ${it.regime}`);
                }
                const single = defaultV3Release.interpret(input, r.selection);
                assert.equal(single.availability, 'released');
                const expectedExplicit = single.interpretations.filter((it) => it.regime !== 'formation_peer' && it.regime !== 'derived_rule' && it.regime !== 'derived_fallback');
                assert.deepEqual(r.interpretations, expectedExplicit);
            }
        }
    }
    assert.ok(totalExplicitSup > 0, 'expected pre-hydrated explicit supporting readings across sample charts');
    assert.equal(sawMenhExplicitSup, true, 'expected at least one Menh supporting star pre-hydrated in explicitSupportingReadings (F1 guard)');

    // Deterministic >256 KiB overflow fallback: wraps defaultV3Release with an oversized explicit supporting paragraph (>260 KiB)
    // and confirms releasedChartReadings strips explicitSupportingReadings cleanly while preserving readings & supportingSummary <= 256 KiB.
    const hugeParagraph = 'x'.repeat(270 * 1024);
    const sample = samples[0];
    const baseOut = releasedChartReadings(sample, defaultV3Release);
    const targetPalace = baseOut.palaces.find((p) => (p.explicitSupportingReadings?.length ?? 0) > 0);
    assert.ok(targetPalace, 'need a palace with explicitSupportingReadings for overflow test');
    const targetStar = targetPalace.explicitSupportingReadings[0].selection.starId;
    const inflate = (res) => {
        if (res?.selection?.palaceId === targetPalace.palaceId && res?.selection?.starId === targetStar && res?.availability === 'released') {
            return {
                ...res,
                interpretations: res.interpretations.map((it, idx) => (idx === 0 ? { ...it, paragraphs: [hugeParagraph] } : it)),
            };
        }
        return res;
    };
    const overflowRuntime = {
        releasedCount: () => defaultV3Release.releasedCount(),
        prepareCast: (c) => defaultV3Release.prepareCast(c),
        authorizedFormationSelections: () => defaultV3Release.authorizedFormationSelections(),
        authorizedSelections: () => defaultV3Release.authorizedSelections(),
        authorizedVcdFlankingMenhStars: () => defaultV3Release.authorizedVcdFlankingMenhStars(),
        interpretCast: (c, cert, sel, prep) => inflate(defaultV3Release.interpretCast(c, cert, sel, prep)),
        interpret: (inp, sel) => inflate(defaultV3Release.interpret(inp, sel)),
    };
    const overflowOut = releasedChartReadings(sample, overflowRuntime);
    assert.equal(overflowOut.availability, 'released');
    assert.ok(Buffer.byteLength(JSON.stringify(overflowOut)) <= 256 * 1024);
    assert.equal(overflowOut.palaces.every((p) => !Object.hasOwn(p, 'explicitSupportingReadings')), true, 'overflow must strip explicitSupportingReadings');
    assert.equal(
        overflowOut.palaces.find((p) => p.palaceId === targetPalace.palaceId).supportingSummary.explicitCount,
        targetPalace.supportingSummary.explicitCount,
        'supportingSummary counts stay intact for client /v3 fallback',
    );
    assert.equal(normalizeChartReadings(JSON.parse(JSON.stringify(overflowOut))).status, 'available');
});
