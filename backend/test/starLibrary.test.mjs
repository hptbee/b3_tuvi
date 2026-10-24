// Star Knowledge Library V1: the real packet is withheld under the repository release policy, the
// proposed public DTO leaks no internal metadata, and the packet validator rejects unsafe edits.
// A regression of current state and of the gate wiring; not a release decision.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECORD_GRANTS } from '../src/knowledge/projection/releasePolicy.js';
import { listCatalogStars, getStarById } from '../src/engine/starCatalog.js';
import {
    EDITORIAL_RELEASE_REVIEW, MAIN_STAR_IDS, STAR_LIBRARY_PATH, loadStarLibrary, publicStarEntry, publicStarIndex, starRecordRelease
} from '../src/knowledge/stars/starLibrary.js';
import { checkPacket, sha256 } from '../../docs/knowledge/research/star-library-v1/validate-star-library.mjs';
// Contract check against the merged Star Meaning UI adapter (pure ESM, no frontend dependencies).
import { normalizeStarKnowledge } from '../../frontend/src/tuvi/starKnowledge.js';
import { UNVERIFIED_SOURCE_NOTE } from '../../frontend/src/tuvi/publicProvenance.js';

const root = fileURLToPath(new URL('../..', import.meta.url));
const packetDir = path.join(root, path.dirname(STAR_LIBRARY_PATH));
const library = loadStarLibrary(root);
const claimIds = JSON.parse(fs.readFileSync(path.join(root, 'docs/knowledge/interpretation-claims.json'), 'utf8')).claims.map((claim) => claim.claimId);

