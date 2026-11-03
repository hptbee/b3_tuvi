import test from 'node:test';
import assert from 'node:assert/strict';
import { checkWave2fHandoff, WAVE2F_HANDOFF_IDENTITIES } from './prepare-wave2f-fresh-review.mjs';

function inputs() {
  const records = WAVE2F_HANDOFF_IDENTITIES.map(([unitId, token, digest]) => ({
    unitId, token, contentDigest: digest, publication: 'WITHHELD', activeReviewDecisions: 0,
  }));
  return {
    identities: { records },
    audit: {
      registeredReviewExecuted: false, publicationAuthorization: 'NONE',
      reports: WAVE2F_HANDOFF_IDENTITIES.map(([, token, digest]) => ({
        recordId: `v3-interpretation-units.${token}`, digest, status: 'UNVERIFIED',
      })),
    },
    transcript: { historyCompleteness: 'BLOCKED_FIRST_ROUND_NOT_PROVIDED', publicationAuthorization: 'NONE' },
    ledger: { entries: WAVE2F_HANDOFF_IDENTITIES.map(([, token, digest]) => ({
      starId: token, contentDigest: digest, aiVerification: [],
    })) },
    release: { candidates: WAVE2F_HANDOFF_IDENTITIES.map(([, token]) => ({
      candidateId: token, publication: 'withheld',
    })) },
  };
}

test('accept only five exact withheld review handoffs without authorizing release', () => {
  assert.deepEqual(checkWave2fHandoff(inputs()), []);
});

test('reject silent change of review-history status or unregistered approval', () => {
  const s = inputs();
  s.transcript.historyCompleteness = 'COMPLETE';
  s.ledger.entries[0].aiVerification.push({ decision: 'approved' });
  assert.ok(checkWave2fHandoff(s).includes('HISTORY_GAP_NOT_DISCLOSED'));
  assert.ok(checkWave2fHandoff(s).some(x => x.startsWith('LEDGER_DRIFT:')));
});

test('reject unverified prior report rewritten as an approval or incorrectly released record', () => {
  const s = inputs();
  s.audit.reports[1].status = 'APPROVED';
  s.release.candidates[1].publication = 'released';
  s.release.candidates[1].publicContent = { paragraphs: ['leak'] };
  assert.ok(checkWave2fHandoff(s).some(x => x.startsWith('WIP_EVIDENCE_DRIFT:')));
  assert.ok(checkWave2fHandoff(s).some(x => x.startsWith('PUBLICATION_DRIFT:')));
});

test('reject changed digest, missing unit, and malformed audit input', () => {
  const s = inputs();
  s.identities.records[2].contentDigest = '0'.repeat(64);
  s.audit.reports.pop();
  assert.ok(checkWave2fHandoff(s).some(x => x.startsWith('IDENTITY_DRIFT:')));
  assert.ok(checkWave2fHandoff(s).some(x => x.startsWith('WIP_EVIDENCE_DRIFT:')));
  assert.deepEqual(checkWave2fHandoff({ ...s, ledger: {} }), ['INPUT_SHAPE']);
});
