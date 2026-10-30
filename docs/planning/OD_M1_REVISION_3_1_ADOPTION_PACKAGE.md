# M1 revision 3.1 adoption package (proposed, not adopted)

**Record identity:** `OD-M1-ATTEST-01/adoption-package-v1`. **Status: `PROPOSED_NOT_ADOPTED`.**

**Prepared by:** an AI governance agent (Lead D, Claude Opus 5.5, `claude-opus-5-5`) at baseline `origin/main` `e225984a`. The work was delegated by an orchestrating agent. That delegation is not an owner decision.

**What this record is not:**
- It adopts nothing. It records no approval, review, attestation, ledger entry or disclosure, and it publishes nothing.
- It does not change [RELEASE_GOVERNANCE_V2.md](../tuvi/RELEASE_GOVERNANCE_V2.md). That file is hash-pinned by research input pins, and its LF sha256 at this baseline is `1f4d8818bee55cddacbf142e0df30c6268cfc1b9adc9aeeff7c12f5ca5974374`, the same hash the decision record was written against. So the prepared amendment text needs no re-basing.
- It does not repeat the evidence of [OD_M1_ATTESTATION_DECISION.md](OD_M1_ATTESTATION_DECISION.md) (`OD-M1-ATTEST-01/proposal-v1`). The policy text for revision 3.1 (R1–R4, English and Vietnamese) is §6 of that record and is not copied here. This package adds R5, the adoption mechanism, and the engineering that is now ready.

Labels are those of the decision record: `SOURCE_FACT`, `ENGINEERING_DECISION`, `OWNER_ADOPTION_REQUIRED` and `BLOCKED`.

## 1. What is ready (engineering, inert)

| Item | State | Evidence | Label |
| --- | --- | --- | --- |
| Phase 0 validator (`b3.ai-review-attestation/1`) | Merged in #290 and inert | `backend/src/knowledge/attestation/reviewAttestation.js`, `hostTranscript.js`; C01–C07 | `SOURCE_FACT` |
| Phase 1 enforcer | **Built, INERT.** It has no flag and no environment switch. | `scripts/release/validate-attestation-enforce.mjs`, `backend/src/knowledge/attestation/policyAdoption.js`, tests E01–E14 | `ENGINEERING_DECISION` |
| Adoption record reader (`b3.policy-adoption/1`) | Built. No record exists. | `ADOPTION_PATH = docs/knowledge/releases/policy-adoptions/OD-M1-ATTEST-01.adoption.json` (CODEOWNERS `/docs/knowledge/releases/`) | `ENGINEERING_DECISION` |
| Per-record V3 superseded digests (M1 task 2) | The shared function now returns `supersededByRecord`, and the checker consumes it. Behaviour is unchanged. | `v3Revisions.js`, `buildV3Release.mjs`, `check-star-ledger.mjs`; `backend/test/v3RevisionsSuperseded.test.mjs` | `ENGINEERING_DECISION` |
| Gateway fails closed on more than one match (M1 task 3) | Already merged | `v3Runtime.js:50`; `v3RuntimeSelection.test.mjs`, `v3PublicGateway.test.mjs` | `SOURCE_FACT` |
| Checker integration, `ci.yml` wiring, CODEOWNERS line, C01/C03 retirement | **Not done.** These need gate G6. | n/a | `OWNER_ADOPTION_REQUIRED` |

### 1.1 How the enforcer stays inert and cannot self-activate

The enforcer decides activation **only from trusted commits, never from the change under review**. It resolves the merge-base exactly as `check-star-ledger.mjs` does (`RESEARCH_CI_BASE`, the GitHub event, or the merge-base with `origin/main`). It also reads the **target tips**, and fails with `ADOPTION_BRANCH_PREDATES` (the branch must be rebased) when any of them holds an adoption record that the merge-base lacks:

| Run | Target tips read |
| --- | --- |
| Pull request | `pull_request.base.sha`, and the live `origin/<GITHUB_BASE_REF>` |
| Push | the push's `before` and `origin/<default branch>` |
| CI run with `RESEARCH_CI_BASE` set | that sha and `origin/main` |
| Local run | `origin/main` |

If a tip cannot be resolved, CI fails closed with `TARGET_TIP_UNAVAILABLE`. A re-run on a stale pull-request payload still checks the live target branch, but only as fresh as the runner's fetch. G6 should therefore also turn on the "require branches to be up to date before merging" ruleset. A local run with a stale `origin/main` checks against that stale tip, so the owner must `git fetch` first.

