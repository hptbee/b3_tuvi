// Source-context reproducibility (Path B): tracked manifest of locators, transforms and hashes only. Synthetic fixtures
// for every write path; the authorized PDF and its text are never committed. No review, authentication or release here.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {deriveSupportingStarRelease, readSupportingInputs} from '../scripts/buildStarRelease.mjs';
import {canonicalJson, sha256Hex} from '../src/knowledge/stars/starContent.js';
import {auditSupportingRelease, MATRIX_PATH} from '../../scripts/release/audit-supporting-release.mjs';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {
    MANIFEST_PATH, MANIFEST_SCHEMA, applyTransform, checkManifestAgainstDefinitions, extractPagesWithPython, manifestProblems,
    readManifest, readPdf, rebuildSourceContexts, reviewInputSha256, sourceReproducibility, verifyReviewInputs, REVIEW_INPUT_BINDING
} from '../../scripts/release/rebuild-supporting-source-context.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
// Bound to an approved digest with a reproducible review input. Pha Toai was bound until its REVISIONS-11 digest; the
// recorded approval of that digest also used a private excerpt the manifest does not reproduce, so it is listed as not
// reproducible (see its reason) until a review on the reproducible input binds it again.
const BOUND = ['thien_tai', 'giai_than', 'thai_tue', 'quan_phu_f9', 'thieu_am', 'dau_quan'];
const SEVEN = [...BOUND, 'pha_toai'];
const id = star => `supporting-stars-v1.${star}`;
const manifest = readManifest(ROOT);
const tmp = t => {const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-src-repro-')); t.after(() => fs.rmSync(dir, {recursive: true, force: true})); return dir;};
const contextHashesOf = bundle => [...new Set(bundle.citations.map(c => c.sourceDefinition?.originalContext)
    .map(o => o?.sectionLfSha256 ?? o?.parsedSectionLfSha256).filter(Boolean))].sort();

test('the manifest is structurally valid and binds the six bound records to their committed source definitions', () => {
    assert.deepEqual(manifestProblems(manifest), []);
    assert.equal(manifest.schema, MANIFEST_SCHEMA);
    assert.equal(manifest.sourceAuthentication, 'UNRESOLVED');
    assert.equal(manifest.rights, 'UNRESOLVED');
    const packet = JSON.parse(readSupportingInputs(ROOT).packet), ledger = JSON.parse(readSupportingInputs(ROOT).aiLedger);
    const served = manifest.contexts.flatMap(c => c.records.map(r => r.recordId)).sort();
    assert.deepEqual(served, BOUND.map(id).sort());
    for (const star of BOUND) {
        const bundle = buildBundle('supporting', star, {root: ROOT}), record = packet.records.find(r => r.recordId === id(star));
        const contexts = manifest.contexts.filter(c => c.records.some(r => r.recordId === id(star)));
        // Each manifest hash is exactly the hash the committed source definition (sectionLfSha256 / parsedSectionLfSha256) pins.
        assert.deepEqual(contexts.map(c => c.contextSha256).sort(), contextHashesOf(bundle), star);
        for (const context of contexts) {
            const original = bundle.citations.find(c => [c.sourceDefinition?.originalContext?.sectionLfSha256, c.sourceDefinition?.originalContext?.parsedSectionLfSha256].includes(context.contextSha256)).sourceDefinition.originalContext;
            assert.equal(context.page1Based, original.pdfPage1Based, star);
            assert.equal(context.section, original.section, star);
            assert.equal(context.format, original.sectionLfSha256 ? 'pdfSection' : 'parsedSection', star);
            assert.equal(original.pdfUrl ?? original.url, manifest.source.pdf.url, star);
            if (original.pdfSha256) assert.equal(original.pdfSha256, manifest.source.pdf.sha256, star);
            if (original.parserLinesInclusive) {
                const [first, last] = context.transform.lines, joins = context.transform.joinWithSpace.length;
                assert.equal(last - first + 1 - joins, original.parserLinesInclusive[1] - original.parserLinesInclusive[0] + 1, `${star}: line count`);
            }
            const row = context.records.find(r => r.recordId === id(star));
            // Bound to the current digest, which is the digest of a recorded approval.
            assert.equal(row.reviewedDigest, record.contentDigest, star);
            assert.ok(ledger.entries.find(e => e.recordId === id(star)).aiVerification.some(d => d.decision === 'approved' && d.reviewedDigest === row.reviewedDigest), star);
        }
    }
    assert.equal(checkManifestAgainstDefinitions({root: ROOT}).length, 6);
});

test('every complete-context record is either in the manifest or explicitly not reproducible', () => {
    const matrix = JSON.parse(fs.readFileSync(path.join(ROOT, MATRIX_PATH), 'utf8'));
    const required = matrix.records.filter(r => r.source.reproducibility !== 'NOT_REQUIRED').map(r => r.recordId).sort();
    const listed = [...manifest.contexts.flatMap(c => c.records.map(r => r.recordId)), ...manifest.notReproducible.map(r => r.recordId)].sort();
    assert.deepEqual(required, listed);
    assert.deepEqual(manifest.notReproducible.map(r => r.recordId), [id('tuong_quan'), id('pha_toai')]);
    // The unbound Pha Toai row names exactly the context its committed source definition pins.
    const pha = manifest.notReproducible.find(r => r.recordId === id('pha_toai'));
    assert.deepEqual([pha.contextSha256], contextHashesOf(buildBundle('supporting', 'pha_toai', {root: ROOT})));
});

test('manifest structure refuses prose locators, extra fields, resolved rights and conflicting rows', () => {
    const mutate = change => {const m = structuredClone(manifest); change(m); return manifestProblems(m);};
    assert.notDeepEqual(mutate(m => {m.contexts[0].transform.start = 'Thiên Tài';}), []);
    assert.notDeepEqual(mutate(m => {m.contexts[0].text = 'x';}), []);
    assert.notDeepEqual(mutate(m => {m.sourceAuthentication = 'AUTHENTICATED';}), []);
    assert.notDeepEqual(mutate(m => {m.rights = 'CLEARED';}), []);
    assert.notDeepEqual(mutate(m => {m.contexts[1].contextSha256 = m.contexts[0].contextSha256;}), []);
    assert.notDeepEqual(mutate(m => {m.contexts[2].transform.joinWithSpace = [999];}), []);
    assert.notDeepEqual(mutate(m => {m.contexts[0].format = 'parsedSection';}), []);
    assert.notDeepEqual(mutate(m => {m.notReproducible.push({...m.notReproducible[0], recordId: id('thai_tue')});}), []);
    assert.throws(() => rebuildSourceContexts({manifest: {...manifest, schema: 'other'}, pdfPath: 'x', checkDefinitions: () => {}}), /SOURCE_CONTEXT_MANIFEST_INVALID/);
});

test('tracked reproducibility fails closed on a stale digest, a changed hash, a wrong page or a missing entry', () => {
    const packet = JSON.parse(readSupportingInputs(ROOT).packet);
    const record = packet.records.find(r => r.recordId === id('thai_tue')), citations = buildBundle('supporting', 'thai_tue', {root: ROOT}).citations;
    const run = change => {const m = structuredClone(manifest); change?.(m); return sourceReproducibility({record, citations, required: true, manifest: m});};
    const context = m => m.contexts.find(c => c.records.some(r => r.recordId === id('thai_tue')));
    assert.equal(run().status, 'REPRODUCIBLE_WITH_AUTHORIZED_SOURCE');
    assert.equal(run(m => {context(m).records[0].reviewedDigest = '0'.repeat(64);}).basis, 'MANIFEST_DIGEST_STALE');
    assert.equal(run(m => {context(m).contextSha256 = '1'.repeat(64);}).basis, 'MANIFEST_CONTEXT_MISMATCH');
    assert.equal(run(m => {context(m).page1Based = 46;}).basis, 'MANIFEST_CONTEXT_MISMATCH');
    assert.equal(run(m => {m.source.pdf.url = 'https://example.invalid/other.pdf';}).basis, 'MANIFEST_CONTEXT_MISMATCH');
    assert.equal(run(m => {m.contexts = m.contexts.filter(c => c !== context(m));}).basis, 'NO_MANIFEST_ENTRY');
    assert.equal(run(m => {context(m).records[0].reviewedDigest = '0'.repeat(64);}).status, 'NOT_REPRODUCIBLE');
    assert.equal(run(m => {m.notReproducible.push({recordId: id('thai_tue'), contextSha256: '2'.repeat(64), reason: 'fixture'});}).basis, 'MANIFEST_NOT_REPRODUCIBLE');
    assert.equal(sourceReproducibility({record, citations, required: false, manifest}).status, 'NOT_REQUIRED');
});

test('transforms reproduce the retained capture rules exactly on synthetic page text', () => {
    const page = 'running title\n-46-\n3.50. Prior. \n3.51. Heading \nline two   \nline three\n3.52. Next\nfooter ';
    assert.equal(applyTransform(page, {kind: 'headingSubstring', start: '3.51.', endExclusive: '3.52.', trim: 'strip'}), '3.51. Heading \nline two   \nline three');
    assert.equal(applyTransform(page, {kind: 'headingSubstring', start: '3.52.', endExclusive: null, trim: 'strip'}), '3.52. Next\nfooter');
    assert.equal(applyTransform(page, {kind: 'pageLines', lines: [4, 6], trim: 'rstrip', joinWithSpace: []}), '3.51. Heading\nline two\nline three');
    assert.equal(applyTransform(page, {kind: 'pageLines', lines: [4, 6], trim: 'rstrip', joinWithSpace: [5]}), '3.51. Heading\nline two line three');
    assert.equal(applyTransform(page, {kind: 'pageLines', lines: [4, 6], trim: 'rstrip', joinWithSpace: [4, 5]}), '3.51. Heading line two line three');
    assert.equal(applyTransform('a　\nb', {kind: 'pageLines', lines: [1, 2], trim: 'rstrip', joinWithSpace: []}), 'a\nb');
    assert.throws(() => applyTransform(page, {kind: 'headingSubstring', start: '3.99.', endExclusive: null, trim: 'strip'}), /TRANSFORM_LOCATOR/);
    assert.throws(() => applyTransform(page, {kind: 'pageLines', lines: [7, 99], trim: 'rstrip', joinWithSpace: []}), /TRANSFORM_RANGE/);
    assert.throws(() => applyTransform(undefined, {kind: 'pageLines', lines: [1, 1], trim: 'rstrip', joinWithSpace: []}), /TRANSFORM_PAGE/);
});

// A synthetic manifest whose two contexts are synthetic page text; the definition check is stubbed (it is covered above).
function synthetic(t) {
    const dir = tmp(t), pdfBytes = Buffer.from('%PDF-synthetic fixture, not a source'), pdfPath = path.join(dir, 'fixture.pdf');
    fs.writeFileSync(pdfPath, pdfBytes);
    const pages = {'2': 'title\n4.1. Alpha \nbeta\n4.2. Gamma', '3': 'x\nline a  \nline b\nline c'};
    const texts = ['4.1. Alpha \nbeta', 'line a line b\nline c'];
    const m = structuredClone(manifest);
    m.source.pdf = {url: 'https://example.invalid/fixture.pdf', sha256: crypto.createHash('sha256').update(pdfBytes).digest('hex'), pageCount: 3};
    m.contexts = [
        {contextSha256: sha256Hex(texts[0]), format: 'pdfSection', page1Based: 2, section: '4.1', transform: {kind: 'headingSubstring', start: '4.1.', endExclusive: '4.2.', trim: 'strip'},
            records: [{recordId: 'supporting-stars-v1.fixture_a', reviewedDigest: 'a'.repeat(64), reviewInputSha256: 'b'.repeat(64)}]},
        {contextSha256: sha256Hex(texts[1]), format: 'parsedSection', page1Based: 3, section: '4.9', transform: {kind: 'pageLines', lines: [2, 4], trim: 'rstrip', joinWithSpace: [2]},
            records: [{recordId: 'supporting-stars-v1.fixture_b', reviewedDigest: 'c'.repeat(64), reviewInputSha256: 'd'.repeat(64)}]}];
    m.notReproducible = [];
    assert.deepEqual(manifestProblems(m), []);
    const out = path.join(dir, 'checkout'), directory = path.join(out, '.b3/ai-review/source-context');
    fs.mkdirSync(out);
    const extract = (bytes, sha, wanted) => ({version: 'synthetic', pdfSha256: crypto.createHash('sha256').update(bytes).digest('hex'), pageCount: 3,
        pages: Object.fromEntries(wanted.map(p => [String(p), pages[String(p)]]))});
    const run = (overrides = {}) => rebuildSourceContexts({root: ROOT, outputRoot: out, pdfPath, manifest: m, extract, checkDefinitions: () => {}, ...overrides});
    return {dir, pdfPath, pdfBytes, pages, texts, m, out, directory, extract, run};
}
const listing = directory => (fs.existsSync(directory) ? fs.readdirSync(directory).sort() : []);

test('rebuild writes every verified context exclusively, private-mode and idempotently', t => {
    const f = synthetic(t), result = f.run();
    assert.deepEqual(result.written, f.m.contexts.map(c => c.contextSha256));
    assert.deepEqual(listing(f.directory), f.m.contexts.map(c => `${c.contextSha256}.txt`).sort());
    for (const [i, c] of f.m.contexts.entries()) assert.equal(fs.readFileSync(path.join(f.directory, `${c.contextSha256}.txt`), 'utf8'), f.texts[i]);
    if (process.platform !== 'win32') for (const c of f.m.contexts) assert.equal(fs.statSync(path.join(f.directory, `${c.contextSha256}.txt`)).mode & 0o777, 0o600);
    assert.deepEqual(f.run().unchanged, f.m.contexts.map(c => c.contextSha256));
    assert.equal(result.sourceAuthentication, 'UNRESOLVED');
    assert.equal(result.rights, 'UNRESOLVED');
});

test('a wrong PDF, a wrong extractor identity or one mismatching context writes nothing', t => {
    const f = synthetic(t), other = path.join(f.dir, 'other.pdf');
    fs.writeFileSync(other, Buffer.concat([f.pdfBytes, Buffer.from(' ')]));
    assert.throws(() => f.run({pdfPath: other}), /PDF_HASH_MISMATCH/);
    assert.throws(() => f.run({pdfPath: path.join(f.dir, 'missing.pdf')}), /PDF_UNAVAILABLE/);
    assert.throws(() => f.run({extract: (...a) => ({...f.extract(...a), pdfSha256: '0'.repeat(64)})}), /PDF_HASH_MISMATCH/);
    assert.throws(() => f.run({extract: (...a) => ({...f.extract(...a), pageCount: 4})}), /PDF_PAGE_COUNT/);
    // The second context mismatches by one character: the first (valid) context must not be written either.
    assert.throws(() => f.run({extract: (...a) => {const e = f.extract(...a); e.pages['3'] = e.pages['3'].replace('line c', 'line C'); return e;}}), /CONTEXT_HASH:supporting-stars-v1.fixture_b/);
    assert.deepEqual(listing(f.directory), []);
    assert.throws(() => f.run({checkDefinitions: () => {throw Error('SOURCE_DEFINITION_MISMATCH:x');}}), /SOURCE_DEFINITION_MISMATCH/);
    assert.deepEqual(listing(f.directory), []);
});

test('an existing differing, hardlinked or symlinked output, or a linked output ancestor, refuses the whole run', t => {
    const conflict = synthetic(t);
    fs.mkdirSync(conflict.directory, {recursive: true});
    fs.writeFileSync(path.join(conflict.directory, `${conflict.m.contexts[1].contextSha256}.txt`), 'different');
    assert.throws(() => conflict.run(), /OUTPUT_CONFLICT/);
    assert.deepEqual(listing(conflict.directory), [`${conflict.m.contexts[1].contextSha256}.txt`]);

    const hard = synthetic(t), outside = path.join(hard.dir, 'outside.txt');
    fs.mkdirSync(hard.directory, {recursive: true});
    fs.writeFileSync(outside, hard.texts[0]);
    fs.linkSync(outside, path.join(hard.directory, `${hard.m.contexts[0].contextSha256}.txt`));
    assert.throws(() => hard.run(), /OUTPUT_CONFLICT/);
    // The other (valid) context was not written either.
    assert.deepEqual(listing(hard.directory), [`${hard.m.contexts[0].contextSha256}.txt`]);

    // Same size, different bytes; and a large unexpected file is refused on size before any read.
    const same = synthetic(t);
    fs.mkdirSync(same.directory, {recursive: true});
    fs.writeFileSync(path.join(same.directory, `${same.m.contexts[0].contextSha256}.txt`), 'X'.repeat(Buffer.byteLength(same.texts[0])));
    assert.throws(() => same.run(), /OUTPUT_CONFLICT/);
    const large = synthetic(t);
    fs.mkdirSync(large.directory, {recursive: true});
    fs.writeFileSync(path.join(large.directory, `${large.m.contexts[0].contextSha256}.txt`), Buffer.alloc(4 * 1024 * 1024));
    assert.throws(() => large.run(), /OUTPUT_CONFLICT/);
    assert.equal(fs.existsSync(path.join(large.directory, `${large.m.contexts[1].contextSha256}.txt`)), false);

    for (const component of ['.b3', '.b3/ai-review', '.b3/ai-review/source-context']) {
        const f = synthetic(t), elsewhere = path.join(f.dir, 'elsewhere');
        fs.mkdirSync(elsewhere);
        fs.mkdirSync(path.dirname(path.join(f.out, component)), {recursive: true});
        // Windows junctions exercise reparse-point refusal without the file-symlink privilege.
        fs.symlinkSync(elsewhere, path.join(f.out, component), process.platform === 'win32' ? 'junction' : 'dir');
        assert.throws(() => f.run(), /OUTPUT_SYMLINK/, component);
        assert.deepEqual(fs.readdirSync(elsewhere), [], component);
    }
});

test('a failed create mid-run rolls back every file the run created (all or nothing)', t => {
    const f = synthetic(t);
    // After the first file is created, the second target appears as a directory: its exclusive create fails.
    const result = () => f.run({hooks: {beforeWrite: (index, target) => {if (index === 1) fs.mkdirSync(target);}}});
    assert.throws(result, /OUTPUT_WRITE/);
    assert.equal(fs.existsSync(path.join(f.directory, `${f.m.contexts[0].contextSha256}.txt`)), false);
    assert.ok(fs.statSync(path.join(f.directory, `${f.m.contexts[1].contextSha256}.txt`)).isDirectory());
});

test('an output directory swapped to a link after the checks is detected after the create and rolled back', t => {
    const f = synthetic(t), elsewhere = path.join(f.dir, 'elsewhere'), moved = path.join(f.dir, 'moved');
    fs.mkdirSync(elsewhere);
    const swap = index => {
        if (index !== 0) return;
        fs.renameSync(f.directory, moved);
        fs.symlinkSync(elsewhere, f.directory, process.platform === 'win32' ? 'junction' : 'dir');
    };
    assert.throws(() => f.run({hooks: {beforeWrite: swap}}), /OUTPUT_SYMLINK/);
    assert.deepEqual(fs.readdirSync(elsewhere), []);
    assert.deepEqual(fs.readdirSync(moved), []);
});

test('the PDF read is bounded on the opened file and the extractor launch is constrained', t => {
    const dir = tmp(t), file = path.join(dir, 'x.pdf');
    fs.writeFileSync(file, Buffer.alloc(32));
    assert.equal(readPdf(file, 32).length, 32);
    assert.throws(() => readPdf(file, 31), /PDF_TOO_LARGE/);
    assert.throws(() => readPdf(dir), /PDF_UNAVAILABLE/);
    assert.throws(() => readPdf(path.join(dir, 'missing.pdf')), /PDF_UNAVAILABLE/);
    const prior = process.env.B3_PYTHON;
    t.after(() => {if (prior === undefined) delete process.env.B3_PYTHON; else process.env.B3_PYTHON = prior;});
    let called = false;
    const spy = () => {called = true; return {status: 0, stdout: Buffer.from('{}')};};
    for (const value of ['python', path.join('relative', 'python'), path.join(dir, 'missing-python')]) {
        process.env.B3_PYTHON = value;
        assert.throws(() => extractPagesWithPython(Buffer.alloc(1), manifest.source.pdf.sha256, [45], {spawn: spy}), /B3_PYTHON must be an absolute path/, value);
    }
    assert.equal(called, false);
    delete process.env.B3_PYTHON;
    let options;
    extractPagesWithPython(Buffer.alloc(1), manifest.source.pdf.sha256, [45], {spawn: (cmd, args, o) => {options = o; return {status: 0, stdout: Buffer.from('{}')};}});
    assert.equal(options.cwd, os.tmpdir());
    assert.notEqual(path.resolve(options.cwd), path.resolve(ROOT));
    assert.throws(() => extractPagesWithPython(Buffer.alloc(1), manifest.source.pdf.sha256, [45], {spawn: () => ({error: Object.assign(Error('big'), {code: 'ENOBUFS'})})}), /EXTRACTOR_OUTPUT_LIMIT/);
    assert.throws(() => extractPagesWithPython(Buffer.alloc(1), manifest.source.pdf.sha256, [45], {spawn: () => ({error: Object.assign(Error('none'), {code: 'ENOENT'})})}), /EXTRACTOR_UNAVAILABLE: ENOENT/);
});

test('manifest rows must bind an approved, report-backed decision at the current digest', () => {
    const inputs = readSupportingInputs(ROOT);
    const rows = checkManifestAgainstDefinitions({root: ROOT, manifest, inputs});
    assert.ok(rows.every(r => r.reviewInputBinding === REVIEW_INPUT_BINDING && r.reviewedDigestCurrent === true));
    const stale = structuredClone(manifest);
    stale.contexts[0].records[0].reviewedDigest = '0'.repeat(64);
    assert.throws(() => checkManifestAgainstDefinitions({root: ROOT, manifest: stale, inputs}), /MANIFEST_REVIEW_BINDING:.*not the current digest/);
    const target = manifest.contexts[0].records[0];
    const ledger = JSON.parse(inputs.aiLedger), entry = ledger.entries.find(e => e.recordId === target.recordId);
    const approval = entry.aiVerification.filter(d => d.reviewedDigest === target.reviewedDigest).at(-1);
    const rejected = structuredClone(ledger);
    rejected.entries.find(e => e.recordId === target.recordId).aiVerification = entry.aiVerification.map(d => d === approval ? {...d, decision: 'rejected'} : d);
    assert.throws(() => checkManifestAgainstDefinitions({root: ROOT, manifest, inputs: {...inputs, aiLedger: JSON.stringify(rejected)}}), /MANIFEST_REVIEW_BINDING:.*no approved decision/);
    const removed = structuredClone(ledger);
    removed.entries.find(e => e.recordId === target.recordId).aiVerification = entry.aiVerification.filter(d => d.reviewedDigest !== target.reviewedDigest);
    assert.throws(() => checkManifestAgainstDefinitions({root: ROOT, manifest, inputs: {...inputs, aiLedger: JSON.stringify(removed)}}), /MANIFEST_REVIEW_BINDING/);
    const {[approval.reportPath]: _report, ...withoutReport} = inputs.reports;
    assert.throws(() => checkManifestAgainstDefinitions({root: ROOT, manifest, inputs: {...inputs, reports: withoutReport}}), /approval report missing or sha mismatch/);
    assert.throws(() => checkManifestAgainstDefinitions({root: ROOT, manifest, inputs: {...inputs, reports: {...inputs.reports, [approval.reportPath]: `${inputs.reports[approval.reportPath]} `}}}), /approval report missing or sha mismatch/);
});

test('free-text manifest fields are bounded printable ASCII, so source text cannot be placed there', () => {
    const mutate = change => {const m = structuredClone(manifest); change(m); return manifestProblems(m);};
    assert.deepEqual(manifestProblems(manifest), []);
    const vietnamese = 'Gặp sao ở cung Mệnh';
    for (const change of [m => {m.notice = vietnamese;}, m => {m.source.acquisition = vietnamese;}, m => {m.extractor.pageText = vietnamese;},
        m => {m.extractor.versionPolicy = vietnamese;}, m => {m.extractor.observedReproducing.push(vietnamese);}, m => {m.notReproducible[0].reason = vietnamese;},
        m => {m.reviewInput = vietnamese;}, m => {m.notice = 'a'.repeat(1201);}, m => {m.notReproducible[0].reason = 'a'.repeat(401);},
        m => {m.source.acquisition = 'a'.repeat(601);}, m => {m.extractor.observedReproducing = Array(9).fill('pypdf');}])
        assert.notDeepEqual(mutate(change), [], String(change));
});

test('the real extractor refuses PDF bytes whose sha256 differs from the manifest', t => {
    const python = process.env.B3_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
    const probe = spawnSync(python, ['-I', '-c', 'import pypdf'], {encoding: 'utf8'});
    if (probe.status !== 0) {t.skip('python with pypdf is not available on this host'); return;}
    assert.throws(() => extractPagesWithPython(Buffer.from('not the authorized pdf'), manifest.source.pdf.sha256, [45]), /EXTRACTOR_FAILED: PDF_HASH_MISMATCH/);
});

test('--verify fails closed when a private context is missing, changed or reached through a link', t => {
    const empty = tmp(t);
    const missing = verifyReviewInputs({root: ROOT, cacheRoot: empty});
    assert.equal(missing.ok, false);
    assert.deepEqual([...new Set(missing.records.map(r => r.status))], ['SOURCE_CONTEXT_UNAVAILABLE']);

    const changed = tmp(t), directory = path.join(changed, '.b3/ai-review/source-context');
    fs.mkdirSync(directory, {recursive: true});
    for (const c of manifest.contexts) fs.writeFileSync(path.join(directory, `${c.contextSha256}.txt`), 'changed');
    assert.deepEqual([...new Set(verifyReviewInputs({root: ROOT, cacheRoot: changed}).records.map(r => r.status))], ['SOURCE_CONTEXT_HASH']);

    const linked = tmp(t), target = path.join(linked, 'outside');
    fs.mkdirSync(target);
    fs.mkdirSync(path.join(linked, '.b3/ai-review'), {recursive: true});
    fs.symlinkSync(target, path.join(linked, '.b3/ai-review/source-context'), process.platform === 'win32' ? 'junction' : 'dir');
    assert.ok(verifyReviewInputs({root: ROOT, cacheRoot: linked}).records.every(r => r.status !== 'MATCH'));
});

test('--verify matches every reviewInputSha256 when the private contexts were rebuilt on this host', t => {
    const directory = path.join(ROOT, '.b3/ai-review/source-context');
    if (!manifest.contexts.every(c => fs.existsSync(path.join(directory, `${c.contextSha256}.txt`)))) {
        t.skip('private contexts not rebuilt on this host (run rebuild-supporting-source-context.mjs --pdf)');
        return;
    }
    const result = verifyReviewInputs({root: ROOT});
    assert.equal(result.ok, true, JSON.stringify(result.records));
    const tampered = structuredClone(manifest);
    tampered.contexts[0].records[0].reviewInputSha256 = '0'.repeat(64);
    assert.equal(verifyReviewInputs({root: ROOT, manifest: tampered}).records.find(r => r.recordId === tampered.contexts[0].records[0].recordId).status, 'REVIEW_INPUT_MISMATCH');
    assert.equal(reviewInputSha256({currentEvaluation: {reasons: ['x']}, a: 1}), reviewInputSha256({currentEvaluation: {reasons: []}, a: 1}));
});

test('audit dimensions: the six bound records are released and reproducible with the authorized source; Pha Toai is released but unbound; Tuong Quan primary is an integrity problem', () => {
    const matrix = auditSupportingRelease({root: ROOT}), row = recordId => matrix.records.find(r => r.recordId === recordId);
    for (const star of BOUND) {
        const r = row(id(star));
        assert.deepEqual([r.classification, r.release, r.recordIntegrity, r.source.reproducibility, r.source.authentication, r.source.rights],
            ['RELEASED', 'released', 'INTACT', 'REPRODUCIBLE_WITH_AUTHORIZED_SOURCE', 'UNRESOLVED', 'UNRESOLVED'], star);
        // Never CLEAN_CHECKOUT: the complete context exists only after a rebuild from the authorized PDF.
        assert.notEqual(r.source.reproducibility, 'CLEAN_CHECKOUT', star);
        assert.deepEqual(r.blockers, [], star);
        assert.equal(r.handoff.defaultReviewInputReadiness, 'BLOCKED_FULL_ORIGINAL_CONTEXT', star);
        assert.equal(r.handoff.completeSourceContext.reviewInputSha256, manifest.contexts.find(c => c.records.some(x => x.recordId === id(star))).records[0].reviewInputSha256, star);
        assert.match(r.handoff.completeSourceContext.command, /--complete-source-context$/);
        // The matrix never implies CI recomputed reviewInputSha256.
        assert.equal(r.source.reviewInputBinding, 'MANIFEST_CLAIM_VERIFIED_LOCALLY_ONLY', star);
    }
    // Publication is unchanged; only the reproducibility claim is withdrawn.
    const pha = row(id('pha_toai'));
    assert.deepEqual([pha.classification, pha.release, pha.recordIntegrity, pha.source.reproducibility, pha.source.reproducibilityBasis],
        ['SOURCE_BLOCKED', 'released', 'INTACT', 'NOT_REPRODUCIBLE', 'MANIFEST_NOT_REPRODUCIBLE']);
    assert.equal(Object.hasOwn(pha.source, 'reviewInputBinding'), false);
    assert.equal(Object.hasOwn(pha.handoff, 'completeSourceContext'), false);
    const primary = row(id('tuong_quan')), secondary = row(id('tuong_quan.toan_thu'));
    assert.deepEqual([primary.classification, primary.release, primary.recordIntegrity, primary.source.reproducibility, primary.source.reproducibilityBasis],
        ['RECORD_BLOCKED', 'withheld', 'NOT_INTACT', 'NOT_REPRODUCIBLE', 'MANIFEST_NOT_REPRODUCIBLE']);
    assert.deepEqual(primary.blockers, ['RECORD_MALFORMED', 'BLOCKED_FULL_ORIGINAL_CONTEXT']);
    assert.deepEqual(primary.source.contextSha256, [manifest.notReproducible[0].contextSha256]);
    assert.equal(primary.starServedBy, id('tuong_quan.toan_thu'));
    assert.deepEqual([secondary.classification, secondary.release, secondary.source.reproducibility], ['RELEASED', 'released', 'NOT_REQUIRED']);
    assert.equal(Object.hasOwn(secondary, 'starServedBy'), false);
    assert.equal(matrix.records.filter(r => Object.hasOwn(r.source, 'reviewInputBinding')).length, BOUND.length);
    assert.deepEqual(matrix.classifications, {RECORD_BLOCKED: 1, RELEASED: 78, SOURCE_BLOCKED: 1});
    assert.deepEqual(matrix.sourceReproducibility, {NOT_REPRODUCIBLE: 2, NOT_REQUIRED: 72, REPRODUCIBLE_WITH_AUTHORIZED_SOURCE: 6});
    // OD-SRC-TB-01: Tân Biên text committed before the decision is never relied on, so nothing is CLEAN_CHECKOUT.
    assert.equal(Object.hasOwn(matrix.sourceReproducibility, 'CLEAN_CHECKOUT'), false);
    assert.match(manifest.notice, /OD-SRC-TB-01/);
    assert.ok(fs.existsSync(path.join(ROOT, 'docs/planning/adoption/OD-SRC-TB-01.decision.md')));
    // Host independence: the matrix holds no Git ref and binds only tracked inputs.
    assert.equal(Object.hasOwn(matrix, 'acceptedMain'), false);
    assert.equal(matrix.derivedFrom.sourceContextManifest, MANIFEST_PATH);
    assert.equal(matrix.derivedFrom.sourceContextManifestSha256, sha256Hex(canonicalJson(manifest)));
    assert.equal(`${JSON.stringify(matrix, null, 2)}\n`, fs.readFileSync(path.join(ROOT, MATRIX_PATH), 'utf8').replaceAll('\r\n', '\n'));
});

test('publication is unaffected: the committed artifact is still exactly the derived one with 79 released', () => {
    const inputs = readSupportingInputs(ROOT), {artifact} = deriveSupportingStarRelease(inputs);
    const committed = JSON.parse(fs.readFileSync(path.join(ROOT, 'backend/src/knowledge/stars/supporting-star-release.v1.json'), 'utf8'));
    assert.equal(canonicalJson(committed), canonicalJson(artifact));
    assert.equal(committed.stars.filter(s => s.publication === 'released').length, 79);
    const matrix = auditSupportingRelease({root: ROOT});
    for (const r of matrix.records) {
        const item = committed.stars.find(s => s.starId === r.starId);
        assert.equal(r.release, item.publication === 'released' && item.contentDigest === r.contentDigest ? 'released' : 'withheld', r.recordId);
    }
    // The artifact builder never reads the manifest or the matrix.
    const builder = fs.readFileSync(path.join(ROOT, 'backend/scripts/buildStarRelease.mjs'), 'utf8');
    assert.doesNotMatch(builder, /source-context-manifest|supporting-release-audit/);
});

test('no source text in the tracked files this change adds', () => {
    const files = [MANIFEST_PATH, MATRIX_PATH, 'scripts/release/rebuild-supporting-source-context.mjs', 'scripts/release/extract-supporting-source-pages.py',
        'docs/engineering/release-preparation/supporting-release-audit/README.md'];
    const tracked = files.map(file => fs.readFileSync(path.join(ROOT, file), 'utf8'));
    for (const [i, text] of tracked.entries()) assert.doesNotMatch(text, /[㐀-鿿]/u, files[i]);
    assert.doesNotMatch(tracked[0] + tracked[1], /"publicContent"|"paragraphs"|"sectionLines"|"lines":\s*\[\s*\{/);
    // Retained anchor fragments of the seven records never appear in the manifest or the matrix.
    for (const star of SEVEN) for (const citation of buildBundle('supporting', star, {root: ROOT}).citations)
        for (const line of citation.lines ?? []) if (line.text.trim().length >= 12) for (const i of [0, 1]) assert.equal(tracked[i].includes(line.text.trim()), false, `${star}: ${files[i]}`);
    // Where the private contexts exist on this host, none of their lines appears in any of these files.
    const directory = path.join(ROOT, '.b3/ai-review/source-context');
    for (const context of [...manifest.contexts, ...manifest.notReproducible]) {
        const file = path.join(directory, `${context.contextSha256}.txt`);
        if (!fs.existsSync(file)) continue;
        for (const line of fs.readFileSync(file, 'utf8').split('\n').map(l => l.trim()).filter(l => l.length >= 12))
            for (const [i, text] of tracked.entries()) assert.equal(text.includes(line), false, `${files[i]} contains private context text`);
    }
});
