import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  PKG_DIR,
  REPO_ROOT,
  canonicalSha256,
  verifyWs4J1Contracts,
} from './verify.mjs';

function withTmpPkg(fn) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-ws4-j1-'));
  fs.cpSync(PKG_DIR, tmp, { recursive: true });
  try {
    fn(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function mutateAndRepin(tmp, mutator) {
  const jsonPath = path.join(tmp, 'j1-contract-proposal.v1.json');
  const readmePath = path.join(tmp, 'README.md');
  const doc = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const oldSha = doc.packageSha256;
  mutator(doc);
  const { packageSha256: _ignored, ...body } = doc;
  const newSha = canonicalSha256(body);
  doc.packageSha256 = newSha;
  fs.writeFileSync(jsonPath, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  fs.writeFileSync(readmePath, fs.readFileSync(readmePath, 'utf8').replace(oldSha, newSha), 'utf8');
}

test('WS4 J1-contract proposal & Supporting-34 exhaustion record passes full live verification and CLI --check', () => {
  const res = verifyWs4J1Contracts();
  assert.equal(res.ok, true);
  assert.equal(res.contractId, 'MDC-CT13-06-J1/1');
  assert.equal(res.proposalState, 'PROPOSED_NOT_ADOPTED');
  assert.equal(res.status, 'INERT');
  assert.equal(res.publication, 'WITHHELD');
  assert.equal(res.j1Candidates, 3);
  assert.equal(res.j1WitnessesVerified, 15);
  assert.equal(res.newDiscriminatorsVerified, 3);
  assert.equal(res.preservedDerivedMajorCells, 2);
  assert.deepEqual(res.supporting34, {
    total: 34,
    insufficient: 33,
    blocked: 1,
    blockedCells: ['hoa_cai:menh'],
    odSrcTb01Barred: 34,
    newLocalAdmissibleSources: 0,
  });

  const cliOut = execFileSync(
    process.execPath,
    ['docs/engineering/release-preparation/phase5d1-ws4-j1-contracts/verify.mjs', '--check'],
    { cwd: REPO_ROOT, encoding: 'utf8' },
  );
  assert.equal(JSON.parse(cliOut).ok, true);
});

test('negative controls: governance lock mutations and packageSha256/README drift fail closed', () => {
  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'j1-contract-proposal.v1.json');
    const doc = JSON.parse(fs.readFileSync(p, 'utf8'));
    doc.summaryCounts.readyForAuthoringToday = 1;
    fs.writeFileSync(p, JSON.stringify(doc, null, 2) + '\n', 'utf8');
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /PACKAGE_SHA256_MISMATCH/);
  });

  for (const [label, mutate] of [
    ['proposalState=ADOPTED', (d) => { d.proposalState = 'ADOPTED'; }],
    ['status=ACTIVE', (d) => { d.status = 'ACTIVE'; }],
    ['publication=RELEASED', (d) => { d.publication = 'RELEASED'; }],
    ['claimedReleasedDelta=1', (d) => { d.claimedReleasedDelta = 1; }],
    ['ownerAuthorized=true', (d) => { d.ownerAuthorized = true; }],
  ]) {
    withTmpPkg((tmp) => {
      mutateAndRepin(tmp, mutate);
      assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /GOVERNANCE_LOCK_BROKEN/, label);
    });
  }

  withTmpPkg((tmp) => {
    const rp = path.join(tmp, 'README.md');
    fs.writeFileSync(rp, fs.readFileSync(rp, 'utf8').replace('proposalState: "PROPOSED_NOT_ADOPTED"', 'proposalState: "REMOVED"'), 'utf8');
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /README_MISSING_GOVERNANCE_LOCK/);
  });
});

test('negative controls: tampered source spans, J2 conflict lines, and repinned witness outcomes fail closed', () => {
  withTmpPkg((tmp) => {
    mutateAndRepin(tmp, (d) => {
      d.j1Candidates[0].j1SourceSpan.clauseSha256 = '0'.repeat(64);
    });
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /J1_SOURCE_CLAUSE_SHA_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    mutateAndRepin(tmp, (d) => {
      d.j1Candidates[2].j1SourceSpan.phrase1Sha256 = '1'.repeat(64);
    });
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /J1_LOCATOR_PHRASE1_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    mutateAndRepin(tmp, (d) => {
      d.j1Candidates[2].conflictAndExclusionClauses[1].lfSha256 = '2'.repeat(64);
    });
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /J2_CLAUSE_SHA_MISMATCH/);
  });

  // Repinned witness outcome tamper on new J2:669 discriminator
  withTmpPkg((tmp) => {
    mutateAndRepin(tmp, (d) => {
      const w = d.j1Candidates[2].witnesses.find((x) => x.id === 'TLU-TA-W4-NEW-EXCLUDED-J2-669');
      w.expectedByAlternative.baselineInert.applicability = 'APPLIES';
    });
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /WITNESS_AST_EVAL_MISMATCH/);
  });

  // Repinned witness cast tamper on new tham_lang discriminator
  withTmpPkg((tmp) => {
    mutateAndRepin(tmp, (d) => {
      const w = d.j1Candidates[1].witnesses.find((x) => x.id === 'TL-TA-W2-NEW-AND-TPTC-WITH-KY');
      w.cast.day = 8;
    });
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /CANONICAL_WITNESS_CONTRACT_MISMATCH/);
  });

  // Repinned AST alternative rewrite to drop J2:772 exclusion (with all 4 witnesses coherently updated) still fails non-circular canonical check
  withTmpPkg((tmp) => {
    mutateAndRepin(tmp, (d) => {
      d.j1Candidates[0].astAlternatives.ALT_A_THIEN_HINH_WITH_J2_772_EXCLUSION.exclusion = null;
      for (const w of d.j1Candidates[0].witnesses) {
        w.expectedByAlternative.ALT_A_THIEN_HINH_WITH_J2_772_EXCLUSION = structuredClone(
          w.expectedByAlternative.ALT_A_THIEN_HINH_NO_EXCLUSION,
        );
      }
    });
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /WITNESS_CANONICAL_OUTCOME_MISMATCH/);
  });
});

test('negative controls: preserved derived major cells, supporting-34 exhaustion, and hygiene checks fail closed', () => {
  withTmpPkg((tmp) => {
    mutateAndRepin(tmp, (d) => {
      d.preservedDerivedMajorCells.pop();
    });
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /PRESERVED_DERIVED_MAJOR_CELLS_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    mutateAndRepin(tmp, (d) => {
      const hc = d.supporting34ExhaustionRecord.cells.find((c) => c.cell === 'hoa_cai:menh');
      hc.classification = 'INSUFFICIENT';
    });
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /SUPPORTING34_CELL_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    mutateAndRepin(tmp, (d) => {
      d.supporting34ExhaustionRecord.newLocalAdmissibleSourcesCount = 1;
    });
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /SUPPORTING34_EXHAUSTION_SUMMARY_INVALID/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/\n/g, '\r\n'), 'utf8');
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /CRLF_FORBIDDEN/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    const leak = 'D:' + '/Project/' + 'secret';
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + `leak ${leak}\n`, 'utf8');
    assert.throws(() => verifyWs4J1Contracts({ pkgDir: tmp }), /LOCAL_PATH_LEAK/);
  });
});
