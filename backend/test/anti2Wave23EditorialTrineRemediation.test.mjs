import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PACKAGE_JSON_PATH,
  README_PATH,
  pr968TrineDisclosureOf,
  trineFindingsWith,
  verifyWave23EditorialTrineRemediation,
} from '../../docs/engineering/release-preparation/editorial-wave23-trine-disclosure-remediation/verify.mjs';
import { readV3Inputs, V3_LIBRARY } from '../scripts/buildV3Release.mjs';
import { recordOf } from '../src/knowledge/v3Release/v3Content.js';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 23 (A06-A08) — PR #968 Forensics & Staged Trine-Disclosure Remediation', () => {
  it('passes deterministic LF, link, path-hygiene, SHA-256, v3Content, Rule G, source-span, and 64 ENGINE_CAST witness checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave23EditorialTrineRemediation();
    assert.equal(res.ok, true);
    assert.equal(res.clearedFalsePositivesCount, 25);
    assert.equal(res.hardFailuresCount, 12);
    assert.equal(res.newOffendersCount, 4);
    assert.equal(res.remediatedCount, 16);
    assert.equal(res.committedBaselineCount, 75);
    assert.equal(res.simulatedPostRemediationPr968Hard, 0);
    assert.equal(res.simulatedPostRemediationPr968NewOffenders, 0);
  });

  it('enforces strict INERT/WITHHELD/AI_NO_DECISION locks, 5-point handoff, and PR #968 pass on every staged correction', () => {
    const doc = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');

    assert.equal(doc.status, 'INERT');
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.registeredInV3Release, false);
    assert.equal(doc.interpretationAllowed, false);
    assert.equal(doc.ownerAuthorized, false);
    assert.equal(doc.releaseAuthorized, false);
    assert.equal(doc.isPermissionToPublish, false);
    assert.equal(doc.claimedReleasedDelta, 0);
    assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
    assert.equal(doc.rights, 'UNRESOLVED');
    assert.equal(doc.expertVerified, false);
    assert.equal(doc.decisionOutcome, 'AI_NO_DECISION');

    assert.equal(readme.includes(doc.packageSha256), true);
    assert.equal(readme.includes('Handoff Point 5'), true);

    const inputs = readV3Inputs(V3_LIBRARY);
    const packet = JSON.parse(inputs.packet);
    const byStar = new Map(packet.records.map((r) => [r.starId, r]));

    for (const item of doc.workstreamA07StagedRemediations.records) {
      const base = byStar.get(item.candidateId);
      const rev = item.stagedRevisionCandidate;
      const candidateRecord = recordOf(base.definition, {
        candidateVersion: `${base.editorialDefinition.candidateVersion}+r${rev.revision}`,
        editorial: rev.editorial,
        sentenceMap: rev.sentenceMap,
        revision: {
          revision: rev.revision,
          baseDigest: rev.baseDigest,
          motivatedBy: rev.motivatedBy,
          rationale: rev.rationale,
        },
        ...(base.editorialDefinition.servedUnder ? { servedUnder: base.editorialDefinition.servedUnder } : {}),
      });
      const verdict = pr968TrineDisclosureOf(candidateRecord);
      assert.ok(verdict && verdict.opposite && verdict.trine, `${item.unitId} must pass PR #968 trine disclosure`);
      assert.deepEqual(trineFindingsWith([candidateRecord], [], pr968TrineDisclosureOf), {
        hard: [],
        offenders: [],
        newOffenders: [],
      });
    }
  });
});