// Same rules as publicApiContract.test.mjs (key scan, claim-id/experimental/internalProse text scans,
// repository-path value scan), plus keys specific to this library.
const FORBIDDEN_KEY = /claimId|claimApplic|locator|approval|approved|experimental|releasePermission|grant|internalProse|sourceRef|sourceLocator|bindingId|recordId|reviewer|evidence|lfSha256|confidence|secondReview/i;
function assertPublicSafe(body, label) {
    const walk = (value, at) => {
        if (Array.isArray(value)) return value.forEach((item, index) => walk(item, `${at}[${index}]`));
        if (value && typeof value === 'object') {
            for (const [key, child] of Object.entries(value)) {
                assert(!FORBIDDEN_KEY.test(key), `${label}: forbidden key ${at}.${key}`);
                walk(child, `${at}.${key}`);
            }
        } else if (typeof value === 'string') {
            assert(!/(^|[\s"'(])(docs|backend|frontend)\/|\.(txt|md|json|mjs)/i.test(value), `${label}: repository locator at ${at}`);
        }
    };
    walk(body, label);
    const text = JSON.stringify(body);
    for (const id of claimIds) assert(!text.includes(id), `${label}: claim id ${id} leaked`);
    assert(!/experimental/i.test(text), `${label}: experimental metadata leaked`);
    assert(!text.includes('internalProse'), `${label}: internalProse leaked`);
}

// 1. Identity: the library covers exactly the catalog's 14 chinh_tinh stars; names come from the catalog.
assert.deepEqual([...MAIN_STAR_IDS].sort(), listCatalogStars().filter((star) => star.category === 'chinh_tinh').map((star) => star.starId).sort());
assert.deepEqual(library.records.map((record) => record.starId), MAIN_STAR_IDS);
for (const record of library.records) assert.equal(record.nameVi, getStarById(record.starId).displayName, record.starId);

// 2. Real packet: every record withheld for internal and public use; no v1 record claims a human review.
assert.equal(RECORD_GRANTS.publicRelease.length + RECORD_GRANTS.runtimeApproval.length + RECORD_GRANTS.sourceReview.length, 0);
for (const record of library.records) {
    const release = starRecordRelease(record);
    assert.equal(release.publicAllowed, false, record.starId);
    assert.equal(release.internalAllowed, false, record.starId);
    assert.deepEqual(release.anomalies, [], record.starId);
    assert.notEqual(record.editorial.secondReview, EDITORIAL_RELEASE_REVIEW, record.starId);
}

// 3. Public view under the repository policy: identity and a withheld publication state, no content.
const index = publicStarIndex(library);
assert.equal(index.length, 14);
for (const entry of index) {
    assert.deepEqual(Object.keys(entry), ['schema', 'starId', 'displayName', 'scope', 'publication']);
    assert.equal(entry.schema, 'b3.public-star-knowledge/1');
    assert.deepEqual(entry.publication, { state: 'withheld', audience: 'public' });
    assert.equal(entry.displayName, getStarById(entry.starId).displayName);
    // The merged Star Meaning UI adapter reads this as WITHHELD.
    assert.deepEqual(normalizeStarKnowledge(JSON.parse(JSON.stringify(entry)), entry.starId), { status: 'withheld' });
}
assertPublicSafe(index, 'withheld index');
const indexText = JSON.stringify(index);
for (const record of library.records) assert(!indexText.includes(record.editorial.summaryVi.slice(0, 40)), `withheld summary leaked: ${record.starId}`);
assert.deepEqual(publicStarEntry(library, 'loc_ton'), { schema: 'b3.public-star-knowledge/1', starId: null, displayName: null, scope: 'general', publication: { state: 'unsupported', audience: 'public' } });
assert.equal(publicStarEntry(library, '__proto__').publication.state, 'unsupported');

// 4. Gate wiring with test-only grants. A public grant alone stays withheld; all record gates without a
//    human editorial review stay withheld; all gates plus the review release the allowlisted shape.
const values = library.records[0].status;
const publicOnly = { grants: { runtimeApproval: [], sourceReview: [], publicRelease: [values.publicRelease] } };
const fullGrants = { grants: { runtimeApproval: [values.runtimeApproval], sourceReview: [values.sourceReview], publicRelease: [values.publicRelease] } };
const sourced = (review) => ({ ...library, records: library.records.map((item) => ({
    ...item, status: { ...item.status, interpretationStatus: 'sourced' }, editorial: { ...item.editorial, secondReview: review } })) });
const stateOf = (entry) => entry.publication.state;
assert.equal(stateOf(publicStarEntry(library, 'tu_vi', publicOnly)), 'withheld');
assert.equal(stateOf(publicStarEntry(sourced('pending'), 'tu_vi', fullGrants)), 'withheld', 'unreviewed AI text is never released');
assert.equal(starRecordRelease(sourced('pending').records[0], fullGrants).editorialReviewed, false);
const reviewed = sourced(EDITORIAL_RELEASE_REVIEW);
for (const starId of MAIN_STAR_IDS) {
    const entry = publicStarEntry(reviewed, starId, fullGrants);
    const record = reviewed.records.find((item) => item.starId === starId);
    assert.deepEqual(entry.publication, { state: 'released', audience: 'public' }, starId);
    assert.deepEqual(Object.keys(entry.content), ['paragraphs', 'facts'], starId);
    assert.deepEqual(entry.content.paragraphs, [record.editorial.summaryVi, ...record.limitationsVi], starId);
    // Disputed attributes are flagged rather than presented as settled.
    const affected = new Set(record.disputedReadings.flatMap((item) => item.affects));
    for (const key of ['element', 'dipper', 'transformation', 'governs']) assert.equal(entry.content.facts[key].disputed, affected.has(key), `${starId}.${key}`);
    assertPublicSafe(entry, `released ${starId}`);
    // The merged Star Meaning UI adapter accepts the released envelope and keeps only the paragraphs.
    // Synthetic release fixtures include the explicit provenance now required by the public adapter.
    const normalized = normalizeStarKnowledge({
        ...JSON.parse(JSON.stringify(entry)),
        provenance: { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE }
    }, starId);
    assert.equal(normalized.status, 'available', starId);
    assert.deepEqual([...normalized.record.paragraphs], entry.content.paragraphs, starId);
    assert.equal(stateOf(publicStarEntry(reviewed, starId)), 'withheld', `${starId}: repository policy still withholds`);
}
assert.equal(publicStarEntry(reviewed, 'that_sat', fullGrants).content.facts.transformation.termVi, null);
assert.equal(publicStarEntry(reviewed, 'thien_phu', fullGrants).content.facts.governs.disputed, true);
assert.deepEqual(publicStarEntry(reviewed, 'cu_mon', fullGrants).content.facts.governs.palaceIds, []);

// 5. The loader rejects an unexpected schema.
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'star-lib-root-'));
try {
    fs.mkdirSync(path.join(tmpRoot, path.dirname(STAR_LIBRARY_PATH)), { recursive: true });
    fs.writeFileSync(path.join(tmpRoot, STAR_LIBRARY_PATH), '{"schema":"other","records":[]}\n');
    assert.throws(() => loadStarLibrary(tmpRoot), /unexpected schema/);
} finally { fs.rmSync(tmpRoot, { recursive: true, force: true }); }

// 6. Nothing in backend/src imports the V1 library, so no route can serve it without a reviewed change.
//    (Star Knowledge V2 mounts routes/starRoutes.js on knowledge/stars/starReleaseV2.js, which reads only the
//    derived release artifact; its own boundary test is backend/test/starReleaseRuntime.test.mjs.)
const sourceFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const full = path.join(dir, item.name);
    return item.isDirectory() ? sourceFiles(full) : /\.(m?js)$/.test(item.name) ? [full] : [];
});
for (const file of sourceFiles(path.join(root, 'backend/src'))) {
    if (file.endsWith(`${path.sep}knowledge${path.sep}stars${path.sep}starLibrary.js`)) continue;
    assert(!/starLibrary(\.js)?['"]|star-library-v1/.test(fs.readFileSync(file, 'utf8')), `${path.relative(root, file)} imports the unreleased V1 star library`);
}

// 7. The packet validator passes on the committed packet and rejects unsafe edits.
assert.deepEqual(checkPacket(packetDir, { root }), []);
function mutated(edit) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'star-lib-'));
    try {
        for (const file of fs.readdirSync(packetDir)) fs.copyFileSync(path.join(packetDir, file), path.join(dir, file));
        const copy = JSON.parse(fs.readFileSync(path.join(root, STAR_LIBRARY_PATH), 'utf8'));
        edit(copy);
        fs.writeFileSync(path.join(dir, 'STAR_LIBRARY.json'), `${JSON.stringify(copy, null, 2)}\n`);
        return checkPacket(dir, { root }).join('\n');
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const cases = [
    [(lib) => { lib.records[0].attributes.element.evidence[0].lfSha256 = 'a'.repeat(64); }, /lfSha256 does not match/],
    [(lib) => { lib.records[1].attributes.element.evidence[0].endLine = 99999; }, /line range out of bounds/],
    [(lib) => { lib.records[2].status.publicRelease = 'owner_released'; }, /non-granting research vocabulary/],
    [(lib) => { lib.records[3].personalized = true; }, /forbidden claim|non-personalized/],
    [(lib) => { const e = lib.records[4].editorial; e.summaryVi = `${e.summaryVi} 紫微`; e.wordingSha256 = sha256(e.summaryVi); }, /must not contain Han/],
    [(lib) => { lib.records[5].editorial.summaryVi += ' thêm'; }, /wordingSha256 does not match/],
    [(lib) => { lib.records[6].editorial.sourceTextVisibleToAuthor = true; }, /independent wording/],
    [(lib) => { lib.records[7].attributes.element.confidence = 'HIGH'; }, /confidence must be MEDIUM or LOW/],
    [(lib) => { lib.records[8].themes = lib.records[8].themes.slice(0, 1); }, /needs 3-6 themes/],
    [(lib) => { lib.records.pop(); }, /14 main stars/],
    [(lib) => { lib.sourceFiles[Object.keys(lib.sourceFiles)[0]].fileLfSha256 = 'b'.repeat(64); }, /file hash changed/],
    [(lib) => { lib.records[9].themes[0].labelVi = '桃花'; }, /labelVi missing or contains Han/]
];
for (const [edit, expected] of cases) assert.match(mutated(edit), expected);

// Legacy prose must not be reused: an 8-word run copied from the legacy seed is rejected.
const legacy = JSON.parse(fs.readFileSync(path.join(root, 'backend/src/data/meanings/legacy-stars.v1.json'), 'utf8'));
const legacyText = JSON.stringify(legacy).match(/"([^"]*\s[^"]*\s[^"]*\s[^"]*\s[^"]*\s[^"]*\s[^"]*\s[^"]*\s[^"]*)"/)?.[1];
assert(legacyText, 'legacy seed has prose to test against');
assert.match(mutated((lib) => { const e = lib.records[10].editorial; e.summaryVi = `${legacyText} ${e.summaryVi}`.slice(0, 1400); e.wordingSha256 = sha256(e.summaryVi); }), /legacy prose/);

console.log('starLibrary tests passed');
