// Release audit (scripts/qa/audit-released.mjs): live library-level checks validate current released V3 records
// (`--fast`), while the committed historical full 1152-chart HTTP witness snapshot (RELEASE_AUDIT.md, pinned to
// auditBase 8149500f) is verified against its own historical artifact alongside monotonic parity & live drift checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { runAudit, renderReport, frozenGrid, GRID_SHA256, REPORT_PATH, ROOT } from '../../scripts/qa/audit-released.mjs';
import { readV3Inputs, deriveV3Release, v3CheckProblems, V3_PATHS, readV3Text } from '../scripts/buildV3Release.mjs';
import { serialize } from '../scripts/buildStarRelease.mjs';
import { getStarById } from '../src/engine/starCatalog.js';
import { V3_COMMITTED_RELEASED } from './fixtures/v3CommittedRelease.mjs';

const HISTORICAL_AUDIT_BASE = '8149500f627a770724f3b94cca95ebc894fce41d';
const report = readFileSync(path.join(ROOT, REPORT_PATH), 'utf8').replaceAll('\r\n', '\n');
const artifact = JSON.parse(readFileSync(path.join(ROOT, V3_PATHS.artifact), 'utf8'));
const releasedIds = artifact.candidates.filter((c) => c.publication === 'released');

const histArtifact = JSON.parse(
    execFileSync('git', ['show', `${HISTORICAL_AUDIT_BASE}:${V3_PATHS.artifact}`], { cwd: ROOT, encoding: 'utf8' }),
);
const histReleasedIds = histArtifact.candidates.filter((c) => c.publication === 'released');

let liveAuditPromise = null;
const getLiveAudit = () => (liveAuditPromise ??= runAudit({ fast: true, mainRef: 'origin/main' }));

test('frozen grid is the 1152-chart grid of the H5 witnesses (hash-pinned)', () => {
    const grid = frozenGrid();
    assert.equal(grid.length, 1152);
    assert.equal(GRID_SHA256, '832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630');
});

test('live library-level audit: no CRITICAL or HIGH finding over every released record', async () => {
    const a = await getLiveAudit();
    assert.equal(a.released, releasedIds.length);
    assert.equal(a.released, V3_COMMITTED_RELEASED.length);
    assert.equal(a.withheld.length, artifact.candidates.length - releasedIds.length);
    assert.ok(a.released >= histReleasedIds.length);
    assert.equal(a.rows.length, a.released);
    const bad = a.findings.filter((f) => f.severity === 'CRITICAL' || f.severity === 'HIGH');
    assert.deepEqual(bad, []);
    for (const r of a.rows) {
        for (const k of ['digest', 'ledger', 'report', 'profile', 'provenance']) {
            assert.equal(r.checks[k], 'ok', `${r.unitId} ${k}`);
        }
        assert.ok(['ok', 'n/a'].includes(r.checks.decisions), `${r.unitId} decisions`);
    }
});

test('a broken record would be reported: rendering marks FAIL rows and counts findings by severity', () => {
    const a = {
        rows: [{ starId: 'x', unitId: 'U:1', digest: 'a'.repeat(64), checks: { ledger: 'FAIL' }, notes: [] }],
        findings: [{ severity: 'CRITICAL', check: 'ledger', record: 'x', message: 'm' }],
        released: 1,
        withheld: [],
        main: { checked: false, detail: [], released: 0, problems: 0 },
        witness: { grid: { charts: 0 }, leakNeedles: 0, boilerplate: 0, leaks: 0, servedUnknown: 0, servedMismatch: 0, extension: 0, skipped: true },
        revisionCount: 0,
        capability: true,
        acceptedBase: '0'.repeat(40),
        activeDecisions: [],
    };
    const text = renderReport(a, { auditBase: 'b'.repeat(40), mainSha: 'c'.repeat(40) });
    assert.match(text, /\| CRITICAL \| 1 \|/);
    assert.match(text, /defects found/);
    assert.match(text, /\| 1 \| U:1 \| `aaaaaaaaaaaa` \| FAIL \|/);
    assert.equal(renderReport(a, { auditBase: 'b'.repeat(40), mainSha: 'c'.repeat(40) }), text, 'rendering is deterministic');
});

test('committed historical RELEASE_AUDIT.md matches its own 8149500f baseline artifact and records a full witness scan', () => {
    const baseMatch = report.match(/origin\/feature\/chinhtinh\):\s*`([0-9a-f]{40})`/);
    assert.ok(baseMatch, 'RELEASE_AUDIT.md records audit base commit');
    assert.equal(baseMatch[1], HISTORICAL_AUDIT_BASE);
    assert.match(report, /origin\/main\):\s*`[0-9a-f]{40}`/);
    assert.match(report, /Frozen chart grid: 1152 charts/);
    assert.doesNotMatch(report, /SKIPPED/);
    const rows = report.split('\n').filter((l) => /^\| \d+ \| /.test(l));
    assert.equal(rows.length, histReleasedIds.length, 'one per-record row for each record released at 8149500f');
    assert.ok(/Released records: \d+/.test(report));
    assert.equal(Number(report.match(/Released records: (\d+)/)[1]), histReleasedIds.length);
});