| Base state | Head change | Result |
| --- | --- | --- |
| No adoption record | anything without attestations or unsafe paths (a symlink, or a non-file at a governed path) | `INERT`, pass. Today's behaviour is unchanged. |
| No adoption record, but the target tip has one | anything | **FAIL** `ADOPTION_BRANCH_PREDATES` |
| No adoption record | adds an attestation file or directory entry | **FAIL** `ATTESTATION_BEFORE_ADOPTION` |
| No adoption record | adds the adoption record | Still `INERT` for this change. The record must be valid against the head governance text, which must hold the `Revision 3.1: host attestation` marker, must not hash to the pre-amendment value, and must equal `governance.sha256`. The change must also be **isolated**. It may touch only the record, the governance file, research pin files, `.github/CODEOWNERS`, the docs inventory and `docs/planning/*.md`, and it may not append an AI decision, add an attestation or add an AI profile. Otherwise **FAIL** `ADOPTION_NOT_ISOLATED`. Only `input-pins.json` or `source-pins.json` files sitting directly in a research packet directory, or in its `evidence/` subdirectory, count as pin files. Any other file that pins the governance hash is updated in a separate PR. |
| Valid adoption record | appends an AI decision | `ACTIVE`. The change needs exactly one valid recorded-mode attestation at `attestationPath(...)`, plus all set and immutability checks. The transcript is verified locally by the owner with `validate-attestation.mjs`. |
| Valid adoption record | modifies or removes the record | **FAIL** `ADOPTION_IMMUTABLE_MODIFIED` or `ADOPTION_IMMUTABLE_REMOVED`. A PR cannot switch enforcement off. |
| Invalid adoption record (malformed, not the owner, placeholder, future time, governance marker missing) | anything | **FAIL** `ADOPTION_INVALID_AT_BASE` (state `INVALID`). It is never treated as inert. |
| No trusted base | anything | CI fails closed. A local run needs `STAR_LEDGER_LOCAL_UNTRUSTED=1` and reports `LOCAL_NON_AUTHORITATIVE`. |

**Residual risk (stated, not hidden).** Authenticity rests on the trust root that every release control already uses: the record reaches the base only through a merge to `main` by the owner, reviewed under CODEOWNERS. The checker cannot verify GitHub authorship. A principal that can push to `main` directly can forge any record, and that is equally true of ledgers and reports today. While Actions is disabled (ADMIN-1), the owner's local run of the enforcer is the only control. `backend/src/knowledge/attestation/` is **not yet covered by CODEOWNERS**, so a PR could weaken the validity rules without owner review. Step 2 below adds that line before adoption.

### 1.2 Deviation from the Phase 0 spec (owner review needed)

[M1_ATTESTATION_IMPLEMENTATION_SPEC.md](../engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md) §11 lists Phase 1 as "not in scope; needs gates G1 and G6". It places enforcement inside `check-star-ledger.mjs`. This package departs from it in two ways:

- **What is built.** It builds the enforcer now, as a separate command that nothing calls or imports, and that is inert without a base adoption record. Activating it still needs G1 (the record) and G6 (CI wiring).
- **Where enforcement lives.** It is a separate command wired by `ci.yml`, not code inside the checker. That keeps C01's "the checker does not reach the attestation module" true until G6, and the checker's behaviour byte-identical.

This is an `ENGINEERING_DECISION` that the owner accepts or rejects in ordinary PR review. If the owner rejects it, the enforcer files can be deleted without affecting anything else.

## 2. R5: prepared policy text for the adoption mechanism (`OWNER_ADOPTION_REQUIRED`)

This text goes with R1–R4 into revision 3.1. It is added to §9.2 after R4.

