// Tests for validate-contextual-stars-v2.mjs. Run from any directory:
// node --test docs/knowledge/research/contextual-stars-v2/validate-contextual-stars-v2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PACKET_DIR, checkPacket } from './validate-contextual-stars-v2.mjs';

function withTempDir(fn) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'csi2-'));
    try { return fn(d); } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
const read = (name) => JSON.parse(fs.readFileSync(path.join(PACKET_DIR, name), 'utf8'));
const checkEdited = (name, edit) => withTempDir((d) => {
    fs.cpSync(PACKET_DIR, d, { recursive: true });
    const data = read(name);
    edit(data);
    fs.writeFileSync(path.join(d, name), `${JSON.stringify(data, null, 2)}\n`);
    return checkPacket(d).join('\n');
});
const flip = (hash) => (hash[0] === '0' ? '1' : '0') + hash.slice(1);

test('the committed packet passes', () => {
    assert.deepEqual(checkPacket(), []);
});

test('every V1 exclusion is reclassified exactly once, with policy vocabulary only', () => {
    assert.match(checkEdited('RECLASSIFICATION.json', (r) => { r.entries.pop(); }), /not reclassified/);
    assert.match(checkEdited('RECLASSIFICATION.json', (r) => { r.entries.push({ ...r.entries[0] }); }), /duplicate/);
    assert.match(checkEdited('RECLASSIFICATION.json', (r) => { r.entries[0].revisedClassification = 'SENSITIVITY_HEALTH'; }), /classification SENSITIVITY_HEALTH|topic/);
    assert.match(checkEdited('RECLASSIFICATION.json', (r) => { r.entries[0].candidateId = 'CSI-v1-tu_vi-menh-01'; }), /not a V1 EXCLUDED candidate/);
    assert.match(checkEdited('RECLASSIFICATION.json', (r) => { r.entries[0].topicDriven = 'yes'; }), /topicDriven must be boolean/);
});

test('publication stays withheld and unapproved seat grades stay unapproved', () => {
    assert.match(checkEdited('RECLASSIFICATION.json', (r) => { r.entries[0].publicationEligibility = 'RELEASED'; }), /WITHHELD|forbidden granting value/);
    assert.match(checkEdited('RECLASSIFICATION.json', (r) => {
        const e = r.entries.find((x) => (x.sourceSeatGrade ?? []).length); e.sourceSeatGrade[0].approved = 'pending';
    }), /approved:false/);
    assert.match(checkEdited('RECLASSIFICATION.json', (r) => {
        const e = r.entries.find((x) => x.publicationRestriction); e.publicationRestriction.codes = ['MORALITY'];
    }), /publicationRestriction codes/);
});

test('locators are recomputed; a hashless or unknown-source locator is malformed', () => {
    assert.match(checkEdited('RECLASSIFICATION.json', (r) => { const l = r.entries[0].sourceRef[0]; l.lfSha256 = flip(l.lfSha256); }), /lfSha256 mismatch/);
    assert.match(checkEdited('CLAIMS.json', (c) => { delete c.claims[0].sourceRef[0].lfSha256; }), /without a valid lfSha256/);
    assert.match(checkEdited('CLAIMS.json', (c) => { c.claims[0].sourceRef[0].source = 'J9'; }), /unknown source J9/);
});

test('claims name their candidate, carry attribution and use the polarity vocabulary', () => {
    assert.match(checkEdited('CLAIMS.json', (c) => { c.claims[0].polarity = 'POSITIVE'; }), /polarity POSITIVE/);
    assert.match(checkEdited('CLAIMS.json', (c) => { c.claims[0].claimId = 'CLM-other'; }), /does not name its candidate/);
    assert.match(checkEdited('CLAIMS.json', (c) => { delete c.claims[0].attribution; }), /no attribution/);
    assert.match(checkEdited('CLAIMS.json', (c) => { c.claims[0].candidateId = 'CSI-v1-tu_vi-menh-99'; c.claims[0].claimId = 'CLM-CSI-v1-tu_vi-menh-99'; }), /unknown candidate/);
});

test('granting values and long Han runs are refused', () => {
    assert.match(checkEdited('CLAIMS.json', (c) => { c.claims[0].status = 'EXPERT_APPROVED'; }), /forbidden granting value/);
    assert.match(checkEdited('CLAIMS.json', (c) => { c.claims[0].claim += ' 紫微天府同宮'; }), /Han run longer than 4/);
});
