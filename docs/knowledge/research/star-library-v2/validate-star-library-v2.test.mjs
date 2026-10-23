// Tests for validate-star-library-v2.mjs and assemble-star-library.mjs. Run from any directory:
// node --test docs/knowledge/research/star-library-v2/validate-star-library-v2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PACKET_DIR, REPO_ROOT, checkPacket } from './validate-star-library-v2.mjs';
import { assembleLibrary, serializeLibrary } from './assemble-star-library.mjs';
import { buildPublicContent, contentDigestOf, sha256Hex } from '../../../../backend/src/knowledge/stars/starContent.js';

function withTempDir(fn) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'starlib2-'));
    try { return fn(d); } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
const copyPacket = (d) => fs.cpSync(PACKET_DIR, d, { recursive: true });
const library = () => JSON.parse(fs.readFileSync(path.join(PACKET_DIR, 'STAR_LIBRARY.json'), 'utf8'));
const checkEdited = (edit, options) => withTempDir((d) => {
    copyPacket(d);
    const lib = library();
    edit(lib);
    fs.writeFileSync(path.join(d, 'STAR_LIBRARY.json'), serializeLibrary(lib));
    return checkPacket(d, options).join('\n');
});
// Re-derive the digest after an edit so the test reaches the specific guard rather than the digest check.
const redigest = (record) => { record.contentDigest = contentDigestOf(record.publicContent); };

test('the committed packet passes and equals a fresh assembly', () => {
    assert.deepEqual(checkPacket(), []);
    const { library: assembled, problems } = assembleLibrary();
    assert.deepEqual(problems, []);
    assert.equal(serializeLibrary(assembled), fs.readFileSync(path.join(PACKET_DIR, 'STAR_LIBRARY.json'), 'utf8').replace(/\r\n/g, '\n'));
});

test('every record carries publicContent, a digest, a source revision and an editorial version; nothing grants', () => {
    for (const r of library().records) {
        assert.equal(r.contentDigest, contentDigestOf(r.publicContent), r.starId);
        assert.match(r.sourceRevision, /^[a-f0-9]{64}$/);
        assert.equal(typeof r.editorialVersion, 'string');
        assert.equal(r.editorial.secondReview, 'pending');
        assert.equal(r.status.publicRelease, 'withheld_closed');
    }
});

test('bad files fail', () => withTempDir((d) => {
    copyPacket(d);
    fs.writeFileSync(path.join(d, 'README.md'), 'x\r\n');
    fs.writeFileSync(path.join(d, 'scan.pdf'), 'x\n');
    fs.mkdirSync(path.join(d, 'inputs'), { recursive: true });
    fs.writeFileSync(path.join(d, 'inputs', 'note.md'), '一二三四五六\n');
    fs.writeFileSync(path.join(d, 'inputs', 'grant.json'), '{"releaseAuthorized":true}\n');
    const p = checkPacket(d).join('\n');
    for (const re of [/CR line ending/, /unexpected file type/, /Han run of 6/, /forbidden claim in inputs\/grant\.json/]) assert.match(p, re);
}));

test('structure, traceability, release, rights and digest guards fail on unsafe edits', () => {
    const cases = [
        [(l) => { l.schema = 'b3.star-library/1'; }, /schema must be b3\.star-library\/2/],
        [(l) => { l.records[0].recordId = 'star-library-v1.tu_vi'; }, /recordId must be star-library-v2/],
        [(l) => { l.records[0].themes[0].evidence[0].lfSha256 = '0'.repeat(64); }, /lfSha256 does not match/],
        [(l) => { l.records[1].attributes.element.evidence[0].endLine = 99999; }, /line range out of bounds/],
        [(l) => { l.records[2].status = { ...l.records[2].status, publicRelease: 'owner_released' }; }, /non-granting research vocabulary|forbidden claim/],
        [(l) => { l.records[3].editorial.secondReview = 'human_reviewed'; }, /secondReview must be pending or ai_reviewed|forbidden claim/],
        [(l) => { l.records[4].gates = { owner_publication: [] }; }, /governance key gates/],
        [(l) => { l.records[4].reviewerId = 'someone'; }, /governance key reviewerId/],
        [(l) => { l.records[5].contentDigest = 'a'.repeat(64); }, /contentDigest does not match/],
        [(l) => { l.records[6].publicContent.paragraphs.push('Đoạn thêm không có trong bản ghi.'); redigest(l.records[6]); }, /not the deterministic derivation/],
        [(l) => { l.records[7].publicContent.facts.governs.disputed = !l.records[7].publicContent.facts.governs.disputed; redigest(l.records[7]); }, /not the deterministic derivation/],
        [(l) => { l.records[8].sourceRevision = 'b'.repeat(64); }, /sourceRevision does not match/],
        [(l) => { l.records[9].editorialVersion = ''; }, /editorialVersion must be/],
        [(l) => { l.records[10].disputedReadings.push({ state: 'UNRESOLVED_CONFLICT', alternatives: ['a', 'b'], affects: ['theme:nope'], evidence: l.records[10].themes[0].evidence }); }, /affects must be attribute keys or theme/],
        [(l) => { l.records.pop(); }, /14 main stars/],
        [(l) => { l.records[11].attributes.element.confidence = 'HIGH'; }, /confidence must be MEDIUM or LOW/],
        [(l) => { l.sourceFiles.W2.sourceId = 'unregistered-source'; }, /sourceId not registered/],
        [(l) => { l.records[12].personalized = true; }, /non-personalized|forbidden claim/]
    ];
    for (const [edit, re] of cases) assert.match(checkEdited(edit), re);
});

