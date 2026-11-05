import {SUPPORTING_ADDITION_PATH,SUPPORTING_ADDITION_SOURCE} from '../../src/knowledge/stars/supportingRegistrations.js';
// SYNTHETIC per-record revision fixtures (b3.star-record-revisions/1). Placeholder Vietnamese and a fixture author; never
// written to the repository. A revision of tu_vi is motivated by the committed review report of tu_vi at its digest.
import fs from 'node:fs';
import path from 'node:path';
import { RECORD_REVISIONS_SCHEMA } from '../../src/knowledge/stars/recordRevisions.js';
import { REPO_ROOT, serialize } from '../../scripts/buildStarRelease.mjs';

export const REVISIONS_DIR = 'docs/knowledge/releases/star-library-v2/revisions';
export const revisionsFile = (revisions, libraryId = 'star-library-v2') => serialize({ schema: RECORD_REVISIONS_SCHEMA, libraryId, revisions });
export const baseOf = (r) => ({ recordId: r.recordId, contentDigest: r.contentDigest, sourceRevision: r.sourceRevision, editorialVersion: r.editorialVersion });

/** A synthetic revision of `record` (default patch: summary and one theme label), motivated by a rejection at its digest. */
export function fixtureRevision(record, { id = `${record.starId}.r1`, base = baseOf(record), patch, citationsUsed, edit } = {}) {
    const theme = record.themes[0]?.key;
    const firstLocator = (() => {
        for (const t of record.themes) for (const e of t.evidence ?? []) return `${e.source}:${e.startLine}-${e.endLine}`;
        return 'W2:1-1';
    })();
    const rev = {
        revisionId: id, starId: record.starId, base, editorialVersion: `${base.editorialVersion}+${id}`,
        motivatedBy: { reportPath: `docs/knowledge/releases/star-library-v2/ai-reviews/${record.starId}-${base.contentDigest.slice(0, 12)}.json`, reviewedDigest: base.contentDigest, decision: 'rejected' },
        patch: patch ?? { summaryVi: 'TEST FIXTURE: đoạn tóm tắt thay thế, theo sách cổ.', ...(theme ? { themeLabelsVi: { [theme]: 'TEST FIXTURE: nhãn thay thế' } } : {}) },
        citationsUsed: citationsUsed ?? [firstLocator],
        rationale: [{ finding: 'TEST FIXTURE finding', change: 'TEST FIXTURE change' }],
        author: { kind: 'ai-agent', agent: 'claude-code', model: 'claude-opus-5-5', method: 'TEST FIXTURE: synthetic revision' }
    };
    if (edit) edit(rev);
    return rev;
}

/**
 * Copies the libraries' committed review reports and per-record revision files into a temporary root, so a temporary
 * copy derives exactly the committed artifacts (tests that copy the governance files).
 */
export function copyReleaseDirs(tmp, libraries) {
    if (libraries.some(lib=>lib.libraryId==='supporting-stars-v1')) for (const rel of [SUPPORTING_ADDITION_PATH,SUPPORTING_ADDITION_SOURCE]) {
        fs.mkdirSync(path.dirname(path.join(tmp,rel)),{recursive:true});
        fs.copyFileSync(path.join(REPO_ROOT,rel),path.join(tmp,rel));
    }
    for (const lib of libraries) for (const dir of [lib.reviewsDir, lib.revisionsDir].filter(Boolean)) {
        const from = path.join(REPO_ROOT, dir);
        if (!fs.existsSync(from)) continue;
        fs.mkdirSync(path.join(tmp, dir), { recursive: true });
        for (const name of fs.readdirSync(from)) if (name.endsWith('.json')) fs.copyFileSync(path.join(from, name), path.join(tmp, dir, name));
    }
}
