import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  FORMATIONS_JSON_PATH,
  FORMATIONS_MD_PATH,
  README_PATH,
  TUHOA_JSON_PATH,
  TUHOA_MD_PATH,
  verifyWave15FormationsAndTuHoa,
} from '../../docs/engineering/release-preparation/advanced-wave15-formations-and-tuhoa/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 15 PR 2 — 15 Missing Trung Châu Formations & Cross-School Tứ Hóa Evidence', () => {
  it('passes deterministic LF, link, path-hygiene, SHA-256, 64+36 span, and 60 live witness checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave15FormationsAndTuHoa();
    assert.equal(res.wsCSpansChecked, 64);
    assert.equal(res.wsCWitnessesChecked, 60);
    assert.equal(res.wsDSpansChecked, 36);
  });

  it('pins exact Workstream C & D package digests and AI_NO_DECISION locks in companion docs', () => {
    const formDoc = JSON.parse(fs.readFileSync(FORMATIONS_JSON_PATH, 'utf8'));
    const tuhoaDoc = JSON.parse(fs.readFileSync(TUHOA_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const formMd = fs.readFileSync(FORMATIONS_MD_PATH, 'utf8');
    const tuhoaMd = fs.readFileSync(TUHOA_MD_PATH, 'utf8');

    assert.equal(readme.includes(formDoc.packageSha256), true);
    assert.equal(readme.includes(tuhoaDoc.packageSha256), true);
    assert.equal(formMd.includes(formDoc.packageSha256), true);
    assert.equal(tuhoaMd.includes(tuhoaDoc.packageSha256), true);
    assert.equal(formMd.includes('combo_41a'), true);
    assert.equal(tuhoaMd.includes('AI_NO_DECISION'), true);
  });
});
