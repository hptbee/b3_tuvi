# Validation (knowledge-wave-3)

## Process record

| Step | Commit | Scope checked |
| --- | --- | --- |
| Checkpoint 0: baseline and contract | `4ef481d` | `integration/` only |
| Checkpoint 1C: Agent C, phase 1 | `7de0614` | `temporal/` only |
| Checkpoint 1A: Agent A | `2359199` | `formation/` only |
| Checkpoint 1B: Agent B | `9ed09d1` | `supporting/` only |
| Checkpoint 2A: Agent A fix round (critic + B sync) | `9c3200a` | `formation/` only |
| Checkpoint 2B: Agent B fix round (critic + A dependency) | `45e8659` | `supporting/` only |
| Checkpoint 3C: Agent C, phase 2 (critic + A/B sync) | `c47a50f` | `temporal/` only |
| Checkpoint 3: integration (Lead) | `a3328db` | `README.md`, `integration/` |
| Checkpoint 4A / 4B / 4C: track fixes after the consolidated audit | `b890456` / `1cb4745` / `a18c982` | own directory only |
| Checkpoint 4–5: integration fixes and validation (Lead) | the commit after `a18c982` | `integration/`, plus one whitespace-only edit in `temporal/` (see below) |

**Concurrency.** Agents A, B and C were dispatched in one message and ran at the same time. C finished Phase 1 first. A and B then reported, and the two fix rounds also ran concurrently. C's Phase 2 started only after A and B had final positions, because its cross-domain packs depended on them.

**Rule breaches by agents.** These were disclosed by the agents themselves:

- Agent C ran one read-only `git status` in Phase 1.
- Agent A ran read-only `git ls-files`, `log`, `show` and `status`.

Nothing was staged or committed by either agent. Each commit above was checked by the Lead to touch only its own directory.

## Independent critiques (per track, Opus at high effort, read-only)

| Track | Blockers | Major | Handling |
| --- | ---: | ---: | --- |
| Formation | 0 | 3 | **M1:** 雄宿朝垣 is the modern 108s title and 朝元 the 全書 name. **M2:** the parallel verse F:139–140 had been imported into combo_20; it is now labelled, and the Mão seat is removed from PS-A-17. **M3:** the impossible configuration 貞居未殺居午 is no longer used as polarity evidence. All 10 MINORs and the NITs were fixed except MINOR 4. **MINOR 4 was rejected:** the items marked CATALOG_TEXT_ONLY are metadata that the default matcher does not read, as argued in `formation/SELF_CRITIQUE.md`. **Confirmed:** combo_30 and combo_48 are unsatisfiable, by an engine sweep of 259,200 charts with 0 matches. |
| Supporting | 0 | 2 | **MAJOR-1:** WS2 L52 丙丁 is now recorded as printed (亥/戌) and flagged as a probable Qing copy error. **MAJOR-2:** the brightness conflicts are split 17 / 3 / 13 (hard, text-claim, V1/H1 only). The critic's split was 18/3/13; Văn Xương 卯 was dropped because its only basis was the verse word 嫌. MINOR 1–6 were fixed; the most important is the witness-scope tags, with Qing-only rules no longer called 全書. **Confirmed:** 天空 is the hour star; runtime equals T1 in 168/168 cells; Tứ Hóa runtime equals iztro in 40/40 cells; 335 locator/excerpt pairs checked with 0 failures. |
| Temporal | 0 | 4 | **MAJOR 1:** the đại hạn criterion-3 raise was reverted. **MAJOR 2:** the strict scoring rule is applied evenly, so criterion 2 is no longer MET anywhere. **MAJOR 3:** 歲限 is undefined. **MAJOR 4:** the 命後六宮 variant is flagged AI-only. **Partly rejected:** MINOR 5 (T1 p.254 §3.1 does treat Tuần/Triệt as 北斗 for timing), and combo_38 criterion 4 stays PARTLY (IZ3 L337). |

The full critique texts were kept in the Lead's scratch directory. Their findings and handling are summarised above and in each track's `SELF_CRITIQUE.md`.

## Consolidated adversarial audit (Checkpoint 4)

The audit was independent, run with Opus at high effort, read-only, on `a3328db`. It found 0 blockers, 3 MAJOR, 11 MINOR and 5 NIT findings. All were fixed. None was rejected.

### MAJOR findings

| # | Finding | Owner | Handling |
| --- | --- | --- | --- |
| MAJOR 1 | T1's 斗君 was misidentified. T1 §8.35 counts Đẩu Quân from the natal Thái Tuế palace, the same rule as the runtime (`tuviRules.mjs:224`). T1 §10.4 is a separate rule, the lưu nguyệt hạn. | temporal, integration | Three profiles are now kept apart (TC-52; PROFILES §1/§5; NC-02; HW3-C-05; CX3-C-04; X-17; W3-M4). |
| MAJOR 2 | "Runtime places 天德/月德 natally" was wrong. The runtime places them both natally (`tuviRules.mjs:237–238`, with 月德 counted from Tỵ) and by the viewed year (`timeEngine.js:37–38`, `thienDuc.js`, with 月德 counted from Tý). | integration, supporting | The Lead checked this against the code. X-17 and W3-M4 are corrected, and the two different 月德 bases are noted for Codex. B's text was corrected to match. |
| MAJOR 3 | Three proposed examples put 擎羊 in a Mệnh at 寅, which can never happen. | temporal | They now use 陀羅 at 寅 for 乙 years. All 48 examples were then checked for reachability with the placement algebra. |

### MINOR findings

