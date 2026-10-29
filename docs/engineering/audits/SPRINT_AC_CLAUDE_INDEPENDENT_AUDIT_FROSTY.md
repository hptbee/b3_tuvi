# Sprint AC: independent Claude audit of the Sprint AC handoff and the four Sprint AB reports

**Overall verdict: PASS_WITH_QUALIFICATIONS.** The handoff's main conclusions hold:
- the two rejections can be recorded without publishing anything;
- neither approval can be recorded compliantly today;
- Thiên Tướng is under-rated;
- defect E1 is real.

It also has two factual errors, an incomplete term scan, an understated rubric-versioning cost and two missed blockers (no hosted CI, and a broken agent-id reference). None of these reverses a GO/NO-GO, but one blocker (§2 H-1) adds a precondition to the handoff's "PR 1".

**Auditor.** Claude Opus 5.5 (`claude-opus-5-5`), in a fresh Claude Code session started from session `local_7da260d6…`. I inherited no conclusions from earlier review agents.
- I did **not** read the Codex GPT 6.1 audit.
- This is a governance audit. It is **not** a registered editorial review, an approval or an owner act, and it creates no second review for any digest.

**Read-only.**
- No repository file, report, ledger, registry, revision, artifact, verdict or owner record was changed, and no PR was merged.
- `record-ai-review` was never run, and no builder was run with `--write` or `--sync-ledger`.
- The audit ran only these commands: `buildV3Release.mjs --check` and its report mode, `check-star-ledger.mjs`, the in-memory `validate-v3-report.mjs`, `audit-transcripts.mjs`, and read-only Python and Node extraction scripts.
- **One side effect.** To run `check-star-ledger` on LF line endings, I made a throwaway LF clone at `C:\b3lf\r`, because the scratchpad path was too long for Windows. A safety check blocked my attempt to delete it. **The user should delete `C:\b3lf` manually.** It is a `--shared` clone and touches nothing in the real repository.

Audit time: 2026-10-29T01:21Z.

---

## 1. Evidence base

### 1.1 Repository

