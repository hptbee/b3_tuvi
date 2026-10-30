# Independent review

Two isolated AI reviewers (Claude, `claude-opus-5-5`) worked read-only on the packet before the fixes below. Neither was given the author's reasoning. The contract reviewer's brief did include the claimed counts, so that the reviewer could check them. This is AI review, not expert or human verification.

## Reviewer 1: source fidelity and terminology

**What the reviewer checked independently:**
- Typed in all 168 WQC cells by hand from `ws2-1963110.txt` L111–160: **0 mismatches**. Every major star appears exactly once per row.
- Re-read the W1C cells from `w1_juan3_K.txt` L187–201: all readable cells match. The unusable cells are exactly the eight listed in the README.
- Checked the 20 disputed cells, the 16 T1/WQC set (= frozen wave-2 §A) and the 13 T1/W1C set.
- Confirmed the J2 seat sets against `derived-juan2.txt`.
- Checked the 8 supporting-row verdicts.
- Found 0 differences against the frozen records for T1, W2, W1V, WS3, WS1, V1 and H1.

**Findings:** HIGH none.

| Finding | Disposition |
| --- | --- |
| **MEDIUM:** 巨門 巳 reached `OWNER_DECISION_REQUIRED` only by counting the Qing family (WQC, W2, WS3) as separate witnesses | **Fixed.** Witnesses are now counted by family (Ming: W1C/W1V; Qing: WQC/W2/WS3/WS1). `OWNER_DECISION_REQUIRED` needs both families. 巨門 巳 is now `INSUFFICIENT_EVIDENCE` (`SINGLE_FAMILY_CONFLICT_QING`). Validator and test added. |
| **MEDIUM:** `SOURCE_CONFIRMED` overstated agreement (crosswalk polarity only) | **Fixed.** The vocabulary is the one the task requires. Each such cell now carries `confirmationScope: T1_VALUE_AND_CROSS_TRADITION_POLARITY_ONLY`, and the README states the scope with an example. Validator added. |
| LOW: 陰 = 太陰 attributed to the chart's "own legend"; the `(陰)` flag was lost | **Fixed.** The gloss is called the transcriber's inference, and 陰 cells keep a token note. |
| LOW: 太陽 丑 rests on prose/verse layers | **Fixed.** A cell note says so. |
| LOW: 閑 counted in polarity | **Fixed.** Cell notes, plus the leaf rule below. |
| LOW: the complement wording contradicted the unmarked rule | **Fixed** in the handoff. |
| LOW: Phá Quân lines 368 vs 369 | **Fixed:** 369–374 in the docs, and in the JSON (`j2SeatTable.lines` now keeps only seat-row lines). |
| LOW: the 祿權科忌 chart was not re-read for the supporting rows | **Stated** in MATRIX. |
| LOW: `REVIEW.md` was missing | This file. |

## Reviewer 2: decision contract and engineering handoff

**What the reviewer recomputed independently, for all 50 units:**
- leaf paths, grades, `encodeStatus` and blockers against the frozen unit JSON;
- T1 sets from `starStatus.json`;
- J2 sets from `SEAT_LABELS`;
- the complement rule, decisive counts, implementable count and referent count.

**Findings:**

| Finding | Disposition |
| --- | --- |
| **HIGH:** J2 leaf evaluation dropped the 閑 overlay. 破軍 申 得地;閑 became a determinate `NO_MATCH` for 陷, which in effect answered Q-BR-01 part A. `pha_quan:24b` was counted as implementable. | **Fixed.** A 閑 seat is now pending (`overlayPendingQbr01A`) whenever a reading could change the leaf: the word is the printed grade, or the word is 陷 (A3). 20 units are now overlay-dependent, and `implementableAfterD1` fell from 7 to 6. Tests and validator added. |
| **MEDIUM:** the divergence from the frozen `SEAT_LABEL_OWN_TABLE` alternatives (no-referent leaves as `NO_MATCH`) was unstated | **Fixed.** The handoff §2 names it and forbids reusing those alternatives. |
| **MEDIUM:** the wrong statistic "14 + 48 cells" | **Fixed.** The real affected cells are quoted: 18 cells (7 variant, 7 confirmed, 4 insufficient). |
| **MEDIUM:** the validator did not constrain the handoff or two dispositions; the seat check was weak | **Fixed** (completed after the re-review below). New invariants cover: handoff unit set, blockers, decisive branches against the leaf sets, referent and overlay flags, implementable formula, `SOURCE_CONFIRMED` with no other class, `TRANSCRIPTION_ERROR_CONFIRMED` needing a failed re-read, and counts derived from cells and handoff. The validator also has its own copy of the same-source rule and re-derives every leaf branch from the frozen W2 label and the runtime table. The builder now compares J2 labels with `SEAT_LABELS` seat by seat. This exposed and fixed a builder regex that dropped `Đ` seats. Mutation tests were added. |
| **MEDIUM:** the proposed text was imprecise (profile ids, Q-BR-04, `legacyLabel`, reviewers; T1 bound to the engine-output profile) | **Fixed.** The text names `w2-iztro-juan2` v1, says it settles draft Q-BR-04 for this use, sets LB-T1, and forbids invented reviewers. T1 clauses are no longer bound to `rt-engine-convention` (its own record forbids fallback use); they stay `UNRESOLVED` until a registered T1 profile exists. |
| LOW: wording of "Ming witnesses side with T1" | **Fixed:** listed per cell. |
| LOW: W2 count 9 vs 8 | **Fixed:** 天梁 巳 carries only 閑. |
| LOW: complement wording; `REVIEW.md` missing; visible label | **Fixed.** |

## Re-review (contract reviewer, after the fixes)

No HIGH finding. The overlay rule was confirmed sound for Q-BR-01 part A readings A1–A4, including complement leaves. All counts were reproduced independently from the backend W2 profile fields: 6 implementable, 20 overlay, 18 referent, 37 decisive, and 18 affected cells split 7/7/4.

| Finding | Disposition |
| --- | --- |
| **MEDIUM:** the validator did not re-derive J2 results. A consistent mutation reproducing the original HIGH (閑 seat decided `NO_MATCH`, flags and counts adjusted) passed. | **Fixed.** The validator re-derives every branch with its own rule copy and checks every count. That exact mutation is now a test, and it fails with `J2_REDERIVED`. |
| LOW: the 閑 statement holds only for A1–A4 | **Fixed:** scoped, with a re-evaluation duty on A-OTHER. |
| LOW: Phá Quân lines in the JSON; "14" in the README; Q-BR-04 missing from the adoption basis | **Fixed.** |
| LOW: REVIEW.md overstated the validator and the briefs | **Fixed:** this file. |

## After the fixes

```bash
node docs/knowledge/research/v3-d1-d6-brightness-authority/build.mjs --check
```

```bash
node docs/knowledge/research/v3-d1-d6-brightness-authority/validate.mjs
```

```bash
node --test docs/knowledge/research/v3-d1-d6-brightness-authority/validate.test.mjs
```

No HIGH or MEDIUM finding is left open. Things that were not verifiable:
- T1 page images and text layer (not in the repository);
- W1C against the NAJ images;
- hosted CI (`PENDING_QUOTA`).