| # | Finding | Owner | Handling |
| --- | --- | --- | --- |
| MINOR 1 | The combo_54 pack had no negative example; it was a labelling error. | temporal | Examples relabelled and one negative added. |
| MINOR 2 | The combo_57 raise quoted WS2 as 逆回. | temporal | The quote now reads WS2 l.88 逆向, and criterion 3 is back to NOT_MET. **No score is raised in wave 3.** |
| MINOR 3 | Knob numbers went stale. | formation, integration | Knobs are cited by name. |
| MINOR 4 | Some Qing-only rules were still called 全書. | formation, supporting | QING_WS2_ONLY tags added; `QUANSHU` renamed `QUANSHU_PER_SCOPE`. |
| MINOR 5 | W3-B2 distorted CP-B2. | integration | Rewritten. |
| MINOR 6 | Some gap labels were inflated or inconsistent. | integration | Five adjustments, recorded in `leadAdjustment`. |
| MINOR 7 | cumulativeState overwrote wave-2 labels. | integration | Replaced by a wave-2 × wave-3 pair and cross-tab. |
| MINOR 8 | Review-queue priorities were inverted. | integration | Priority 1 now holds only readings that decide a predicate or a runtime value. |
| MINOR 9 | Handoff duplicates and wording. | integration | "Extends" notes added; W3-M6 premise corrected; API-payload META noted. |
| MINOR 10 | Overstatements. | integration, temporal | combo_41 now reads "narrows, does not settle"; 喪門 direction is stated as a hypothesis. |
| MINOR 11 | Documentation drift. | integration, supporting | This section written; frame-79 Ming scope added to B's knobs. |

### NITs

| # | Finding | Owner | Handling |
| --- | --- | --- | --- |
| NITs | TC-35 locator; SR-C-08 quote normalisation; SR-C-08 scope note; counts.mjs read stored totals; FINAL 天空 qualifier | temporal, integration | All fixed. `integration/counts.mjs` now recounts temporal rows and checks them against the stored totals. |

**Lead edit in a track directory.** The Lead removed one trailing blank line at the end of `temporal/SOURCE_REVIEW_CANDIDATES.md`, which `git diff --check` had flagged. It was whitespace only.

## Checks (Checkpoint 5)

### Passing

| Check | Result |
| --- | --- |
| `node scripts/check-doc-links.mjs` | PASSED (656 markdown files) |
| `git diff --check` | clean (after the whitespace fix) |
| Scope: `git diff --name-only origin/main` (after merging `main` = `30c439a`) | only files under `docs/knowledge/research/knowledge-wave-3/` |
| Forbidden files | `combination-research.json`, `sources.json`, `combinations.json`, `formulaV1.mjs`, `rulesV2.json`, the engines, the index, claims, dispositions, validators, CI and the frozen manifest are unchanged (same scope check) |
| `expertVerified: true` in the packet | none |
| Files named `validate*.mjs` or `*.test.mjs` in the packet | none (research may not add them) |
| CR characters in packet files | none |
| JSON parses (all packet JSON) | yes |
| `formation/counts.mjs`, `supporting/counts.mjs` (exits non-zero on mismatch), `integration/counts.mjs` | all run; the figures in FINAL_ASSESSMENT match their output |

### Failing

| Check | Result |
| --- | --- |
| `RESEARCH_CI_BASE=$(git rev-parse origin/main) node scripts/research/validate-research.mjs` | **FAIL, 1 problem:** `Research packet lacks validator: docs/knowledge/research/knowledge-wave-3`. CI requires a packet validator and tests. Codex owns them ([CODEX_VALIDATOR_REQUEST.md](CODEX_VALIDATOR_REQUEST.md); handoff W3-V1). CI was not weakened. |

| `node --test scripts/research/validate-research.test.mjs scripts/research/wave2-integrity.test.mjs` (after merging `main` = `30c439a`, PR #88) | **1 failure of 47:** "real base-anchored CLI rejects manifest-blessed in-place evidence that baseline accepted". It lists every packet that has no validator. **In GitHub CI it fails for `knowledge-wave-3` only** (test 48), so on CI it is caused by this packet's missing validator. The extra `knowledge-wave-2` line appears only in local runs, including on a clone of `main`. See CODEX_VALIDATOR_REQUEST.md, "Related test". |
| `node scripts/research/wave2-integrity.mjs` | runs (the PR #88 checker) |

### Skipped or deferred

| Check | Reason |
| --- | --- |
| Packet checks (`packetChecks: 0`) | There is no packet validator to run. This is **not** a pass. |
| Freeze (`node scripts/research/freeze-research.mjs`) | **Deferred.** `--check` reports `wouldAdd: 49, changedExisting: 0`. The task says to freeze only after the contents are final *and validated*. Validation cannot finish without the Codex validator, so the freeze is to be run, with LF content (see wave-2 `ead4c02`), after the validator is integrated. The manifest is unchanged in this PR. |
| Engine-level confirmation of W3-F1 | The 259,200-chart sweep was run by a critic with a scratch script outside the repository. It is cited as external reproduction; the reproducible in-repo evidence is the algebra in `formation/counts.mjs`. |

### Blockers

| Kind | Blocker |
| --- | --- |
| Engineering | The packet validator and tests (W3-V1), then the freeze. Wave 2 is now checked by `wave2-integrity.mjs` from PR #88. |
| Human / source | 37 new review requests plus the earlier HQ/HW items ([HUMAN_REVIEW_QUEUE.md](HUMAN_REVIEW_QUEUE.md)). Every W1 reading is AI-only. There is no formal Source Review decision. Ming frames 75 and 78 are untranscribed. |
