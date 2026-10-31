# M1 governance: recommended final decisions (not adopted)

**Record identity:** `OD-M1-FINAL-01/v1`. **Status: `RECOMMENDED_PENDING_OWNER_ADOPTION`.**

**Prepared by:** an AI governance agent (Lead B, Claude Opus 5.5, `claude-opus-5-5`) at baseline `origin/main` `e30e0987`. An orchestrating agent delegated the choice of a recommendation. That delegation is not an owner decision.

**What this record is not:**
- It adopts nothing and authorises nothing. It writes no `authorizedBy`, adoption record, ledger entry, attestation or disclosure.
- It does not change [RELEASE_GOVERNANCE_V2.md](../tuvi/RELEASE_GOVERNANCE_V2.md), any registry, ledger, enforcement code, `.github/`, `scripts/research/` or frozen research.
- It changes no GitHub setting. Every GitHub fact below comes from read-only `GET` calls.

It selects one outcome per open question in [OD_M1_GOVERNANCE_DECISION_MATRIX.md](OD_M1_GOVERNANCE_DECISION_MATRIX.md), and it adds three findings that change how adoption can happen: the plan has no branch protection, the agent sessions act as the owner's own GitHub account, and #319's authorization check is syntax only. The earlier records hold the evidence and the policy text:
- [OD_M1_ATTESTATION_DECISION.md](OD_M1_ATTESTATION_DECISION.md) has R1–R4, the `tu_vi` evidence and the K1a invariants I1–I6;
- [OD_M1_REVISION_3_1_ADOPTION_PACKAGE.md](OD_M1_REVISION_3_1_ADOPTION_PACKAGE.md) has R5 and the enforcer design;
- [OD_M1_GOVERNANCE_CLOSURE.md](OD_M1_GOVERNANCE_CLOSURE.md) has options K0–K4 and the Sprint AB report audit;
- [OD_RESEARCH_FREEZE_EOL_CORRECTION.md](OD_RESEARCH_FREEZE_EOL_CORRECTION.md) has the EOL evidence;
- [M1_PHASE1_ENFORCER_SECURITY_REVIEW.md](../engineering/M1_PHASE1_ENFORCER_SECURITY_REVIEW.md) defines GAP-P1-01 to -04.

Labels: `SOURCE_FACT` (checked here, with the method), `ENGINEERING_DECISION`, `OWNER_ADOPTION_REQUIRED`, `BLOCKED`.

## 1. Evidence collected for this record