test('public text: Han runs over 4 characters, adapter limits and legacy overlap are rejected', () => {
    const editSummary = (l, index, text) => {
        const r = l.records[index];
        r.editorial.summaryVi = text;
        r.editorial.wordingSha256 = sha256Hex(text);
        r.publicContent = buildPublicContent(r);
        redigest(r);
    };
    const base = library().records[0].editorial.summaryVi;
    assert.match(checkEdited((l) => editSummary(l, 0, `${base} 紫微天府星`)), /Han run of 5 characters in Vietnamese text/);
    assert.doesNotMatch(checkEdited((l) => editSummary(l, 0, `${base} 紫微`)), /Han run/);
    assert.match(checkEdited((l) => editSummary(l, 1, `${base} <b>`)), /publicContent paragraph 0 is empty, too long or unsafe/);
    const legacy = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/src/data/meanings/legacy-stars.v1.json'), 'utf8'));
    const legacyText = JSON.stringify(legacy).match(/"([^"]*\s[^"]*\s[^"]*\s[^"]*\s[^"]*\s[^"]*\s[^"]*\s[^"]*\s[^"]*)"/)?.[1];
    assert(legacyText, 'legacy seed has prose to test against');
    assert.match(checkEdited((l) => editSummary(l, 2, `${legacyText} ${base}`.slice(0, 1400))), /repeats legacy prose/);
});

test('assembly applies the inputs and fails on unknown keys; the drift check catches a stale library', () => withTempDir((d) => {
    copyPacket(d);
    fs.mkdirSync(path.join(d, 'inputs'), { recursive: true });
    const v2 = library();
    const summary = `${v2.records[0].editorial.summaryVi} Bản biên tập thử nghiệm.`;
    fs.writeFileSync(path.join(d, 'inputs/editorial-vi.json'), `${JSON.stringify({
        schema: 'b3.star-editorial-vi/1', editorialVersion: 'test-editorial-1', method: 'independent_wording_from_structured_facts', sourceTextVisibleToAuthor: false,
        records: [{ starId: 'tu_vi', summaryVi: summary, explainerVi: 'Một đoạn giải thích thêm.' }]
    }, null, 2)}\n`);
    const { library: assembled, problems, report } = assembleLibrary({ dir: d });
    assert.deepEqual(problems, []);
    assert.match(report.editorial, /applied to 1 records/);
    const tuVi = assembled.records[0];
    assert.equal(tuVi.editorialVersion, 'test-editorial-1');
    assert.deepEqual(tuVi.publicContent.paragraphs.slice(0, 2), [summary, 'Một đoạn giải thích thêm.']);
    assert.notEqual(tuVi.contentDigest, v2.records[0].contentDigest, 'a text change changes the digest');
    assert.equal(tuVi.sourceRevision, v2.records[0].sourceRevision, 'wording does not change the source revision');
    assert.equal(assembled.records[1].contentDigest, v2.records[1].contentDigest, 'other stars are unaffected');
    assert.match(checkPacket(d).join('\n'), /STAR_LIBRARY\.json is stale/);
    fs.writeFileSync(path.join(d, 'inputs/editorial-vi.json'), `${JSON.stringify({ schema: 'b3.star-editorial-vi/1', editorialVersion: 'x', records: [{ starId: 'tu_vi', approved: true }] })}\n`);
    assert.match(assembleLibrary({ dir: d }).problems.join('\n'), /unknown key approved/);
    fs.writeFileSync(path.join(d, 'inputs/source-evidence.json'), `${JSON.stringify({ schema: 'b3.star-source-evidence/1', records: [{ starId: 'loc_ton' }] })}\n`);
    assert.match(assembleLibrary({ dir: d }).problems.join('\n'), /unknown starId/);
}));

test('the rights overlap check fails closed when the legacy seed is missing', () => withTempDir((root) => {
    fs.mkdirSync(path.join(root, 'docs/knowledge/research/star-library-v1'), { recursive: true });
    fs.copyFileSync(path.join(REPO_ROOT, 'docs/knowledge/sources.json'), path.join(root, 'docs/knowledge/sources.json'));
    fs.copyFileSync(path.join(REPO_ROOT, 'docs/knowledge/research/star-library-v1/STAR_LIBRARY.json'), path.join(root, 'docs/knowledge/research/star-library-v1/STAR_LIBRARY.json'));
    assert.match(checkEdited(() => {}, { root }), /legacy seed missing/);
}));
