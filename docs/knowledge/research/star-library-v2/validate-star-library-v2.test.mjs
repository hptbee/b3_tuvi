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

test('assembly reads whatever revision the inputs hold: a text change re-digests one star only', () => withTempDir((d) => {
    copyPacket(d);
    const v2 = library();
    const editorialFile = path.join(d, 'inputs/editorial-vi.json');
    const editorial = JSON.parse(fs.readFileSync(editorialFile, 'utf8'));
    const tuViText = editorial.records.find((r) => r.starId === 'tu_vi');
    tuViText.summaryVi = `${tuViText.summaryVi} Bản biên tập thử nghiệm.`;
    tuViText.editorialVersion = 'test-editorial-next';
    fs.writeFileSync(editorialFile, `${JSON.stringify(editorial, null, 2)}\n`);
    const { library: assembled, problems } = assembleLibrary({ dir: d });
    assert.deepEqual(problems, []);
    const tuVi = assembled.records[0];
    assert.equal(tuVi.editorialVersion, 'test-editorial-next');
    assert.equal(tuVi.publicContent.paragraphs[0], tuViText.summaryVi);
    assert.notEqual(tuVi.contentDigest, v2.records[0].contentDigest, 'a text change changes the digest');
    assert.equal(tuVi.sourceRevision, v2.records[0].sourceRevision, 'wording does not change the source revision');
    assert.equal(assembled.records[1].contentDigest, v2.records[1].contentDigest, 'other stars are unaffected');
    assert.match(checkPacket(d).join('\n'), /STAR_LIBRARY\.json is stale/);
}));

test('assembly rejects unknown keys, unknown stars and broken links between the inputs', () => {
    const editRun = (file, edit) => withTempDir((d) => {
        copyPacket(d);
        const target = path.join(d, 'inputs', file);
        const json = JSON.parse(fs.readFileSync(target, 'utf8'));
        edit(json);
        fs.writeFileSync(target, `${JSON.stringify(json, null, 2)}\n`);
        return assembleLibrary({ dir: d }).problems.join('\n');
    });
    assert.match(editRun('editorial-vi.json', (e) => { e.records[0].approved = true; }), /unknown key approved/);
    assert.match(editRun('editorial-vi.json', (e) => { e.records[0].starId = 'loc_ton'; }), /unknown starId/);
    assert.match(editRun('editorial-vi.json', (e) => { e.sourceTextVisibleToAuthor = true; }), /without source text in view/);
    assert.match(editRun('editorial-vi.json', (e) => { e.records[0].paragraphCount += 1; }), /paragraphCount does not match/);
    assert.match(editRun('editorial-vi.json', (e) => { e.records[0].disputeNotes = { 'theme.nope': { basis: 'v1_gaps', textVi: 'x' }, element: { basis: 'v1_disputedReadings', v1Index: 99, textVi: 'x' } }; }), /points at no dispute/);
    assert.match(editRun('editorial-vi.json', (e) => { e.records.find((r) => r.starId === 'tu_vi').withdrawnDisputes = [{ v1Index: 0, reason: 'x' }]; }), /not a dispute the source evidence withdrew/);
    assert.match(editRun('source-evidence.json', (s) => { s.stars[0].attributes.element.verified = true; }), /unknown source attribute key verified/);
    assert.match(editRun('source-evidence.json', (s) => { s.sourceFiles.W2.fileLfSha256 = '0'.repeat(64); }), /redefines a V1 source/);
    assert.match(editRun('source-evidence.json', (s) => { s.inputPacket.fileLfSha256 = '0'.repeat(64); }), /inputPacket hash/);
    assert.match(editRun('source-evidence.json', (s) => { s.stars[1].disputes = [{ v1Topic: 'x', change: 'merged' }]; }), /matches no V1 dispute|unknown dispute change/);
    assert.match(editRun('source-evidence.json', (s) => { s.stars[2].themes[0].key = 'not_a_theme'; }), /unknown theme not_a_theme/);
});

test('absent inputs fall back to V1 and are reported', () => withTempDir((d) => {
    copyPacket(d);
    fs.rmSync(path.join(d, 'inputs'), { recursive: true, force: true });
    const { library: fallback, report, problems } = assembleLibrary({ dir: d });
    assert.deepEqual(problems, []);
    assert.match(report.sourceEvidence, /absent/);
    assert.match(report.editorial, /absent/);
    assert(fallback.records.every((r) => r.editorialVersion === 'star-library-v1.editorial'));
    assert.equal(fallback.inputs.editorial, null);
}));

test('the rights overlap check fails closed when the legacy seed is missing', () => withTempDir((root) => {
    fs.mkdirSync(path.join(root, 'docs/knowledge/research/star-library-v1'), { recursive: true });
    fs.copyFileSync(path.join(REPO_ROOT, 'docs/knowledge/sources.json'), path.join(root, 'docs/knowledge/sources.json'));
    fs.copyFileSync(path.join(REPO_ROOT, 'docs/knowledge/research/star-library-v1/STAR_LIBRARY.json'), path.join(root, 'docs/knowledge/research/star-library-v1/STAR_LIBRARY.json'));
    assert.match(checkEdited(() => {}, { root }), /legacy seed missing/);
}));

test('content review M1/M3: editorial labels and otherVi are required and served; note kinds are known', () => {
    const lib = library();
    const r = lib.records.findIndex((x) => x.editorialVersion !== 'star-library-v1.editorial');
    assert(r >= 0, 'the editorial revision is applied');
    const key = lib.records[r].themes[0].key;
    assert.match(checkEdited((l) => { delete l.records[r].editorial.themeLabelsVi[key]; }), /must label every theme/);
    assert.match(checkEdited((l) => { l.records[r].editorial.themeLabelsVi[key] = 'Nhãn khác'; }), /served label is not the editorial label/);
    assert.match(checkEdited((l) => { delete l.records[r].editorial.otherVi; }), /must give otherVi/);
    assert.match(checkEdited((l) => { l.records[r].editorial.otherVi = 'Khác'; }), /served otherVi is not the editorial otherVi/);
    const d = lib.records.findIndex((x) => x.disputedReadings.length > 0);
    assert.match(checkEdited((l) => { l.records[d].disputedReadings[0].editorialKind = 'opinion'; }), /unknown editorialKind/);
});
