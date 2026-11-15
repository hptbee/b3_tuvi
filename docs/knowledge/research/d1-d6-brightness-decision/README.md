# D-1/D-6 brightness decision package (research only)

**Status: RESEARCH ONLY.**
- Nothing in this folder is adopted, approved, registered, activated, released or served.
- No runtime file, adoption record, profile, ledger, artifact or supporting content is changed.
- No owner decision is made or implied. No source is authenticated and no rights are cleared.

This package is written for the owner. It sets out the evidence for deciding how Chính Tinh brightness (D-1) may serve as a predicate in P2 Chính Tinh × function-palace units, and how brightness is labelled for display (D-6). It reuses and re-checks the earlier packets rather than replacing them:
- [chinhtinh-d1](../chinhtinh-d1/OWNER_DECISION_PACKAGE_D1.md);
- [chinhtinh-d1-palace-gate](../chinhtinh-d1-palace-gate/README.md);
- [chinhtinh-d1-resolution](../chinhtinh-d1-resolution/DECISION_RECORD.md);
- [v3-d1-d6-brightness-authority](../v3-d1-d6-brightness-authority/README.md);
- [M3_DECISION_CONTRACT_D1_D6](../../../planning/M3_DECISION_CONTRACT_D1_D6.md).

## Baseline

