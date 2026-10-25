// Star Knowledge V2 runtime (backend/src/knowledge/stars/starReleaseV2.js) and its committed artifact
// (star-release.v2.json, schema b3.star-release/2, release policy V2). The committed artifact carries no draft text
// while nothing is verified; the runtime accepts only the V2 schema and policy, re-verifies every released digest and
// provenance and fails closed; envelopes pass the merged frontend adapter.
// Released envelopes below come from an ISOLATED, IN-MEMORY test artifact built with fixture AI approvals
// (fixtures/aiReleaseFixtures.mjs); it is never written to disk and never used as the runtime artifact.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getStarById } from '../src/engine/starCatalog.js';
import { PROVENANCE_NOTE_VI, STAR_IDS, contentDigestOf } from '../src/knowledge/stars/starContent.js';
import { STAR_ENTRY_SCHEMA, STAR_INDEX_SCHEMA, createStarReleaseRuntime, defaultStarRelease, loadStarReleaseArtifact } from '../src/knowledge/stars/starReleaseV2.js';
import { LIBRARIES, PATHS, deriveStarRelease, readInputs, serialize } from '../scripts/buildStarRelease.mjs';
import { aiFixtureTexts } from './fixtures/aiReleaseFixtures.mjs';
import { normalizeStarKnowledge } from '../../frontend/src/tuvi/starKnowledge.js';

const root = fileURLToPath(new URL('../..', import.meta.url));
const committed = readInputs();
const packet = JSON.parse(committed.packet);
const artifactText = fs.readFileSync(path.join(root, PATHS.artifact), 'utf8').replace(/\r\n/g, '\n');

// ---- isolated fixture: all 14 stars approved by a fixture AI profile (in memory only)
const fixtureArtifact = (starIds = STAR_IDS) => deriveStarRelease(aiFixtureTexts(LIBRARIES.starLibraryV2, committed.packet, { approve: starIds })).artifact;
const released = createStarReleaseRuntime(fixtureArtifact());
const clone = (value) => JSON.parse(JSON.stringify(value));

test('committed artifact: canonical derivation, exact cohort and content only for eligible records', () => {
    const artifact = JSON.parse(artifactText);
    const { artifact: derived, evaluation } = deriveStarRelease(committed);
    assert.equal(artifactText, serialize(derived), 'artifact is current (buildStarRelease --check)');
    assert.deepEqual(Object.keys(artifact), ['schema', 'policy', 'libraryId', 'contentVersion', 'derivedFrom', 'stars']);
    assert.equal(artifact.schema, 'b3.star-release/2');
    assert.equal(artifact.policy, 'b3-release-policy/3');
    assert.deepEqual(Object.keys(artifact.derivedFrom), ['packetSha256', 'aiLedgerSha256', 'aiReviewersSha256', 'reviewersSha256', 'reportsSha256', 'revisionsSha256']);
    assert.deepEqual(artifact.stars.map((s) => s.starId), STAR_IDS);
    for (const item of artifact.stars) {
        const result = evaluation.records.find((r) => r.starId === item.starId);
        if (!result.eligible) assert.deepEqual(item, { starId: item.starId, publication: 'withheld' });
        else {
            const record = packet.records.find((r) => r.starId === item.starId);
            assert.deepEqual(Object.keys(item), ['starId', 'publication', 'contentDigest', 'publicContent', 'provenance']);
            assert.equal(item.publication, 'released');
            assert.equal(item.contentDigest, record.contentDigest);
            assert.deepEqual(item.publicContent, record.publicContent);
        }
    }
    assert.doesNotMatch(artifactText, /docs\/|"reviewerId"|"decision"|"evidence"|"lfSha256"|"recordId"|"rights"|UNRESOLVED/);
});

test('default runtime serves exactly the current committed publication states with catalog identities', () => {
    const expected = createStarReleaseRuntime(deriveStarRelease(committed).artifact);
    assert.equal(defaultStarRelease.artifactValid, true);
    assert.deepEqual(defaultStarRelease.releasedStarIds(), expected.releasedStarIds());
    const index = defaultStarRelease.index();
    assert.equal(index.schema, STAR_INDEX_SCHEMA);
    assert.deepEqual(index.stars.map((e) => e.starId), STAR_IDS);
    for (const starId of STAR_IDS) {
        const entry = defaultStarRelease.entry(starId);
        assert.deepEqual(entry, expected.entry(starId));
        assert.equal(entry.schema, STAR_ENTRY_SCHEMA);
        assert.equal(entry.displayName, getStarById(starId).displayName);
        assert.equal(entry.scope, 'general');
        assert.equal(Object.isFrozen(entry) && Object.isFrozen(entry.publication), true);
        const normalized = normalizeStarKnowledge(clone(entry), starId);
        if (entry.publication.state === 'withheld') {
            assert.deepEqual(Object.keys(entry), ['schema', 'starId', 'displayName', 'scope', 'publication']);
            assert.deepEqual(normalized, { status: 'withheld' });
        } else {
            assert.equal(normalized.status, 'available');
            assert.deepEqual(normalized.record.paragraphs, entry.content.paragraphs);
            assert.deepEqual(normalized.record.provenance, entry.provenance);
        }
    }
    for (const id of ['loc_ton', '__proto__', 'constructor', 'TU_VI', '', null, undefined, 42]) assert.equal(defaultStarRelease.entry(id), null, String(id));
});

