# Owner runbook: EOL frozen-pin correction (R-1)

> **Historical runbook — already applied in PR #334.** The mandatory Owner signing, SSH key and allowed-signers procedures below describe the past correction, **not current or future requirements**. Per the 2026-11-01 Owner instruction, no further B3 Tử Vi action requires an Owner signing key or signed commit. For future decisions follow [AGENTS.md](../../AGENTS.md#owner-decisions--simplified-workflow-effective-2026-11-01). Preserve this signed EOL correction and its evidence without rewriting history.


**Record identity:** `OD-RESEARCH-FREEZE-EOL-01/owner-runbook-v1`. **Status: `RECOMMENDED_PENDING_OWNER_ADOPTION`.**

**Prepared by:** an AI governance agent (Lead B, Claude Opus 5.5, `claude-opus-5-5`) at baseline `e30e0987`.

This runbook does not apply the correction. It writes no `authorizedBy`, and it does not claim adoption. It is the exact path by which the **owner**, and only the owner, applies [OD_RESEARCH_FREEZE_EOL_CORRECTION.md](OD_RESEARCH_FREEZE_EOL_CORRECTION.md) §4, using the prepared [patch](OD_RESEARCH_FREEZE_EOL_CORRECTION.pending-config-patch.json). The evidence that the three pins are CRLF forms of the committed LF blobs is in that record (§2, §8.1) and is not repeated here. The authentication rules come from [OD_M1_FINAL_DECISIONS.md](OD_M1_FINAL_DECISIONS.md) §4.

## 1. Who does what

| Step | Who | Why |
| --- | --- | --- |
| Write the `authorizedBy` text | **Owner only** | An agent writing it would fabricate authorization. The validator checks syntax only, so it cannot tell the difference ([OD_M1_FINAL_DECISIONS.md](OD_M1_FINAL_DECISIONS.md) F1). |
| Create the adoption issue | **Owner**, from the web UI | It gives the URL the validator requires. It does not prove authorship, because agents share the `hptbee` token today. |
| Sign the commit | **Owner**, with an owner-held key registered on GitHub (OA-1) | This is the only signal that tells the owner apart from an agent. |
| Merge | **Owner**, with GitHub's "Create a merge commit" only (no fast-forward push, which §4(b) of OD_M1_FINAL_DECISIONS.md cannot verify) | Squash and rebase merges replace the owner's signature with GitHub's web-flow signature. |
| Prepare diffs and run read-only checks | An agent may help | No agent commits, signs, merges or writes `authorizedBy`. |

**Preconditions.** OA-0 and OA-1 are done (an owner signing key exists and agents no longer hold the `hptbee` token). If they are not, the owner may still apply the change, but the result is indistinguishable from an agent's action, and it must be recorded as `OWNER_IDENTITY_UNVERIFIABLE`.

## 2. What is preserved