- `git fetch origin`. `origin/main` = **`77bcbb0c05b0784a2d65d131846c668665c31dbc`** (Merge PR #253). The audit worktree HEAD is the same commit and stays clean.
- `git diff --stat 55333c19 origin/main` shows one file: `docs/planning/OD_P7_T01_SCOPE_DECISION.md` (+96).

Repository file hashes are sha256 of the **git blob (LF)**, from `git show origin/main:<path> | sha256sum`:

| File | sha256 (LF blob at 77bcbb0c) |
| --- | --- |
| `AGENTS.md` | `62c40a6cbca06ef05266f8c7d9fd165b4acaaf44615a5ea547dfc9c21ae433d2` |
| `docs/tuvi/RELEASE_GOVERNANCE_V2.md` | `1f4d8818bee55cddacbf142e0df30c6268cfc1b9adc9aeeff7c12f5ca5974374` |
| `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md` | `cf165d06b829a9a2f1efc2f9c47597e72ecd1704e7cce9824959a75b70f35624` |
| `docs/engineering/INTERPRETATION_F_V3_GOVERNANCE.md` | `390c41a2c86294c14fcaa2000a128bd55256383815d7679953cc299c10c809da` |
| `docs/engineering/V3_MULTI_UNIT_SPRINT_T_HANDOFF.md` | `b591f468036fc927b0f1cda4e718572145853386fc8a94309df56855e588c51b` |
| `docs/planning/OD_P7_T01_SCOPE_DECISION.md` | `552ed38ecff80d5da2d4d858aa07d5ef59f74321c81ad5c41c077ad8f8641504` (equals the hash in the PR #253 body) |
| `docs/knowledge/releases/ai-reviewers.json` (registered reviewer registry) | `daeab684ad7f7722517e54b3e980c82296b1b4872cc78c87d762b1fc5c485eef` |
| `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json` (V3 ledger) | `77e42a110c7f395b9335e61cef822fb0ab4c48b1829475b1dce58ae1a867992f` |
| `backend/src/knowledge/v3Release/v3-release.v1.json` (artifact) | `ee2835848643ede54ca363b402440d0d4e9b9eb1f2d3f610286eda40d75335a0` |
| `backend/src/knowledge/stars/aiReleasePolicy.js` | `17eb879f4e6855baa0533d51d1b4548e3e0228600effb880ef4404d8ab99a848` |
| `scripts/release/record-ai-review.mjs` | `6554bec7271c64b976ebfb439bfcac08a0e58139869fce70c5f8dac98ecd909b` |
| `scripts/release/prepare-ai-review.mjs` | `8073a476961d13eebfc42c4024b7060aee336dc1c6976f9def09b8716fbe49a3` |
| `scripts/release/check-star-ledger.mjs` | `d8efba36e87e63402b1f90e7886e1f26fc60f8039219648e798ca27b4d2bcf7b` |
| `backend/src/knowledge/v3Release/v3Revisions.js` | `78922bd815d4b19a20b3e0e563fcdf2bef428e2b5002768fdec5725da7355b00` |
| `backend/src/knowledge/v3Release/v3Inputs.js` | `8bd3da1cda85f41195967f5913007219d30105d587b36f7e9a6bf26120a86c85` |
| `backend/src/knowledge/v3Release/v3Policy.js` | `759179f01b83d7b0cc93c50d8400972d9df520026c7577a9c2f0bb93ead19530` |
| `backend/src/knowledge/v3Release/v3Content.js` | `a903a3394106f78059f76a803705d8584d33f58c79cd29626d780aa836036a42` |
| `backend/src/knowledge/v3Release/v3Runtime.js` | `ea22d88d0362ffbe7fed969bffa642f03c6b7e0071f09a43ec49cf5446217689` |
| `backend/scripts/buildV3Release.mjs` | `a24cd3562a8649b46189dba027fb3a9c973233c5b6ec73500eb58ed13ee09c87` |
| `docs/knowledge/research/v3-domain-rulings-p1/relations.json` | `e269428566242f34d469e6458be1e81ea3ca4ec361c8fd656acd69d2323fb362` |
| `.github/workflows/ci.yml` | `8e43d0927a1a81294d4a8c594fd4c0c78b486980632a5475063989d1b18870f5` |

### 1.2 Notes area and transcripts (outside the repository)

| Artifact | sha256 (bytes on disk) |
| --- | --- |
| `sprint-ab-v3-review/SPRINT_AC_AUDIT.md`: **the newest Sprint AC handoff** (08:13:56 +0700, after HANDOFF.md at 07:54) | `949a22520c33f8577401b9e30094c7f67f67ec4d7f2a9e343f06f36275c49d83` |
| `sprint-ab-v3-review/HANDOFF.md`: the older Sprint AB handoff, read only for cross-reference | `2e55c311307adcdea2f7e8ec6852f6a6f0c8ed7b521dbc9901d5065542915c24` |
| `audit-transcripts.mjs` | `855552141c6ab1cb94306afce3fc7307630eac0af09f819d6eba74f1c12f22c3` |
| `validate-v3-report.mjs` | `1abbafa8a9bea3e38140f0899648b1dfe897bf2f25d518e084bd3136a738ea2f` |
| Report, Tham Lang (`reports/v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI.json`) | `02a51d920fd26c9085165cab6d8fa8ba4bedc3524ed42f1ce54a0f520e73cc5e` |
| Report, Vũ Khúc (`…dnVfa2h1Yzp0aGllbl9kaToy.json`) | `30a2be6345eca107791fa3785419f3b2c1e78552fa1e47b1ca8ab85a98e2d007` |
| Report, Thiên Lương (`…dGhpZW5fbHVvbmc6bm9fYm9jOjI.json`) | `2903e52f295cbc66a40fb98d4ba962aa9306ca70b6ca24910db54b3479c10de2` |
| Report, Thiên Tướng (`…dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ.json`) | `5c0f8351276a30d4a91eecadcfeeabcd69a5712a9621f407408b0d9baf1f06aa` |
| Transcript, Tham Lang (`agent-a00912c4cdef49414.jsonl`) | `dfaf0b71a3b2eb4cb6bba807572cfcb923dbd3b34e78cad82de00aed790e8aa4` |
| Transcript, Vũ Khúc (`agent-ae7b201b4d78909ef.jsonl`) | `5ab25f8dea7c22f557cc803e373667086b4b3511a47cde94a53f856be8b4cef7` |
| Transcript, Thiên Lương (`agent-a7ced4f2b808ed264.jsonl`) | `63a7326096f28e760592e934a17b752804d721c6233e81a55240a6dfd5d2ad9b` |
| Transcript, Thiên Tướng (`agent-a56f797bdf030481a.jsonl`) | `30e5e8f472fc4e71e823d0cdacc75f3bfcb9c278c34fdd91607947508ccb7d1d` |

- The transcripts are under `C:\Users\NCPC\.claude\projects\D--Project-b3-tuvi--claude-worktrees-zen-maxwell-e02b0f\c6feb0c0-227e-4ba9-b673-888cf23b2974\subagents\`, together with their `.meta.json` and `.prefix.json` files.
- All four report files are LF, with 0 CR bytes, so their file sha equals the policy `reportSha256`.

### 1.3 Not accessed or not accessible

- **The Codex GPT 6.1 audit:** deliberately not read.
- **Provider-side confirmation of the `req_…` ids:** no Anthropic-side access. They are host-recorded only.
- **The `.b3/ai-review/v3/` bundles in the `sprint-ab-review` worktree:** not hashed. Instead the digests were re-derived in memory at 77bcbb0c (§1.4).
- **The parent orchestrator transcript** (`c6feb0c0….jsonl`) and the Sprint AC session transcript: not needed and not read.
- **Hosted CI result for 77bcbb0c or for the #253 head:** none exists (§2 H-1).

### 1.4 Re-executed checks (read-only)

| Check | Result |
| --- | --- |
| `node backend/scripts/buildV3Release.mjs --check` (Windows worktree and LF clone) | passes; all four `WITHHELD`, `AI_NO_DECISION` |
| V3 ledger | 4 entries, 0 decisions each, both statuses `{status:UNRESOLVED}`. Digests `f3bf3757…1dc1`, `8eb8605e…f538`, `898a8e21…2682`, `0059c1c1…0812` |
| `docs/knowledge/releases/v3-interpretation-units/` | holds only `ai-release-ledger.json`: no `ai-reviews/` and no `revisions/` |
| `validate-v3-report.mjs` × 4 at 77bcbb0c | each `ok:true, problem:null`, current digest equal to `reviewedDigest` |
| `audit-transcripts.mjs` | reproduces every transcript sha, model set, request-id count, window and agent id |
| Report reconstruction from transcripts (Write followed by Edits) | LF sha of the reconstruction equals each notes report: **4/4 byte-identical** |
| Request-id lists (handoff §A.4) against the transcript `requestId` fields | 34 = 34, set-equal, and the per-unit counts 10/9/7/8 match |
| `node scripts/release/check-star-ledger.mjs`, Windows worktree (`core.autocrlf=true`) | **FAIL**: `V3_SOURCE_OR_DEFINITION_INVALID`, `PACKET_MALFORMED`. Environmental: CRLF checkout bytes break the FULL_FILE_BYTES pins |
| Same, LF clone at 77bcbb0c | **PASSED** (`base 2a42d0f3…`) |

---

## 2. Findings (CRITICAL → LOW)

"AC" means `SPRINT_AC_AUDIT.md` and "AB" means `HANDOFF.md`. Both live in this folder.

### CRITICAL

None.

### HIGH

**H-1. Hosted CI is not executing, so the base-anchored append-only control is not enforced. The handoff does not mention this.**
- **What CI enforces.** `check-star-ledger.mjs` and `buildV3Release.mjs --check` run only in CI (`ci.yml:109-110`, `ci.yml:149`).
- **Evidence.**
  - `gh run list` shows 21 runs `queued` and none completed since 2026-10-25T14:40Z, and that last completed run failed.
  - `gh run list --commit 77bcbb0c…` returns `[]`.
  - The #253 head run 40796533163 is still `queued`.
  - #251, #252 and #253 were merged with no completed hosted run.
- **Why it matters.** RELEASE_GOVERNANCE_V2.md:63-65 relies on `check-star-ledger` to catch one-change forgeries and rewritten history. On this Windows checkout the check also fails for environmental reasons (CRLF).
- **Effect on the handoff.** AC:144 / AC:201 "PR 1 … record the rejections" would land ledger and report changes with no automated append-only enforcement.
- **Required.** Before any recording PR merges, either hosted CI must complete green on that head, or the PR must carry a reproducible LF-checkout run of `check-star-ledger.mjs` and `buildV3Release.mjs --check`. Such a run is evidence, not a substitute for CI.
- **Repro.**

  ```
  gh run list --limit 60 --json status --jq 'group_by(.status)|map({s:.[0].status,n:length})'
  ```

  Then clone with `-c core.autocrlf=false` and run `node scripts/release/check-star-ledger.mjs`.

**H-2. The Thiên Tướng approval (`0059c1c1…`) is not publishable, because recording it would publish defective served text.** This is a record finding, and AC:118-124 / AC:148-151 is correct.
- **Served text.** `cautionVi` contains "Hồ sơ giữ sắc thái **MIXED** của **đơn vị nguồn**". `sourceExplanationVi` contains "hồ sơ hiện có … câu **MIXED** này" and "câu đuôi cần hồ sơ danh tính, điều kiện và công bố riêng". `relationNoticeVi` contains "chính sách công bố riêng … cùng **đề xuất này**".
- **Why each is a defect.**
  - English enum tokens and dossier vocabulary are unintelligible to a reader.
  - "đề xuất này" becomes false once the text is published.
  - Workflow statements address an editor, not a reader.
- **How publication would happen.** Recording plus the mandatory `--write` makes the artifact `released`. `v3Runtime.js` then authorizes it and `/api` serves it, subject to chart applicability (OD-REL-02, with no owner act beyond the merge).
- **Repro.** Run `scratchpad/pc.mjs` (in-memory `readV3Inputs`) and grep the served `publicContent`. The counts are MIXED=2, "hồ sơ"/"Hồ sơ"=3, "đơn vị nguồn"=1, "đề xuất"=1.

### MEDIUM

**M-1. Broken provenance reference in all four reports, which neither handoff repairs.**
- **The claim.** Every report's `provenanceEvidence` says "the parent records this subagent's agent id in the review handoff".
- **The gap.** Neither AB nor AC records the agent ids. AB:14 gives only the parent session id. AC:19/AC:31 give the transcript sha and the glob `agent-*.jsonl`. The four subagents share one `sessionId` (`c6feb0c0…`), so the session id alone does not identify which transcript belongs to which report.
- **The mapping**, verified from the `agentId` in each transcript and the unit named in its first prompt:

  | Unit | Agent id |
  | --- | --- |
  | Tham Lang | `a00912c4cdef49414` |
  | Vũ Khúc | `ae7b201b4d78909ef` |
  | Thiên Lương | `a7ced4f2b808ed264` |
  | Thiên Tướng | `a56f797bdf030481a` |

- **Fix (additive and truthful).** Any recording PR must state this mapping. Do not edit the reports.
- **Repro.** `audit-transcripts.mjs` prints `agentIdsInRecords` and `unit`.

**M-2. AC:39 misattributes `relations.json` to Codex.**
- **Evidence.** `git log -- docs/knowledge/research/v3-domain-rulings-p1/relations.json` shows commits 47ddce8c and 656cc742, from PR #202 on branch **`claude/v3-p1-domain-rulings`**: the Claude domain-owner rulings, not Codex research.
- **Effect on the independence conclusion.** The conclusion still holds, but for a different reason than AC gives. `v3Inputs.js:28-31` copies exactly those relation objects into `definition.lineage.relations`, which is already in the bundle. The reviewer only read `id/status/type/peerEffect` of entries 166-167, which is information it already had, so its verdict is unaffected.
- **Classification.** The prompt barred "Codex research conclusions", so this is a deviation from instructions that does not change the verdict. The attribution is INCORRECT.
- **Related.** AC:39 "the Codex chain is #243/#246/#248" fits the three cohort units only. The Tham Lang pilot's content comes from `v3-p6-release-candidate-pilot` (commit 9aa7b4dd, 2026-10-26), not #243. That makes the claim PARTIAL for Tham Lang.

**M-3. AC:36 and AC:39 overstate the Thiên Lương reviewer's inputs.**
- **The claims.** AC:36 says it read "both policies" and AC:39 says "no deviation".
- **What the transcript shows** (`agent-a7ced4f2b808ed264`):
  - it never opened `INTERPRETATION_EDITORIAL_POLICY.md`;
  - its only contact with `RELEASE_GOVERNANCE_V2.md` was `grep -n "Revision 3\|^## 3\|escalat" … | head -30`.
- **Its own report.** The report claims it read "the release governance policy", which is overstated. The rubric did reach it through the bundle.
- **Impact.** The rejection is still truthful and conservative, and a fresh review follows any revision. The recording PR must disclose this deviation.
- **Classification.** INCORRECT.
- **Repro.** List the `tool_use` inputs in that JSONL (`scratchpad/tx4.py`).

**M-4. The rubric "1.1" recommendation (AC:129, AC:195) understates what versioning costs.**
- **Where the version is pinned.** `AI_RUBRIC_VERSION = 'b3-ai-editorial-rubric/1'` (`aiReleasePolicy.js:44`). `decisionProblem` refuses `AI_RUBRIC_MISMATCH` unless `d.rubricVersion === profile.rubricVersion === AI_RUBRIC_VERSION`. Profiles are add-only and carry `rubricVersion`.
- **Consequence.** A real `/1.1` needs a code change under CODEOWNERS plus new profile registrations, each in its own separate change (RG:181, RG:186).
- **Cheaper alternative.** The owner could adopt a non-normative severity-calibration note in the review prompt or bundle under rubric/1. In that case it must not be labelled a rubric revision.

**M-5. The AC calibration table is incomplete, and its Vũ Khúc conclusion conflicts with its own proposed rule** (AC:104-114, AC:125, AC:129).
- **Missed in Vũ Khúc.** `relationNoticeVi` serves "hai **đơn vị** được ghi nhận tương hợp và có thể cùng trình bày khi từng **đơn vị đủ điều kiện**. Không gộp hai câu thành một **danh tính**…", which is internal unit, identity and publication-workflow vocabulary.
- **Missed in Thiên Lương.** `sourceExplanationVi` serves an editor directive: "Phải giữ tách biệt … không lấy lời thuận … để làm nhẹ…".
- **Missed in Thiên Tướng.** "chính sách công bố riêng" and "danh tính" are also missing from the table.
- **The conflict.** Under AC's own proposed note ("dossier vocabulary or workflow statements in served text are MEDIUM"), Vũ Khúc would be MEDIUM. So AC:125 "Vũ Khúc is consistent / LOW defensible" and AC:156 "publishable as is on content" are PARTIAL.
- **My view.** For Vũ Khúc the meaning a reader takes is correct and nothing becomes false on publication, so LOW is defensible under rubric/1 as written. It is not defensible under the calibration AC recommends.

**M-6. The policy-reading ambiguity is not acknowledged** (AC:49, AC:52-58).
- **The text.** RELEASE_GOVERNANCE_V2.md:185 says the PR must name "the session or transcript reference **and** the API request id", and that an approval report must carry "**the same reference**".
- **Two readings.** "The same reference" can mean both elements, which is AC's reading and matches the code comments at `aiReleasePolicy.js:109` and `record-ai-review.mjs:10`. It can also mean only the session or transcript reference, with the request id needed only in the PR.
- **My position.** AC's conservative reading is the right one to operate under. But the smallest remedy is an **owner interpretive ruling**, which needs no schema change. AC's attestation schema (revision 3.1) is one option, not the only one.
- **Also.** Even under the lenient reading, M-1 must be fixed first.

### LOW

- **L-1. Immutability basis (AC:58).** RG:164 makes reports immutable "once committed", and these are not committed. The actual barrier is authenticity: an edit by anyone other than the reviewer would no longer be the reviewer's report and would break the transcript match. A fresh review of the same digest would contradict RG:247 ("a digest is reviewed once"), even though the code only blocks duplicate *recorded* decisions. AC's conclusion is right, but its stated reason is imprecise.
- **L-2. E1 effect (b) is overstated (AC:162).** For Tham Lang, a rejection carrying another unit's superseded digest gets that digest as its expected `contentDigest`. Report-path and report-consistency checks still bind `starId`, so the digest check is weakened rather than skipped. E1 itself is VERIFIED at `check-star-ledger.mjs:386` with its use at `:195`. Effect (a), Thiên Lương same-change rejection plus revision refused with `AI_DIGEST_MISMATCH`, follows directly.
- **L-3. A V3 revision's `sentenceMap.sourceIds` may be empty** (`v3Revisions.js:21`: `.every` on `[]` is vacuous). The synthetic fixture uses `sourceIds:[]` (`v3Publication.test.mjs:86`). That falls short of "new sentence/source mappings" (`INTERPRETATION_F_V3_GOVERNANCE.md:55`). Editors should supply real source ids. Engineering follow-up: require them to be non-empty.
- **L-4. A revision drops `statementMap` and `schoolLimitations`** from a cohort record's `editorialDefinition` (`v3Revisions.js:23-24` rebuilds it from four keys). This loses lineage metadata but no served text.
- **L-5. The automated gate does not catch internal vocabulary.** Neither `REGRESSION_RAW_ID` (RG:275) nor `PRIVATE_PUBLIC_TEXT` (`v3Content.js`) catches `SCOPE-1`, `D-8a`, `DIRECTIONAL` or `MIXED`. That is why these strings reached regression-clean content. A served-text internal-vocabulary lint is a recommendation only; it would not change any release criterion.
- **L-6. RELEASE_GOVERNANCE_V2.md never mentions the V3 library.**
  - V3 revision rules live only in `INTERPRETATION_F_V3_GOVERNANCE.md:49-60`.
  - AB:77 cited governance §"Per-record editorial revisions", which covers main and supporting, to say a revision "can land with" its rejection. For V3 non-first units that is INCORRECT because of E1. AC corrects this at AC:147.
- **L-7. AC's proposed attestation location is incompatible with the current checks** (AC:78). `ai-reviews/<report>.attestation.json` would be read as a report by `readReports` (any `*.json`) and fail the orphan-report check. If 3.1 is adopted, attestations belong outside `ai-reviews/` or in a non-`.json` name.
- **L-8. AC:181 rewrite risk.** AC's suggested Thiên Tướng `cautionVi` ("vừa có nghĩa nghịch (chức vụ nơi biên di)") risks amplifying the polarity. 邊夷之職 is a lower-grade post, not an adverse reading; the reviewer ranks it below 權貴 and gives no hung judgement. The editor must keep the MIXED grade semantics, and the fresh review judges the result.
- **L-9. Selective recording.** Policy does not require every review to be recorded. Recording two rejections while leaving two approvals unrecorded is the conservative direction. But each unrecorded approval's report sha and transcript sha must stay in the PR history, as AC:154 partly provides, so that the review history is not hidden (RG:203, "review shopping").
- **L-10. Local tooling.** `check-star-ledger.mjs` fails on a Windows `autocrlf=true` checkout and passes on LF (§1.4). Anyone recording locally on Windows must use an LF checkout.
- **INFO.** AB:123 "given that no API request id exists" is INCORRECT, and AC:12 correctly fixes it. AB:21 is accurate as phrased ("available to any reviewer").

---

## 3. Markdown claim audit (`SPRINT_AC_AUDIT.md`)

| Line(s) | Claim | Class | Evidence |
| --- | --- | --- | --- |
| 3 | Read-only; nothing written or run | VERIFIED (state) | No `ai-reviews/` or `revisions/`, 0 decisions, artifact unchanged. The process itself cannot be checked |
| 5 | `origin/main`=77bcbb0c; only the OD_P7 file changed since 55333c19 | VERIFIED | `git diff --stat` |
| 6-9 | Same digests; all WITHHELD `AI_NO_DECISION`; 0 decisions; no dirs | VERIFIED | `--check`, ledger, `ls` |
| 12-13 | AB "no API request id exists" is wrong; the host recorded `req_…` on every assistant record | VERIFIED | Every assistant record has a `requestId`; 34 distinct ids |
| 19 | Transcript location | VERIFIED | Path exists |
| 23-24 | Decisions and report sha prefixes | VERIFIED | §1.2 |
| 25 | Report = reviewer's written file; Tham Lang "one self-edit" | VERIFIED | Reconstruction 4/4. Tham Lang issued two identical Edit calls; the net effect is one change |
| 26 | `reviewedDigest` = current digest | VERIFIED | Ledger and validator |
| 27 | Bundles generated by `prepare-ai-review --library v3` at 55333c19 | PARTIAL | Tool logs `cat` the bundles at that worktree; the digests agree. The bundles were not hashed |
| 28 | Profile `claude-opus-editorial`, default tier, OD-P2-02 | VERIFIED | `ai-reviewers.json` |
| 29 | `claude-opus-5-5` on every assistant turn (16/14/9/12) | VERIFIED | "Turns" are assistant records; distinct API calls are 10/9/7/8 |
| 30, 84-100 | Request-id counts and lists | VERIFIED | Set-equal, 34/34 |
| 31 | Transcript sha256 | VERIFIED | §1.2 |
| 32 | Session `c6feb0c0…`, CLI 2.1.308, general-purpose, background, non-interactive | VERIFIED | Records and `.meta.json` (`model:"opus"` alias; message model `claude-opus-5-5`) |
| 33-35 | Windows; `reviewedAt` inside each window | VERIFIED | 00:50:43 to 00:53:09 / 00:53:22 / 00:52:52 / 00:52:52 |
| 36 | Inputs read per unit | **INCORRECT** for Thiên Lương ("both policies"); VERIFIED for the others | M-3 |
| 37 | No other unit's bundle read | VERIFIED | Tool targets |
| 38 | No repository writes | VERIFIED | Writes only to `scratchpad/reviews/` |
| 39 | Independence; Tham Lang read "the Codex relations ruling file", verdict-neutral; Codex chain #243/#246/#248 | **PARTIAL** (attribution INCORRECT; neutrality VERIFIED; chain PARTIAL for the pilot) | M-2 |
| 40 | `provenanceEvidence` contents | VERIFIED, but the agent-id promise inside it is unfulfilled | M-1 |
| 42 | Reproducible with `audit-transcripts.mjs` | VERIFIED | Re-run |
| 48 | Level 1: all four validator-accepted | VERIFIED | `validate-v3-report.mjs` |
| 49 | Level 2: rejections compliant if the PR names session and request ids; approvals not compliant | PARTIAL | Rests on one reading (M-6); also needs agent ids (M-1) and running CI (H-1) |
| 50 | Level 3: not externally attested | VERIFIED | No provider-side access |
| 52-54 | Exact rule at RG line 185 | VERIFIED | RG:185 |
| 56 | Validator checks only non-blank | VERIFIED | Plus ≤2000 characters and no leading `<` (`aiReleasePolicy.js:452,463,512`) |
| 58 | Approvals immutable; digests not re-reviewable; neither recordable | PARTIAL | L-1, M-6 |
| 62-80 | Amendment 3.1 proposal | Opinion (sound) | L-7 placement issue |
| 80 | Request ids cannot be injected without a host feature | UNVERIFIABLE | Plausible: ids exist only after each call |
| 104-114 | Term table | PARTIAL | M-5 omissions; the listed items are VERIFIED |
| 118-124 | Thiên Tướng under-rated relative to Thiên Lương | VERIFIED | §4 |
| 125 | Vũ Khúc consistent, LOW defensible | PARTIAL | M-5 |
| 126 | Tham Lang MEDIUM is substantive (misdirected referent) | VERIFIED | REL-R-03: base clause = `P2:tham_lang:phuc_duc:1` (貪狼勞心不安); served "mục" = palace section |
| 127 | No shared severity guide caused the inconsistency | VERIFIED | The prompt's "Severity and decision rules" has no register guidance |
| 129 | Rubric 1.1 | PARTIAL | M-4 |
| 133-141 | V3 revision mechanism and hash-pinned inputs | VERIFIED | `v3Revisions.js:10-21`, `buildV3Release.mjs:28`, `v3Inputs.js:12,34`, `v3Policy.js` definitions |
| 143-147 | Rejection route compliant today; keep PRs separate | PARTIAL | Correct mechanics, but H-1 and M-1 must be added |
| 148-151 | Thiên Tướng: no compliant path; recording publishes | VERIFIED | `v3Revisions.js:17` requires `decision==='rejected'`; OD-REL-02 |
| 152-155 | Amendment 3.2 | Opinion (sound) | §6 |
| 156-158 | Vũ Khúc publishable as is on content; blocked on provenance | PARTIAL / VERIFIED | M-5 / M-6 |
| 160-164 | E1 | VERIFIED; (b) overstated | L-2 |
| 170, 175, 181-187 | Quoted current strings | VERIFIED | In-memory `publicContent` |
| 181 | Proposed Thiên Tướng `cautionVi` | Opinion with risk | L-8 |
| 193-197 | Owner decisions | Incomplete | Missing: CI restoration, the interpretive-ruling option, rubric-version cost |
| 201 | "Now, under current policy: PR 1" | PARTIAL | H-1, M-1, M-3 |
| 204 | Vũ Khúc: recording publishes it | VERIFIED | Artifact `released`, runtime authorizes |
| 209 | All four WITHHELD | VERIFIED | `--check` |

---

## 4. Four-report editorial assessment (verdicts unchanged)

Source lines checked in `derived-juan2.txt`: 789-791, 800, 712, 714, 724, 737, 750-751, 687, 690-691 and 700.

| Report | Decision | My assessment |
| --- | --- | --- |
| Tham Lang / Phúc Đức | REJECT, 1 MEDIUM (`disputes_and_gaps`) | **Calibrated, and the defect is material.** The dispute disclosure points at the wrong clause. In the same served text, "mục" names the palace section (`attributionVi` "mục Phúc Đức, dòng Tham Lang"), so "câu mở đầu của mục" reads as J2:790 (紫微福厚…), not 貪狼勞心不安. The calques "thay thế / bổ sung / cùng chiều" are LOW. Fidelity, condition and polarity are sound. |
| Vũ Khúc / Thiên Di | APPROVE, LOW/INFO only | **Content correct.** It keeps the OR, and the OR is structurally necessary. It is unfavourable without softening. The REL-R-02 disclosure does not quote the peer. Its defects are presentation only: editor-directive phrasing, "sao chủ quản", and the unflagged "đơn vị / danh tính / đủ điều kiện" vocabulary. LOW is defensible under rubric/1. |
| Thiên Lương / Nô Bộc | REJECT, 1 MEDIUM (`vietnamese_accuracy`) | **Calibrated, and the defect is material.** It serves codes and a statement that becomes false on publication ("đề xuất này … ra xét"). The reviewer skipped two required policy inputs (M-3), but the verdict is conservative and well supported. |
| Thiên Tướng / Quan Lộc | APPROVE, LOW/INFO only | **Under-rated.** It carries the same defect class as Thiên Lương: an English enum, dossier vocabulary, "đề xuất này" and workflow statements. Under one consistent reading of `vietnamese_accuracy` ("accurate, natural and correctly toned") this is at least MEDIUM. Fidelity, MIXED polarity and the adverse tail at full strength are otherwise sound. |

**Internal terms classified.**

| Term | Classification | Why |
| --- | --- | --- |
| `MIXED`, `DIRECTIONAL` | Material editorial defect | English internal enums in Vietnamese reader prose |
| `SCOPE-1`, `D-8a` | Material editorial defect | Internal dispute and owner-decision codes; the reader cannot interpret them |
| "hồ sơ" (hồ sơ hiện có / Hồ sơ giữ… / cần hồ sơ danh tính) | Material where it is the grammatical actor or a workflow requirement, as in Thiên Tướng and Thiên Lương | It names the B3 dossier, not anything a reader can see. As one word inside an otherwise clear sentence it would be minor, but in every current occurrence it carries a process statement |
| "đề xuất này" | Material | It is factually false once the text is published |
| "đơn vị", "danh tính", "đủ điều kiện" | Minor presentation defect | Vũ Khúc: the meaning stays correct. Thiên Tướng: it adds to material defects already there |
| Editor directives ("Giữ nguyên…", "Không thêm…", "Phải giữ tách biệt…") | Minor presentation defect | Subject-drop lets them read declaratively, and the meaning is right |
| None of these terms | Not legitimate source terminology | None is classical or Tử Vi terminology. The source terms that are kept (biên di, biếm trích, Không/Kiếp, phúc mỏng/phúc bạc) are legitimate |

**Are the two approved records ready to publish?**
- **Thiên Tướng: no.** See H-2.
- **Vũ Khúc: yes on content, with polish recommended, but not ready to publish.** Provenance is unresolved (§5), and if the owner adopts AC's register calibration, its served text would fail under it.

---

## 5. Provenance assessment

**What the policy requires** (RELEASE_GOVERNANCE_V2.md:185):
- **Recording PR.** It must name the review session: the session or transcript reference **and** the API request id.
- **Approval report.** Its `provenanceEvidence` must carry "the same reference", or the approval is refused (`AI_PROVENANCE_EVIDENCE_MISSING`).
- **Owner.** The owner checks the evidence before merging.
- **Status of all provenance.** It is a claim, not proof (RG:201).

**What the validator enforces** (`aiReleasePolicy.js:452,463,512`):
- For approvals only: `provenanceEvidence` is a string, non-blank, at most 2000 characters, and does not start with `<`.
- Content is not checked, and nothing is checked for rejections or in the PR.

**Does the evidence satisfy both?**

| Requirement | Rejections | Approvals |
| --- | --- | --- |
| Validator | Satisfied (not required) | Satisfied (non-blank) |
| Policy, PR side | Can be satisfied: name the session `c6feb0c0-227e-4ba9-b673-888cf23b2974`, base 55333c19, agent ids (M-1), transcript sha256 and host-recorded request ids | Same |
| Policy, report side | Not applicable | Not satisfied under the conservative reading: the reports say "No API request id is exposed" and defer the agent id to a handoff that lacks it |

**Is there a different genuine execution receipt?**
- Yes, but only host-recorded: Claude Code `requestId` values (`req_011CgVc…`), model ids from the API responses, timestamps and the agent id in each transcript.
- Their limits: they are local files that anyone could edit, and the owner can confirm the ids with Anthropic only through provider access.
- They are genuine records made by the host. They are not attestations, and I confirmed none of them with the provider.

**What must stay blocked:**
- recording either approval, until the owner rules (an interpretive ruling or AC's 3.1);
- any re-review of `8eb8605e…` or `0059c1c1…` (RG:247);
- any edit to the reports;
- any request id or provenance not present in the transcripts.

**Is a narrow owner-authorized amendment needed?** Yes, for the approvals: either an interpretive ruling on "the same reference", or AC's 3.1 with the L-7 placement fix. Rejections need no amendment. I did not amend the policy.

---

## 6. Release and revision workflow assessment

| Question | Answer | Evidence |
| --- | --- | --- |
| Is recording a genuine rejection safe and nonpublishing? | **Yes.** `record-ai-review` validates it fully (registered profile, digest, report hash, consistency). The latest decision `rejected` gives `AI_REJECTED`. `--write` then rewrites only `derivedFrom`, with every candidate still withheld. Precondition: H-1 and M-1 | `record-ai-review.mjs:80-82`; `aiReleasePolicy.js:491`; artifact derivation |
| Can rejected V3 content be revised under the current schema? | **Yes.** `b3.v3-editorial-revisions/1` requires all of these: the base digest equals the current digest; `motivatedBy` equals that digest's report path; the report's decision is `rejected` and recorded in the ledger (`verify`); the full 8-field editorial; and an 8-entry `sentenceMap` with matching hashes. It is text-only: `sourceRevision` is pinned (`v3Policy.js` DEFINITIONS). It needs `--sync-ledger` and `--write`. For a non-first unit the rejection must merge first (E1); for Tham Lang, same-change landing also works. See L-3 and L-4 | `v3Revisions.js:10-25`; `buildV3Release.mjs:28` |
| Can an approved-but-unrecorded digest be corrected through the existing workflow? | **No.** An approval cannot motivate a revision. The only other route, editing the pinned cohort or pilot inputs and their hashes, changes frozen research and is not compliant | `v3Revisions.js:17`; `v3Inputs.js:12,34` |
| Does every new content digest need a new review? | **Yes.** An approval binds only the current digest (a stale one gives `AI_DIGEST_MISMATCH`); a rejection of an earlier digest gives `AI_NO_DECISION` | `aiReleasePolicy.js` `verify`; RG:89-91 |
| Does recording an approval auto-enable public release? | **Yes, on merge.** The required `--write` sets `released`, `createV3ReleaseRuntime` authorizes it, and `v3ReleaseRoutes` serves it when the chart applies. No owner act beyond the merge (OD-REL-02). If the artifact is not regenerated, CI `--check` fails and the runtime fails closed | `buildV3Release.mjs:38`; `v3Runtime.js`; `app.js:10` |
| Could the planned steps break append-only history or one-review-per-digest? | **Not as AC sequences them.** PR 1 only appends. Revisions are immutable and numbered, and sync keeps earlier decisions. **Risks:** (a) a "fresh" review of an approved but unrecorded digest to repair provenance would break RG:247 even though the code would accept it; (b) E1 refuses the same-change path for Thiên Lương and weakens the check for Tham Lang; (c) merging while CI is not running removes enforcement (H-1) | §2 |

**Smallest compliant correction path per record:**
- **Tham Lang (rejected).** One PR records the rejection, after CI is restored or with LF-run evidence. The PR body names the session, agent `a00912c4cdef49414`, the transcript sha, the request ids and the `relations.json` deviation (correctly attributed to the #202 Claude rulings). `--write` and `--check` show it still withheld. Later an editor adds `REVISIONS-1.json` with real `sourceIds`, then a fresh review of the new digest. The two may land together; keeping them separate is still recommended.
- **Thiên Lương (rejected).** The same, naming agent `a7ced4f2b808ed264` and disclosing its input deviation (M-3). Its revision must land in a **later** change than the recorded rejection, unless E1 is fixed first.
- **Vũ Khúc (approved, unrecorded).** No action until the owner rules on provenance (M-6). Then either record it with the PR evidence, which publishes it, or, if the owner wants polish first, it needs the same owner-authorized correction path as Thiên Tướng.
- **Thiên Tướng (approved, unrecorded).** Leave it unrecorded and WITHHELD. The only correction route is an owner-authorized amendment (AC's 3.2: an owner correction decision in code, bound to `starId` and `baseDigest` `0059c1c1…`, which cites the unrecorded report sha `5c0f8351…` and transcript sha `30e5e8f4…` as history and requires a fresh review). The alternative is to withhold it indefinitely. No rejection may be created for it.

---

## 7. Owner decisions (PR #253)

- **PR #253:** state `MERGED` (2026-10-29T01:05:13Z by `hptbee`); author `hptbee`.
- **Owner confirmation:**
  - `gh api …/pulls/253/reviews` → 0;
  - `…/issues/253/comments` → 0;
  - `…/pulls/253/comments` → 0.

  **No owner confirmation comment or review exists.** The PR body itself says that "merge status is not owner confirmation" and that an agent must not post one.
- **Decision record:** `OD_P7_T01_SCOPE_DECISION.md` at main (sha `552ed38e…`) still says T01 `OWNER_CONFIRMATION_PENDING`, with every evidence row `NOT_RECORDED` (lines 10, 81-84). No later commit touches it.
- **Hosted CI:** the PR head CI run 40796533163 is still `queued`; the PR merged without a hosted pass.

Unchanged, and confirmed against the record:
- GPT reviewer governance stays **NOT_APPROVED** (line 9, §2). The registry has only `anthropic` profiles.
- P7-T01 scope stays **conditional / OWNER_CONFIRMATION_PENDING**.
- Approval of the canonical temporal contract is **separate** (line 55).
- The P7 and V3 publication gates are **independent** (line 23).

---

## 8. Disagreements with the handoff

1. AC:39: `relations.json` is Claude domain-owner work (#202), not Codex (M-2).
2. AC:36 / AC:39: the Thiên Lương reviewer read neither policy file in full (M-3).
3. AC omits the hosted-CI outage, which blocks PR 1 (H-1).
4. AC omits the unfulfilled agent-id promise in every report (M-1).
5. AC:125 / AC:156: Vũ Khúc is not consistent with AC's own proposed calibration (M-5).
6. AC:129: "rubric 1.1" needs a code change and new profiles; a prompt-level note is cheaper (M-4).
7. AC:58: the immutability rationale and the single policy reading (L-1, M-6). I agree with the operating conclusion.
8. AC:78: the attestation file location conflicts with the orphan-report check (L-7).
9. AC:181: the suggested `cautionVi` wording risks amplifying the polarity (L-8).

---

## 9. Per-unit GO / NO-GO

| Unit | Record decision now | Publish |
| --- | --- | --- |
| Tham Lang / Phúc Đức (`f3bf3757…`) | **GO** to record the rejection, conditional on H-1 and M-1 and on disclosing the M-2 deviation | **NO-GO** (rejected; withheld) |
| Vũ Khúc / Thiên Di (`8eb8605e…`) | **NO-GO** until the owner rules on provenance | **NO-GO** now; content is acceptable with optional polish |
| Thiên Lương / Nô Bộc (`898a8e21…`) | **GO** to record the rejection, conditional on H-1 and M-1 and on disclosing M-3 | **NO-GO** (rejected; withheld) |
| Thiên Tướng / Quan Lộc (`0059c1c1…`) | **NO-GO** (recording would publish defective text) | **NO-GO**; it needs an owner-authorized correction path |

## 10. Required corrections and recommended next action

**Required before any recording PR:**
1. Restore hosted CI, or attach a reproducible LF-checkout run of `check-star-ledger.mjs` and `buildV3Release.mjs --check` (H-1).
2. Every recording PR states the agent id ↔ unit ↔ transcript sha mapping, the parent session and base commit, and the host-recorded request ids, labelled "host-recorded, not provider-confirmed" (M-1).
3. Disclose the input deviations: Tham Lang read `relations.json` (Claude #202 rulings); Thiên Lương skipped the policy files (M-2, M-3).

**Owner decisions:**
- **Provenance:** an interpretive ruling on RG:185 "same reference", or 3.1 (M-6).
- **Thiên Tướng:** the correction path (3.2), or indefinite withholding.
- **Calibration:** a non-normative note, or a real rubric version with the costs in M-4.

**Engineering follow-ups** (separate PRs, not done here):
- fix E1 per-star, with a two-unit test;
- require non-empty revision `sourceIds`;
- consider a served-text internal-vocabulary lint;
- document V3 in RELEASE_GOVERNANCE_V2.

**Recommended next action:** fix CI first. Then open one owner-reviewed PR that records only the two rejections, with the evidence above and no auto-merge. Everything else waits for the owner decisions.

**Verdict on the handoff: PASS_WITH_QUALIFICATIONS.** The release-state facts, digests, report authenticity (4/4 byte-identical to the transcripts), request-id lists and E1 are verified, and its GO/NO-GO directions are right. Errors M-2 and M-3 and gaps H-1, M-1 and M-4 to M-6 must be corrected before anyone relies on it.

## Post-audit Status Update (2026-10-29, baseline `origin/main` `2aee25d9`)

This addendum was written after the audit. It does not change the findings, evidence hashes, reviewer conclusions or timestamps above. Those remain accurate for the snapshot audited (`origin/main` `77bcbb0c`). At that snapshot there was no owner confirmation of PR #253: it had 0 reviews and 0 comments, and the decision record said `OWNER_CONFIRMATION_PENDING`.

What has happened since:

- [PR #253](https://github.com/hptbee/b3_tuvi/pull/253) was merged (2026-10-29T01:05:13Z) **before** owner confirmation existed.
- The owner account `hptbee` then posted a confirmation on PR #253: [comment 6489809739](https://github.com/hptbee/b3_tuvi/pull/253#issuecomment-6489809739), 2026-10-29T06:38:30Z. It confirms the record at head `017b8e2a`.
- [PR #257](https://github.com/hptbee/b3_tuvi/pull/257) (merge commit `2aee25d9`) records that evidence in [the decision record](../../planning/OD_P7_T01_SCOPE_DECISION.md). PR #257 changed only that file.

The current status of each item, read from that record at `2aee25d9`:

| Item | Current status |
| --- | --- |
| D-7 / P7-T01 scope | `SCOPE_APPROVED_CONTRACT_PENDING`. It covers T01 only, for the exact tuple and `MIXED / EMPHASIS_ONLY`. |
| GPT reviewer governance | `NOT_APPROVED`. The Claude reviewer policy is unchanged. |
| Canonical temporal contract | **Not approved.** PR #256's proposal is still `PROPOSED_NOT_ADOPTED`. |
| T01 execution / publication | **Not authorized.** Execution authorization is `NONE` and publication is `WITHHELD`. |
| Other D-7 scopes (P7-T02..T05 and other alternatives) | Still **OPEN**. Repository readiness reports `D7_OPEN`. |

This audit's earlier `OWNER_CONFIRMATION_PENDING` conclusion is **superseded** by the record above. It remains a correct historical observation for the snapshot audited.

Unchanged by this update:

- The P7 and V3 publication gates remain independent.
- The owner confirmation supplies no review or release decision for the four V3 records. All four stay WITHHELD.
- The per-unit GO / NO-GO and the provenance findings above are unaffected.