test('runtime fails closed: bad artifact, tampered digest or shape, duplicates and unknown keys are withheld', () => {
    const good = fixtureArtifact(['tu_vi', 'thien_co']);
    assert.deepEqual(createStarReleaseRuntime(clone(good)).releasedStarIds(), ['tu_vi', 'thien_co']);
    const withheldAll = (artifact, label) => assert.deepEqual(createStarReleaseRuntime(artifact).releasedStarIds(), [], label);
    withheldAll(null, 'null artifact');
    withheldAll(loadStarReleaseArtifact(new URL('file:///nonexistent/star-release.json')), 'unreadable file');
    withheldAll({ ...clone(good), schema: 'b3.star-release/9' }, 'unknown schema');
    withheldAll({ ...clone(good), schema: 'b3.star-release/1' }, 'the V1 artifact schema');
    withheldAll((({ policy, ...rest }) => rest)(clone(good)), 'no policy');
    withheldAll({ ...clone(good), policy: 'b3-release-policy/1' }, 'another policy');
    withheldAll({ ...clone(good), policy: 'b3-release-policy/2' }, 'the previous revision (b3-release-policy/2)');
    withheldAll({ ...clone(good), rights: { tu_vi: 'CLEARED' } }, 'an unknown top-level key (exact keys)');
    withheldAll((({ derivedFrom, ...rest }) => rest)(clone(good)), 'a missing top-level key');
    withheldAll({ ...clone(good), contentVersion: 'star-library-v1' }, 'wrong content version');
    withheldAll({ ...clone(good), stars: 'all' }, 'stars not an array');
    const edit = (fn) => { const a = clone(good); fn(a.stars[0]); return createStarReleaseRuntime(a).releasedStarIds(); };
    assert.deepEqual(edit((s) => { s.publicContent.paragraphs[0] = 'Văn bản thay thế không qua duyệt.'; }), ['thien_co'], 'content changed after review');
    assert.deepEqual(edit((s) => { s.contentDigest = 'a'.repeat(64); }), ['thien_co'], 'digest changed');
    assert.deepEqual(edit((s) => { s.publicContent.paragraphs[0] = '<script>x</script>'; s.contentDigest = contentDigestOf(s.publicContent); }), ['thien_co'], 'unsafe paragraph');
    assert.deepEqual(edit((s) => { s.publicContent.facts.extra = true; s.contentDigest = contentDigestOf(s.publicContent); }), ['thien_co'], 'unknown fact key');
    assert.deepEqual(edit((s) => { s.reviewerId = 'x'; }), ['thien_co'], 'unknown item key');
    assert.deepEqual(edit((s) => { s.publication = 'RELEASED'; }), ['thien_co'], 'unknown publication value');
    // Provenance: exactly one of the two public shapes, with the fixed disclosure.
    assert.deepEqual(edit((s) => { delete s.provenance; }), ['thien_co'], 'released item without provenance (a V1 item)');
    assert.deepEqual(edit((s) => { s.provenance.noteVi = 'Đã xác thực.'; }), ['thien_co'], 'another disclosure');
    assert.deepEqual(edit((s) => { delete s.provenance.noteVi; }), ['thien_co'], 'unverified without the disclosure');
    assert.deepEqual(edit((s) => { s.provenance = { sourceAuthentication: 'authenticated', noteVi: PROVENANCE_NOTE_VI }; }), ['thien_co'], 'authenticated with a note');
    assert.deepEqual(edit((s) => { s.provenance.rights = 'CLEARED'; }), ['thien_co'], 'rights never public');
    assert.deepEqual(edit((s) => { s.provenance = { sourceAuthentication: 'AUTHENTICATED' }; }), ['thien_co'], 'internal status value');
    assert.deepEqual(edit((s) => { s.provenance = { sourceAuthentication: 'authenticated' }; }), ['tu_vi', 'thien_co'], 'authenticated shape is accepted');
    const dup = clone(good); dup.stars.push(clone(dup.stars[0]));
    assert.deepEqual(createStarReleaseRuntime(dup).releasedStarIds(), ['thien_co'], 'duplicate star entries');
    const missing = clone(good); missing.stars = missing.stars.filter((s) => s.starId !== 'thien_co');
    assert.equal(createStarReleaseRuntime(missing).entry('thien_co').publication.state, 'withheld', 'missing star');
});

