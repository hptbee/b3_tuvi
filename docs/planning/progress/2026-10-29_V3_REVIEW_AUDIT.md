# 2026-10-29 Sprint AB/AC: V3 registered editorial review and governance audit

Read-only record. Nothing was recorded or published; all four V3 units remain WITHHELD. The four review reports stay unrecorded and are not committed (one review per digest; an unreferenced report under ai-reviews/ would be an orphan). This file combines the Sprint AB handoff and the Sprint AC audit; the AC audit supersedes the AB handoff where they differ (provider request ids do exist in the host transcripts).

## Part 1: Sprint AC audit


**Auditor.** Claude Opus 5.5 (`claude-opus-5-5`), acting as review-governance auditor. Read-only: no report, ledger, registry, revision or artifact was written. `record-ai-review`, every `--write` build and every release command stayed unrun.

**Repository.** `origin/main` = `77bcbb0c`. Since the Sprint AB base `55333c19`, only `docs/planning/OD_P7_T01_SCOPE_DECISION.md` changed, and no governance or V3 file did. On `77bcbb0c`:
- all four units re-derive to the same digests;
- all four are `WITHHELD` (`AI_NO_DECISION`);
- the V3 ledger holds 0 decisions;
- no `ai-reviews/` directory and no `revisions/` directory exist.

**Correction to the Sprint AB handoff.**
- The handoff said "no API request id exists". **That is wrong.** The reviewers could not see request ids from inside their sessions. Claude Code nonetheless recorded a provider request id (`req_…`) on every assistant turn of each reviewer transcript (§A).
- The reports' own statement is still true, since it only says no request id "is exposed to this reviewer". The handoff's step 7 wording should not be relied on.

### A. Provenance

#### A.1 Matrix

Evidence source: the Claude Code subagent transcripts of the Sprint AB session (`~/.claude/projects/D--Project-b3-tuvi--claude-worktrees-zen-maxwell-e02b0f/c6feb0c0-227e-4ba9-b673-888cf23b2974/subagents/`, one `agent-*.jsonl` per reviewer, with `.meta.json` and `.prefix.json`). Each transcript is identified below by its sha256.

