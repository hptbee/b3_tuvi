# Errata: domain-expansion-v1

Append-only. The packet is frozen, so this file corrects it without editing the existing files: README.md, CANDIDATES.json, counts.mjs and the validator are unchanged. These notes come from the Lead's domain review (LOW findings L2, L3 and L4). They are research corrections only. They are not an approval, and no claim, binding, decision or runtime file changes.

Locators use the packet convention: file key `J2` = `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`, line, LF line sha256, length in characters.

| Locator | LF line sha256 | Chars |
| --- | --- | ---: |
| J2:642 | `e1ac21c7679b3dd3aa8d28e912c349a9c2a95909cc42572daff1197c0135630d` | 28 |
| J2:652 | `e61c07f80763ed171fb0390ade7dc154d73049709b4baf4649b74d07355b1e21` | 40 |
| J2:768 | `3c13ea1896d6b25ab880a771b3bde014c3fdf392d2ac6c04f2c1ab24b1addf65` | 55 |
| J2:783 | `1b522a2642c4ffc30f955e4f737d4cc5ff539938ec9984529081cfb3a3fc14aa` | 29 |

## E-1 (L2): DE-P2-07 tail direction was mislabelled

- **What the packet said.** DE-P2-07 is Thái Dương with Cự Môn in Điền Trạch at Thân (J2:768). The packet labelled the entry-end clause a same-direction tail and prepared no exclusion.
- **Correction.** That clause (陷地 plus the six adverse stars → no property at all) contradicts the Thân clause, which says the native leaves the ancestral estate yet is not without property. The tail therefore runs in the opposite direction. That makes it the same kind of clause that DE-P2-06 already treats with a fail-closed exclusion, so the two records were inconsistent.
- **Corrected record.** DE-P2-07 stays `SAFE_TO_PREPARE`, with the same exclusion as DE-P2-06: no Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp in the host palace. The tail is keyed to brightness, which is blocked, so any preparation must exclude on the six stars alone (fail-closed).
- **Effect.**
  - DE-P2-07: 6 positives, 0 exclusion hits, gain 0 before and after the correction.
  - DE-P2-06: gain 0 (unchanged).
  - The SAFE union (107) does not change.
  - Recomputed read-only with the production `conditionEval.js` on the 1,152-chart cohort, against current eligibility of 647 charts.

## E-2 (L3): DE-P2-09 qualifier has an open flank reading

- **The issue.** DE-P2-09 is Lộc Tồn in Điền Trạch (J2:783). Its opposite-direction qualifier names Kình/Đà with the four other adverse stars. Kình Dương and Đà La are always placed in the two palaces flanking Lộc Tồn, so they never share its palace.
- **If the qualifier is read as host palace,** as the packet prepared it, the Kình/Đà part can never fire. The exclusion is then in effect Hỏa/Linh/Không/Kiếp: 35 exclusion hits, gain 37.
- **If it is read as flanking or tam phương,** the Kình/Đà part fires on every positive. `flank_split(dien_trach, [Kình Dương, Đà La])` holds on 90 of the 90 positives. The clause would then be void on every chart.
- **Status.** This is an open reading item for the Source Review c3/c6 path and the board. It must be decided before DE-P2-09 is prepared. DE-P2-09 stays `SAFE_TO_PREPARE` only under the host-palace reading.
- **Effect on the headline.**

  | Reading | Max safe gain |
  | --- | ---: |
  | Host palace | 107 charts |
  | Flank (DE-P2-09 contributes nothing) | 74 charts, all in Tài Bạch |

## E-3 (L4): "8 SAFE" is relative to the enumerated scope

- **What was enumerated.** The Part 2 scan covered only clauses keyed to a branch, the tam phương or a meeting (會). That is 17 keyed lines in the eight claim-section palaces (J2 L553–599, L633–662, L687–816), plus Juan2 natal-entry clauses that name a claim palace, plus the Juan3/W1 palace formations.
- **What was skipped.** Co-host sub-clauses without a branch key. Two examples in Tài Bạch:
  - J2:652, Liêm Trinh with Phá Quân;
  - J2:642, Liêm Trinh with Thất Sát or Thiên Tướng.

  The count of 8 `SAFE_TO_PREPARE` candidates and the 107-chart gain are therefore lower bounds for the registered edition. They are not the edition's total.
- **Not enumerated.** Approximate counts, from a regex over the transcription, not a reading. The Đẩu Quân and 歲君 transit lines are excluded.

  | Palace | Entry lines | Co-host sub-clauses (≈) |
  | --- | ---: | ---: |
  | Huynh Đệ | 21 | 33 |
  | Phu Thê | 22 | 30 |
  | Tài Bạch | 28 | 35 |
  | Thiên Di | 23 | 29 |
  | Nô Bộc | 23 | 34 |
  | Quan Lộc | 26 | 33 |
  | Điền Trạch | 22 | 33 |
  | Phúc Đức | 25 | 39 |
  | **Total** | **190** | **≈266** |

  1. About 266 co-host sub-clauses (an entry star followed by another star with 同) across the eight palaces. 106 of the 190 entry lines contain such a clause and are not among the 17 keyed lines.
  2. The 190 unconditioned single-star opening clauses of those entry lines. The 14 existing claims use a few of them; the rest are listed as a lead in the README.
  3. Mệnh-section natal entries were scanned only for clauses naming a claim palace. Mệnh itself was out of scope.
- **Requirement for future work.** A later packet that enumerates these must apply the same classes, the reciprocal-entry check and the tail-direction check (E-1).

## Evidence receipt

- **Model and setting.** Model `claude-opus-5-5` (self-reported), Worker B. Branch `claude/domain-expansion-errata`, cut from `origin/claude/backend-domain-sprint` at `0d1c132`.
- **How the figures were produced.** A read-only scratch script (production engine and `conditionEval.js`, imported unmodified) produced the counts in E-1 and E-2. A second read-only scratch script produced the locator hashes and the regex counts in E-3. Nothing was downloaded.
