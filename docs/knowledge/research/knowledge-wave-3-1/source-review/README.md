# Wave 3.1 Track C: Source Review and legacy meaning audit

Agent C, Phase 1. This track writes only to this directory. No git command was run.

## Audited tree

The audit covers the working tree of `claude/knowledge-wave-3-1-semantic-depth` after the Lead merged **origin/main c687009** (PR #91, #92). The commit id is taken from the Lead's message, not checked with git. The research baseline is `e76c252` (see `../integration/BASELINE_AND_CONTRACT.md`).

## Checkpoint status

| Checkpoint | Unit | State |
| --- | --- | --- |
| CP1 | Legacy meaning audit (14 major stars, 176 current + 16 historical statements); re-checked against c687009 (text unchanged; seed.js and stars.json removed; fallback unchanged at `meaningRoutes.js:45-48`) | DONE |
| CP1b | Meaning contract proposal, aligned with c687009 projection and releasePolicy (gaps only) | DONE |
| CP2 | Source Review: 5 shortlisted candidates reassessed; 36 example proposals with reachability checks | DONE (all BLOCKED) |
| CP3 | HUMAN_REVIEW_REQUESTS, CODEX_PROPOSALS, SELF_CRITIQUE | DONE |
| Phase 2 | Sync with A and B | PENDING |

Status vocabulary for the whole track:

- RESEARCH_COMPLETE: yes for the Phase 1 scope.
- SOURCE_VERIFIED: not used.
- HUMAN_REVIEW_REQUIRED: 12 requests (HW31-C-01..12).
- ENGINEERING_READY: NO.
- RUNTIME_CHANGE_AUTHORIZED: NO.
- PUBLIC_RELEASE_ALLOWED: NO.

## Files

| File | Content |
| --- | --- |
| [LEGACY_MEANING_AUDIT.json](LEGACY_MEANING_AUDIT.json) / [.md](LEGACY_MEANING_AUDIT.md) | Per star and per statement: classification, locators, current JSON key and line, missing conditions, content kind, fallback cells with their canonical records |
| [MEANING_CONTRACT_PROPOSAL.md](MEANING_CONTRACT_PROPOSAL.md) | Schema-level proposal only |
| [SOURCE_REVIEW_DOSSIERS.json](SOURCE_REVIEW_DOSSIERS.json) / [.md](SOURCE_REVIEW_DOSSIERS.md) | 5 dossiers; criteria 7 and 9 addressed explicitly |
| [EXAMPLE_PROPOSALS.json](EXAMPLE_PROPOSALS.json) | 36 examples, each with birth input, derivation, source rule and reachability count |
| [reachability-algebra.mjs](reachability-algebra.mjs) | Placement algebra from the verses; no engine import. Run: `node docs/knowledge/research/knowledge-wave-3-1/source-review/reachability-algebra.mjs` |
| [HUMAN_REVIEW_REQUESTS.md](HUMAN_REVIEW_REQUESTS.md) | HW31-C-01..12 |
| [CODEX_PROPOSALS.md](CODEX_PROPOSALS.md) | CX31-C-01..07 |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | Limits |

## Headline numbers

- Current statements (176): SOURCE_SUPPORTED 60, SOURCE_SUPPORTED_WITH_CONDITIONS 42, SCHOOL_SPECIFIC 2, LEGACY_UNATTRIBUTED 36, CONTRADICTED 4, INSUFFICIENT_EVIDENCE 27, HUMAN_REVIEW_REQUIRED 5. Of these, 171 are served by the API.
- Fallback: 139 of 168 cells get "Tại cung X: <basicMeaning>". For 138 of those cells a palace-specific canonical record exists.
- Source Review: 0 of 19 candidates eligible. 5 reassessed: all BLOCKED, 4 PRELIMINARY_AWAITING_SYNC, 0 scores raised, 1 downgrade proposed and not applied.

## Validation

All three JSON files parse. Files use LF. The algebra self-checks pass (day-1 紫微 anchors, mirror pairs, 納音 and 火鈴 worked examples, structural invariants). No `validate*.mjs` or `*.test.mjs` file was written.

## Pending sync with A/B

- **From A (major-star depth).**
  - Per-star semantics that would move audit rows. Candidates: TV-05/06 (解厄), CM-05/09, TS-01, TS-09, VK-03/06, LT-03/07, TG-04/09.
  - Any Vietnamese-print locator for labels I left LEGACY_UNATTRIBUTED (HW31-C-07).
  - A's view on combo_07 (same palace vs 巳/亥 opposition), combo_41 (吉 roster) and combo_57.
  - Whether combo_11 should replace NC-01 on the shortlist.
- **From B (source conflicts).**
  - Conflict dispositions that touch audited cells: B4D03 (天梁 申), B4D08/B4D09 (天機), B10D18 (太陰 未), B5D14, B8D15–17, B19D19.
  - The 天空 identity (HW3-B-02) for combo_57.
  - The 四殺 roster for combo_07.
  - The Tứ Hóa 壬 profile position for tuhoa_nham.
- Sync rule: no classification or score changes only because A or B agrees. A change needs an attributable locator.
