// Preserve the existing npm/CI entrypoint while registering multi-library coverage.
import './multi-library.test.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { STAR_IDS, buildPublicContent, contentDigestOf } from '../../backend/src/knowledge/stars/starContent.js';
import { GATES } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import { readReviewInputs, buildReviewPackets, writeReviewPackets, runCli } from './generate-star-review.mjs';
import { LIBRARIES, deriveRelease, serialize } from '../../backend/scripts/buildStarRelease.mjs';
import { RELEASED_STAR_IDS, withoutApprovals } from '../../backend/test/fixtures/aiReleaseFixtures.mjs';

// Repository-data presentation regressions, not independent source authentication or human approvals.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// After every committed AI decision (the latest, the r8 approvals of the main library, are dated 2026-11-16T05:37:04Z),
// so the evaluation at NOW derives exactly the committed artifact.
const NOW = Date.parse('2026-11-16T06:00:00Z');
const INPUTS = readReviewInputs(ROOT);
const LIBRARY = JSON.parse(INPUTS.packet);
const packets = (inputs = INPUTS) => buildReviewPackets(inputs, { now: NOW });
// The "nothing released" premise, built in memory from the committed inputs: the committed AI approvals (one per
// released star; tu_vi at its r2 digest) removed and the artifact re-derived from the result. The committed inputs
// themselves release exactly RELEASED_STAR_IDS (fixtures/aiReleaseFixtures.mjs).
const UNAPPROVED = (() => {
    const inputs = withoutApprovals(INPUTS);
    return { ...inputs, artifact: serialize(deriveRelease(LIBRARIES.starLibraryV2, inputs, { now: NOW }).artifact) };
})();
const headerOf = (markdown, starId) => jsonBlocks(markdown).find((value) => value?.starId === starId && Object.hasOwn(value, 'committedArtifactPublication'));
const modifyPacket = (mutate) => {
    const packet = JSON.parse(INPUTS.packet);
    mutate(packet);
    return { ...INPUTS, packet: JSON.stringify(packet) };
};
const jsonBlocks = (markdown) => [...markdown.matchAll(/^(`{3,})json\n([\s\S]*?)^\1\n/gm)].map((match) => JSON.parse(match[2]));
const scratch = (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-star-review-test-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    return root;
};
const strings = (value) => typeof value === 'string' ? [value]
    : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];
const contains = (text, value, label) => assert.ok(text.includes(value), `Missing ${label}`);
const hasIgnoreRule = (text, rule) => text.split(/\r?\n/).some((line) => line.trim() === rule);

for (const [label, text, expected] of [
    ['LF', '# private output\n.b3\nscripts\n', true],
    ['CRLF', '# private output\r\n.b3\r\nscripts\r\n', true],
    ['mixed', '# private output\r\n.b3\nscripts\r\n', true],
    ['complete final line', '.b3', true],
    ['missing', '.git\nscripts\n', false],
    ['substring', 'something.b3\n.b3-backup\n.b3/private\n', false],
    ['comments only', '# .b3\r\n#.b3\n', false],
    ['negation only', '!.b3\n', false],
    ['embedded CR is not a line separator', '.git\r.b3\rscripts', false]
]) test(`Docker ignore complete rule: ${label}`, () => {
    assert.equal(hasIgnoreRule(text, '.b3'), expected);
});

// Literal oracle protects canonical membership independently of the generator and its shared helper.
const EXPECTED_IDS = ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
    'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'];

test('exactly 14 canonical identities, one packet each, plus a navigable internal index', () => {
    assert.deepEqual(STAR_IDS, EXPECTED_IDS);
    assert.deepEqual(LIBRARY.records.map((record) => record.starId), EXPECTED_IDS);
    const output = packets();
    assert.equal(output.size, 15);
    for (const starId of EXPECTED_IDS) {
        contains(output.get('index.md'), `${starId}.md`, `${starId} navigation`);
        contains(output.get(`${starId}.md`), 'INTERNAL REVIEW MATERIAL', 'internal warning');
        contains(output.get(`${starId}.md`), 'NOT PUBLICLY RELEASED', 'withholding warning');
    }
});

test('all Vietnamese paragraphs, structured facts, themes, disputes and qualifications remain verbatim', () => {
    const output = packets();
    for (const record of LIBRARY.records) {
        const markdown = output.get(`${record.starId}.md`);
        contains(markdown, record.nameVi, `${record.starId} Vietnamese identity`);
        contains(markdown, record.recordId, `${record.starId} record identity`);
        for (const paragraph of record.publicContent.paragraphs) contains(markdown, paragraph, `${record.starId} paragraph`);
        for (const fact of strings(record.publicContent.facts)) contains(markdown, fact, `${record.starId} structured fact`);
        for (const theme of record.themes) {
            contains(markdown, theme.labelVi, `${record.starId} ${theme.polarity} theme`);
            contains(markdown, theme.polarity, `${record.starId} theme polarity`);
        }
        const represented = strings(jsonBlocks(markdown));
        for (const text of strings(record.disputedReadings)) assert.ok(represented.includes(text), `Missing ${record.starId} dispute`);
        assert.ok(jsonBlocks(markdown).some((value) => JSON.stringify(value) === JSON.stringify(record.attributes)), 'Complete attribute locators preserved');
        for (const text of strings(record.limitationsVi)) contains(markdown, text, `${record.starId} qualification`);
    }
});

test('digest matches canonical content helper and editorial projection, without duplicate hashing', () => {
    const output = packets();
    for (const record of LIBRARY.records) {
        assert.deepEqual(record.publicContent, buildPublicContent(record));
        assert.equal(record.contentDigest, contentDigestOf(record.publicContent));
        contains(output.get(`${record.starId}.md`), record.contentDigest, `${record.starId} digest`);
    }
});

test('current publication: exactly RELEASED_STAR_IDS RELEASED (consistent with the canonical inputs), 3 WITHHELD, all four empty legacy human-review gates visible', () => {
    const output = packets();
    assert.deepEqual(JSON.parse(INPUTS.artifact).stars.filter((star) => star.publication === 'released').map((star) => star.starId), RELEASED_STAR_IDS);
    assert.deepEqual(EXPECTED_IDS.filter((id) => !RELEASED_STAR_IDS.includes(id)), ['thai_duong', 'thai_am', 'thien_luong']);
    for (const starId of EXPECTED_IDS) {
        const markdown = output.get(`${starId}.md`);
        const header = jsonBlocks(markdown).find((value) => value?.starId === starId && Object.hasOwn(value, 'committedArtifactPublication'));
        assert.equal(header.artifactConsistentWithCanonicalInputs, true, starId);
        if (RELEASED_STAR_IDS.includes(starId)) {
            assert.equal(header.committedArtifactPublication, 'RELEASED', starId);
            assert.equal(header.evaluatedReleaseEligibility, 'ELIGIBLE', starId);
        } else {
            assert.equal(header.committedArtifactPublication, 'WITHHELD', starId);
            assert.equal(header.evaluatedReleaseEligibility, 'WITHHELD', starId);
            contains(markdown, 'WITHHELD', `${starId} publication`);
        }
        assert.doesNotMatch(markdown, /INVALID \/ CONFLICT with canonical inputs/, starId);
        contains(markdown, 'GATE_NO_DECISION', `${starId} blocker`);
        for (const gate of GATES) contains(markdown, gate, `${starId} gate`);
    }
});

test('repeated generation is byte-identical and pure input texts remain unchanged', () => {
    const before = structuredClone(INPUTS);
    assert.deepEqual([...packets()], [...packets()]);
    assert.deepEqual(INPUTS, before);
    assert.deepEqual(readReviewInputs(ROOT), before);
});

test('source family, provenance caveats and source verification remain represented without added authority', () => {
    const output = packets();
    const all = [...output.values()].join('\n');
    for (const label of ['QING_IZTRO', 'same_transcription_family', 'different_edition_ai_only']) {
        contains(all, label, 'source independence classification');
    }
    for (const record of LIBRARY.records) {
        const markdown = output.get(`${record.starId}.md`);
        for (const gap of strings(record.gaps)) contains(markdown, gap, `${record.starId} existing verification gap`);
    }
});

test('missing source registry and source metadata are reported, never invented or approved', () => {
    const output = packets({ ...INPUTS, sources: null });
    assert.equal(output.size, 15);
    assert.match(output.get('tu_vi.md'), /missing|unavailable|absent/i);
    const withoutSource = packets(modifyPacket((packet) => { delete packet.sourceFiles.W2; }));
    assert.match(withoutSource.get('tu_vi.md'), /missing|unavailable|absent/i);
    contains(withoutSource.get('tu_vi.md'), 'W2', 'unresolved source identifier');
    contains(withoutSource.get('tu_vi.md'), 'WITHHELD', 'withheld missing evidence');
});

test('missing ledger, missing entry and malformed/duplicate-key decisions cannot become approval', () => {
    for (const ledger of [null, '{bad', '{"schema":1,"schema":2}', JSON.stringify({ ...JSON.parse(INPUTS.ledger), entries: [] })]) {
        const output = packets({ ...UNAPPROVED, ledger });
        for (const starId of EXPECTED_IDS) {
            contains(output.get(`${starId}.md`), 'WITHHELD', `${starId} fails closed`);
            assert.equal(headerOf(output.get(`${starId}.md`), starId).evaluatedReleaseEligibility, 'WITHHELD', starId);
        }
        assert.match(output.get('tu_vi.md'), /LEDGER|DECISION/);
        // From the committed inputs, a broken V1 ledger (history) changes nothing: only RELEASED_STAR_IDS, by their AI approvals.
        const committed = packets({ ...INPUTS, ledger });
        for (const starId of EXPECTED_IDS) assert.equal(headerOf(committed.get(`${starId}.md`), starId).evaluatedReleaseEligibility, RELEASED_STAR_IDS.includes(starId) ? 'ELIGIBLE' : 'WITHHELD', starId);
    }
});

test('missing/malformed canonical packet, unknown or duplicate stars fail closed', () => {
    for (const packet of [null, '{bad', '{"records":[],"records":[]}',
        JSON.stringify({ ...LIBRARY, records: LIBRARY.records.slice(1) }),
        JSON.stringify({ ...LIBRARY, records: [...LIBRARY.records, LIBRARY.records[0]] })]) {
        assert.throws(() => packets({ ...INPUTS, packet }));
    }
    assert.throws(() => packets(modifyPacket((packet) => { packet.records[0].starId = '../../frontend/public/draft'; })));
});

test('changed content or wrong digest is explicit and cannot become release eligible', () => {
    const output = packets(modifyPacket((packet) => { packet.records[0].publicContent.paragraphs[0] += ' SYNTHETIC MUTATION'; }));
    const markdown = output.get('tu_vi.md');
    contains(markdown, 'WITHHELD', 'digest mismatch withholding');
    assert.match(markdown, /CONTENT_DIGEST_INVALID|digest[^\n]*(?:mismatch|invalid)|(?:mismatch|invalid)[^\n]*digest/i);
});

test('CLI selection is strict, rejects output/publication/approval overrides before writes', (t) => {
    const root = scratch(t);
    for (const args of [[], ['--all', '--star', 'tu_vi'], ['--star', '../tu_vi'], ['--star', 'unknown'],
        ['--all', '--output', 'frontend/public'], ['--all', '--approve'], ['--all', '--release'], ['--star']]) {
        assert.throws(() => runCli(args, { root, now: NOW }), `${args.join(' ')} must fail`);
    }
    assert.deepEqual(fs.readdirSync(root), []);
});

test('writer preflights every target before writing any packet and refuses non-Markdown traversal targets', (t) => {
    const root = scratch(t);
    const directory = path.join(root, '.b3/star-review');
    fs.mkdirSync(path.join(directory, 'pha_quan.md'), { recursive: true });
    assert.throws(() => writeReviewPackets(root, packets()));
    assert.equal(fs.existsSync(path.join(directory, 'tu_vi.md')), false);
    assert.throws(() => writeReviewPackets(root, new Map([['../../frontend/public/private.md', 'PRIVATE']])));
    assert.equal(fs.existsSync(path.join(root, 'frontend')), false);
});

test('writer rejects symlinked local output parents and leaves external target untouched', (t) => {
    const root = scratch(t);
    const outside = scratch(t);
    fs.symlinkSync(outside, path.join(root, '.b3'), process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => writeReviewPackets(root, packets()));
    assert.deepEqual(fs.readdirSync(outside), []);
});

test('writer preserves sources and ledgers, writes only the fixed ignored local directory', (t) => {
    const root = scratch(t);
    fs.writeFileSync(path.join(root, 'sentinel.json'), 'READ ONLY\n');
    const output = packets();
    writeReviewPackets(root, output);
    assert.equal(fs.readFileSync(path.join(root, 'sentinel.json'), 'utf8'), 'READ ONLY\n');
    assert.deepEqual(fs.readdirSync(root).sort(), ['.b3', 'sentinel.json']);
    for (const [name, content] of output) assert.equal(fs.readFileSync(path.join(root, '.b3/star-review', name), 'utf8'), content);
    assert.deepEqual(readReviewInputs(ROOT), INPUTS);
});

test('generated output is ignored and excluded from both deployment build contexts', () => {
    const ignored = spawnSync('git', ['check-ignore', '.b3/star-review/tu_vi.md'], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(ignored.status, 0, ignored.stderr);
    assert.ok(hasIgnoreRule(fs.readFileSync(path.join(ROOT, '.dockerignore'), 'utf8'), '.b3'), 'Docker context exclusion');
    for (const dockerfile of ['deploy/frontend.Dockerfile', 'deploy/backend.Dockerfile']) {
        const source = fs.readFileSync(path.join(ROOT, dockerfile), 'utf8');
        assert.doesNotMatch(source, /^COPY\s+(?:--[^\s]+\s+)*\.(?:\s|\/)/m);
        assert.doesNotMatch(source, /^COPY[^\n]*(?:\.b3|scripts\/review)/m);
    }
    assert.equal(fs.existsSync(path.join(ROOT, 'frontend/public/star-review')), false);
    assert.equal(fs.existsSync(path.join(ROOT, 'backend/public/star-review')), false);
});

test('forged human approval never appears as a valid gate decision', () => {
    const ledger = JSON.parse(INPUTS.ledger);
    ledger.entries[0].gates.research_evidence.push({
        decision: 'approved', reviewerId: 'synthetic-ai-agent', reviewedAt: '2026-10-23T12:00:00Z',
        reviewedDigest: LIBRARY.records[0].contentDigest
    });
    for (const inputs of [UNAPPROVED, INPUTS]) {
        const markdown = packets({ ...inputs, ledger: JSON.stringify(ledger) }).get('tu_vi.md');
        const gate = jsonBlocks(markdown).find((value) => value?.latestRecordedDecision?.reviewerId === 'synthetic-ai-agent');
        assert.equal(gate.recordedDecisionCount, 1);
        assert.equal(gate.recordedValidApproval, false);
        contains(markdown, 'REVIEWER_UNKNOWN', 'unauthorized reviewer blocker');
        // Without the AI approval, tu_vi is withheld; with it (committed), the forged V1 approval adds nothing.
        if (inputs === UNAPPROVED) contains(markdown, 'WITHHELD', 'unapproved publication');
        else assert.equal(headerOf(markdown, 'tu_vi').committedArtifactPublication, 'RELEASED');
    }
});

test('hardlinked final output cannot overwrite protected data or cause earlier partial writes', (t) => {
    const root = scratch(t);
    const protectedInput = path.join(root, 'review-ledger.json');
    fs.writeFileSync(protectedInput, 'PROTECTED HUMAN DECISIONS\n');
    const directory = path.join(root, '.b3/star-review');
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'tu_vi.md'), 'ORIGINAL PACKET\n');
    fs.linkSync(protectedInput, path.join(directory, 'pha_quan.md'));
    assert.throws(() => writeReviewPackets(root, packets()));
    assert.equal(fs.readFileSync(protectedInput, 'utf8'), 'PROTECTED HUMAN DECISIONS\n');
    assert.equal(fs.readFileSync(path.join(directory, 'tu_vi.md'), 'utf8'), 'ORIGINAL PACKET\n');
});

test('nested output-directory links cannot redirect private packets into a public folder', (t) => {
    const root = scratch(t);
    const publicDirectory = path.join(root, 'frontend/public');
    fs.mkdirSync(publicDirectory, { recursive: true });
    fs.mkdirSync(path.join(root, '.b3'));
    fs.symlinkSync(publicDirectory, path.join(root, '.b3/star-review'), process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => writeReviewPackets(root, packets()));
    assert.deepEqual(fs.readdirSync(publicDirectory), []);
});

test('missing cited local files are explicitly observed and external paths are refused', (t) => {
    const root = scratch(t);
    const packet = JSON.parse(INPUTS.packet);
    packet.sourceFiles.W2.path = '../outside-private.txt';
    const packetPath = path.join(root, 'docs/knowledge/research/star-library-v2/STAR_LIBRARY.json');
    fs.mkdirSync(path.dirname(packetPath), { recursive: true });
    fs.writeFileSync(packetPath, JSON.stringify(packet));
    const observed = readReviewInputs(root);
    assert.match(observed.sourceAvailability.W2, /UNAVAILABLE.*unsafe/);
    assert.match(observed.sourceAvailability.W1_K, /UNAVAILABLE.*missing/);
    const markdown = packets(observed).get('tu_vi.md');
    contains(markdown, observed.sourceAvailability.W2, 'unsafe path observation');
    contains(markdown, observed.sourceAvailability.W1_K, 'missing local file observation');
    contains(markdown, 'WITHHELD', 'missing inputs remain withheld');
});

test('standalone CLI rejects unsafe commands without printing private source text', () => {
    const result = spawnSync(process.execPath, ['scripts/review/generate-star-review.mjs', '--all', '--output', 'frontend/public'], {
        cwd: ROOT, encoding: 'utf8', env: { ...process.env, STAR_RELEASE_ROOT: path.join(ROOT, 'frontend/public') }
    });
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /Review generation failed/);
    for (const record of LIBRARY.records) for (const paragraph of record.publicContent.paragraphs) {
        assert.equal(result.stderr.includes(paragraph), false);
    }
});
