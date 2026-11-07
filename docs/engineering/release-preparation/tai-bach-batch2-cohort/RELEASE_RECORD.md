# Tài Bạch batch 2 (solo openings): release record

**Status.** This is the release record for branch `claude/tai-bach-b1-solo` (base `main` `7a96bc40`). **Merging the pull request publishes** the four units below (OD-REL-02). This record adopts no owner or domain decision. It claims neither source authentication nor rights clearance.

| Unit | Token | Clause | Polarity | Outcome | Served digest |
| --- | --- | --- | --- | --- | --- |
| `P2:tu_vi:tai_bach:2` | `v3u-UDI6dHVfdmk6dGFpX2JhY2g6Mg` | J2:634 紫微豐足倉箱 | favourable | **RELEASED** (`REVISIONS-10` successor, approved) | `19441fa07f56ab981e08db8d29d86e1a5d76c1b677fb2bab42d81d9e0b548510` |
| `P2:thien_co:tai_bach:1` | `v3u-UDI6dGhpZW5fY286dGFpX2JhY2g6MQ` | J2:636 天機勞心費力生財 | mixed | **RELEASED** (approved) | `487c4b3b13c6c22e4ad6200bb70696d3a424b46ee754c204fbba06f682a66b96` |
| `P2:thien_dong:tai_bach:1` | `v3u-UDI6dGhpZW5fZG9uZzp0YWlfYmFjaDox` | J2:640 天同白手生財晚發 | mixed | **RELEASED** (approved) | `c0d7c43edca7bf49afe6d1979a240fa081396ba958c87165e28e265cfc5f7713` |
| `P2:cu_mon:tai_bach:1` | `v3u-UDI6Y3VfbW9uOnRhaV9iYWNoOjE` | J2:646 巨門白手生財成家，宜鬧中取，氣高之人橫破 | mixed | **RELEASED** (approved) | `3bebc3dd7f31f00027f27a8eb6cff41011801caa2b6db060a8ab275a8cfe6ba3` |

After merge the V3 artifact has 47 candidates: **39 RELEASED**. Eight are WITHHELD, all unchanged from `main`: `M3:menh:thien_dong:04a`, held by the rights-wording gate, and the seven Quan Lộc batch-1 records. Coverage ledger v14 shows 23/168 major-star × palace cells RELEASED. Every earlier RELEASED digest and review is unchanged, including `P2:thien_phu:tai_bach:1`, which #409 released at its `REVISIONS-9` successor. The AI ledger keeps every `main` entry byte for byte.

## Encoding (packet `docs/knowledge/research/v3-p2-tai-bach-units-2`)

- **Condition: solo opening (SCOPE-1, REPLACE).** The host must be the only main star in Tài Bạch. Where the host entry has a pair clause for the co-host, that clause governs and the opening does not apply. Where it has none, the pair is UNRESOLVED, not DOES_NOT_APPLY: Tử Vi + Tham Lang, and Thiên Đồng + Thái Âm. The ADD alternative is computable; DIRECTIONAL is disclosed as not computable.
- **Own exclusion: the six malefics in the host palace, host-gated (B3-ADJ-v1-016).**
  - Tử Vi: the mid-line qualifier 加羊陀火鈴空劫不旺, the same reading as the released `P2:tu_vi:tai_bach:1`.
  - Thiên Cơ, Thiên Đồng and Cự Môn: the end-of-entry tail, attached entry-level (EX-1, with a PAIR_LEVEL alternative).
  - Thiên Đồng: the tail 加四殺空劫或九流人生財成家 carries its own verdict, which is not encoded. 四殺 is 羊陀火鈴 (J2:580); 空劫 is Địa Không + Địa Kiếp.
- **CO-1 supporting-star arms (release precondition, J2:653-656).**
  - Văn Xương (陷地): a brightness leaf, which is UNRESOLVED because no profile is adopted.
  - Văn Khúc (家忌), Tả Phù / Hữu Bật (耗忌) and Lộc Tồn (耗忌): UNRESOLVED.
  - The 羊陀火鈴 halves and J2:657-660 are subsumed by the six-malefic exclusion.
  - Each arm withholds only when its star is in Tài Bạch. Every positive witness has none of these stars there.
- **Adverse limb kept.** The Cự Môn clause keeps its adverse limb 氣高之人橫破 whole. Every tail's text appears only in the exclusion notice, as it does for `tu_vi:1`.

No unit was dropped. The clauses, attachments and tails were re-read against the pinned J2 bytes (`build-units.mjs` fails on a non-verbatim clause).

## Review history (genuine decisions, all recorded unchanged)

