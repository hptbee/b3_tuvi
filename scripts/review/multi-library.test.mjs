// Repository-data presentation regressions and isolated synthetic metadata mutations.
// These assertions establish engineering fidelity, never source authenticity or human authorization.
// Release policy V2: evaluated eligibility comes from the V2 build (fixture AI approvals from
// backend/test/fixtures/aiReleaseFixtures.mjs); the four human gates are shown as legacy V1 history.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { contentDigestOf, canonicalJson } from '../../backend/src/knowledge/stars/starContent.js';
import { SUPPORTING_ADDITION_IDS } from '../../backend/src/knowledge/stars/supportingRegistrations.js';
import { copyReleaseDirs } from '../../backend/test/fixtures/revisionFixtures.mjs';
import { buildSupportingPublicContent } from '../../backend/src/knowledge/stars/supportingStarContent.js';
import { GATES, starLibraryV2Evaluator, supportingStarEvaluator } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import { LIBRARIES, deriveRelease, serialize } from '../../backend/scripts/buildStarRelease.mjs';
import { packetText, ledgerText, approveAll, approval, reviewersText } from '../../backend/test/fixtures/supportingStarFixtures.mjs';
import { aiFixtureTexts, withoutApprovals } from '../../backend/test/fixtures/aiReleaseFixtures.mjs';
import { readReviewInputs, buildReviewPackets, buildUnifiedReviewPackets, writeReviewPackets, runCli } from './generate-star-review.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// Fixed after the committed November editorial history (the latest committed AI decisions, the main r8 approvals, are dated
// 2026-11-16T05:37:04Z); an earlier clock cannot reproduce its artifact.
const NOW = Date.parse('2026-11-16T06:00:00Z');
const MAIN = ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'];
const SUPPORTING = ['loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'van_xuong', 'van_khuc', 'thien_ma', 'ta_phu', 'huu_bat', ...SUPPORTING_ADDITION_IDS];
const INPUT = { main: readReviewInputs(ROOT), supporting: readReviewInputs(ROOT, 'supporting') };
const LIBRARY = { main: JSON.parse(INPUT.main.packet), supporting: JSON.parse(INPUT.supporting.packet) };
const CONFIG = { main: LIBRARIES.starLibraryV2, supporting: LIBRARIES.supportingStarsV1 };
// The "nothing released" premise, built in memory from the committed inputs: the committed AI approvals (main: one per
// released star, tu_vi at its r2 digest) removed, and the artifact re-derived from the result so it matches. A
// substituted or malformed input must never grant eligibility from this baseline. The committed main inputs themselves
// release exactly RELEASED_STAR_IDS (fixtures/aiReleaseFixtures.mjs).
const UNAPPROVED = Object.fromEntries(['main', 'supporting'].map(library => {
    const inputs = withoutApprovals(INPUT[library]);
    return [library, { ...inputs, artifact: serialize(deriveRelease(CONFIG[library], inputs, { now: NOW }).artifact) }];
}));
const jsonBlocks = markdown => [...markdown.matchAll(/^(`{3,})json\n([\s\S]*?)^\1\n/gm)].map(match => JSON.parse(match[2]));
const identity = markdown => jsonBlocks(markdown).find(value => value?.starId && Object.hasOwn(value, 'recomputedContentDigest'));
const output = (library, inputs = INPUT[library]) => buildReviewPackets(inputs, { library, now: NOW });
const all = inputs => buildUnifiedReviewPackets(inputs ?? INPUT, { now: NOW });
// Record keys: a star's primary record is keyed by its starId; a declared secondary record (OD-SUP-TQ-01) by
// `<starId>.<scope>` and gets its own review packet `<starId>.<scope>.md`.
const keyOf = (library, record) => CONFIG[library].evaluator.recordKeyOf(record);
const KEYS = { main: MAIN, supporting: CONFIG.supporting.evaluator.recordKeys };
const fileFor = (library, id) => `${library === 'supporting' ? 'supporting/' : ''}${id}.md`;
const contains = (text, value, label) => assert.ok(text.includes(value), `Missing ${label}`);
const strings = value => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];
const subtree = (actual, expected) => canonicalJson(actual) === canonicalJson(expected)
    || (actual && typeof actual === 'object' && Object.values(actual).some(value => subtree(value, expected)));
const scratch = t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-review-v2-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    return root;
};
const installInputs = (root, library, inputs = INPUT[library]) => {
    for (const [key, relative] of Object.entries(CONFIG[library].paths)) {
        fs.mkdirSync(path.dirname(path.join(root, relative)), { recursive: true });
        fs.writeFileSync(path.join(root, relative), (key === 'packet' ? inputs.rawPacket ?? inputs.packet : inputs[key]) ?? 'null');
    }
    copyReleaseDirs(root, [CONFIG[library]]);
};
function assertClosed(library, inputs, id = library === 'main' ? 'tu_vi' : 'loc_ton') {
    let packets;
    try { packets = output(library, inputs); } catch { return; }
    const markdown = packets.get(fileFor(library, id));
    assert.equal(identity(markdown).evaluatedReleaseEligibility, 'WITHHELD');
    assert.match(markdown, /INVALID|MALFORMED|MISSING|MISMATCH|UNKNOWN|UNAVAILABLE|CONFLICT|NO_DECISION/i);
}

for (const [library, ids] of [['main', MAIN], ['supporting', SUPPORTING]]) {
    test(`multi-library: exact ${library} cohort, stable paths, library-bound identities and canonical gates`, () => {
        assert.deepEqual(LIBRARY[library].records.filter(record => keyOf(library, record) === record.starId).map(record => record.starId), ids);
        assert.deepEqual(LIBRARY[library].records.map(record => keyOf(library, record)), KEYS[library]);
        const packets = output(library);
        assert.deepEqual([...packets.keys()], [...KEYS[library].map(id => fileFor(library, id)), library === 'main' ? 'index.md' : 'supporting/index.md']);
        const evaluation = CONFIG[library].evaluator.evaluate({ ...INPUT[library], now: NOW });
        const legacy = CONFIG[library].legacyEvaluator.evaluate({ ...INPUT[library], packet: INPUT[library].rawPacket, now: NOW });
        const artifact = JSON.parse(INPUT[library].artifact);
        for (const id of KEYS[library]) {
            const markdown = packets.get(fileFor(library, id));
            const header = identity(markdown);
            const record = LIBRARY[library].records.find(record => keyOf(library, record) === id);
            const result = evaluation.records.find(record => (record.recordKey ?? record.starId) === id);
            const legacyResult = id === record.starId ? legacy.records.find(record => record.starId === id)
                : { gates: Object.fromEntries(GATES.map(gate => [gate, { passed: false, reason: 'NOT_IN_LEGACY_LEDGER' }])) };
            assert.equal(header.libraryId, CONFIG[library].libraryId);
            assert.equal(header.contentVersion, CONFIG[library].contentVersion);
            assert.equal(header.recordId, record.recordId);
            assert.equal(header.editorialVersion, record.editorialVersion);
            assert.equal(header.sourceRevision, record.sourceRevision);
            assert.equal(header.contentDigest, record.contentDigest);
            assert.equal(header.recomputedContentDigest, contentDigestOf(record.publicContent));
            assert.equal(header.digestMatches, true);
            assert.equal(header.publicContentMatchesDerivation, true);
            assert.equal(header.evaluatedReleaseEligibility, result.eligible ? 'ELIGIBLE' : 'WITHHELD');
            // Per record: RELEASED only when the star's artifact item carries this record's digest.
            const item = artifact.stars.find(star => star.starId === record.starId);
            assert.equal(header.committedArtifactPublication, item.publication === 'released' && item.contentDigest === record.contentDigest ? 'RELEASED' : 'WITHHELD');
            for (const gate of GATES) {
                const shown = jsonBlocks(markdown).find(value => value?.canonicalEvaluation?.gate === gate)
                    ?? jsonBlocks(markdown).filter(value => Object.hasOwn(value ?? {}, 'canonicalEvaluation'))[GATES.indexOf(gate)];
                assert.deepEqual(shown.canonicalEvaluation, legacyResult.gates[gate]);
            }
        }
    });
}

test('multi-library: unified index covers every registered canonical packet, both groups and library-specific links', () => {
    const packets = all();
    assert.equal(packets.size, MAIN.length + KEYS.supporting.length + 2);
    assert.equal([...packets.keys()].filter(name => !name.endsWith('index.md')).length, MAIN.length + KEYS.supporting.length);
    const index = packets.get('index.md');
    assert.match(index, /Main Stars[^\n]*14/i);
    assert.match(index, new RegExp(`Supporting Stars[^\\n]*${KEYS.supporting.length}`, 'i'));
    for (const [library, ids] of [['main', MAIN], ['supporting', SUPPORTING]]) for (const id of ids) {
        contains(index, fileFor(library, id), `${id} local link`);
        contains(index, LIBRARY[library].records.find(record => record.starId === id).nameVi, `${id} name`);
        contains(index, CONFIG[library].libraryId, `${library} identity`);
        contains(packets.get(fileFor(library, id)), 'INTERNAL REVIEW MATERIAL', `${id} warning`);
    }
    contains(index, 'WITHHELD', 'current publication observation');
    assert.match(index, /(?:0\/4|0 \/ 4)/);
});

test('multi-library: supporting content retains every section paragraph, fact, condition, dispute, exclusion and gap', () => {
    const packets = output('supporting');
    for (const record of LIBRARY.supporting.records) {
        const markdown = packets.get(`supporting/${keyOf('supporting', record)}.md`);
        const blocks = jsonBlocks(markdown);
        assert.deepEqual(record.publicContent, buildSupportingPublicContent(record));
        for (const section of record.publicContent.sections) {
            contains(markdown, section.titleVi, `${record.starId} section ${section.key}`);
            for (const paragraph of section.paragraphs) contains(markdown, paragraph, `${record.starId} ${section.key} wording`);
        }
        for (const field of ['classification', 'aliases', 'attributes', 'themes', 'conditions', 'disputedReadings', 'excludedScopes', 'gaps', 'sourceFamilies']) {
            assert.ok(blocks.some(block => subtree(block, record[field])), `${record.starId}: complete ${field} structure`);
        }
        for (const text of strings(record.publicContent.facts)) contains(markdown, text, `${record.starId} public fact`);
    }
});

test('multi-library: source family, evidence line/hash metadata and rights caveats are retained without authenticity claims', () => {
    const packets = output('supporting');
    for (const record of LIBRARY.supporting.records) {
        const markdown = packets.get(`supporting/${keyOf('supporting', record)}.md`);
        const blocks = jsonBlocks(markdown);
        for (const text of strings({ classification: record.classification, aliases: record.aliases, conditions: record.conditions, attributes: record.attributes, themes: record.themes })) {
            assert.ok(strings(blocks).includes(text), `${record.starId}: recorded evidence text`);
        }
        const sources = new Set();
        const sourceKeys = value => {
            if (!value || typeof value !== 'object' || value === record.status) return;
            if (typeof value.source === 'string') sources.add(value.source);
            Object.values(value).forEach(sourceKeys);
        };
        sourceKeys(record);
        for (const key of sources) {
            const source = LIBRARY.supporting.sourceFiles[key];
            if (!source) {
                contains(markdown, key, `${record.starId}: unresolved original witness identity`);
                contains(markdown, 'NOT RECORDED / UNAVAILABLE', `${record.starId}: no invented witness definition`);
                continue;
            }
            for (const text of strings(source)) assert.ok(strings(blocks).includes(text), `${record.starId}: witness definition ${key}`);
        }
        assert.match(markdown, /not authenticate|not.*authenticity|not.*verification proof/i);
        assert.match(markdown, /software license|software licen[cs]e|open.source/i);
        assert.match(markdown, /rights|copyright/i);
    }
});

test('multi-library: status source is not a witness, while an unknown citation remains explicitly unavailable', () => {
    const packet = structuredClone(LIBRARY.supporting);
    const record = packet.records.find(r => r.starId === 'thien_tru');
    record.status.source = 'STATUS_SENTINEL';
    record.themes[0].evidence.push({source: 'MISSING_WITNESS_SENTINEL', startLine: 1, endLine: 1});
    const markdown = output('supporting', {...UNAPPROVED.supporting, packet: JSON.stringify(packet)}).get('supporting/thien_tru.md');
    const witnesses = markdown.split('### Witness\n\n').slice(1);
    assert.ok(witnesses.every(section => !section.split('Packet source definition')[0].includes('STATUS_SENTINEL')));
    const missing = witnesses.find(section => section.split('Packet source definition')[0].includes('MISSING_WITNESS_SENTINEL'));
    assert.ok(missing);
    assert.match(missing, /NOT RECORDED \/ UNAVAILABLE/);
    contains(markdown, 'STATUS_SENTINEL', 'complete original record status is preserved');
    assert.equal(identity(markdown).publicationReadiness, 'WITHHELD');
});

test('multi-library: generation is deterministic and leaves canonical inputs and ledgers unchanged', () => {
    const before = structuredClone(INPUT);
    assert.deepEqual([...all()], [...all()]);
    assert.deepEqual(INPUT, before);
    assert.deepEqual(readReviewInputs(ROOT), before.main);
    assert.deepEqual(readReviewInputs(ROOT, 'supporting'), before.supporting);
});

test('multi-library: unsupported packet schema, missing packet, duplicate IDs and wrong-library record fail closed', () => {
    for (const library of ['main', 'supporting']) {
        for (const packet of [null, '{bad', '{"schema":1,"schema":2}']) assertClosed(library, { ...INPUT[library], packet });
        for (const mutate of [
            packet => { packet.schema = 'b3.unsupported-library/9'; },
            packet => { packet.libraryId = CONFIG[library === 'main' ? 'supporting' : 'main'].libraryId; },
            packet => { packet.records[1] = packet.records[0]; },
            packet => { packet.records[0].recordId = `${CONFIG[library === 'main' ? 'supporting' : 'main'].libraryId}.${packet.records[0].starId}`; },
            // Remove a primary record (a declared secondary record is optional, its absence is not malformed).
            packet => { packet.records.splice(packet.records.findLastIndex(record => keyOf(library, record) === record.starId), 1); }
        ]) {
            const packet = structuredClone(LIBRARY[library]); mutate(packet);
            assertClosed(library, { ...INPUT[library], packet: JSON.stringify(packet) });
        }
    }
});

test('multi-library: main/supporting packet and ledger substitution cannot grant eligibility', () => {
    for (const library of ['main', 'supporting']) {
        const other = library === 'main' ? 'supporting' : 'main';
        for (const key of ['packet', 'ledger']) assertClosed(library, { ...UNAPPROVED[library], [key]: INPUT[other][key] });
        // From the committed inputs, a substituted packet still fails closed.
        assertClosed(library, { ...INPUT[library], packet: INPUT[other].packet });
    }
});

test('multi-library: malformed release metadata and changed digest remain explicit blockers', () => {
    for (const library of ['main', 'supporting']) {
        for (const ledger of [null, '{bad', '{"entries":[],"entries":[]}']) assertClosed(library, { ...UNAPPROVED[library], ledger });
        for (const artifact of [null, '{bad', '{"schema":"b3.star-release/1","stars":[]}']) for (const inputs of [INPUT[library], UNAPPROVED[library]]) {
            let packets; try { packets = output(library, { ...inputs, artifact }); } catch { continue; }
            assert.match(identity(packets.get(fileFor(library, library === 'main' ? 'tu_vi' : 'loc_ton'))).committedArtifactPublication, /UNKNOWN|INVALID|UNAVAILABLE|CONFLICT/i);
        }
        const packet = structuredClone(LIBRARY[library]); packet.records[0].contentDigest = 'a'.repeat(64);
        assertClosed(library, { ...INPUT[library], packet: JSON.stringify(packet) });
        assertClosed(library, { ...UNAPPROVED[library], packet: JSON.stringify(packet) });
    }
});

test('multi-library: artifact substitutions/conflicts never masquerade as the selected committed artifact', () => {
    for (const library of ['main', 'supporting']) {
        const other = library === 'main' ? 'supporting' : 'main';
        const id = library === 'main' ? 'tu_vi' : 'loc_ton';
        const conflict = JSON.parse(UNAPPROVED[library].artifact); conflict.stars[0].publication = 'released';
        for (const artifact of [INPUT[other].artifact, JSON.stringify(conflict)]) {
            let packets; try { packets = output(library, { ...UNAPPROVED[library], artifact }); } catch { continue; }
            const header = identity(packets.get(fileFor(library, id)));
            // Recorded artifact status is deliberately separate from integrity/eligibility.
            // A corrupt same-library 'released' field may be displayed as recorded, never as readiness.
            assert.equal(header.artifactConsistentWithCanonicalInputs, false);
            assert.equal(header.publicationReadiness, 'WITHHELD');
            assert.equal(header.evaluatedReleaseEligibility, 'WITHHELD');
            if (artifact === INPUT[other].artifact) assert.match(header.committedArtifactPublication, /UNKNOWN|INVALID|UNAVAILABLE|CONFLICT/i);
        }
    }
});

test('multi-library: synthetic supporting release traverses the real evaluator and cannot release main records', () => {
    const packet = packetText();
    // A legacy V1 approval alone no longer releases; a fixture AI approval (policy V2) does.
    assert.deepEqual(deriveRelease(CONFIG.supporting, { ...INPUT.supporting, packet, ledger: ledgerText(packet, approveAll(['kinh_duong'])), reviewers: reviewersText() }, { now: NOW }).evaluation.eligibleStarIds, []);
    const texts = { ...aiFixtureTexts(CONFIG.supporting, packet, { approve: ['kinh_duong'] }), ledger: ledgerText(packet) };
    const { artifact, evaluation } = deriveRelease(CONFIG.supporting, texts, { now: NOW });
    assert.deepEqual(evaluation.eligibleStarIds, ['kinh_duong']);
    const fixtures = { ...INPUT.supporting, ...texts, rawPacket: packet, revisions: {}, revisionProblem: null, artifact: JSON.stringify(artifact) };
    const markdown = output('supporting', fixtures).get('supporting/kinh_duong.md');
    assert.equal(identity(markdown).evaluatedReleaseEligibility, 'ELIGIBLE');
    assert.equal(identity(markdown).committedArtifactPublication, 'RELEASED');
    for (const gate of GATES) contains(markdown, gate, `${gate} retained`);
    for (const section of JSON.parse(packet).records.find(record => record.starId === 'kinh_duong').publicContent.sections) {
        for (const paragraph of section.paragraphs) contains(markdown, paragraph, `${section.key} synthetic content`);
    }
    const conflict = structuredClone(artifact);
    conflict.stars = conflict.stars.map(star => star.starId === 'kinh_duong' ? { starId: star.starId, publication: 'withheld' } : star);
    const conflicting = identity(output('supporting', { ...fixtures, artifact: JSON.stringify(conflict) }).get('supporting/kinh_duong.md'));
    assert.equal(conflicting.evaluatedReleaseEligibility, 'ELIGIBLE', 'canonical gate outcome stays an independent observation');
    assert.equal(conflicting.artifactConsistentWithCanonicalInputs, false);
    assert.equal(conflicting.publicationReadiness, 'WITHHELD', 'artifact conflict cannot become public readiness');
    assert.match(conflicting.committedArtifactPublication, /WITHHELD.*CONFLICT/);
    assertClosed('main', { ...INPUT.main, aiLedger: texts.aiLedger, aiReviewers: texts.aiReviewers, reports: texts.reports });
    assert.equal(CONFIG.main.evaluator.evaluate({ ...INPUT.main, aiLedger: texts.aiLedger, aiReviewers: texts.aiReviewers, reports: texts.reports, now: NOW }).eligibleStarIds.length, 0);
    assert.equal(CONFIG.supporting.evaluator.evaluate({ ...texts, aiLedger: INPUT.main.aiLedger, now: NOW }).eligibleStarIds.length, 0);
    assert.equal(supportingStarEvaluator.evaluate({ ...texts, ledger: INPUT.main.ledger, now: NOW }).eligibleStarIds.length, 0);
});

test('multi-library: isolated synthetic main approvals cannot authorize any supporting record', () => {
    const ledger = JSON.parse(INPUT.main.ledger);
    const entry = ledger.entries.find(value => value.starId === 'tu_vi');
    for (const gate of GATES) entry.gates[gate].push(approval(gate, entry.contentDigest));
    const legacyTexts = { ...UNAPPROVED.main, ledger: JSON.stringify(ledger), reviewers: reviewersText() };
    // The V1 gates evaluate against the RAW frozen packet (the V1 ledger is history; a revised record drifts from it).
    assert.equal(starLibraryV2Evaluator.evaluate({ ...legacyTexts, packet: INPUT.main.rawPacket, now: NOW }).eligibleStarIds.length, 1, 'the V1 gates evaluate as before');
    assert.deepEqual(deriveRelease(CONFIG.main, legacyTexts, { now: NOW }).evaluation.eligibleStarIds, [], 'but the V2 build does not consult them');
    const texts = { ...INPUT.main, ...aiFixtureTexts(CONFIG.main, INPUT.main.packet, { approve: ['tu_vi'] }) };
    const { artifact, evaluation } = deriveRelease(CONFIG.main, texts, { now: NOW });
    assert.deepEqual(evaluation.eligibleStarIds, ['tu_vi']);
    const markdown = output('main', { ...texts, artifact: JSON.stringify(artifact) }).get('tu_vi.md');
    assert.equal(identity(markdown).evaluatedReleaseEligibility, 'ELIGIBLE');
    assert.equal(identity(markdown).committedArtifactPublication, 'RELEASED');
    assertClosed('supporting', { ...INPUT.supporting, aiLedger: texts.aiLedger, aiReviewers: texts.aiReviewers, reports: texts.reports });
    assert.equal(CONFIG.supporting.evaluator.evaluate({ ...INPUT.supporting, aiLedger: texts.aiLedger, aiReviewers: texts.aiReviewers, reports: texts.reports, now: NOW }).eligibleStarIds.length, 0);
    assert.equal(supportingStarEvaluator.evaluate({ ...INPUT.supporting, ledger: legacyTexts.ledger, reviewers: legacyTexts.reviewers, now: NOW }).eligibleStarIds.length, 0);
});

test('multi-library: missing synthetic approvals withhold records without assuming a permanent withheld count', () => {
    const packet = packetText();
    const inputs = { ...INPUT.supporting, ...aiFixtureTexts(CONFIG.supporting, packet), ledger: ledgerText(packet) };
    const derived = deriveRelease(CONFIG.supporting, inputs, { now: NOW });
    inputs.artifact = JSON.stringify(derived.artifact);
    for (const id of SUPPORTING) assert.equal(identity(output('supporting', inputs).get(`supporting/${id}.md`)).evaluatedReleaseEligibility, 'WITHHELD');
});

test('multi-library: strict selectors reject wrong library membership, duplicates and ambiguous flags before writes', t => {
    const root = scratch(t);
    for (const args of [
        ['--library', 'unknown', '--all'], ['--library', 'all', '--star', 'tu_vi'],
        ['--library', 'supporting', '--star', 'tu_vi'], ['--library', 'main', '--star', 'loc_ton'],
        ['--library', 'supporting', '--star', 'thien_khoi'], ['--library', 'supporting', '--star', '../loc_ton'],
        ['--library', 'main', '--library', 'supporting', '--all'], ['--all', '--all'],
        ['--star', 'tu_vi', '--star', 'thien_phu'], ['--library'], ['--all', '--output', '../public']
    ]) assert.throws(() => runCli(args, { root, now: NOW }), args.join(' '));
    assert.deepEqual(fs.readdirSync(root), []);
});

test('multi-library: legacy/explicit main, supporting singles and unified CLI write their exact selections', t => {
    const root = scratch(t); installInputs(root, 'main'); installInputs(root, 'supporting');
    assert.deepEqual(runCli(['--all'], { root, now: NOW }), runCli(['--library', 'main', '--all'], { root, now: NOW }));
    assert.deepEqual(runCli(['--star', 'tu_vi'], { root, now: NOW }), ['tu_vi.md']);
    assert.deepEqual(runCli(['--library', 'main', '--star', 'thien_phu'], { root, now: NOW }), ['thien_phu.md']);
    assert.deepEqual(runCli(['--library', 'supporting', '--star', 'loc_ton'], { root, now: NOW }), ['supporting/loc_ton.md']);
    assert.deepEqual(runCli(['--star', 'van_xuong', '--library', 'supporting'], { root, now: NOW }), ['supporting/van_xuong.md']);
    assert.equal(runCli(['--library', 'supporting', '--all'], { root, now: NOW }).length, KEYS.supporting.length + 1);
    assert.equal(runCli(['--library', 'all', '--all'], { root, now: NOW }).length, MAIN.length + KEYS.supporting.length + 2);
    const onDisk = fs.readFileSync(path.join(root, '.b3/star-review/index.md'), 'utf8');
    assert.match(onDisk, /Main Stars[^\n]*14/i); assert.match(onDisk, new RegExp(`Supporting Stars[^\\n]*${KEYS.supporting.length}`, 'i'));
});

test('multi-library: combined invalid input leaves an existing successful index and packets untouched', t => {
    const root = scratch(t); installInputs(root, 'main'); installInputs(root, 'supporting');
    runCli(['--library', 'all', '--all'], { root, now: NOW });
    const index = path.join(root, '.b3/star-review/index.md');
    const previous = fs.readFileSync(index, 'utf8');
    fs.writeFileSync(path.join(root, CONFIG.supporting.paths.packet), '{bad');
    assert.throws(() => runCli(['--library', 'all', '--all'], { root, now: NOW }));
    assert.equal(fs.readFileSync(index, 'utf8'), previous);
});

test('multi-library: nested supporting output junction cannot escape or cause earlier main/index writes', t => {
    const root = scratch(t), outside = scratch(t);
    const directory = path.join(root, '.b3/star-review'); fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'tu_vi.md'), 'ORIGINAL MAIN');
    fs.writeFileSync(path.join(directory, 'index.md'), 'ORIGINAL INDEX');
    fs.symlinkSync(outside, path.join(directory, 'supporting'), process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => writeReviewPackets(root, all()));
    assert.equal(fs.readFileSync(path.join(directory, 'tu_vi.md'), 'utf8'), 'ORIGINAL MAIN');
    assert.equal(fs.readFileSync(path.join(directory, 'index.md'), 'utf8'), 'ORIGINAL INDEX');
    assert.deepEqual(fs.readdirSync(outside), []);
});

test('multi-library: supporting hardlink and directory collision preflight every target before writes', t => {
    for (const collision of ['hardlink', 'directory']) {
        const root = scratch(t), directory = path.join(root, '.b3/star-review');
        fs.mkdirSync(path.join(directory, 'supporting'), { recursive: true });
        fs.writeFileSync(path.join(directory, 'tu_vi.md'), 'ORIGINAL MAIN');
        const protectedInput = path.join(root, 'human-ledger.json'); fs.writeFileSync(protectedInput, 'HUMAN INPUT');
        const target = path.join(directory, 'supporting/huu_bat.md');
        if (collision === 'hardlink') fs.linkSync(protectedInput, target); else fs.mkdirSync(target);
        assert.throws(() => writeReviewPackets(root, all()));
        assert.equal(fs.readFileSync(protectedInput, 'utf8'), 'HUMAN INPUT');
        assert.equal(fs.readFileSync(path.join(directory, 'tu_vi.md'), 'utf8'), 'ORIGINAL MAIN');
        assert.equal(fs.existsSync(path.join(directory, 'index.md')), false);
    }
});

test('multi-library: mid-write failure invalidates prior and new success indexes without touching inputs', t => {
    const root = scratch(t), directory = path.join(root, '.b3/star-review');
    const packets = all();
    writeReviewPackets(root, packets);
    const sentinel = path.join(root, 'review-ledger.json'); fs.writeFileSync(sentinel, 'HUMAN DECISIONS UNCHANGED');
    const badTarget = path.join(directory, 'supporting/index.md');
    const originalWrite = fs.writeFileSync;
    let injected = false;
    t.mock.method(fs, 'writeFileSync', function(target, ...args) {
        if (path.resolve(target) === badTarget) {
            injected = true;
            const error = new Error('SYNTHETIC DISK FAILURE'); error.code = 'ENOSPC'; throw error;
        }
        return originalWrite.call(this, target, ...args);
    });
    assert.throws(() => writeReviewPackets(root, packets), /SYNTHETIC DISK FAILURE/);
    assert.equal(injected, true);
    assert.equal(fs.existsSync(path.join(directory, 'index.md')), false);
    assert.equal(fs.existsSync(badTarget), false);
    assert.equal(fs.readFileSync(sentinel, 'utf8'), 'HUMAN DECISIONS UNCHANGED');
    // Packets may have refreshed before disk failure; absence of both indexes prevents claiming batch success.
    assert.equal(fs.readFileSync(path.join(directory, 'supporting/loc_ton.md'), 'utf8'), packets.get('supporting/loc_ton.md'));
});

test('multi-library: unsupported nested names, traversal and platform separators cannot be written', t => {
    const root = scratch(t);
    for (const name of ['supporting/../../public/draft.md', 'supporting/tu_vi.md', 'main/tu_vi.md', 'loc_ton.md', 'supporting/loc_ton.md/extra', 'supporting\\loc_ton.md', '/supporting/loc_ton.md']) {
        assert.throws(() => writeReviewPackets(root, new Map([[name, 'PRIVATE TEST']])), name);
    }
    assert.deepEqual(fs.readdirSync(root), []);
});

test('multi-library: supporting unsafe Markdown stays inert with embedded code fences and raw HTML', () => {
    const packet = structuredClone(LIBRARY.supporting);
    const payload = 'SYNTHETIC INERT MARKDOWN\n```\n<script>alert(1)</script>\n[unsafe](javascript:alert(1))\n````';
    packet.records[0].editorial.overviewVi = payload;
    packet.records[0].publicContent.sections[0].paragraphs[0] = payload;
    let markdown;
    try { markdown = output('supporting', { ...INPUT.supporting, packet: JSON.stringify(packet) }).get('supporting/loc_ton.md'); } catch { return; }
    const fences = [...markdown.matchAll(/^(`{3,})[^\n]*\n/gm)];
    assert.ok(fences.some(match => match[1].length >= 5), 'adaptive fence surrounds raw payload');
    assert.ok(markdown.includes(payload));
    assert.equal(identity(markdown).evaluatedReleaseEligibility, 'WITHHELD');
});

test('multi-library: supporting output is ignored, not tracked or exposed, and failure stdout omits private content', () => {
    const ignored = spawnSync('git', ['check-ignore', '.b3/star-review/supporting/loc_ton.md'], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(ignored.status, 0, ignored.stderr);
    const tracked = spawnSync('git', ['ls-files', '--', '.b3/star-review'], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(tracked.status, 0, tracked.stderr); assert.equal(tracked.stdout, '');
    const result = spawnSync(process.execPath, ['scripts/review/generate-star-review.mjs', '--library', 'supporting', '--star', '../loc_ton'], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(result.status, 1); assert.equal(result.stdout, '');
    for (const record of LIBRARY.supporting.records) for (const section of record.publicContent.sections) for (const paragraph of section.paragraphs) assert.equal(result.stderr.includes(paragraph), false);
    assert.match(fs.readFileSync(path.join(ROOT, '.dockerignore'), 'utf8'), /(?:^|\n)\.b3(?:\r?\n|$)/);
});
