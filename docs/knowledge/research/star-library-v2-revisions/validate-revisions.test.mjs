// Tests for validate-revisions.mjs. Run from the repository root:
//   node --test docs/knowledge/research/star-library-v2-revisions/validate-revisions.test.mjs
// Fixtures are written to a TEMPORARY copy; the revision text below is a synthetic placeholder, not editorial content.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LIBRARY, validateRevisions } from './validate-revisions.mjs';
import { REPO_ROOT } from '../../../../backend/scripts/buildStarRelease.mjs';
import { RECORD_REVISIONS_SCHEMA } from '../../../../backend/src/knowledge/stars/recordRevisions.js';

const rel = (p) => path.join(REPO_ROOT, p);

test('the committed revisions validate against the frozen packet', () => {
    assert.deepEqual(validateRevisions(), []);
    const file = JSON.parse(fs.readFileSync(rel(`${LIBRARY.revisionsDir}/REVISIONS.json`), 'utf8'));
    assert.equal(file.schema, RECORD_REVISIONS_SCHEMA);
    assert.equal(file.libraryId, 'star-library-v2');
    assert(Array.isArray(file.revisions));
});

test('a malformed or stale revision file fails (temporary copy)', (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-revisions-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const put = (p, text) => { fs.mkdirSync(path.dirname(path.join(tmp, p)), { recursive: true }); fs.writeFileSync(path.join(tmp, p), text); };
    for (const p of Object.values(LIBRARY.paths)) if (fs.existsSync(rel(p))) put(p, fs.readFileSync(rel(p), 'utf8'));
    const revisions = (list) => `${JSON.stringify({ schema: RECORD_REVISIONS_SCHEMA, libraryId: 'star-library-v2', revisions: list }, null, 2)}\n`;
    assert.match(validateRevisions(tmp).join('\n'), /no REVISIONS\.json/);
    put(`${LIBRARY.revisionsDir}/REVISIONS.json`, revisions([]));
    assert.deepEqual(validateRevisions(tmp), []);
    put(`${LIBRARY.revisionsDir}/REVISIONS.json`, '{ "schema": "b3.star-record-revisions/9" }');
    assert.match(validateRevisions(tmp).join('\n'), /REVISIONS_MALFORMED/);
    const record = JSON.parse(fs.readFileSync(rel(LIBRARY.paths.packet), 'utf8')).records.find((r) => r.starId === 'thien_co');
    put(`${LIBRARY.revisionsDir}/REVISIONS.json`, revisions([{
        revisionId: 'thien_co.r1', starId: 'thien_co',
        base: { recordId: record.recordId, contentDigest: 'f'.repeat(64), sourceRevision: record.sourceRevision, editorialVersion: record.editorialVersion },
        editorialVersion: `${record.editorialVersion}+thien_co.r1`,
        motivatedBy: { reportPath: `docs/knowledge/releases/star-library-v2/ai-reviews/thien_co-${'f'.repeat(12)}.json`, reviewedDigest: 'f'.repeat(64), decision: 'rejected' },
        patch: { summaryVi: 'TEST FIXTURE placeholder.' }, citationsUsed: ['W2:1-1'], rationale: [{ finding: 'TEST FIXTURE', change: 'TEST FIXTURE' }],
        author: { kind: 'ai-agent', agent: 'claude-code', model: 'claude-opus-5-5', method: 'TEST FIXTURE' }
    }]));
    assert.match(validateRevisions(tmp).join('\n'), /REVISION_BASE_STALE/);
});