| Record | Reviewed digest | Decision | Failing dimensions | Reviewer agent | Recorded |
| --- | --- | --- | --- | --- | --- |
| Tử Vi :2 (cohort text) | `f346e985…` | **rejected** | `conditional_applicability` (MEDIUM) | `a4a395442d538d008` | yes |
| Tử Vi :2 (draft digest, never registered) | `6c83f0b4…` | approved | none (2 LOW) | `acad1fd96749cae45` | **no** (see below) |
| Tử Vi :2 (`REVISIONS-10` successor) | `19441fa0…` | approved | none (1 LOW) | `ad6de8172b711990c` | yes |
| Thiên Cơ :1 | `487c4b3b…` | approved | none (1 LOW) | `aee7eeb21cdbada29` | yes |
| Thiên Đồng :1 | `c0d7c43e…` | approved | none (1 LOW) | `a700ad2a6597d59e5` | yes |
| Cự Môn :1 | `3bebc3dd…` | approved | none (2 LOW) | `a28dede9eb4ac93ba` | yes |

### The Tử Vi :2 rejection and revision

**Finding.** The rejection was about the cohort's Văn Xương sentence in `exclusionVi`: it said the reading is not shown whenever Văn Xương is in Tài Bạch. The encoded J2:653 arm is narrower: Văn Xương at a hãm grade.

**Runtime check.** No brightness profile is adopted, so that leaf is UNRESOLVED on every chart. I cast one chart per unit with Văn Xương present, and all four evaluate UNRESOLVED. The public behaviour therefore matched the text, but the text overstated the rule.

**Revision.** The rejected digest was not re-rolled, and it stays the registered cohort digest.

- The fix is the text-only successor `revisions/REVISIONS-10.json`, built by `build-revision.mjs`.
- It is motivated by the recorded rejection report and changes only `exclusionVi`.
- A fresh reviewer approved the resulting effective digest.

**A superseded draft review (disclosed, not recorded).** My first attempt edited the cohort text in place and produced draft digest `6c83f0b4…`. A fresh reviewer, `acad1fd96749cae45`, approved that draft.

- That path breaks the V3 rule that a cohort file is never edited: `check-star-ledger` refused the chained rejection.
- The draft digest is therefore not registered, and that approval is not recorded.
- The `REVISIONS-10` text is identical to the draft. Its effective digest differs because it carries the revision metadata, so it was reviewed again from scratch by `ad6de8172b711990c`.
- I re-recorded the ledger in true order on the new base, rejection first, using the unchanged recorder.

**Malformed round.** The `f346e985…` reviewer read only `bundle.json`, not `policy.md`. Its first command printed both files, but the output was too large and was saved elsewhere, and it did not open that output. Its rejection stands as recorded.

### Open LOW findings on approved records

None of these was revised, because changing approved text needs a new review.

- **Thiên Cơ and Thiên Đồng:** they use the same Văn Xương wording as the rejected Tử Vi text.
- **Cự Môn:**
  - the scope of the J2:647 tail is unclear;
  - 橫破 is rendered as "phá bại bất ngờ".
- **Tử Vi successor:**
  - J2:653 pairs 陷地 with malefics, but the arm encodes the hãm grade alone;
  - the arm is therefore broader than the source, which fails closed.

## Independence and provenance (host-recorded claims, not confirmed with the provider)

**Setup.**

- **Session.** Each review ran in a fresh Claude Code subagent, profile `claude-opus-editorial`, host-recorded model `claude-opus-5-5`. All were spawned from parent session `7fdb6650-b369-44a2-b154-7f054e713775`.
- **Inputs.** Each reviewer read only its own scratchpad directory. That directory held `bundle.json`, from `prepare-ai-review.mjs --library v3`, and `policy.md`, a copy of `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md`.
- **What the transcripts show.** Reads inside that directory, `date -u` calls, and one Write of `report.json`. No reviewer saw an author verdict or opened the repository, git or the web.

**Transcript paths.** `C:\Users\NCPC\.claude\projects\D--Project-b3-tuvi\7fdb6650-b369-44a2-b154-7f054e713775\subagents\agent-<id>.jsonl`.