test('committed historical RELEASE_AUDIT.md records zero CRITICAL/HIGH and the exact historical supporting-star witness coverage', () => {
    // The full 1152-chart HTTP witness scan is verified through the frozen 8149500f snapshot: zero CRITICAL/HIGH findings,
    // and its supporting-star coverage matches the 8149500f artifact and effective packet.
    assert.match(report, /^\| CRITICAL \| 0 \|$/m);
    assert.match(report, /^\| HIGH \| 0 \|$/m);
    const packet = new Map(JSON.parse(readV3Inputs().packet).records.map((r) => [r.starId, r]));
    const isSupporting = (starId) => getStarById(starId)?.category !== 'chinh_tinh';
    const cell = (pc) => `${pc.starId}:${pc.palace}`;
    const releasedCells = new Set(histReleasedIds.filter((c) => isSupporting(c.publicContent.starId)).map((c) => cell(c.publicContent)));
    const withheld = histArtifact.candidates.filter((c) => c.publication !== 'released').map((c) => packet.get(c.candidateId)?.publicContent);
    assert.ok(withheld.every((pc) => pc && typeof pc.starId === 'string' && typeof pc.palace === 'string'), 'every historical withheld record resolves in current packet');
    const withheldSupporting = withheld.filter((pc) => isSupporting(pc.starId));
    const cells = new Set([...releasedCells, ...withheldSupporting.map(cell)]);
    const line = report.match(/supporting-star cells: (\d+) \(of which (\d+) from withheld supporting-star records only; withheld supporting-star records covered: (\d+)\); single-selection requests: (\d+)/);
    assert.ok(line, 'witness line names the supporting-star coverage');
    const [cellCount, withheldOnly, withheldCovered, selections] = line.slice(1).map(Number);
    assert.deepEqual([cellCount, withheldOnly, withheldCovered], [cells.size, cells.size - releasedCells.size, withheldSupporting.length]);
    const unitIdOf = (c) => Buffer.from(c.candidateId.slice(4), 'base64url').toString();
    const supportingUnits = new Set(histReleasedIds.filter((c) => isSupporting(c.publicContent.starId)).map(unitIdOf));
    const confirmed = report.split('\n').filter((l) => {
        const m = l.match(/^\| \d+ \| ([^ |]+) \|/);
        return m && supportingUnits.has(m[1]) && /\((ext|ctl)\)/.test(l);
    }).length;
    const gridRequests = cells.size * frozenGrid().length;
    assert.ok(selections >= gridRequests && selections <= gridRequests + confirmed, `single-selection requests ${selections} outside [${gridRequests}, ${gridRequests + confirmed}]`);
});

test('monotonic parity from 8149500f snapshot and live release-count drift detection', async () => {
    const currentReleasedById = new Map(releasedIds.map((c) => [c.candidateId, c]));
    for (const hist of histReleasedIds) {
        if (hist.candidateId === 'v3u-UDI6Y3VfbW9uOnR1X3R1Yzox' && currentReleasedById.has('v3u-UDI6Y3VfbW9uOnR1X3R1Yzoy')) continue; // OD-CU-MON-TU-TUC-RETIRE-01 atomic successor cutover
        const cur = currentReleasedById.get(hist.candidateId);
        assert.ok(cur, `historical released record ${hist.candidateId} remains released today (no silent demotion)`);
    }
    const a = await getLiveAudit();
    const liveRendered = renderReport(a, { auditBase: HISTORICAL_AUDIT_BASE, mainSha: a.main.sha ?? HISTORICAL_AUDIT_BASE });
    const liveHeaderCount = Number(liveRendered.match(/Released records: (\d+)/)[1]);
    const liveRowCount = liveRendered.split('\n').filter((l) => /^\| \d+ \| /.test(l)).length;
    assert.equal(liveHeaderCount, releasedIds.length);
    assert.equal(liveRowCount, releasedIds.length);

    // Drift detection: dropping one released record from the committed artifact fails v3CheckProblems (V3_ARTIFACT_STALE).
    const inputs = readV3Inputs();
    const { artifact: derived } = deriveV3Release(inputs);
    const committedText = readV3Text(ROOT, V3_PATHS.artifact);
    assert.deepEqual(v3CheckProblems(inputs, derived, committedText, { root: ROOT }), []);
    const drifted = structuredClone(derived);
    const firstReleasedIdx = drifted.candidates.findIndex((c) => c.publication === 'released');
    drifted.candidates[firstReleasedIdx] = { candidateId: drifted.candidates[firstReleasedIdx].candidateId, publication: 'withheld' };
    assert.ok(v3CheckProblems(inputs, derived, serialize(drifted), { root: ROOT }).includes('V3_ARTIFACT_STALE'));
});