| | Tham Lang / Phúc Đức | Vũ Khúc / Thiên Di | Thiên Lương / Nô Bộc | Thiên Tướng / Quan Lộc |
| --- | --- | --- | --- | --- |
| Decision | rejected | approved | rejected | approved |
| Report sha256 | `02a51d92…cc5e` | `30a2be63…d007` | `2903e52f…0de2` | `5c0f8351…06aa` |
| Report = reviewer's written file | yes; one self-edit of its own finding text before hand-back | yes, byte-identical to the Write | yes, byte-identical | yes, byte-identical |
| `reviewedDigest` = current digest (77bcbb0c) | yes `f3bf3757…1dc1` | yes `8eb8605e…f538` | yes `898a8e21…2682` | yes `0059c1c1…6812` |
| Bundle | `prepare-ai-review --library v3` at 55333c19; same digest | same | same | same |
| Profile in report | `claude-opus-editorial` (registered, default tier, OD-P2-02) | same | same | same |
| Model on every assistant turn (host-recorded) | `claude-opus-5-5` (16 turns) | `claude-opus-5-5` (14) | `claude-opus-5-5` (9) | `claude-opus-5-5` (12) |
| Provider request ids (host-recorded) | 10, `req_011CgVcQ1CpdZEq1VaDBX4mu` … `req_011CgVcZPsahjyLfmtQhjFeW` | 9, `req_011CgVcQ1HnGJXxmvedVsci3` … `req_011CgVcaFeFnuZpENvE1XNey` | 7, `req_011CgVcQ1SiRfN8kkRAaBbe2` … `req_011CgVcY9c4Z8SgvxDto1A5w` | 8, `req_011CgVcQ1Hn23fM6Z15YyV74` … `req_011CgVcYD2hGiAMgLMxbQ7Bj` |
| Transcript sha256 | `dfaf0b71…8aa4` | `5ab25f8d…cef7` | `63a73260…d2ad9b` | `30e5e8f4…7d1d` |
| Session / CLI | parent session `c6feb0c0-227e-4ba9-b673-888cf23b2974`, Claude Code 2.1.308; fresh subagent (agent type general-purpose, background, non-interactive) | same | same | same |
| Transcript window (UTC) | 00:50:43 – 00:53:09 | 00:50:43 – 00:53:22 | 00:50:43 – 00:52:52 | 00:50:43 – 00:52:52 |
| `reviewedAt` in report | 00:52:06Z | 00:52:15Z | 00:51:49Z | 00:51:49Z |
| `reviewedAt` inside the window | yes | yes | yes | yes |
| Inputs read (tool log) | own bundle, derived-juan2.txt 780–815, both policies, **`research/v3-domain-rulings-p1/relations.json`** | own bundle, derived-juan2.txt 680–705, both policies | own bundle, derived-juan2.txt, both policies | own bundle, derived-juan2.txt, both policies |
| Other units' bundles read | no | no | no | no |
| Repository writes | none; only the scratchpad report | none | none | none |
| Independence | Fresh context; did not author the content (the Codex chain is #243/#246/#248). **Deviation:** it read the Codex relations ruling file. That file is referenced by the bundle lineage and was used only to verify REL ids, and its verdict does not depend on it. | fresh; no deviation | fresh; no deviation | fresh; no deviation |
| `provenanceEvidence` in report | parent session id, base commit, "agent id recorded by the parent", "no API request id is exposed" | same substance | same | same |

The full request id lists, prompt hashes and the extraction script are reproducible with `audit-transcripts.mjs` in this folder; the request id lists are in §A.4. The full transcript files are not copied here, because they contain the whole tool output.

#### A.2 Three levels

| Level | Tham Lang (rej.) | Vũ Khúc (appr.) | Thiên Lương (rej.) | Thiên Tướng (appr.) |
| --- | --- | --- | --- | --- |
| 1. Mechanically validator-accepted (the `record-ai-review` checks, dry run) | yes | yes | yes | yes |
| 2. Policy-compliant (RELEASE_GOVERNANCE_V2 §6 step 3) | **yes, if the recording PR names the session and the request ids.** The report-side rule applies only to approvals. | **no.** The approval's `provenanceEvidence` lacks the API request id and the agent reference, so it does not "carry the same reference". | yes, with the same PR condition | **no**, for the same reason as Vũ Khúc |
| 3. Externally attested or independently inspectable | Inspectable on this machine (transcript plus hashes). Request ids are issued by Anthropic, so the owner can confirm them only through provider-side access; **not confirmed by this audit.** Not in the repository. | same | same | same |

**Exact rule (RELEASE_GOVERNANCE_V2.md line 185).**
- The PR that records a review must name the session or transcript reference **and** the API request id.
- An approval report must carry the same reference in its `provenanceEvidence`, or the approval is refused.

The validator only checks for non-blank text, which is why level 1 passes and level 2 fails.

**Blocker.** Both approval reports are immutable, and the rule is one review per digest. Their `provenanceEvidence` cannot be completed after the fact, and the digests cannot be re-reviewed. Without a policy amendment, **neither approval can be recorded compliantly**.

#### A.3 Proposed narrowest amendment (for owner decision; NOT implemented)

**`b3-release-policy/3`, revision 3.1: host-attested review provenance.** Add to §6 step 3:

> When the reviewer runs inside a host that records provider request ids the reviewer cannot observe (Claude Code subagent transcripts), an approval's `provenanceEvidence` may instead name the host session (session id and base commit). The recording pull request must then include a `b3.ai-review-attestation/1` record per report. The record holds:
> - `reportSha256`;
> - `transcriptSha256`;
> - the session and agent references;
> - the CLI version;
> - the set of models observed on assistant turns, which must equal the report's `model`;
> - the provider request id list;
> - the window of transcript timestamps, which must contain `reviewedAt`.
>
> The owner verifies the transcript hash locally before merging. The attestation is a claim like every other provenance field (§7).

Scope:
- It changes only the provenance evidence rule. Rubric, digest binding, one review per digest and the release criteria are unchanged.
- It applies only to reports whose `provenanceEvidence` names a host session.
- Code impact: an optional attestation file beside each report (e.g. `ai-reviews/<report>.attestation.json`), with a shape check in `check-star-ledger` (fields present, `reportSha256` equal to the report's LF sha, model match, timestamp window) and a policy id bump.

A future amendment could also require the parent to inject the request ids into the report, but that needs a host feature that does not exist today.

#### A.4 Request id lists (as recorded by the host)

- **Tham Lang:**
  - `req_011CgVcQ1CpdZEq1VaDBX4mu`, `req_011CgVcQab1Y9xRAz3SApr5f`, `req_011CgVcQpxT2r3v6fpiUCZJN`
  - `req_011CgVcRqNHBRaemEW8SeGqo`, `req_011CgVcTZjzDApg7abUQQZ8c`, `req_011CgVcUTxWo98abchMBNtVy`
  - `req_011CgVcV3rDPqe4gBzYPhQzV`, `req_011CgVcW8aEyx6AaHN4qgski`, `req_011CgVcYf7bMFmeaVdV5P26y`
  - `req_011CgVcZPsahjyLfmtQhjFeW`
- **Vũ Khúc:**
  - `req_011CgVcQ1HnGJXxmvedVsci3`, `req_011CgVcQip7fQpinXMvp5eNs`, `req_011CgVcQwsB9hw9uP542u4HU`
  - `req_011CgVcRrZiZ2LEF8CE31kqv`, `req_011CgVcTv4NYLJX4WmRUatTy`, `req_011CgVcUFywMZ4hg5ytzy4MQ`
  - `req_011CgVcWmXVqLRX52hSMBDDB`, `req_011CgVcZokXmVXd7T78qB6iF`, `req_011CgVcaFeFnuZpENvE1XNey`
- **Thiên Lương:**
  - `req_011CgVcQ1SiRfN8kkRAaBbe2`, `req_011CgVcQrRztDDQ8dAvjvjpt`, `req_011CgVcR8KyEb3SFTsjVs16E`
  - `req_011CgVcRtDBjkYtQYLxmjQ5Z`, `req_011CgVcUtSuMEHVaW3yUoBKN`, `req_011CgVcXjBPHASZPxCwitdyv`
  - `req_011CgVcY9c4Z8SgvxDto1A5w`
- **Thiên Tướng:**
  - `req_011CgVcQ1Hn23fM6Z15YyV74`, `req_011CgVcQcsvCWY7NN1JFagak`, `req_011CgVcQwCVZMWprhymdY8z1`
  - `req_011CgVcSMktPnBmxyL5R1gRC`, `req_011CgVcSyRWBNGS3mHnfGcYP`, `req_011CgVcUtbbUz4b1xvLNfTHQ`
  - `req_011CgVcXjSFpcoMEE3YKfbzG`, `req_011CgVcYD2hGiAMgLMxbQ7Bj`

### B. Rubric calibration (verdicts unchanged)

Internal terms found in each unit's **served** `publicContent` (scanned on the current digest):

| Term class | Tham Lang | Vũ Khúc | Thiên Lương | Thiên Tướng |
| --- | --- | --- | --- | --- |
| English enum (MIXED, DIRECTIONAL) | – | – | `DIRECTIONAL` (relationNoticeVi) | **`MIXED` ×2** (cautionVi, sourceExplanationVi) |
| Internal codes (SCOPE-1, D-8a, REL-…) | – | – | `SCOPE-1/D-8a` | – |
| "hồ sơ" / "đơn vị nguồn" (internal dossier/unit) | – | – | "hồ sơ hiện có" | **"Hồ sơ" ×3, "đơn vị nguồn"** |
| Proposal terminology (false once published) | – | – | "đề xuất này … ra xét" | **"cùng đề xuất này"** (relationNoticeVi) |
| Editor-directive sentences served to readers | – | "Giữ nguyên sắc thái…", "Không thêm điều kiện…; không suy rộng…", "không nhập lời…" | – | **"Giữ nguyên cách gọi… không tự đổi…", "Không đổi câu riêng… câu đuôi cần hồ sơ… công bố riêng"** |
| Plain calques of internal labels | "thay thế / bổ sung / cùng chiều" | – | – | – |
| Severity given by the reviewer | LOW (calques); the separate MEDIUM is a misdirected reference | LOW (tone) | **MEDIUM** | **LOW, and "đề xuất" not flagged** |

**Findings.**

1. **Thiên Tướng is under-rated relative to Thiên Lương.** Its served text has every element that made Thiên Lương fail:
   - an untranslated English enum;
   - the internal dossier vocabulary;
   - the "proposal" wording, which becomes false on publication;
   - plus editor instructions addressed to an editor, not a reader.

   Under one consistent reading of `vietnamese_accuracy` ("accurate, natural and correctly toned"), these are at least MEDIUM. **Substantive public-language problem.** The verdict is not changed; it stays an unrecorded approval.
2. **Vũ Khúc is consistent.** Its issues are register only: directive phrasing in plain Vietnamese, with no codes, no foreign tokens and no statement that becomes false. The meaning a reader takes is correct ("this clause has no exclusion and adds no further condition"). **Optional stylistic polish.** LOW is defensible.
3. **Tham Lang's MEDIUM is a different, substantive defect.** "câu mở đầu của mục" points at the wrong clause. The calques are LOW, consistent with Vũ Khúc.
4. **Cause of the inconsistency.** There was one reviewer per unit with no shared severity guide for served-text register. The rubric names no severity for internal vocabulary in public text, so each reviewer chose its own level.

   Recommendation: add a short calibration note to the rubric bundle, "internal codes, English enums, dossier vocabulary or workflow statements in served text are MEDIUM", as a **rubric revision** (`b3-ai-editorial-rubric/1.1`). That requires the owner's approval and applies only to future reviews.

### C. Revision path

**Mechanism today (`backend/src/knowledge/v3Release/v3Revisions.js`).** A V3 text revision is accepted only when all of these hold:
- it lives in `docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-<n>.json` (`b3.v3-editorial-revisions/1`);
- `baseDigest` = the current digest;
- `motivatedBy` = the report path of that digest;
- that report's `decision === "rejected"`;
- that decision is **recorded in the ledger**, as checked by `verify` in `buildV3Release.mjs`;
- the editorial fields and sentence map are valid.

There is no other way to change V3 public text: the cohort inputs are hash-pinned in `v3Inputs.js`.

1. **Tham Lang and Thiên Lương (rejected).** This route is compliant today.
   - **PR 1, record the rejections.** Copy each report byte for byte. Run `record-ai-review.mjs --library v3`, then `buildV3Release.mjs --write` and `--check` (still withheld). The PR body names the session, the transcript sha256 and the request ids (§A.1, §A.4).
   - **PR 2, a separate later change.** A separate author or editor writes `REVISIONS-1.json` with the §D changes. The revision is motivated by each recorded rejection.
   - **Then** run fresh independent reviews of the new digests.
   - **Keep PR 1 and PR 2 separate** because of defect E1 below.
2. **Thiên Tướng (approved, unrecorded, needs a correction).** **No compliant path exists under current policy.**
   - Recording the approval would auto-publish the defective text (OD-REL-02).
   - The revision mechanism needs a recorded **rejection**. Converting the approval or manufacturing a rejection is forbidden.
   - The only compliant state today is to leave it unrecorded and withheld.
   - Proposed amendment (owner decision, not implemented), **"pre-publication editorial correction"** (`b3.v3-editorial-revisions/2`, policy revision 3.2):
     - a revision may instead be motivated by an owner correction decision recorded in code (like `RECORDED_DELEGATIONS`). The decision names the `starId`, the `baseDigest` and the defect list, and states that the approval for that digest was never recorded and never will be;
     - the unrecorded approval report is not committed, so no orphan report and no decision. The PR cites its sha256 as history;
     - the corrected digest then needs a fresh independent review, so the earlier approval never transfers.
3. **Vũ Khúc (approved, publishable as is on content).** It is still blocked on provenance (§A.2).
   - If the owner adopts amendment 3.1, it can be recorded with its attestation. Recording publishes it.
   - If the owner instead wants the optional polish, it needs the same 3.2 path, because there is no rejection to cite.

**E1: engineering defect found (not fixed).** At `scripts/release/check-star-ledger.mjs:386`, `supersededByLedger.set('v3AiLedger', new Map([[V3_LIBRARY.starIds[0], v3.superseded]]))` binds the flat set of every V3 superseded digest to the **first** record only (Tham Lang). Effects:
- **(a)** A rejection that lands in the same change as its revision is refused for every other unit, Thiên Lương included.
- **(b)** For Tham Lang, a rejection bound to another unit's superseded digest skips the digest check.

Fix: make `applyV3Revisions` return a per-star `Map(starId -> Set(digest))`, and pass it through. Add a test with two units revised in one change.

### D. Exact editorial changes (for a separate editor; reviewer-originated except where marked AUDIT)

The current served strings are quoted from the current bundles.

**Tham Lang, `relationNoticeVi`** (MEDIUM). Current: "Còn điểm chưa thống nhất: với cặp sao này, chỉ đọc câu riêng hay đọc thêm câu mở đầu của mục. Cách đọc thay thế không dùng câu mở đầu; cách đọc bổ sung hoặc cùng chiều vẫn xét câu mở đầu. Lời “phúc mỏng” và điều kiện Liêm–Tham đồng cung Phúc Đức không đổi theo các cách đọc ấy."
- Replace "câu mở đầu của mục" and "câu mở đầu" with a reference to the Tham Lang line, e.g. "lời chung ở đầu dòng Tham Lang (mục Phúc Đức)".
- Replace the replace/add/directional calques with plain readings, e.g. "Một cách đọc cho rằng khi Tham Lang đồng cung Liêm Trinh thì chỉ áp câu riêng này, thay cho lời chung của Tham Lang ở Phúc Đức; cách đọc khác cho rằng áp cả hai."
- Keep the last sentence. Keep SCOPE-1 open and do not quote the peer.

**Thiên Lương, `relationNoticeVi`** (MEDIUM). Current sentences 2–3: "Cách giữ riêng lời mở đầu khi có biến thể Thiên Cơ thuộc quy ước tạm thời DIRECTIONAL (SCOPE-1/D-8a) của hồ sơ hiện có, không phải điều kiện do nguyên văn nêu. Phạm vi câu mở đầu chưa có lựa chọn chung; đề xuất này chỉ đưa câu đồng cung Thiên Cơ ra xét và không công bố lời mở đầu."
- Rewrite them for the reader: "Ở đây không trình bày câu mở đầu thuận lợi của mục Thiên Lương khi Thiên Cơ đồng cung; đó là cách trình bày tạm thời của B3, không phải điều kiện nguyên văn nêu. Câu mở đầu áp dụng đến đâu vẫn còn để ngỏ."
- Remove "DIRECTIONAL", "SCOPE-1/D-8a", "hồ sơ hiện có" and "đề xuất này … ra xét".
- Also confirm that `sourceExplanationVi` glossing the opening and the Thiên Đồng variant fits `servingRules[2]`.

**Thiên Tướng** (AUDIT: substantive under the calibration of §B; its reviewer rated these LOW or did not flag them):
- **`cautionVi`.** "Hồ sơ giữ sắc thái MIXED của đơn vị nguồn." → e.g. "Câu cổ này vừa có nghĩa thuận (có chức vụ) vừa có nghĩa nghịch (chức vụ nơi biên di)."
- **`sourceExplanationVi`, three changes:**
  - "hồ sơ hiện có không đặt đuôi ấy làm loại trừ của câu MIXED này" → "câu này không lấy đuôi ấy làm điều kiện loại trừ; sách không nói rõ đuôi ấy áp cho cả mục hay chỉ biến thể cuối".
  - Turn "Giữ nguyên cách gọi Không/Kiếp … không tự đổi thành Địa Không/Địa Kiếp" into a reader statement: "chữ 空劫 được giữ là Không/Kiếp vì chưa xác định là Địa Không, Địa Kiếp".
  - Delete "Không đổi câu riêng thành luận cát … câu đuôi cần hồ sơ danh tính, điều kiện và công bố riêng."
- **`relationNoticeVi`.** "chúng không được tự động công bố cùng đề xuất này" → "chúng không được trình bày ở đây".
- **`paragraphs[0]`** (reviewer LOW). Use `“biên di chi chức” (chức vụ nơi biên di)`.

**Vũ Khúc** (optional, reviewer LOW). Turn `cautionVi` "Giữ nguyên sắc thái bất lợi…" and `exclusionVi` "Không thêm điều kiện…; không suy rộng…" into reader statements. Restore the sense of 靜守, and clarify or drop "sao chủ quản".

### E. Owner decisions required

1. **Provenance (A.3).** Adopt revision 3.1 (host-attested provenance), or rule that the two approvals cannot be recorded. Without one of these, no approval from Sprint AB is recordable.
2. **Correction path (C.2).** Adopt revision 3.2 (pre-publication editorial correction by an owner correction decision), or leave Thiên Tướng withheld indefinitely.
3. **Calibration (B.4).** Adopt the rubric 1.1 calibration note for served-text register (future reviews only).
4. **Tham Lang deviation.** Accept the reviewer's consultation of `relations.json`, which is lineage-referenced and verdict-neutral, or require a fresh review after revision anyway. A fresh review follows the revision in any case.
5. **Verification.** Optionally confirm the request ids with Anthropic before adopting 3.1.

### F. Next engineering handoff (only after the owner decides)

- **Now, under current policy:** PR 1 records the two **rejections** (Tham Lang, Thiên Lương), with the evidence in the PR body. They stay withheld.
- **Separately:** fix defect E1, with a test.
- **After the decisions:** implement 3.1 and/or 3.2 as versioned changes under CODEOWNERS. Then, for each unit, the editor writes the revision and a fresh independent review is run with the rubric 1.1 note.
- **Vũ Khúc:** record it only after 3.1, with its attestation. Recording publishes it.
- **No auto-merge.** Each recording PR is reviewed by the owner.

### G. Public release status

All four V3 units are **WITHHELD**. Nothing was recorded or published.

## Part 2: Sprint AB handoff (historical)


**Status: four genuine reviews produced and validated, nothing recorded, nothing published.** All four units are still `WITHHELD` (`AI_NO_DECISION`). The V3 ledger holds 0 decisions, and no `ai-reviews/` directory exists.

### 1. Basis

- **Commit.** `origin/main` at `55333c19` (Merge PR #252), checked out in the isolated worktree `D:/Project/b3_tuvi/.claude/worktrees/sprint-ab-review`, which stays clean.
- **Reviewer profile.** `claude-opus-editorial`: tier `default`, model `claude-opus-5-5`, registered under delegation `OD-P2-02` (`docs/knowledge/releases/ai-reviewers.json`).
- **Actual model.** `claude-opus-5-5` (Claude Opus 5.5) for the orchestrating session and for every reviewer.
- **Fable.** The Fable escalation profile was not used: no reviewer met an escalation criterion.

#### Review sessions and independence

- One fresh background subagent per unit, spawned from the orchestrating Claude Code session (scratchpad id `c6feb0c0-227e-4ba9-b673-888cf23b2974`). Each ran on model `claude-opus-5-5` with no authoring history.
- Each reviewer was given only:
  - its own bundle (`node scripts/release/prepare-ai-review.mjs --library v3 --star <token>`, in the git-ignored `.b3/ai-review/v3/`);
  - the cited source file `derived-juan2.txt`, read with its surrounding context;
  - `INTERPRETATION_EDITORIAL_POLICY.md` and `RELEASE_GOVERNANCE_V2.md` (revision 3 and the rubric).
- Each reviewer was told not to read the authoring dossiers, the PR descriptions or the other units' bundles. The authoring chain is Codex (#243, #246, #248). Neither the orchestrating session nor any reviewer authored or revised these units.
- The subagent transcripts are held locally by the Claude Code app for this session.
- **No API request id was available to any reviewer.** None is claimed, and each report's `provenanceEvidence` says so. That is short of the governance wording ("session or transcript reference **and** the API request id"); the owner should decide whether a session and transcript reference is enough.

### 2. Units, digests and results

| Unit | Token | Current contentDigest | Decision | Verdicts (7) | Blocking findings |
| --- | --- | --- | --- | --- | --- |
| `P2:tham_lang:phuc_duc:2` | `v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI` | `f3bf3757c36c71177fbd1beffa4f08765afa95b034e8ab42e6f9834c87831dc1` | **rejected** | PPPP**F**PP | 1 MEDIUM (`disputes_and_gaps`) |
| `P2:vu_khuc:thien_di:2` | `v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy` | `8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538` | approved | PPPPPPP | none (LOW/INFO only) |
| `P2:thien_luong:no_boc:2` | `v3u-UDI6dGhpZW5fbHVvbmc6bm9fYm9jOjI` | `898a8e2111d2b4475d9a792e2ca6c4d47b55c9f2870d3a9e8c094fea870d2682` | **rejected** | PPP**F**PPP | 1 MEDIUM (`vietnamese_accuracy`) |
| `P2:thien_tuong:quan_loc:5` | `v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ` | `0059c1c1787ed516d746da7e3daf01f7994a9b544cf044a1c3f9a95566e30812` | approved | PPPPPPP | none (LOW/INFO only) |

Verdict order: `source_fidelity`, `conditional_applicability`, `polarity_preservation`, `vietnamese_accuracy`, `disputes_and_gaps`, `unsupported_assertions`, `provenance_and_rights_constraints`.

Each reviewer read the digest from the bundle generated at `55333c19`, and that digest equals the ledger's. Reports are in `reports/`; sha256 of each file as written:

- tham_lang `02a51d92…cc5e`
- thien_luong `2903e52f…0de2`
- thien_tuong `5c0f8351…06aa`
- vu_khuc `30a2be63…d007`

#### Unit-specific checks (as the reviewers report them)

- **Tham Lang / Phúc Đức.**
  - The clause 廉貞同福薄 (J2:800) is rendered alone, as "phúc mỏng", and stays unfavourable.
  - The condition is exactly Tham Lang + Liêm Trinh in the same palace. The exclusion is correctly null.
  - SCOPE-1 is kept open, and no disputed side is selected.
  - **MEDIUM:** `relationNoticeVi[0..1]` calls the disputed base clause "câu mở đầu của mục". In this text "mục" means the palace section, so the phrase points at the wrong clause (J2:790 rather than 貪狼勞心不安). The REPLACE/ADD/DIRECTIONAL calques are also opaque.
- **Vũ Khúc / Thiên Di.**
  - The OR is preserved in both the encoded condition and `conditionVi`: Thất Sát **or** Phá Quân, and both are not required.
  - The polarity is unfavourable and is not softened.
  - REL-R-02 (compatible, shown together) is disclosed without quoting the peer. No exclusion or qualifier is invented.
- **Thiên Lương / Nô Bộc.**
  - 天機同 is the same-palace cohost and is encoded REQUIRED. The subject is servants (奴).
  - 不一心 stays unfavourable. The text does not generalize to certain betrayal or to friendships.
  - **MEDIUM:** `relationNoticeVi` sentences 2–3 serve internal workflow text to readers ("DIRECTIONAL (SCOPE-1/D-8a)", "hồ sơ hiện có"), and call the served text a proposal under consideration ("đề xuất này … ra xét"), which becomes false once it is published.
- **Thiên Tướng / Quan Lộc.**
  - The MIXED polarity is kept, and the historical term "biên di" is kept with a caution.
  - The adverse tail 加羊陀火鈴空劫有貶謫 is disclosed at full strength (biếm trích).
  - There is no guaranteed modern career claim.

### 3. Orchestrator note: severity calibration (read before recording)

The reviewers were not calibrated against each other on one class of issue: internal or editor-facing wording in **served** text.

- The Thiên Lương reviewer rated internal codes and process wording in served text **MEDIUM**. That rating rejected the unit.
- The Thiên Tướng reviewer rated the same class **LOW**. Its served `publicContent` contains the English enum `MIXED` ("Hồ sơ giữ sắc thái MIXED…") and the internal term "hồ sơ". The orchestrator verified that both strings are present in the served content.
- The Vũ Khúc reviewer rated **LOW** some served sentences that read as instructions to an editor ("Giữ nguyên sắc thái bất lợi…", "Không thêm điều kiện…").

The orchestrator did not change any verdict. A reviewer's report is the review. The rule is one review per digest: recording either approval consumes that digest, and a later review needs changed content.

**Recommendation (owner's call):**

| Unit | Recommendation | Reason |
| --- | --- | --- |
| Thiên Tướng | Do not record the approval as is | An English enum in public Vietnamese text is a clear defect. Have an editor remove the internal wording (the reviewer's LOW items 1–2), producing a new digest, then run a fresh review. |
| Vũ Khúc | Recordable as is; editor pass recommended first | The approval is valid. The editor-directive tone is milder, but the same calibration question applies. The owner may still prefer an editor pass first. |
| Tham Lang, Thiên Lương | Record the rejections | Each truthfully rejects its digest. A revision citing the rejection can land with it (governance §"Per-record editorial revisions"). |

### 4. Required editorial revisions (for a separate editor, never the reviewer)

- **Tham Lang, `relationNoticeVi[0]` and `[1]`.**
  - Replace "câu mở đầu của mục" and "câu mở đầu" with wording tied to the Tham Lang line, e.g. "lời chung ở đầu dòng Tham Lang (mục Phúc Đức)".
  - Restate the readings in plain Vietnamese, e.g. "Một cách đọc cho rằng khi Tham Lang đồng cung Liêm Trinh thì chỉ áp câu riêng này, thay cho lời chung của Tham Lang ở Phúc Đức; cách đọc khác cho rằng áp cả hai."
  - Keep SCOPE-1 open and do not quote the unreleased peer. `relationNoticeVi[2]` stays.
- **Thiên Lương, `relationNoticeVi` sentences 2–3.**
  - Rewrite them in plain reader Vietnamese with the same substance: the favourable opening line of the Thiên Lương entry is not shown when Thiên Cơ is in the same palace; that is a provisional presentation choice by the product, not a source condition; and how far the opening line applies remains open.
  - Remove "DIRECTIONAL (SCOPE-1/D-8a)", "hồ sơ hiện có" and "đề xuất này … ra xét".
  - Also confirm that `sourceExplanationVi` glossing the opening line and the Thiên Đồng variant fits `servingRules[2]` (the relation disclosure does not quote an unreleased peer).
- **Thiên Tướng (recommended, LOW per its reviewer).**
  - `cautionVi` "Hồ sơ giữ sắc thái MIXED của đơn vị nguồn." → natural Vietnamese, e.g. "vừa cát vừa hung".
  - `sourceExplanationVi` "hồ sơ hiện có không đặt đuôi ấy làm loại trừ" → "câu này không lấy đuôi ấy làm điều kiện loại trừ".
  - Separate the classical term from the paraphrase: `“biên di chi chức” (chức vụ nơi biên di)`.
  - State that the attachment of the tail to the Vũ Khúc case is open (REL-R-07 / R-P1-1-ATT-01).
- **Vũ Khúc (optional, LOW).**
  - Restore the sense of 靜守 ("không thể yên ổn ở yên một chỗ").
  - Loosen "trong hoàn cảnh ra ngoài".
  - Turn the editor-directive sentences into statements for the reader.
  - Clarify or drop "sao chủ quản".
  - Consider recording a relation for J2:701 (Phá Quân + Vũ Khúc with Văn Xương and Văn Khúc).
- **Mapping gaps noted (LOW).** Thiên Lương: J2:714 (天梁同晚招) could be linked in `relationRefs`.

### 5. Escalation

No unit met a documented escalation criterion. Every reviewer reports clear classical text, settled polarity, no school conflict, complete conditions and a reached verdict. Fable was not used, and no `escalationReason` is written.

### 6. Validation

`validate-v3-report.mjs` (in this folder) runs, in memory, the same checks as `scripts/release/record-ai-review.mjs`: `readReport`, `decisionFromReport`, and `decisionProblem` against the **current** digest and the registered profile, including the approval checks. It writes nothing.

- **All four reports:** `ok: true`, `problem: null`.
- **Control:** the unfilled template is refused (`AI_REPORT_MALFORMED`).

Repository state after the sprint:

- the worktree is clean at `55333c19`;
- the V3 ledger holds `0,0,0,0` decisions;
- no `ai-reviews/` directory exists;
- `buildV3Release.mjs --check` passes and reports all four `WITHHELD` (`AI_NO_DECISION`);
- `record-ai-review.mjs` was not run, and no builder was run with `--write`.

### 7. Remaining steps (a separate recording change)

1. The owner inspects these four reports and the calibration note (§3) and decides which to record. The owner also decides whether the provenance evidence is sufficient, given that no API request id exists.
2. In a dedicated PR, for each report the owner accepts:
   1. copy it from `reports/` byte for byte;
   2. run `node scripts/release/record-ai-review.mjs --library v3 <report.json>`;
   3. run `node backend/scripts/buildV3Release.mjs --write`, then `--check`.

   The PR names these review sessions. For any recorded approval the build prints `WARNING … is RELEASED`: release is automatic (OD-REL-02), so recording an approval publishes that unit.
3. For the rejected units (and Thiên Tướng if the recommendation is taken), an editor (not a reviewer) writes the revisions in §4. Each new digest then gets a fresh, independent review.
4. Keep the per-record gates. No auto-merge.

### 8. Public release status

All four V3 units are **WITHHELD**. Nothing was recorded, written or published in this sprint.