- **Packet bytes:** the three files are unchanged.
- **Frozen manifest:** unchanged, including the three original CRLF pins, which stay as history. The manifest is append-only, and `checkManifestChanges` rejects any rewrite.
- **Validator:** no code change.
- **Existing entries:** the existing Batch37 overrides and `policyChanges` entries stay byte-identical, because `policyChanges` is add-only (#319).
- **Changed file:** the only file that changes is `scripts/research/research-ci.config.json`.

## 3. Exact change

**Insert** these three entries into `frozenOverrides`, after the existing two Batch37 entries:

```json
"docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/SONNET_BUILD_SPEC.md": {
 "sha256": "8fed5e3993dbf5e39cf0e36c5e6b5f2f5a5c8bed7084a59c96ddde35c0d2c981",
 "reason": "OD-RESEARCH-FREEZE-EOL-01: the manifest pin is the sha256 of the CRLF working copy; the committed blob is the textually identical LF form (eol=lf). No packet byte, research claim, source or approval changes.",
 "authorizedBy": "OWNER WRITES THIS VALUE (section 4)",
 "supersedesPin": "7fcf82a9ec187609bd2286fab7860e10c12862dd0aa8fbcca742e934f5e40db3",
 "gitBlob": "a529df441b0d16a5d1770abb1fb6c621368a838f"
},
"docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/tools/verify-witnesses.mjs": {
 "sha256": "ef8cc0a4f504a317bbfa2de04a8a753abf2391e047e0e8d0c9395a19eadb33f1",
 "reason": "<same reason text as above>",
 "authorizedBy": "OWNER WRITES THIS VALUE (section 4)",
 "supersedesPin": "01f1379f9480094f9a23252ae06cb82e745d045f5437c92dc273d35c2acb5890",
 "gitBlob": "163ce1176c41bfb5d5b1efc0272b8eb0d13201c8"
},
"docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/validate-reconciliation.test.mjs": {
 "sha256": "3b6f877b2a6bd6c65de82e9b8ddf14db90aa060767fe7e42534a19606fabe202",
 "reason": "<same reason text as above>",
 "authorizedBy": "OWNER WRITES THIS VALUE (section 4)",
 "supersedesPin": "7a3344016b9e7f128967371ee0ddea669e91b1dbab91019d5de90e618f89949c",
 "gitBlob": "df6c2f5f152e0fb764b970e0ec2121d43e2aef66"
}
```

**Append** one new entry at the end of `policyChanges`:

```json
{ "key": "frozenOverrides", "reason": "<same reason text as above>", "authorizedBy": "OWNER WRITES THIS VALUE (section 4)" }
```

The quoted `OWNER WRITES THIS VALUE …` strings are instructions, not values. Committing one would be a placeholder authorization. On a new entry the validator rejects that wording, because it has no owner login and no URL. It would pass the weaker basic check that grandfathered entries get, so the owner replaces every occurrence before committing. The `<same reason text as above>` markers are replaced by the exact reason string. The validator ignores `supersedesPin` and `gitBlob` and keeps them as audit evidence. The file keeps its one-space JSON indent and its final newline.

## 4. The `authorizedBy` value (owner-written)

It must contain:
- the owner login `hptbee`;
- the URL of an issue or pull request in **this** repository (`https://github.com/hptbee/b3_tuvi/issues/<n>` or `/pull/<n>`, optionally with `#issuecomment-<n>`) where the owner states the adoption of `OD-RESEARCH-FREEZE-EOL-01`.

**It must not contain** any word or form the marker filter rejects:
- the words `pending`, `placeholder`, `simulation`, `not adopted`, `owner here`, `fixme`, `awaiting`, `draft` (this also rejects "drafted"), `todo`, `tbd`, `tba`, `xxx`, and `n/a` (rejected only when it is the whole value);
- any `<…>`, `{{…}}`, `${…}` or `[…owner…]`.

Replace the **entire** instruction string. A value that keeps the instruction text after the owner reference still passes the validator (OD_M1_FINAL_DECISIONS.md F5), so this is the owner's own check. The same value goes in all four places.

The pending patch's `apply[0]` still says "URL or number reference". #319 requires a URL, so this section supersedes it.

## 5. Commands (owner's shell, signing key configured)

```sh
# 0. In the GitHub web UI, open an issue stating the adoption of OD-RESEARCH-FREEZE-EOL-01; its URL goes into authorizedBy
git fetch origin
git switch -c owner/od-research-freeze-eol-01 origin/main
node scripts/research/eol-correction-readiness.mjs   # read-only; expect READY_FOR_OWNER (section 8); writes nothing
# edit scripts/research/research-ci.config.json exactly as in section 3, writing the authorizedBy value yourself
git diff --stat                     # expect: 1 file changed (research-ci.config.json)
node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
node --test scripts/research/freeze-eol-correction.test.mjs scripts/research/validate-research.test.mjs
git commit -S -m "research(ci): adopt OD-RESEARCH-FREEZE-EOL-01 frozen-pin EOL correction" scripts/research/research-ci.config.json
git verify-commit HEAD
git push -u origin owner/od-research-freeze-eol-01
gh pr create --base main --title "Adopt OD-RESEARCH-FREEZE-EOL-01" --body "<owner statement>"
# merge with "Create a merge commit" (never squash or rebase), then run the full-range checks (a)-(c) of OD_M1_FINAL_DECISIONS.md section 4
```

After the application, `freeze-eol-correction.test.mjs` test L4 no longer asserts that the correction is absent. It classifies the live config with `scripts/research/eol-correction-state.mjs`: **UNAPPLIED** today, **APPLIED** after a correct application, and it **fails only on INCONSISTENT** (a partial application, a wrong hash, a placeholder `authorizedBy`, an extra override, a rewritten manifest pin, or a `policyChanges` entry that was not appended at the end). The test command above therefore succeeds after a correct application. Post-correction verification is owned by Codex B, not by this runbook.

## 6. Expected validator output

The "after" rows were **simulated** in an agent working tree at `e30e0987`, with a syntactically valid but non-genuine `authorizedBy` value. The simulation was reverted and never committed. A simulated result is not a PASS of `main`.

| State | `validate-research.mjs` | `freeze-research.mjs --check` |
| --- | --- | --- |
| Today (`main`, real) | exit 1, `problems:3`, three `FAIL Frozen research file modified: …/SONNET_BUILD_SPEC.md`, `…/tools/verify-witnesses.mjs`, `…/validate-reconciliation.test.mjs` | exit 1, `{"wouldAdd":0,"changedExisting":3,"pinBlobMismatch":3,"eolEquivalentPin":3,"overridesUnauthorised":0}` |
| After §3 with a well-formed owner reference and the new declaration (simulated) | exit 0, `problems:0`, `policyChanges:[{"key":"frozenOverrides","kind":"loosening","declared":true,"accepted":true}]`, `Research integrity checks PASSED` | exit 0, `{"wouldAdd":0,"changedExisting":0,"pinBlobMismatch":0,"eolEquivalentPin":0,"overridesUnauthorised":0}` |
| After §3 with `PENDING_OWNER_AUTHORIZATION` (simulated) | exit 1, `problems:4`: `FAIL Undeclared loosening of research CI policy: frozenOverrides` plus the three original problems; `policyChanges:[{…"declared":true,"accepted":false}]` | exit 1, three `Frozen override ignored, authorization missing or invalid` lines, `{"wouldAdd":0,"changedExisting":3,"pinBlobMismatch":3,"eolEquivalentPin":3,"overridesUnauthorised":3}` |

The tests 77, 107 and 109 in `validate-research.test.mjs` fail today for the same three problems, and they are expected to pass after the change.

A PASS shows only that the text is well formed. Whether the owner made the change is shown by the signed commit (§1), not by the validator.

## 7. Batch37 authorization (separate, optional)

The 2026-10-18 Batch37 `authorizedBy` ("User request: fix conflict with main; …") was written in agent commit `0b228428` on branch `codex/knowledge-final-three-batch-37`. Commit `f7eabd6c` later changed one override hash under the same text, before PR #84 merged. PR #84 has no comment, review or statement that carries it. Its classification is `AGENT_PARAPHRASE_UNREFERENCED`. It cannot be edited: `policyChanges` is add-only, and an edited override would need a new authorization.

To ratify it, the owner makes a **separate owner-signed commit after R-1**, never inside the R-1 commit. The commit adds a ratification record file, for example `docs/planning/OD_BATCH37_AUTHORIZATION_RATIFICATION.md`, that names the two overrides, the two `policyChanges` entries and commit `f7eabd6c`. The research config does not change. That keeps one fresh `frozenOverrides` declaration per change ([OD_M1_FINAL_DECISIONS.md](OD_M1_FINAL_DECISIONS.md) F4). A PR description is not a ratification, because any token holder can edit it. If the owner does not ratify it, the classification stays recorded and nothing changes.

## 8. Readiness evidence

`node scripts/research/eol-correction-readiness.mjs` is read-only and never writes inside the repository. `--emit-candidate <path>` writes the candidate config, carrying the literal marker `OWNER_WRITES_THIS_VALUE`, to a path outside the repository (inside it, the script exits 2). Rows d to f are **SIMULATION** in memory. They show how the validator behaves, and they are not a PASS of anything. The final line `READY_FOR_OWNER (simulation only; not applied; authorizedBy absent)` means the real checks hold and the simulations behaved as expected. It does not mean the correction is adopted.

| Row | Kind | Check |
| --- | --- | --- |
| a | Real | The manifest pin of each file equals `supersedesPin`, and the manifest at `HEAD` is byte-identical to `refs/remotes/origin/main`. |
| b | Real | `sha256` and `git rev-parse` of the `HEAD` blob equal the proposed `sha256` and `gitBlob`, and the old pin classifies as `EOL_REGISTRATION_CRLF_OF_LF_BLOB`. |
| c | Real | The overrides cover exactly the 3 files, all under `docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/`. |
| d | SIMULATION_NEGATIVE | The candidate with the marker as `authorizedBy` is rejected by `resolvePolicy`, `checkOverrides` and the state check. |
| e | SIMULATION_POSITIVE | The candidate with a syntactically valid synthetic reference is accepted and classified APPLIED. The row verdict is `SIMULATION_ONLY_NOT_A_PASS`. |
| f | SIMULATION_NEGATIVE | A placeholder, a reused base declaration, a 4th override, a wrong `sha256` and a `policyChanges` entry inserted before existing ones are each rejected. |
| g | Real | `git diff --name-only refs/remotes/origin/main -- docs/knowledge` is empty. If the ref is missing the row is `NOT_RUN`, never PASS, and the result is `NOT_READY`. |

Codex B owns post-correction verification (the signed commit, the merge method and the full-range checks).