> - **`policy-adoptions/OD-M1-ATTEST-01.adoption.json`** `b3.policy-adoption/1`, exactly `schema`, `decisionId`, `policy`, `revision` (`"3.1"`), `adoptedBy` (`kind: "owner"`, `login` = the bootstrap owner), `adoptedAt`, `ownerStatement` (`kind`, `url` of the owner's statement on GitHub), `governance` (`path`, LF `sha256` of this document with revision 3.1), `gates` (`G1: "ADOPTED"`, `G6: "AUTHORIZED"`) and `enforcement`. The bootstrap owner adds it in a change that adds no AI decision, attestation or AI profile. Revision 3.1 is enforced on every AI decision appended once this record is on `main`. A change whose merge-base predates the record, while `main` holds it, is refused until it is rebased. The record is immutable, and a change that modifies or removes it is refused.

**Tiếng Việt (bản dịch tương đương; bản tiếng Anh được thông qua là bản gốc).**

> - **`policy-adoptions/OD-M1-ATTEST-01.adoption.json`** `b3.policy-adoption/1`, có đúng các khóa `schema`, `decisionId`, `policy`, `revision` (`"3.1"`), `adoptedBy` (`kind: "owner"`, `login` là chủ sở hữu khởi tạo), `adoptedAt`, `ownerStatement` (`kind`, `url` dẫn đến tuyên bố của chủ sở hữu trên GitHub), `governance` (`path`, `sha256` LF của tài liệu này khi đã có bản sửa đổi 3.1), `gates` (`G1: "ADOPTED"`, `G6: "AUTHORIZED"`) và `enforcement`. Chủ sở hữu khởi tạo thêm bản ghi này trong một thay đổi không thêm quyết định AI, attestation hay hồ sơ AI nào. Bản sửa đổi 3.1 được thực thi với mọi quyết định AI được thêm vào kể từ khi bản ghi này có trên `main`. Thay đổi nào có merge-base cũ hơn bản ghi, trong khi `main` đã có nó, đều bị từ chối cho đến khi được rebase. Bản ghi là bất biến; mọi thay đổi sửa hoặc xóa nó đều bị từ chối.

## 3. Exact owner adoption steps

Each step is a separate PR. None of them may be performed by an AI agent on the owner's behalf. An agent may prepare the diff, but the owner's statement and merge are the adoption.

1. **ADMIN-1.** Re-enable GitHub Actions, and obtain a hosted PASS on `main`.
2. **Decision record (G1, G2/OD-1b, G3/OD-1c, G4/OD-2, G6).** From the owner's account, post a statement on the PR that adopts R1–R5 as written, or with named edits. Each of the other gates is answered explicitly. The PR:
   - applies R1–R5 (EN and VI) to `RELEASE_GOVERNANCE_V2.md`;
   - updates the research input pins that hash that file. Pinned packets fail on purpose, so each pin update is reviewed;
   - adds `docs/knowledge/releases/policy-adoptions/OD-M1-ATTEST-01.adoption.json`, with `governance.sha256` equal to the new LF hash and `ownerStatement.url` pointing at the owner's statement;
   - adds `/backend/src/knowledge/attestation/ @hptbee` to `.github/CODEOWNERS`. Better still, add it in an earlier PR of its own.

   It contains nothing else. `node scripts/release/validate-attestation-enforce.mjs` must print `INERT … PASSED` with the note that the adoption was added in this change.
3. **G6 wiring PR, after step 2 is merged.** It:
   - adds `node --test scripts/release/validate-attestation*.test.mjs` and `node scripts/release/validate-attestation-enforce.mjs` to `ci.yml`, next to `check-star-ledger`;
   - retires tripwire C03, and narrows C01 to "reachable only through `validate-attestation-enforce.mjs`".

   On this PR the enforcer prints `ACTIVE … PASSED`, because no decision is appended.
4. **G4 = T1 disclosure PR (if adopted).** It appends the `tu_vi` disclosure of decision record §4.4, with no attestation. Any attempt to attest `tu_vi` fails with `ATTEST_RETROACTIVE`.
5. **G5 = K1a PR (if adopted).** These are the steps S2–S4 of decision record §5: a `b3.v3-editorial-revisions/2` owner-correction motivation and an `OWNER_CORRECTIONS` table. Each record shows `WITHHELD`, and no `WARNING … is RELEASED` line appears.

## 4. Dispositions prepared, not decided

| Topic | Prepared position | Label |
| --- | --- | --- |
| Historical `tu_vi` provenance | `RETAINED_PRE_AMENDMENT_PROVENANCE_SHORTFALL_DISCLOSED`. No post-hoc attestation: the enforcer and the validator refuse one with `ATTEST_RETROACTIVE`. No withdrawal unless the owner separately chooses T3. | `OWNER_ADOPTION_REQUIRED` (G4) |
| Approved-but-flawed V3 text (Thiên Tướng / Quan Lộc; optional Vũ Khúc polish) | K0 today, which is the only compliant state. K1a with invariants I1–I6 only after G5. No manufactured rejection, and no re-review of the flawed digest. | `OWNER_ADOPTION_REQUIRED` (G5) |
| Ledger compatibility | No change to the ledger, report or artifact schema, and none to the policy id (`b3-release-policy/3`). Attestations and the adoption record sit outside `ai-reviews/`, so builders and `reportsSha256` never see them (C04–C06). | `ENGINEERING_DECISION` |
| Reviewer independence | Checked mechanically after G1: one agent per transcript, no self-attestation, the transcript binds the report, the report is not edited after review, and no reuse across attestations. Whether the reviewer relied on out-of-bundle material stays unverifiable. | Checks `ENGINEERING_DECISION`; reliance `BLOCKED` |
| Release-builder preservation | The builders, evaluator and runtimes do not import the attestation modules (C01). Builder `--check` output is byte-identical with attestations present (C06). The enforcer is a separate read-only command. | `SOURCE_FACT` (tests) |
| Provider confirmation of request ids | No channel exists, and no record ever claims it (`providerConfirmed: false`). | `BLOCKED` |

## 5. Verification for this package

The results are recorded in the PR that adds this file. The local commands are:

```sh
node --test scripts/release/validate-attestation-enforce.test.mjs scripts/release/validate-attestation.test.mjs scripts/release/validate-attestation-compat.test.mjs
node --test scripts/release/check-star-ledger.test.mjs scripts/release/ai-review-tools.test.mjs
node scripts/release/check-star-ledger.mjs
node scripts/release/validate-attestation-enforce.mjs   # INERT, PASSED
node backend/scripts/buildStarRelease.mjs --check && node backend/scripts/buildContextualRelease.mjs --check && node backend/scripts/buildV3Release.mjs --check
```

Hosted CI: `PENDING_QUOTA` / `NOT_RUN` (Actions disabled). No local result here is a hosted PASS.