| # | Check (read-only) | Result | Label |
| --- | --- | --- | --- |
| V1 | `gh api repos/hptbee/b3_tuvi` | `private: true`, `visibility: private`, owner type `User`, default branch `main` | `SOURCE_FACT` |
| V2 | `gh api repos/hptbee/b3_tuvi/branches/main/protection` | HTTP 403: "Upgrade to GitHub Pro or make this repository public to enable this feature." | `SOURCE_FACT` |
| V3 | `gh api repos/hptbee/b3_tuvi/rulesets` | HTTP 403, same message | `SOURCE_FACT` |
| V4 | `gh api repos/hptbee/b3_tuvi/actions/permissions` | `{"enabled": false}`. GitHub Actions is disabled. | `SOURCE_FACT` |
| V5 | `gh auth status`, `gh api user` | The CLI that agent sessions use on this host is logged in as **`hptbee`**, the bootstrap owner, with scopes `repo`, `workflow`, `gist`, `read:org`. The repository's only collaborator is `hptbee`. | `SOURCE_FACT` |
| V6 | `gh api repos/hptbee/b3_tuvi/pulls/319` | PR #319 (an agent's hardening PR) was opened by `hptbee` and merged by `hptbee`. It has no review. | `SOURCE_FACT` |
| V7 | `gh api users/hptbee/ssh_signing_keys`, `gpg_keys` | Both empty. No commit can carry an SSH or GPG signature verified as `hptbee`'s own key. (S/MIME signatures verify without a registered key, and OA-1 excludes them.) Merge commits are GitHub web-flow signatures, which say nothing about who clicked merge. | `SOURCE_FACT` |
| V8 | `.github/CODEOWNERS` at `e30e0987` | Includes `/backend/src/knowledge/attestation/`, `/docs/tuvi/RELEASE_GOVERNANCE_V2.md`, `personalPrediction.js` and `palaceCatalog.js` (added by #319). The header says the file enforces nothing without a Code Owners ruleset. | `SOURCE_FACT` |
| V9 | `node scripts/release/validate-attestation-enforce.mjs` | `attestation enforcement INERT (base e30e0987…): PASSED (0 problem(s)); revision 3.1 not adopted` | `SOURCE_FACT` (local) |
| V10 | `node --test` on `freeze-eol-correction`, `validate-attestation-governance`, `validate-attestation-enforce`, `validate-research` tests | 114 tests: 110 pass, 3 fail, 1 skipped, 0 `todo`. The 3 failures (tests 77, 107, 109 in `validate-research.test.mjs`) are the three known EOL `Frozen research file modified` problems, which R-1 resolves. Every #319 test passes, including the former `todo` cases G01b, G01c, G04b and G04c. | `SOURCE_FACT` (local) |
| V11 | `validate-research.mjs`; `freeze-research.mjs --check` | exit 1, `problems:3`; exit 1, `{"wouldAdd":0,"changedExisting":3,"pinBlobMismatch":3,"eolEquivalentPin":3,"overridesUnauthorised":0}` | `SOURCE_FACT` (local) |
| V12 | `authorizationStated()` called on sample strings | Passes `hptbee https://github.com/hptbee/b3_tuvi/pull/1` and `hptbee https://github.com/hptbee/b3_tuvi/pull/99999999`. That is an unrelated PR and a PR that does not exist. | `SOURCE_FACT` |
| V13 | Batch37 provenance (`git log`, `gh pr view 84`, PR comments and reviews) | The overrides and both `policyChanges` entries came in with commit `0b228428` (author `Tung`, 2026-10-18), on branch `codex/knowledge-final-three-batch-37`, in PR #84. A later commit, `f7eabd6c` (12:07Z), changed the `knowledge-first-batch-37/validate.mjs` override sha256 under the same `authorizedBy` text. PR #84 was opened by `hptbee` and merged by `hptbee` at 12:09Z. It has 0 comments and 0 reviews, and its body has no authorization text. The `authorizedBy` value is "User request: fix conflict with main; …". | `SOURCE_FACT` |

**Consequences.**
- **No server-side control exists.** On this plan, `main` cannot be protected (V2, V3), so CODEOWNERS is advisory. Actions is off (V4), so no hosted check runs.
- **Owner identity cannot be told apart from agent actions.** Agents act through the owner's own token (V5, V6). A PR, issue, comment, approval or merge made "as `hptbee`" is therefore no evidence that the human owner acted. That covers every "owner statement URL" the earlier packages rely on, and every `authorizedBy` that cites one.
- **GitHub would refuse the owner's review.** GitHub does not let a PR's author approve their own PR. With every agent PR opened as `hptbee`, a "Require review from Code Owners" ruleset would block every PR or force an admin bypass, even after an upgrade.

## 2. Decision table

| Gate | Current state | Recommended decision | Engineering state | Genuine owner action required |
| --- | --- | --- | --- | --- |
| **OA-0** Credential separation (new) | Agents use the owner's `hptbee` token (V5) | **Adopt.** Agents get a separate, new dedicated machine account, added as a collaborator with write access only (never admin). **Every** owner credential is removed from the agent host: <ul><li>the gh keyring;</li><li>Git Credential Manager entries (`git:https://hptbee@github.com`, `git:https://github.com`);</li><li>the "GitHub for Visual Studio" and `api.github.com/hptbee` entries;</li><li>SSH authentication keys;</li><li>browser sessions that an agent's browser tools can drive.</li></ul> | None needed. This is account administration. | The owner revokes or rotates these credentials, creates the agent account, and logs agents in with it. |
| **OA-1** Owner authentication of decisions (new) | No owner-only signal exists (V5, V7) | **Adopt.** An owner decision counts only when every commit carrying it is signed with an owner-held SSH or GPG key. The checks: <ul><li>`verification.verified: true` and `reason: "valid"`;</li><li>the committer is not `GitHub <noreply@github.com>`;</li><li>the key's fingerprint equals the one the owner pinned **out of band** in their own `allowedSignersFile` when registering it. Its `created_at` in `users/hptbee/ssh_signing_keys` matches that registration. A key that merely appears in the GitHub list is not enough.</li></ul> The key is hardware-backed (`sk-ssh-ed25519`, touch required) or kept off the agent host. | Verification commands in §4. No code change. | The owner registers a signing key through the GitHub web UI and signs each adoption commit (§4). |
| **ADMIN-1** Actions | Disabled (V4) | **Enable.** | `ci.yml` is ready. | Owner setting. |
| **CO-1** Code Owners ruleset and required `ci-gate` | **Unavailable on this plan** (V2, V3) | **Primary:** upgrade the owner account to GitHub Pro. Then a ruleset on `main` with: <ul><li>require a PR, 1 approval and Code Owners review;</li><li>status check `ci-gate`, branches up to date;</li><li>require signed commits;</li><li>no force-push or deletion.</li></ul> `@hptbee` is the only code owner, and GitHub does not let an author approve their own PR. So the owner (repository admin role) is the **only** bypass actor, in "pull requests only" mode: owner-authored PRs merge by bypass and are authenticated by OA-1, while agent PRs need the owner's approving review. The ruleset only means something after OA-0. **Compliant alternative while on Free:** OA-0 and OA-1, plus the full-range §4 verification before merging every PR that touches a CODEOWNERS path, plus a post-merge audit of `main` (§4). The audit is needed because nothing stops a direct push. Rejected: making the repository public (it exposes private research, evidence and rights-restricted material). | CODEOWNERS lines are present (V8). | The owner chooses: upgrade and configure, or record the Free-plan alternative in a signed decision. |
| **CO-2 / CO-3** CODEOWNERS for the attestation modules and Rule G helpers | Merged in #319 (V8) | **Accept as merged.** Their force depends entirely on CO-1. | Done | None beyond CO-1. |
| **R-1** EOL frozen-pin correction | `main` research CI fails (V11) | **Adopt the prepared patch** ([runbook](OD_RESEARCH_FREEZE_EOL_OWNER_RUNBOOK.md)). The original CRLF pins stay as history. | Patch prepared; #319 now requires an owner login plus a repository URL, and a new declaration. | The owner authors and signs the config commit (OA-1). |
| **Batch37** existing authorization | Agent paraphrase with no reference (V13). It is grandfathered: `checkOverrides` holds an unchanged base entry only to the basic check. | **Retain, classify as `AGENT_PARAPHRASE_UNREFERENCED`, and optionally ratify.** The text cannot be rewritten, because `policyChanges` is add-only and an edited override would need a new authorization. It is not precedent. | None | Optional: a separate owner-signed commit adding a ratification record file (runbook §7). Without it, the classification stays recorded and nothing changes. |
| **E-1 / GAP-P1-02** Base record must be on the default branch | Implemented in #319 (`ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH`; tests G04b and G04c pass) | **Accept.** | Done | None |
| **E-2 / GAP-P1-04** Where the enforcement code comes from | Not done. The enforcer is not wired into `ci.yml`. The research validators and `check-star-ledger.mjs` already run **head** code, so a PR can change the code that judges it. | **Base-revision code for every gate that judges governed paths:** CI runs the enforcer, `validate-research.mjs` and `check-star-ledger.mjs` from a checkout of the merge-base (`git worktree add <tmp> <base>`), against the head tree. A PR that changes those scripts is then judged by the old scripts, and the new scripts take effect only after merge. **Limit:** `pull_request` runs take `ci.yml` and `.github/scripts/` from the PR's merge ref, so a PR can still edit the workflow to skip or replace the step. E-2 therefore holds only together with owner control of `/.github/`, through CO-1 or its alternative. This record moves E-2 ahead of G1 (the matrix placed it with G6). Earlier is stricter, and E-2 does not depend on G6. | Engineering PR under `scripts/release/` and `.github/`, owner-reviewed | Owner review of that PR (CO-1 or its alternative) |
| **Attestation on trusted base** | Activation is read only from the merge-base and the target tips (V9) | **Keep base-anchored activation as built.** Activation needs a record that is both on the base and on every target tip. | Done (#290, #319) | None |
| **G1** Revision 3.1, R1–R5 | Not adopted | **Adopt R1–R5 as written, in English and Vietnamese,** once OA-0 and OA-1 are in place. One named addition to R5: "Every commit of the adopting pull request is signed by the bootstrap owner's OA-1 out-of-band-pinned, owner-held signing key; `ownerStatement.url` names that pull request." A commit cannot contain its own sha, and `policyAdoption.js` accepts only pull-request or issue URLs, so the URL names the PR. The enforcer does not check the signature. Signature checking is an owner verification step (§4), stated as a residual risk. | Enforcer built, `INERT` | A signed adoption commit with the governance diff, pin updates and the adoption record |
| **G2** First-time attestation for a never-committed report | Not decided | **Allow.** Retroactive attestation stays refused (`ATTEST_RETROACTIVE`). | Validator ready | Answered in the G1 statement |
| **G3** Request ids in clear or hashed | Not decided | **Clear in `/1`.** A hashed form would be a new schema version. | Ready | Answered in the G1 statement |
| **G4** Historical `tu_vi` provenance | Released, shortfall known but not yet disclosed | **T1.** `RETAINED_PRE_AMENDMENT_PROVENANCE_SHORTFALL_DISCLOSED`, using the §4.4 disclosure text. No post-hoc attestation. Re-review only at the next substantive revision. Rejected: T3 withdrawal (no content defect is recorded, and no withdrawal mechanism exists); T1+ (back-fill). | Disclosure text prepared | A signed G4 answer, then a signed disclosure PR |
| **G5** K0 vs K1a | K0 (withheld, unrecorded) | **K0 now. Adopt K1a with I1–I6 and S2–S5, effective only after G6.** K1a is the only path that corrects the Thiên Tướng / Quan Lộc text without a manufactured rejection or a re-review of the flawed digest. Rejected: K2–K4 (closure brief §3.4). | Spec ready; code not built | A signed G5 answer; S2 and S3 are separate owner-reviewed PRs |
| **Source/reviewer evidence independence** | Partly mechanical (decision record Q10) | **Adopt three rules:** (a) a review never certifies a source: source status (`authenticated`, `originalEditionAuthenticated`, `expertVerified`) changes only through its own evidence; (b) the reviewer is never the agent that located, transcribed or authored the passage or the unit, and is checked by agent id in the attestation; (c) whether the reviewer relied on material outside the bundle stays `BLOCKED` and disclosed, never claimed. | Checks (b) exist after G1 | Included in the G1 statement |
| **G6** Phase 1 wiring | Not done | **Wire after G1, with E-2.** Retire C03, narrow C01, add the enforcer and its tests to `ci.yml`. | Ready | Owner review of the wiring PR |

## 3. Activation sequence (each step fail-closed)

1. **OA-0**, then **OA-1** (key registration). Until both exist, no later step can be shown to be the owner's.
2. **ADMIN-1**, and **CO-1** (Pro plus ruleset) or the recorded Free-plan alternative.
3. **R-1**, signed ([runbook](OD_RESEARCH_FREEZE_EOL_OWNER_RUNBOOK.md)). It is independent of G1. Research CI on `main` turns green.
4. **E-2**, an engineering PR reviewed by the owner.
5. **G1–G5**, one signed decision commit. Then `validate-attestation-enforce.mjs` must print `INERT … PASSED` with the note that adoption was added in this change.
6. **G6** wiring. The enforcer then prints `ACTIVE … PASSED`.
7. The G4 disclosure PR, then the G5 S2–S4 PRs.

No AI agent performs any step on the owner's behalf. An agent may prepare a diff.

## 4. Verifying that an owner action is genuine

Run each check from a shell **not** logged in with an agent's credentials. Only GitHub `GET` calls are used. The block needs bash, because it uses process substitution. Every owner PR is merged with a GitHub "Create a merge commit"; fast-forward pushes are not used, so `$MERGE^2` always exists.

```bash
# allowed_signers: written by the owner when registering the key, kept outside the repository and the agent host
git config gpg.ssh.allowedSignersFile ~/.config/git/allowed_signers
BASE=<merge-base of the PR>; HEAD=<signed PR head>; MERGE=<merge commit on main>
# (a) every commit the PR adds is owner-signed: expect only "G <owner key fingerprint>" lines
git log --format='%G? %GF %H' $BASE..$HEAD
for c in $(git rev-list $BASE..$HEAD); do git verify-commit $c || echo "UNSIGNED $c"; done
gh api repos/hptbee/b3_tuvi/commits/$HEAD --jq '{v:.commit.verification.verified, r:.commit.verification.reason, committer:.commit.committer.email}'
# (b) the merge is GitHub's own merge of exactly the signed head, with no content smuggled in
test "$(git rev-parse $MERGE^2)" = "$(git rev-parse $HEAD)" || echo "MERGE PARENT MISMATCH"
gh api repos/hptbee/b3_tuvi/commits/$MERGE --jq '{v:.commit.verification.verified, r:.commit.verification.reason, committer:.commit.committer.email}'
#   required: v=true, r="valid", committer="noreply@github.com" (web-flow). A hand-made merge pushed by any other identity fails.
# recompute the merge from its parents (needs merge-tree --write-tree, available since 2.38) and compare trees: any difference is content not produced by merging the two parents
test "$(git merge-tree --write-tree $MERGE^1 $MERGE^2)" = "$(git rev-parse $MERGE^{tree})" || echo "MERGE CONTENT MISMATCH"
# and the PR's own change must be byte-identical whether seen from its base or through the merge.
# Fail-closed false positive: if main changed the same files after BASE, the two diffs differ although nothing was smuggled.
# Then rebase the PR onto current main, re-sign, and re-run (a)-(b); never accept a mismatch by inspection alone.
diff <(git diff $BASE $HEAD) <(git diff $MERGE^1 $MERGE -- $(git diff --name-only $BASE $HEAD)) || echo "PR CHANGE ALTERED IN MERGE"
# (c) post-merge audit of main (needed on Free: nothing prevents direct pushes)
# history rewrite: the owner keeps the last audited main sha (KNOWN_GOOD) outside the repository and the agent host
git fetch origin && git merge-base --is-ancestor $KNOWN_GOOD origin/main || echo "MAIN HISTORY REWRITTEN (force-push)"
# every first-parent commit since KNOWN_GOOD that touches a trust-root path must be an owner-signed commit or a web-flow merge whose ^2 passed (a)-(b)
git log --first-parent --format='%H %G? %GF %ce %an' $KNOWN_GOOD..origin/main -- \
  .github/CODEOWNERS .github/workflows .github/scripts scripts/release ':(glob)scripts/research/*.mjs' \
  scripts/research/research-ci.config.json scripts/research/frozen-research-manifest.json \
  backend/src/knowledge/attestation docs/knowledge/releases/policy-adoptions docs/tuvi/RELEASE_GOVERNANCE_V2.md \
  backend/src/knowledge/semantics/domainContracts/authority.js docs/planning/adoption
# the pathspec glob is quoted so git, not bash, expands it (new .mjs files are included)
# authority.js holds TRUSTED_ADOPTION_RECORD_SHA256 (added by #325): adding or changing a pin there is itself an owner
# decision and must be an OA-1 owner-signed commit; docs/planning/adoption/ holds future authentic adoption records
# after a clean audit, record origin/main as the new KNOWN_GOOD (outside the repository)
gh api users/hptbee/ssh_signing_keys --jq '.[] | {id, created_at, key}'   # compare with the out-of-band pinned key and its registration date
```

| Signal | Proves the owner acted? |
| --- | --- |
| PR, issue, comment, review or merge by `hptbee` | **No**, while agents hold the `hptbee` token (V5) |
| `authorizedBy` containing `hptbee` and a repository URL | **No**. It is a syntax check: it passes for unrelated and non-existent URLs (V12) |
| Every commit of the PR signed by the owner's out-of-band-pinned, owner-held key (not web-flow), with checks (a)–(c) passing | **Yes**, subject to two conditions: <ul><li>the key is not on the agent host;</li><li>no agent-reachable credential can register keys.</li></ul> The gh token lacks `admin:ssh_signing_key` and `write:gpg_key` (V5). Other stores on the host were not inspected, so OA-0 clears them all. |

## 5. #319 verification and findings

Every check was run, not assumed (V9–V12).

| # | Finding | Severity | Kind |
| --- | --- | --- | --- |
| F1 | **The authorization check is syntax only.** `authorizationStated` accepts any `hptbee` plus any URL-shaped pull or issue reference of this repository. It does not check that the reference exists, that the owner wrote it, or that it concerns this change (V12). The code comment says so ("free text, not authenticated approval"). With V5, an agent can meet it trivially. This is not a code defect; it is the stated trust limit. It means `validate-research` PASS after R-1 is not evidence of owner authorization. | HIGH (governance) | Limitation, reported to the orchestrator; not fixed here |
| F2 | **The research validators and the ledger checker run head code** (E-2 / GAP-P1-04 also applies to them). A PR can edit `validate-research.mjs` or `freeze-research.mjs` and pass its own check. #319 covers this only through CODEOWNERS, which nothing enforces (V2). | HIGH (structural) | Existing gap, not introduced by #319 |
| F3 | **The marker filter can reject real statements.** `SQUASHED_MARKERS` includes `draft`, so a genuine statement containing "drafted" (for example "approved the AI-drafted patch") is rejected. It fails closed. | LOW | Usability; the runbook avoids the words |
| F4 | **Several fresh declarations for one key: the last one wins.** `resolvePolicy` builds `declared` as `new Map(fresh.map(c => [c.key, c]))`, so when a change adds two `frozenOverrides` declarations, only the last is checked. The reviewer reproduced this both ways: valid then bad gives `accepted:false`, and bad then valid gives `accepted:true`. A change therefore adds exactly one declaration per key. | LOW | Behaviour note |
| F5 | **Matcher edges.** <ul><li>The owner-login boundary treats `.`, `_` and `?` as separators, so `hptbee.bot <url>` and `<url>?hptbee` pass.</li><li>A value that keeps instruction text, such as `hptbee <url> OWNER WRITES THIS VALUE (section 4)`, passes.</li><li>Markers are matched with non-alphanumerics removed, so ordinary words like "spending" are rejected.</li></ul> | LOW | Within F1's syntax-only limit; the runbook says to replace the entire string |

No #319 defect makes a protection weaker than #319 claims. F1 and F2 are the trust-root limits that make OA-0, OA-1 and CO-1 necessary.

## 6. Status

Nothing here is adopted. Every recommended decision stays `RECOMMENDED_PENDING_OWNER_ADOPTION` until the owner performs the matching signed action of §4. Hosted CI: `NOT_RUN` (Actions disabled).
