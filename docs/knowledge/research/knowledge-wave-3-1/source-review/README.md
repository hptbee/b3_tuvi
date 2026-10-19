# Wave 3.1 Track C: Source Review and legacy meaning audit

Agent C. Phases 1 and 2 are done. This track wrote only to this directory and ran no git command.

## Audited tree and commits

| Commit | Role | How known |
| --- | --- | --- |
| `e76c252` | Research baseline | `../integration/BASELINE_AND_CONTRACT.md` |
| `c687009` | origin/main merged by the Lead (PR #91, #92): versioned legacy store, projection, releasePolicy | Lead message; the audit read the files on disk |
| `0f97d39` | Track C Phase 1 commit | Lead message |
| `ff3bde7` | Agent B final positions (`../source-conflicts/`) | Lead message |
| after `a604c83` | Agent A final positions (`../major-stars/`) | Lead message |

## Checkpoint status

| Checkpoint | Unit | State |
| --- | --- | --- |
| CP1 | Legacy meaning audit, re-checked against c687009 | DONE (Phase 1) |
| CP1b | Meaning contract proposal (gaps only; no new release gate) | DONE (revised in Phase 2) |
| CP2 | Source Review: 5 dossiers, 37 example proposals | DONE (all BLOCKED) |
| CP3 | Human review requests, Codex proposals, self-critique | DONE |
| CP4 | Phase 2 fix round: critic findings (13 of 13 handled; 2 accepted only in part, see SELF_CRITIQUE.md), sync with B and A | DONE |
| CP4-audit | Final fix round: R1–R4 applied evenly (VK-11 → SS, CM-02 back to INSUFFICIENT_EVIDENCE, no SS with missing conditions), A disagreements noted, SR-C-06 positives and sitting negatives marked operand-dependent, rule line ranges | DONE |

Status vocabulary for the whole track:

- RESEARCH_COMPLETE: yes.
- SOURCE_VERIFIED: not used.
- HUMAN_REVIEW_REQUIRED: HW31-C-01..12 (HW31-C-09 withdrawn).
- ENGINEERING_READY: NO.
- RUNTIME_CHANGE_AUTHORIZED: NO.
- PUBLIC_RELEASE_ALLOWED: NO.

## Files

| File | Content |
| --- | --- |
| [LEGACY_MEANING_AUDIT.json](LEGACY_MEANING_AUDIT.json) / [.md](LEGACY_MEANING_AUDIT.md) | 178 current and 16 historical statements: classification and its Phase 1 value, locators (Q, QA, records, claims, A's matrix), current JSON key and line, missing conditions, content kind, fallback cells; rules R1–R4 |
| [MEANING_CONTRACT_PROPOSAL.md](MEANING_CONTRACT_PROPOSAL.md) | Schema-level proposal only |
| [SOURCE_REVIEW_DOSSIERS.json](SOURCE_REVIEW_DOSSIERS.json) / [.md](SOURCE_REVIEW_DOSSIERS.md) | 5 dossiers: criteria 7 and 9 addressed explicitly, sync record, open items |
| [EXAMPLE_PROPOSALS.json](EXAMPLE_PROPOSALS.json) | 37 examples, each with birth input, derivation, source rule and reachability count; alternative-operand counts for SR-C-06 |
| [reachability-algebra.mjs](reachability-algebra.mjs) | Placement algebra from the verses, with an enumerator; no engine import |
| [example-builder.mjs](example-builder.mjs) | Regenerates EXAMPLE_PROPOSALS.json; `--check` reproduces every count |
| [HUMAN_REVIEW_REQUESTS.md](HUMAN_REVIEW_REQUESTS.md) | HW31-C-01..12 |
| [CODEX_PROPOSALS.md](CODEX_PROPOSALS.md) | CX31-C-01..07 |
| [SELF_CRITIQUE.md](SELF_CRITIQUE.md) | Critic findings handled, partial rejections, limits |

Run from the repository root:

- `node docs/knowledge/research/knowledge-wave-3-1/source-review/reachability-algebra.mjs`
- `node docs/knowledge/research/knowledge-wave-3-1/source-review/example-builder.mjs --check`

## Headline numbers (Phase 2)

- **Current statements (178).** SOURCE_SUPPORTED 69, SOURCE_SUPPORTED_WITH_CONDITIONS 40, SCHOOL_SPECIFIC 2, LEGACY_UNATTRIBUTED 31, CONTRADICTED 0, INSUFFICIENT_EVIDENCE 29, HUMAN_REVIEW_REQUIRED 7. 172 of them are served by the API; the 6 `rules` statements are not. Against Phase 1: 19 reclassified plus 2 split additions (after the CP4 audit reverted VK-11 and CM-02).
- **Fallback.** 139 of 168 cells get "Tại cung X: <basicMeaning>" (`backend/src/routes/meaningRoutes.js:45-48`). For 138 of those cells a palace-specific canonical record exists.
- **Source Review.** 0 of 19 candidates are eligible. The 5 reassessed are all BLOCKED and final after sync. No score was raised or lowered; the Phase 1 downgrade proposal was withdrawn.

## Sync with A/B (final)

Phase 1 marked four dossiers PRELIMINARY_AWAITING_SYNC. After Phase 2, none is.

- **B (applied).**
  - 天空 is the 全書 hour star; the Ming half is pending HW3-B-02. SR-C-06 reachability is now labelled per operand.
  - 四殺 = 羊陀火鈴, with 空劫 listed separately. SR-C-07 already filters this way; no score change.
  - 壬 Tứ Hóa is unchanged and 庚 is unresolved. SR-C-03 has no score change.
  - B10D18 stays open; the Ming 反背 list matches the Q&A 陷 set. Noted at TA-15.
  - 天馬 pending note on combo_41.
  - 魁鉞 丙丁 = 亥/酉 (bears on the 吉 roster only).
  - 閑宮 is a 全書-internal weak grade. This moved TV-24 to human review (HW31-C-12).
- **A (applied; one recorded disagreement).** A classes the menh:thai_duong and menh:thai_am entries LEGACY_FLATTENS_CONDITIONS (A-matrix:41, :268). C keeps TD-08, TD-09, TA-07 and TA-08 as SOURCE_SUPPORTED, because C classifies attributes, not entries: each attribute is stated without a condition in at least one layer (R3), and the omitted adverse branches are recorded on TD-09b and TA-09. The notes on those statements record the disagreement.
- **A (other items).**
  - A's matrix gives a locator for VK-03: W1 E:26 寡宿. It is AI-only, so VK-03 is HUMAN_REVIEW_REQUIRED.
  - DG-12 and DG-13 now cite A's T1 lines.
  - TD-13 and TD-14: A independently finds no support.
  - Locators added to LT-14, TT-08 and TS-09.
  - A does not adjudicate combo_07, combo_41 or combo_57, so those dossiers are final, with their open items listed.
  - Shortlist: NC-01 stays ahead of combo_11 under the ranking rule.
- **Still open, with reasons.**
  - HW3-B-02 (天空 operand).
  - HW31-C-08 (residual 夾忌 reading).
  - HW31-A-10 / HW31-C-12 (陷 vs 閑宮).
  - HW31-B-01/02 (天馬, 魁鉞 witnesses).
  - HW-10 (Tứ Hóa profile).
  - The 吉 roster.
  - c4 for combo_07.
  - An independent criterion-9 designer (HW31-C-10).

## Validation

All three JSON files parse. Files use LF. The algebra self-checks pass, and `example-builder.mjs --check` reports "counts reproduce". No `validate*.mjs` or `*.test.mjs` file was written.