test('first-release blocker (Codex handoff): every released committed entry is available and surfaces the disclosure', () => {
    // Both an isolated release and every current release must preserve the OD-REL-04 disclosure.
    const fixture = normalizeStarKnowledge(clone(released.entry('tu_vi')), 'tu_vi');
    assert.equal(fixture.status, 'available');
    for (const starId of defaultStarRelease.releasedStarIds()) {
        const served = clone(defaultStarRelease.entry(starId));
        const normalized = normalizeStarKnowledge(served, starId);
        assert.equal(normalized.status, 'available', `${starId}: the merged main adapter must accept the released envelope`);
        if (served.provenance.sourceAuthentication === 'unverified') {
            assert(JSON.stringify(normalized.record).includes(PROVENANCE_NOTE_VI), `${starId}: the merged main adapter must surface provenance.noteVi (Codex handoff)`);
        }
    }
});

test('adapter: all 14 released fixtures are available with identical paragraphs; facts keep dispute flags', () => {
    for (const starId of STAR_IDS) {
        const entry = released.entry(starId);
        const record = packet.records.find((r) => r.starId === starId);
        assert.deepEqual(Object.keys(entry), ['schema', 'starId', 'displayName', 'scope', 'publication', 'content', 'contentVersion', 'provenance']);
        assert.deepEqual(Object.keys(entry.content), ['paragraphs', 'facts']);
        assert.equal(entry.contentVersion, 'star-library-v2');
        assert.deepEqual(entry.provenance, { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
        assert.deepEqual(entry.content, record.publicContent);
        const normalized = normalizeStarKnowledge(clone(entry), starId);
        assert.equal(normalized.status, 'available', starId);
        assert.deepEqual([...normalized.record.paragraphs], record.publicContent.paragraphs);
        assert.equal(normalized.record.contentVersion, 'star-library-v2');
        // Today the main adapter tolerates and drops the additive key; the first-release blocker above requires it to surface noteVi.
    }
    assert.equal(released.entry('thien_phu').content.facts.governs.disputed, true);
    assert.equal(released.entry('tham_lang').content.facts.transformation.disputed, true);
    assert.equal(released.entry('tu_vi').content.facts.element.disputed, false);
});

test('adapter rejects incorrect identity, invalid scope, malformed payloads; maps unavailable states', () => {
    const base = clone(released.entry('tu_vi'));
    const statusOf = (edit, id = 'tu_vi') => { const payload = clone(base); edit(payload); return normalizeStarKnowledge(payload, id).status; };
    const errors = [
        (p) => { p.starId = 'thien_co'; },
        (p) => { p.displayName = 'Tu Vi'; },
        (p) => { p.schema = 'b3.public-star-knowledge/2'; },
        (p) => { p.scope = 'personal'; },
        (p) => { delete p.publication; },
        (p) => { p.publication.audience = 'internal'; },
        (p) => { p.publication.state = 'approved'; },
        (p) => { p.content.paragraphs = []; },
        (p) => { p.content.paragraphs = Array.from({ length: 25 }, () => 'Đoạn.'); },
        (p) => { p.content.paragraphs = ['x'.repeat(4001)]; },
        (p) => { p.content.paragraphs = Array.from({ length: 7 }, () => 'x'.repeat(3500)); },
        (p) => { p.content.paragraphs = ['<b>Đoạn</b>']; },
        (p) => { p.content.paragraphs = ['Đoạn\u0000ẩn']; },
        (p) => { p.contentVersion = 'v'.repeat(81); },
        (p) => { delete p.content; }
    ];
    for (const edit of errors) assert.equal(statusOf(edit), 'invalid_response', edit.toString());
    assert.equal(normalizeStarKnowledge(base, 'thien_co').status, 'invalid_response', 'envelope for another star');
    assert.equal(normalizeStarKnowledge(base, 'loc_ton').status, 'unsupported');
    assert.equal(normalizeStarKnowledge([base], 'tu_vi').status, 'invalid_response');
    assert.equal(normalizeStarKnowledge(null, 'tu_vi').status, 'invalid_response');
    for (const state of ['not_found', 'unsupported', 'withheld']) assert.equal(statusOf((p) => { p.publication = { state, audience: 'public' }; delete p.content; }), state);
    // A withheld envelope never becomes available, whatever content it carries.
    assert.equal(statusOf((p) => { p.publication.state = 'withheld'; }), 'withheld');
});

test('import boundary: only the star route imports the runtime; the runtime reads no packet, ledger or legacy meanings', () => {
    const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : /\.m?js$/.test(e.name) ? [path.join(dir, e.name)] : []));
    const src = path.join(root, 'backend/src');
    const importers = files(src).filter((f) => !f.includes(`${path.sep}knowledge${path.sep}stars${path.sep}`) && /knowledge\/stars\//.test(fs.readFileSync(f, 'utf8')));
    assert.deepEqual(importers.map((f) => path.relative(src, f).split(path.sep).join('/')), ['routes/starRoutes.js']);
    assert.match(fs.readFileSync(path.join(src, 'routes/starRoutes.js'), 'utf8'), /from '\.\.\/knowledge\/stars\/starReleaseV2\.js'/);
    // The runtime never imports the release evaluator (V1 gates or V2 policy) or the contextual semantics.
    const runtimeSource = fs.readFileSync(path.join(src, 'knowledge/stars/starReleaseV2.js'), 'utf8');
    assert.doesNotMatch(runtimeSource, /aiReleasePolicy|starReleaseGates|semantics\//);
    for (const file of ['starReleaseV2.js', 'starContent.js', 'starReleaseGates.js', 'aiReleasePolicy.js']) {
        const text = fs.readFileSync(path.join(src, 'knowledge/stars', file), 'utf8');
        assert.doesNotMatch(text, /from '\.\/starLibrary\.js'|legacy-stars|meaningLookup|meaningV2|readFileSync\([^)]*docs/, file);
    }
    assert.doesNotMatch(fs.readFileSync(path.join(src, 'knowledge/stars/starReleaseV2.js'), 'utf8'), /docs\/knowledge|review-ledger|authorized-reviewers|STAR_LIBRARY\.json/);
});

test('mutants R09 R10 C02 C03 C04: deep freeze, runtime libraryId, control characters, total length, dipper token', async () => {
    const { publicContentProblems } = await import('../src/knowledge/stars/starContent.js');
    // R09: every nested level of a served envelope is frozen.
    const entry = released.entry('thien_phu');
    for (const value of [entry, entry.publication, entry.content, entry.content.paragraphs, entry.content.facts, entry.content.facts.governs,
        entry.content.facts.governs.palaceIds, entry.content.facts.themes, entry.content.facts.themes[0], entry.provenance]) assert(Object.isFrozen(value));
    assert.throws(() => { entry.provenance.noteVi = 'x'; }, TypeError);
    assert.throws(() => { entry.content.paragraphs[0] = 'x'; }, TypeError);
    assert.throws(() => { entry.content.facts.themes[0].disputed = true; }, TypeError);
    assert(Object.isFrozen(released.index().stars));
    // R10: an artifact for another library is not trusted.
    assert.deepEqual(createStarReleaseRuntime({ ...clone(fixtureArtifact(['tu_vi'])), libraryId: 'star-library-v1' }).releasedStarIds(), []);
    const content = clone(packet.records[0].publicContent);
    const problems = (edit) => { const c = clone(content); edit(c); return publicContentProblems(c).join('\n'); };
    // C02: control characters other than tab/LF/CR are rejected; tab, LF and CR are allowed.
    assert.match(problems((c) => { c.paragraphs[0] = 'Đoạn\u0007chuông'; }), /paragraph 0/);
    assert.match(problems((c) => { c.paragraphs[0] = 'Đoạn\u007fxoá'; }), /paragraph 0/);
    assert.equal(problems((c) => { c.paragraphs[0] = 'Dòng một\nDòng hai\tcột\r'; }), '');
    // C03: the 24000-character total (6 x 4000 passes, 7 x 3500 fails).
    assert.equal(problems((c) => { c.paragraphs = Array.from({ length: 6 }, () => 'x'.repeat(4000)); }), '');
    assert.match(problems((c) => { c.paragraphs = Array.from({ length: 7 }, () => 'x'.repeat(3500)); }), /exceed 24000/);
    // C04 and LOW-6: the dipper token must be a lower-case snake_case string, never a coerced array or number.
    for (const value of ['Nam Dau', '', 'nam-dau', ['nam_dau'], 7, null]) assert.match(problems((c) => { c.facts.dipper.value = value; }), /facts\.dipper invalid/, String(value));
    assert.match(problems((c) => { c.facts.governs.palaceIds = [['menh']]; }), /facts\.governs invalid/);
    assert.match(problems((c) => { c.facts.themes[0].key = ['abc_key']; }), /facts\.themes invalid/);
});