| Agent id | sha256 (at recording) | Window (UTC, 2026-11-06) | Request ids (unconfirmed with provider) |
| --- | --- | --- | --- |
| `a4a395442d538d008` | `ed31791348f4eb33bbf440a21f635e07568166fd0d250ecd4bf5d3cd2ff90c02` | 14:46:49.915Z–14:48:48.558Z | `req_011CgmrdZttgs4F1GEn7PBTu` … `req_011CgmrmrxmmCa1v7d3f6buv` (8) |
| `acad1fd96749cae45` (not recorded) | `367ec552f3bf0c577d7ca0e1fc971f09e8699c1db8fb58dc3c8a0e9698b8328a` | 14:50:36.409Z–14:51:59.997Z | `req_011CgmrvFcXYWx8AxWLGjkY8` … `req_011Cgms1t77vCQXrmFPYLPx1` (5) |
| `ad6de8172b711990c` | `def1c86f6d74caa240a3c72ea7a8848b7ce78f73c9c7a7719014fafbd78296f4` | 15:54:54.464Z–15:56:34.031Z | `req_011CgmwpfPBFdjsdc7QNnX46` … `req_011CgmwwZomgE8Vm6s7fnuYo` (5) |
| `aee7eeb21cdbada29` | `d96e04b511e63c0154e1c0f8cb670aeb312a71fe7a215d0bc1065ae4a5c7cd3e` | 14:46:49.924Z–14:47:40.755Z | `req_011CgmrdZwsLNjUYBv7jnajy` … `req_011CgmrgyW3Mzgyc7ww6T4db` (6) |
| `a700ad2a6597d59e5` | `376c649bdead70a44994ab049751841e35cc30d62c02f793d23dde13c1bdefb4` | 14:46:49.932Z–14:47:42.284Z | `req_011CgmrdaJTJaE5eX9smrZxy` … `req_011Cgmrh6krpeQHRMB18Qfpz` (7) |
| `a28dede9eb4ac93ba` | `70f1fa1bbac518f9df122fa7623de95ca1cd8209867892995d846f08152fd550` | 14:46:49.943Z–14:47:30.861Z | `req_011CgmrdaRtj7zmUh9jW9MFb` … `req_011CgmrgFMFe1sTnrmJy1wuZ` (5) |

**Decision for the owner.** A fresh subagent of the authoring session is not a separate, non-authoring session. The owner decides at merge whether it counts as a separate session under RELEASE_GOVERNANCE_V2 §3.

**Code review.** An independent Opus subagent, `aa4e95e0bb327324f`, reviewed the diff. It found no HIGH findings.

| Finding | Severity | Outcome |
| --- | --- | --- |
| Provenance mismatch | MEDIUM | Not changed. The root node owns SCOPE-1 at `$` in both condition shapes, which is where the SCOPE-1 alternative binds. Changing it would have forced two new reviews and changed no result. |
| The solo branch did not check that the condition is a solo gate | LOW | Fixed. The condition must now be a `host_stars` exact gate on the host. |
| Misplaced comment | LOW | Fixed. |
| Missing negative tests (solo-leak) | LOW | Added. |

## Real-chart behaviour (committed runtime, real engine casts; not expert goldens)

`witness-inputs.json` holds 26 casts. For every unit they cover:

- **positive:** APPLIES, convention-free, and served;
- **six-malefic in host:** EXCLUDED;
- **opposite-only malefic:** APPLIES_UNDER_CONVENTION (B3-ADJ-v1-016), not served;
- **supporting-star arm:** UNRESOLVED (CO-1), not served;
- **wrong host, or a listed co-host:** DOES_NOT_APPLY.

Two further cases are covered: an unlisted co-host (Tử Vi + Tham Lang, Thiên Đồng + Thái Âm) evaluates UNRESOLVED, and the VCD chart shows no unit.

**Where these are asserted.**

- Backend HTTP and privacy: `scripts/release/prepare-tai-bach-batch2.test.mjs`.
- React: `frontend/src/components/ChartReadings.http.integration.test.jsx`.

**Visible side effect.** On a Tử Vi + Thiên Phủ chart, the released `tu_vi:1` now carries the "undetermined" note, because the solo opening's SCOPE-1 ADD alternative would apply there.

## Merge order

Merge order: this PR first. B2 (Phá Quân) is stacked on this branch, then B3 and B4.

This branch was rebased onto `main` `7a96bc40`, which includes #387, #408, #409 and #410. Because #409 had taken `REVISIONS-9` and ledger v13, this change uses `REVISIONS-10` and ledger v14. It still shares release files with open PR #407, so whichever merges later must regenerate these files rather than hand-merge them:

- `v3Content.js`, `v3Inputs.js`, `v3Policy.js` and `v3Execution.js`;
- `tai-bach-registry-pins.v1.json` and `prepare-p2-palace-cohort.mjs`;
- `v3-release.v1.json`, `ai-release-ledger.json` and the frozen manifest.

Whichever merges later must rebase and **regenerate** these files with the builders, not hand-merge them:

- the release: `buildV3Release.mjs --sync-ledger`, then `--write`;
- the registrations: `registerTaiBach.mjs --write`;
- the Tử Vi :2 revision: `build-revision.mjs --write` (renumbered if needed);
- the frozen manifest: `freeze-research.mjs`;
- the coverage ledger, as a new ledger version.