- **Repository:** origin/main `9c85cdc37ec267e92b21949a04abdbf3c27f02fd` (`9c85cdc3`, merge of PR #597).
- **Branch:** `research/d1-d6-brightness-decision`.
- **Input pins:** every input file and its LF sha256 is listed in `brightness-matrix.json` `inputs`. The three brightness tables are also pinned by profile content sha256 (`tableContentSha256`):
  - `w2-iztro-juan2` `f5bfb1c5…99555`, which is the D-1 profile pin in `contracts.js:52`;
  - `wqc-qing-ws2` `46366f42…`;
  - `rt-engine-convention` `0714eccb…`.
- **Runtime state at baseline:**
  - the D-1 hook decides Mệnh only (`backend/src/knowledge/semantics/domainContracts/d1Brightness.js:132`);
  - D-1 is not a P2 decision key (`contracts.js:166`);
  - the runtime authority base `57eee207` carries no D-1 pin (`backend/src/knowledge/v3Release/v3Runtime.js:24`), and the V2 lane is off (`:28`).

## Key results

| Topic | Result |
|---|---|
| Cells compared | 168 (14 Chính Tinh × 12 branches), six witnesses each, each in its own labels |
| Cell classes | 50 LABEL_AGREEMENT; 39 POLARITY_AGREEMENT_LABEL_DIFFERS (the Chinese witnesses agree but Tân Biên prints a different rung, e.g. Vượng against 廟: agreement in detection class only, never counted as label agreement); 60 VARIANT; 17 HARD_CONFLICT; 2 INSUFFICIENT_EVIDENCE |
| Cells with any hard pair (+ against −) | 19. All 19 involve Tân Biên (TB) against the Toàn Thư; 3 also split Ming against Qing; 1 also splits the Ming print internally |
| TB hard pairs per witness | WQC 16, J2 17, W1C 13, IZ3 12, W1V 10 (reproduces the frozen counts) |
| Named schools | No Trung Châu, Bắc Phái or Nam Phái brightness table exists in the repo. The iztro default table is a copy of the Qing WQC chart |
| P2 cells | 27 BLOCKED_D1 (rebuilt from committed files by `build-p2.mjs`). Under W2_FOLD (D1-B extended to palaces), the classes are 19 D-1-only, 7 needing another ruling, 1 with no referent. Only 10 of the 19 are decided at every real seat. **Under the decided P2 rule** (`W2_FOLD_P2`: owner decision [OD-D1D6-P2-01](../../../planning/adoption/OD-D1D6-P2-01.decision.md) option B with Q3, and clarification [OD-D1D6-P2-01a](../../../planning/adoption/OD-D1D6-P2-01a.clarification.md): every leaf at a 閑 seat is UNRESOLVED), the classes are 21 / 5 / 1 / 0 / 0. Only 7 of the 21 are decided at every real seat; the three 天機 cells lose that status at the 天機 巳 閑 seat |
| Unlocked by brightness alone | **0 of 27.** Every cell also needs runtime activation (U1) and the P2 palace extension (U2). None is counted as released |
| Profile reversals | Applying Tân Biên to J2 clauses reverses the J2 reading in 11 of the 27 cells, but these are 4 star-branch seats of 3 stars (太陰 寅 ×6, 貪狼 子 and 午 ×3 each, 巨門 巳 ×2). At 太陰 寅 both Ming witnesses side with Tân Biên, pending an image read (DR-H06) |
| Owner questions | Q1-Q4 plus dependencies (see [OWNER_DECISION_PACKAGE.md](OWNER_DECISION_PACKAGE.md)) |

## How to reproduce

From the repository root:

```
node docs/knowledge/research/d1-d6-brightness-decision/validate.mjs
node --test --test-concurrency=6 docs/knowledge/research/d1-d6-brightness-decision/validate.test.mjs
node docs/knowledge/research/d1-d6-brightness-decision/build-p2.mjs            # check; --write regenerates the P2 layer
```

- In a checkout without `node_modules` links, prefix both commands with `NODE_OPTIONS=--import=<loader>`.
- The private Tân Biên text check runs only when `TANBIEN_TXT` names the private `tanbien.txt`. That check covers 6-word shingles and the sha256 of each cited line. Without the file it is skipped, and the run says so.
- The validator is offline and read-only. It recomputes from committed files, never from this package's claims:
  - **Input pins:** W2/WQC/T1 table file sha256 and profile content sha256.
  - **Matrix statuses:**
    - every non-TB status: WQC and W1C re-parsed from the chart transcriptions, J2 from the W2 profile, IZ3 and W1V from the frozen wave-2 matrix;
    - the TB codes, from `backend/src/data/starStatus.json`, which equals TB on 168/168 cells;
    - the iztro table, from `stars.ts`.
  - **Matrix counts:** the per-cell classification, its counts and the hard-conflict counts.
  - **Locator content:** every cited WQC, W1C, J2, IZ3 and W1V line carries the cited status (WQC: the star token and branch in the chart row); with `TANBIEN_TXT`, every cited Tân Biên line carries the grade name and the branch.
  - **Errata:** contract line 84, and the 18 vs 17 hard count.
  - **No implicit profile:**
    - the committed `createD1Hook` still answers a non-Mệnh target with `PALACE_BRIGHTNESS_NOT_DECIDED`, or `DN_GRADE_OPEN` for Thái Dương;
    - D-1 is not a P2 key;
    - no profile is approved;
    - no owner adoption record exists.
  - **Git:** `backend/`, `docs/planning/`, `docs/tuvi/`, `scripts/`, `docs/knowledge/sources.json` and the D-1/D-6 spec are unchanged against the merge-base with origin/main, and the change is additive.
  - **The 27 BLOCKED_D1 cells:**
    - `build-p2.mjs` rebuilds `p2-impact.json`, `witnesses.json`, `P2_IMPACT.md` and `CHART_WITNESSES.md` from committed files (3,456 engine charts), and the rebuild must be byte-identical. This re-derives the class counts, the 10 cells decided at every seat and the reversal counts;
    - no Toàn Thư run longer than 15 Han characters is quoted in the P2 files;
    - the set matches the coverage matrix;
    - the clause text matches `derived-juan2.txt`;
    - the release state matches `v3-release.v1.json`;
    - the class counts reproduce;
    - "not sufficient alone" holds for every cell.
  - **Chart witnesses:** every witness chart is recast with the real engine, and its W2_FOLD and T1 results are recomputed.
- **How the data files were made, and what is re-derived.**
  - `brightness-matrix.json` and `BRIGHTNESS_MATRIX.md` were generated outside the package, because the Tân Biên locators come from the private text. `validate.mjs` re-derives every status in them from committed files (TB codes from `starStatus.json`), re-derives each classification and count, and checks the Tân Biên line numbers and line sha256 only when the private text is supplied.
  - The P2 layer is generated by the committed `build-p2.mjs` from committed files only, and the validator rebuilds it exactly.
  - Not asserted by the validator: the pairwise table in `SOURCE_COMPARISON.md` §4 (computed from `brightness-matrix.json` at integration and independently recomputed by the reviewer) and the prose in the Markdown files.

## Files

| File | What it is |
|---|---|
| [README.md](README.md) | This file: scope, baseline, reproduction, file list |
| [SOURCE_COMPARISON.md](SOURCE_COMPARISON.md) | Witnesses with file:line, coverage per witness, the school evidence gaps, agreement and disagreement counts |
| [BRIGHTNESS_MATRIX.md](BRIGHTNESS_MATRIX.md) + `brightness-matrix.json` | The verified 14 × 12 matrix: per witness, per cell, status, explicit or inferred, locator, classification |
| [DISPUTE_REGISTER.md](DISPUTE_REGISTER.md) | Every disputed cell and issue, with type, witnesses, the Fable advisory disposition where escalated, what would decide it, and whether it is an owner question; errata |
| [P2_IMPACT.md](P2_IMPACT.md) + `p2-impact.json` | The 27 BLOCKED_D1 cells: clause, predicate, profile classes, other blockers, release status, decision needed |
| [CHART_WITNESSES.md](CHART_WITNESSES.md) + `witnesses.json` | Real-chart witnesses per cell, clause and profile, with how each chart is cast |
| [OWNER_DECISION_PACKAGE.md](OWNER_DECISION_PACKAGE.md) | The questions the owner must decide, the options, evidence, limitations, risks and expected effect |
| [IMPLEMENTATION_HANDOFF.md](IMPLEMENTATION_HANDOFF.md) | Code locations to change after an owner decision, tests to add, things not to touch |
| `build-p2.mjs` | The committed P2 generator (committed repository files only; no Tân Biên text) |
| `p2-notes.json` | Authored per-cell notes used by `build-p2.mjs` (short J2 phrases only) |
| `fable-escalations.json` | The three Fable escalation outputs, verbatim, with provenance (advisory only) |
| `validate.mjs`, `validate.test.mjs` | The research-only validator and its tests |

## Provenance of the analysis

- **Authors.** The research was done by Claude agents (AI research authors, not human experts) and integrated by a further Claude agent. Their working notes are not committed; every claim in this package cites a repository file and line instead.
- **Advisory escalations.** Three escalation calls covering six disputes, FX-1 to FX-6, were answered by Claude Fable 5.2 at thinking effort low. The model and effort are self-reported, and the provenance is "Claude Code subagent, session 8790cfec…, no API request id". The outputs are kept verbatim in `fable-escalations.json`.
- **Weight.** All of this is advisory. None of it is an owner decision, an editorial approval or a human verification.

## Tân Biên handling (OD-SRC-TB-01)

The owner decision OD-SRC-TB-01 is referenced by id only. Its record file is not present on main at the baseline: `docs/planning/adoption/OD-SRC-TB-01.decision.md` does not exist, and the id appears nowhere in the repository.
- Tân Biên is cited by private line number, page, section and the sha256 of the exact line.
- The package contains its five grade names and the single-letter codes M V Đ B H, but no Tân Biên text.
- `validate.mjs` enforces this against the private text when it is supplied.
