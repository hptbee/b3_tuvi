# Targeted research closure v1 — shared contract (Lead)

## Baseline

**Base:** `origin/main` = `a3e34e2`, which includes PRs #103, #104, #105, #106, #112 and #113.

**Branch:** `claude/tuvi-targeted-research-closure`. One checkout, no worktrees.

**Inherited:** everything decided in `vietnamese-editorial-adjudication-v1/` (#112). It is reopened **only** on new, reproducible primary evidence, and that evidence must be cited.

## Purpose

This is a **bounded** closure pass on six specific gaps. It is not a new research wave.
- If a worker finds no new evidence that changes an outcome, it records `NO_NEW_EVIDENCE`, keeps the inherited outcome, and stops. That is a successful result.
- Do not repeat prior findings at length; cite them.

## Outcome states

The worker states are the vocabulary of #112:
- `AI_RECOMMENDED_FOR_VN_PROFILE`
- `AI_SELECTED_PROVISIONAL`
- `MULTIPLE_VALID_PROFILES`
- `TEXTUALLY_SUPPORTED`
- `INSUFFICIENT_EVIDENCE`
- `UNRESOLVED_CONFLICT`
- `ENGINEERING_SAFE_TO_PREPARE`
- `REQUIRES_POLICY_CHANGE`
- `REQUIRES_RIGHTS_CLEARANCE`

Plus two outcomes for this pass:
- `NO_NEW_EVIDENCE`: the inherited outcome stands.
- `NEW_EVIDENCE_CHANGES_OUTCOME`.

**Never claimed in this packet:**
- human or expert verification;
- `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` or `RELEASE_AUTHORIZED`;
- a MET Source Review gate;
- a c9 human-designed case;
- a release grant or a change to `RECORD_GRANTS`.

## Ownership

All paths are under `docs/knowledge/research/targeted-closure-v1/`.

| Worker | Directory | Model / effort (requested) |
| --- | --- | --- |
| R1 Missing palace coverage (Phụ Mẫu, Tử Tức, Tật Ách) | `r1-palaces/` | Opus 5.5 / high |
| R2 Tứ Hóa critical cells (辛權, 壬科, 庚科/庚忌) | `r2-tuhoa/` | Opus 5.5 / high |
| R3 combo_15 source and grade | `r3-combo15/` | Opus 5.5 / high |
| R4 Calendar conventions | `r4-calendar/` | Sonnet 5.5 / medium (escalates to Opus) |
| R5 Re-pin and provenance addendum | `r5-repin/` | Sonnet 5.5 / medium |
| R6 Rights and publication path | `r6-rights/` | Sonnet 5.5 / medium |
| V1, V2 reviewers | `reviews/` (the Lead writes the summaries) | Opus 5.5 / high |
| Lead | top level, validator, tests, git | Opus 5.5 |

## Rules

**Workers.**
- Run **no git commands at all**. Edit only your own directory.
- Edit no code: not `backend/`, not `frontend/`, and not `formulaV1.mjs`, `tuHoaMap.json`, `starStatus.json`, the time engine, the Sprint 3B contract, release gates, Source Review scores or records.
- Do not touch Codex-owned SP-01 or the front-end terminology work.

**Protected text.**
- T1, V1 and H1 passages never appear. Use ids, locators, LF sha256 and lengths, with at most 4 differing characters.
- Qing text may appear only as committed in `source-reproducibility-v3/qing-excerpts/`, cited by file and line.
- Han runs longer than 4 characters do not appear, with two exceptions:
  - the title 紫微斗數全書;
  - the NAJ institution credit 国立公文書館所蔵, which NAJ's reuse terms require as attribution. This exception was added by the Lead during review (V2 minor 5).

**No forced content.**
- Do not invent sources or content to reach coverage.
- No deterministic health, illness, death, fertility or family predictions.

**Rights.** No legal conclusions. Unknown stays `UNKNOWN`. Paraphrase is not a rights clearance. Public availability is not permission.

**Format.**
- UTF-8, LF line endings, trailing newline.
- No hash pins on `scripts/research/*`, `.github/*` or the freeze manifest.
- Any check that reads `backend/` must be drift-guarded: strict while the hash matches, warn and exit 0 otherwise.
- No `validate*.mjs` or `*.test.mjs` files in worker directories.

**Receipts.** Each README ends with an evidence receipt (inputs with LF sha256; commands; outputs). It also quotes the model id from the worker's own system prompt.

## Integrity workflow

- Reviews and fixes happen before the freeze. Frozen files are never edited.
- The branch is pushed once, after the freeze.
- The push and pull-request CI events are simulated locally first.
