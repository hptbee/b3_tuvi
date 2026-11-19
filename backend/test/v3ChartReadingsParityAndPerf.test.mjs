// Regression parity, fail-closed domain capability, frontend DTO normalization, and boot/chart latency check
// for PR #2 (call-local readV3Inputs/deriveV3Packet deduplication + component-scoped evaluateP2CrossWaveCells).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { evaluateP2CrossWave, evaluateP2CrossWaveCells } from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import { loadPublishedP2Palaces } from '../src/knowledge/semantics/interpretationV3/p2Palaces.js';
import { prepareV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculationIdentityFromProducer } from '../src/engine/calculationIdentity.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { releasedChartReadings } from '../src/knowledge/v3Release/v3ChartReadings.js';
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
    }
});

test('all committed released records pass strict frontend normalizeV3PublicInterpretations and live chart responses are deterministic', async () => {
    for (const cand of released) {
        const pc = cand.publicContent;
        const norm = normalizeV3PublicInterpretations(
            {
                schema: 'b3.v3-public-interpretations/2',
                availability: 'released',
                selection: { starId: pc.starId, palaceId: pc.palace },
                interpretations: [{ ...pc, applicability: 'APPLIES', provenance: cand.provenance }],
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
