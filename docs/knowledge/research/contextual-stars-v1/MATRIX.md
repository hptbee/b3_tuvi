# Contextual stars v1: coverage matrix and qualifier catalog

Worker A research packet for the sprint "Contextual Star Interpretation V1" ([plan](../../../planning/CONTEXTUAL_STAR_V1_PLAN.md)). Research data only. It grants nothing and changes no claim, profile, binding, ledger or frozen packet. Nothing here is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` or releasable, and every reading stays withheld.

| File | Schema | Content |
| --- | --- | --- |
| [COVERAGE_MATRIX.json](COVERAGE_MATRIX.json) | `b3.contextual-coverage/1` | 168 cells (14 main stars × 12 palaces), 71 disputes, counts, ranking, pilot assessment. The shape is documented in its `about` array. |
| [QUALIFIERS.json](QUALIFIERS.json) | `b3.contextual-qualifiers/1` | Brightness, Tứ Hóa, birth-stem, co-host, malefic and tam hợp / opposite qualifiers, kept separate from the matrix. |
| MATRIX.md | — | This summary: method, table, counts, the strongest cells, the pilot assessment and the limits. |

## Outcome

- **168 cells.** 49 `SOURCE_SUPPORTED`, 76 `CONDITIONAL_SUPPORT`, 43 `SOURCE_CONFLICT`, 0 `INSUFFICIENT_EVIDENCE`, 0 `NOT_APPLICABLE`.
  - If the hard disputes are set aside (`baseStatus`), the split is 64 supported and 104 conditional.
  - No cell is insufficient, because Juan2 gives every main star an entry, or at least a co-host clause, in every palace section. That says nothing about quality: every palace-section clause rests on one Qing transcription, and no committed witness of the palace sections is independent of it.
- **Policy-blocked: 42 cells** (Tử Tức, Tật Ách, Phụ Mẫu × 14): 28 conditional and 14 in conflict. None is `SOURCE_SUPPORTED`, because each section preamble conditions every clause. They are classified for completeness only and are never to be implemented (#131, #138).
- **Not blocked: 126 cells.** 49 supported, 48 conditional, 29 in conflict.
- **Mệnh is the most conflicted palace.** 10 of its 14 cells are `SOURCE_CONFLICT`. The Mệnh section has the most detail: per-branch lines with co-host stars and birth-stem grades. That detail is also where the intro, the branch lines and the verses contradict each other. Only 4 Mệnh cells have no hard dispute: Vũ Khúc (C), Thiên Đồng (S), Tham Lang (C), Thiên Tướng (S).
- **Disputes: 71 in total.** 29 hard, 7 parse-dependent, 22 soft, 9 textual and 4 structural. Most hard disputes in the palace sections are reciprocal: the two co-host stars' own entries give contradictory outcomes for the same pair. Phá Quân is involved in 9 of the 29 hard disputes, and the Tử Phá pair alone in 7.
- **Brightness is the main practical blocker.** In 42 of the 126 non-blocked cells, the opening reading is keyed only to 廟旺 or 陷, with no branch. Brightness stays UNRESOLVED in the engine (decision v1-018). Every Quan Lộc opening is keyed to brightness, some also to auspicious stars, so no Quan Lộc cell has an unconditioned reading.
- **Five cells have no own entry.** Thất Sát in Tài Bạch and in Điền Trạch, Tham Lang and Thiên Lương in Tật Ách, and Thiên Lương in Phúc Đức. They are `CONDITIONAL_SUPPORT` through co-host clauses in other stars' entries, and those clauses cover only some branches.
- **Pilot.** Thiên Phủ is justified on evidence quality. Tử Vi is justified on density, but only with its Phá Quân and Thất Sát slices carried as conflicts. On quality alone, Thiên Đồng is a better second star than Tử Vi. See "Pilot assessment".

## The 14 × 12 matrix

Legend:
- `S` = `SOURCE_SUPPORTED`, `C` = `CONDITIONAL_SUPPORT`.
- `X/S` and `X/C` = `SOURCE_CONFLICT`. The second letter is the `baseStatus`: the status the cell would have without its hard dispute.
- Markers:
  - `n`: no own entry; co-host clauses only.
  - `k`: an existing withheld claim touches the cell.
  - `w`: corroborated by a Juan3 formation line that has a Ming W1 witness.
  - `b`: no unconditioned base, and the opening reading needs source brightness.
- Columns marked ⊘ are policy-blocked.

| Star | Mệnh | Huynh Đệ | Phu Thê | Tử Tức ⊘ | Tài Bạch | Tật Ách ⊘ | Thiên Di | Nô Bộc | Quan Lộc | Điền Trạch | Phúc Đức | Phụ Mẫu ⊘ |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Tử Vi | X/S k | X/S k | S | C b | S kw | X/C | C | S | C | X/S | X/S | X/C |
| Thiên Cơ | X/C | C b | S | C b | S | C | S | C b | C kb | S k | X/S k | C b |
| Thái Dương | X/S | C b | C b | X/C b | C b | C | S | X/C b | C wb | C b | S | X/C b |
| Vũ Khúc | C | X/C b | S | X/C | S w | C | S w | X/C b | C | X/C | S | C |
| Thiên Đồng | S | C b | S | C b | S | C b | S | S | C b | S | X/S k | C |
| Liêm Trinh | X/S | C b | S | C | C | X/C | S | C b | C b | X/S | C | C |
| Thiên Phủ | X/C k | S | S | C | S w | C | S | S | C b | S | S | C |
| Thái Âm | X/S | C b | C wb | C | C wb | C b | C b | C b | C b | C b | X/C b | C b |
| Tham Lang | C | C b | S | X/C b | C wb | C n | C | S | C | X/C b | S | C b |
| Cự Môn | X/S | C b | S | X/C b | S | C | S k | X/C b | C kb | C b | X/S k | C b |
| Thiên Tướng | S | C b | S k | X/C | S | X/C | S | X/S | C b | X/C b | S | C b |
| Thiên Lương | X/S | C b | S k | C b | S | C n | S kw | S k | C | C b | C nk | X/C b |
| Thất Sát | X/C | S | S | C | C n | X/C | S | S | C b | C n | C b | C |
| Phá Quân | X/C | X/C b | S | C b | C k | X/C | S | C b | C wb | X/C | X/S | X/C |

## Counts

| Palace | S | C | X | Total |
| --- | ---: | ---: | ---: | ---: |
| Mệnh | 2 | 2 | 10 | 14 |
| Huynh Đệ | 2 | 9 | 3 | 14 |
| Phu Thê | 12 | 2 | 0 | 14 |
| Tử Tức ⊘ | 0 | 9 | 5 | 14 |
| Tài Bạch | 8 | 6 | 0 | 14 |
| Tật Ách ⊘ | 0 | 9 | 5 | 14 |
| Thiên Di | 11 | 3 | 0 | 14 |
| Nô Bộc | 6 | 4 | 4 | 14 |
| Quan Lộc | 0 | 14 | 0 | 14 |
| Điền Trạch | 3 | 5 | 6 | 14 |
| Phúc Đức | 5 | 3 | 6 | 14 |
| Phụ Mẫu ⊘ | 0 | 10 | 4 | 14 |
| **All** | **49** | **76** | **43** | **168** |

| Star | S | C | X | Hard disputes (non-blocked cells) | Score sum (9 non-blocked cells) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tử Vi | 3 | 3 | 6 | 6 | 48 |
| Thiên Cơ | 4 | 6 | 2 | 2 | 42 |
| Thái Dương | 2 | 6 | 4 | 3 | 32 |
| Vũ Khúc | 4 | 4 | 4 | 3 | 44 |
| Thiên Đồng | 6 | 5 | 1 | 1 | 52 |
| Liêm Trinh | 2 | 7 | 3 | 2 | 38 |
| Thiên Phủ | 7 | 4 | 1 | 1 | 52 |
| Thái Âm | 0 | 10 | 2 | 4 | 27 |
| Tham Lang | 3 | 7 | 2 | 1 | 39 |
| Cự Môn | 3 | 5 | 4 | 3 | 38 |
| Thiên Tướng | 5 | 3 | 4 | 2 | 45 |
| Thiên Lương | 4 | 6 | 2 | 1 | 47 |
| Thất Sát | 4 | 6 | 2 | 1 | 38 |
| Phá Quân | 2 | 4 | 6 | 7 | 31 |

## Hard disputes

Each hard dispute puts every cell it names into `SOURCE_CONFLICT`. Locators are listed in `COVERAGE_MATRIX.json` → `disputes`.

| Id | Kind | Cells | Lines | Summary |
| --- | --- | --- | --- | --- |
| CSI-D-001 | internal_clause_contradiction | Tử Vi × Mệnh; Phá Quân × Mệnh | J2 L127, J2 L134, J2 L372 | Tử Vi with Phá Quân in Mệnh: the Tử Vi intro reads a petty-clerk grade, while the Sửu/Mùi branch lines of both entries give the wealth-and-office grade (財官格) for listed stems. |
| CSI-D-002 | internal_clause_contradiction | Tử Vi × Mệnh; Phá Quân × Mệnh | J2 L138, J2 L367 | Tử Vi at Thìn/Tuất facing Phá Quân: the Tử Vi verse reads rich but not noble; the Phá Quân intro reads Bính/Mậu-born with Tử Vi in or opposite the palace as rich and noble. |
| CSI-D-003 | internal_clause_contradiction | Tử Vi × Mệnh; Thất Sát × Mệnh | J2 L139, J2 L132, J2 L355 | Tử Vi with Thất Sát (Tỵ/Hợi): the Tử Vi counter-condition verse reads mostly not noble; both branch lines give 財官格 for listed stems (Ất/Mậu; Bính/Mậu/Nhâm). |
| CSI-D-006 | stem_grade_contradiction | Thiên Cơ × Mệnh; Cự Môn × Mệnh | J2 L149, J2 L295 | Cơ Cự at Mão/Dậu, Mậu-born: the Thiên Cơ line gives 財官格, the Cự Môn line gives ups and downs (成敗). |
| CSI-D-008 | stem_grade_contradiction | Thái Dương × Mệnh | J2 L164, J2 L166 | Thái Dương at Mão, Canh-born: the intro calls it the first bright seat; the branch line gives Giáp/Canh-born as stuck (困). |
| CSI-D-009 | internal_clause_contradiction | Thái Dương × Mệnh; Thái Âm × Mệnh | J2 L170, J2 L173 | Nhật Nguyệt at Sửu/Mùi: the branch line gives 財官格 with auspicious stars; the verse says that without a transformation in the trine even auspicious stars do not make it fine. |
| CSI-D-011 | stem_grade_contradiction | Thiên Phủ × Mệnh; Liêm Trinh × Mệnh | J2 L237, J2 L242, J2 L224 | Thiên Phủ at Thìn (with Liêm Trinh), Giáp/Canh-born: the Thiên Phủ intro lists Thìn among seats where Giáp/Canh are not noble; both reciprocal branch lines give Giáp/Canh 財官格. |
| CSI-D-012 | stem_grade_contradiction | Thái Âm × Mệnh | J2 L254, J2 L256 | Thái Âm at Mão, Nhâm/Mậu-born: the intro reads a fitting pattern at Hợi/Mão/Mùi; the branch line reads solitary and not lasting. |
| CSI-D-014 | witness_brightness_disagreement | Thái Âm × Mệnh | J2 L255, W1K L187–192 | Thái Âm at Dần: J2 reads 入廟; the Ming W1 chart and verse table read fallen (BRIGHTNESS_SOURCE_MATRIX hard cell 太陰寅). Any Dần slice keyed to this grade is witness-disputed. |
| CSI-D-017 | brightness_grade_contradiction | Thiên Lương × Mệnh | J2 L338, J2 L341 | Thiên Lương at Thân: the branch line reads 陷地, the verse lists Thân among its 入廟 seats. |
| CSI-D-019 | witness_brightness_disagreement | Phá Quân × Mệnh | J2 L373, W1E L116 | Phá Quân at Dần/Thân: J2 reads 得地; the Ming W1 verse table reads fallen (BRIGHTNESS_SOURCE_MATRIX hard cells 破軍寅, 破軍申). |
| CSI-D-022 | reciprocal_contradiction | Tử Vi × Huynh Đệ; Phá Quân × Huynh Đệ | J2 L554, J2 L567 | Tử Phá in Huynh Đệ: three siblings in the Tử Vi entry, two in the Phá Quân entry. |
| CSI-D-023 | reciprocal_contradiction | Vũ Khúc × Huynh Đệ; Phá Quân × Huynh Đệ | J2 L557, J2 L567 | Vũ Phá in Huynh Đệ: one sibling in the Vũ Khúc entry, two in the Phá Quân entry. |
| CSI-D-029 | reciprocal_contradiction | Thái Dương × Tử Tức; Cự Môn × Tử Tức | J2 L608, J2 L617 | Dương Cự in Tử Tức: three children vs one or two. |
| CSI-D-030 | reciprocal_contradiction | Vũ Khúc × Tử Tức; Tham Lang × Tử Tức | J2 L609, J2 L616 | Vũ Tham in Tử Tức: two late sons vs three. |
| CSI-D-031 | reciprocal_contradiction | Vũ Khúc × Tử Tức; Thiên Tướng × Tử Tức | J2 L609, J2 L618–619 | Vũ Tướng in Tử Tức: an outside child then one own child vs three. |
| CSI-D-038 | reciprocal_contradiction | Tử Vi × Tật Ách; Thiên Tướng × Tật Ách | J2 L665, J2 L675 | Tử Tướng in Tật Ách: a skin/fatigue ailment vs few illnesses. |
| CSI-D-039 | reciprocal_contradiction | Tử Vi × Tật Ách; Phá Quân × Tật Ách | J2 L665, J2 L677 | Tử Phá in Tật Ách: blood-qi disharmony vs few illnesses. |
| CSI-D-040 | reciprocal_contradiction | Liêm Trinh × Tật Ách; Thất Sát × Tật Ách | J2 L670, J2 L676 | Liêm Sát in Tật Ách: few illnesses vs eye ailment. |
| CSI-D-047 | reciprocal_contradiction | Thái Dương × Nô Bộc; Cự Môn × Nô Bộc | J2 L715, J2 L722 | Dương Cự in Nô Bộc: servants resentful vs servants protect the household. |
| CSI-D-048 | reciprocal_contradiction | Vũ Khúc × Nô Bộc; Thiên Tướng × Nô Bộc | J2 L716, J2 L723 | Vũ Tướng in Nô Bộc: capable vs resentful. |
| CSI-D-057 | reciprocal_contradiction | Tử Vi × Điền Trạch; Phá Quân × Điền Trạch | J2 L766, J2 L779 | Tử Phá in Điền Trạch: leaves the ancestral estate vs has a ready-made estate. |
| CSI-D-059 | reciprocal_contradiction | Vũ Khúc × Điền Trạch; Thiên Tướng × Điền Trạch | J2 L770, J2 L777 | Vũ Tướng in Điền Trạch: broken first, property later vs no share. |
| CSI-D-060 | reciprocal_contradiction | Liêm Trinh × Điền Trạch; Tham Lang × Điền Trạch | J2 L772, J2 L775 | Liêm Tham in Điền Trạch: has an ancestral estate, not lasting vs no share. |
| CSI-D-063 | reciprocal_contradiction | Tử Vi × Phúc Đức; Phá Quân × Phúc Đức | J2 L790, J2 L805 | Tử Phá in Phúc Đức: toil and unease vs peace and joy. |
| CSI-D-064 | reciprocal_contradiction | Thiên Cơ × Phúc Đức; Thái Âm × Phúc Đức | J2 L791, J2 L799 | Cơ Âm in Phúc Đức: joy vs a busy, restless mind. |
| CSI-D-065 | reciprocal_contradiction | Thiên Đồng × Phúc Đức; Cự Môn × Phúc Đức | J2 L796, J2 L801 | Đồng Cự in Phúc Đức: more worry than joy vs enjoys blessings. The withheld claim interp-quanshu-phuc-duc-dong-luong-host already records this as dong_cu_tension_not_adjudicated. |
| CSI-D-070 | reciprocal_contradiction | Tử Vi × Phụ Mẫu; Phá Quân × Phụ Mẫu | J2 L819, J2 L835 | Tử Phá in Phụ Mẫu: early harm vs no harm. |
| CSI-D-071 | reciprocal_contradiction | Thái Dương × Phụ Mẫu; Thiên Lương × Phụ Mẫu | J2 L822–823, J2 L832–833 | Dương Lương in Phụ Mẫu: no harm vs late harm. |

The parse-dependent disputes (CSI-D-007, 010, 013, 015, 016, 018, 058) are contradictions only under one reading of an ambiguous clause. The soft ones are reconcilable divergences: for example, a reciprocal clause that adds a condition, or a Juan3 timing that differs from Juan2. Neither kind changes a status. Every dispute is listed in the JSON.

## Strongest cells

The ranking uses `evidenceScore`. It is a planning aid, not a confidence grade. Points are given for:
- an unconditioned base clause: +3;
- executable conditional slices: +1 each, capped at 4;
- Juan3 corroboration: +1, and +1 more when a Ming W1 witness exists.

Points are taken away for:
- each hard dispute: −2, capped at −4;
- a textual or structural problem: −1;
- an opening reading that needs brightness: −1;
- no own entry: −1.

Policy-blocked cells are not ranked.

| Rank | Cell | Status | Score | Why it ranks | Claims | Sensitivity |
| ---: | --- | --- | ---: | --- | --- | --- |
| 1 | Tử Vi × Tài Bạch | S | 9 | base J2 L634; J3 L258/L559/L561/L257 + W1 (W1D, W1G, W1H); 9 executable slices | 2 | finance |
| 2 | Thiên Lương × Thiên Di | S | 9 | base J2 L699; J3 L299 + W1 (W1D, W1H); 4 executable slices | 1 | — |
| 3 | Thiên Phủ × Tài Bạch | S | 9 | base J2 L643; J3 L561/L257/L281 + W1 (W1H, W1D); 4 executable slices | — | finance |
| 4 | Vũ Khúc × Tài Bạch | S | 9 | base J2 L638; J3 L561/L257/L281/L560/L562/L382 + W1 (W1H, W1D, W1E); 8 executable slices | — | finance |
| 5 | Vũ Khúc × Thiên Di | S | 9 | base J2 L691; J3 L377/L259 + W1 (W1E, W1D, W1SA, W1SB); 6 executable slices | — | finance |
| 6 | Thiên Cơ × Điền Trạch | S | 7 | base J2 L767; 6 executable slices | 1 | finance, kin |
| 7 | Thiên Lương × Nô Bộc | S | 7 | base J2 L724; 4 executable slices | 1 | — |
| 8 | Thiên Lương × Phu Thê | S | 7 | base J2 L589; 5 executable slices | 1 | kin |
| 9 | Cự Môn × Phu Thê | S | 7 | base J2 L587; 6 executable slices | — | kin |
| 10 | Cự Môn × Tài Bạch | S | 7 | base J2 L646; 6 executable slices | — | finance |
| 11 | Liêm Trinh × Thiên Di | S | 7 | base J2 L693; 7 executable slices | — | finance, death |
| 12 | Phá Quân × Thiên Di | S | 7 | base J2 L701; 4 executable slices | — | — |
| 13 | Thái Dương × Phúc Đức | S | 7 | base J2 L792; 7 executable slices | — | kin |
| 14 | Tham Lang × Phu Thê | S | 7 | base J2 L586; 5 executable slices | — | kin |
| 15 | Thất Sát × Huynh Đệ | S | 7 | base J2 L566; 4 executable slices | — | kin |

Only five cells score 9. In each, Juan3 restates the reading as a formation verse and the Ming W1 transcription has the same verse:
- Tử Vi in Tài Bạch;
- Thiên Lương in Thiên Di;
- Thiên Phủ in Tài Bạch;
- Vũ Khúc in Tài Bạch;
- Vũ Khúc in Thiên Di.

The corroboration is at formation level only. Juan3 is the same work and the same iztro family; the Ming W1 transcription is AI-made and has not been human-checked. No committed witness has the Juan2 palace prose, so no palace-section clause has independent support.

## Pilot assessment: Tử Vi and Thiên Phủ

**Thiên Phủ: justified.** It has the cleanest row in the matrix. Score sum 52, tied first with Thiên Đồng.
- 7 of its 9 non-blocked cells are `SOURCE_SUPPORTED`: Huynh Đệ, Phu Thê, Tài Bạch, Thiên Di, Nô Bộc, Điền Trạch and Phúc Đức. Quan Lộc is brightness-only.
- Its one hard dispute (CSI-D-011) is a single slice of the Mệnh cell: Thìn with Liêm Trinh, Giáp/Canh-born. The rest of the cell is unaffected; it has 23 executable slices in all.
- Tài Bạch is corroborated three times: J3 L257, L281 and L561, each with a Ming W1 line (W1-D L29, L61; W1-H L61).
- Caveats:
  - the Mệnh cell has no unconditioned verse, so every Mệnh reading needs a branch, stem or co-host condition;
  - the Tử Phủ stem sets disagree between the two entries (CSI-D-005);
  - the Nhâm row of the Tứ Hóa tables is school-variant for Thiên Phủ (Khoa in the Qing and Ming verses, Tả Phù in the runtime table).

**Tử Vi: justified on density, not on clean evidence.**
- Strengths: it has the most existing coverage (3 withheld claims, including 2 in Tài Bạch), the top-ranked cell (Tử Vi × Tài Bạch, score 9, four Juan3/W1 corroborations) and a Mệnh base verse.
- Weakness: only 3 of its 9 non-blocked cells are `SOURCE_SUPPORTED`, and 4 are in conflict through 6 hard disputes, the second-highest count after Phá Quân:
  - the Tử Phá pair contradicts itself in Mệnh, Huynh Đệ, Điền Trạch and Phúc Đức (and in the blocked Tật Ách and Phụ Mẫu);
  - Tử Sát contradicts itself in Mệnh;
  - Thiên Di and Quan Lộc have no unconditioned opening (the Thiên Di entry starts with Tả/Hữu).
- Tử Vi is a sound pilot only on two conditions:
  - the Tử Phá and Tử Sát slices are carried as `SOURCE_CONFLICT`, or as a mutual-exclusion group with explicit precedence, rather than encoded as readings;
  - the pilot is scoped to Tài Bạch, Nô Bộc, Phu Thê and the Mệnh slices without Phá Quân or Thất Sát.
- Read that way, its conflicts are useful test material for the resolver's conflict reporting.

**Better on evidence quality: Thiên Đồng.**
- Score sum 52; 6 of its 9 non-blocked cells are supported; one hard dispute (Đồng Cự in Phúc Đức, already recorded in the withheld Đồng Lương claim as `dong_cu_tension_not_adjudicated`).
- Its Mệnh cell is `SOURCE_SUPPORTED` with no hard dispute. Only Thiên Tướng shares that.
- Weaknesses: it has no Juan3/W1 corroboration, Quan Lộc is brightness-only, and its Canh Tứ Hóa row is school-variant (Kỵ in the runtime and Qing tables, Khoa in the Ming verse).
- Thiên Lương ranks fourth and touches 4 existing claims, which makes it the best regression star.
- Phá Quân, Thái Âm and Thái Dương are the weakest pilots: the most conflicts, and the most brightness-only openings.

**Recommendation.** Keep Thiên Phủ. Either keep Tử Vi under the scope above, or swap it for Thiên Đồng if the resolver cannot yet report mutual-exclusion conflicts. Whichever is chosen:
- keep the Mệnh branch lines as `branch` + `birth_stem` + `same_palace` slices; their grade words are stated with the branch, so no brightness leaf is needed;
- leave every palace-section clause keyed to 廟旺 or 陷 UNRESOLVED.

## Qualifier catalog (QUALIFIERS.json)

| Kind | Count | Notes |
| --- | ---: | --- |
| Brightness: Mệnh branch-line grades | 159 | Star × branch grade words from the J2 Mệnh lines, each with the W1-C, WQC, W1-V and WS3 labels from BRIGHTNESS_SOURCE_MATRIX. 72 label differences; 3 hard witness conflicts (Thái Âm at Dần; Phá Quân at Dần and Thân); 8 branches have no grade word. |
| Brightness: palace-section clauses | 128 | 92 outside the blocked palaces. Keyed to 廟旺 or 陷 with no branch, so they need a profile. |
| Brightness: idle-seat overlay (L57–L60) | 8 stars | 9 soft tensions with favourable branch grades (for example, Tham Lang and Thất Sát idle at Thìn but 入廟 on their branch lines). |
| Tứ Hóa: source clauses | 39 | 30 in Mệnh, 9 in palace sections. 權祿 and 化吉 are ambiguous; the parse is recorded for each. |
| Tứ Hóa: Hóa Kỵ essay exceptions (L546) | 7 | Scope is Mệnh or Thân only. The Thiên Đồng (Tuất) exception presupposes the Qing table: under the Ming W1 Canh row, Thiên Đồng never carries Kỵ. |
| Tứ Hóa: school-variant stems | 3 stems, 4 positions | Canh Khoa and Kỵ (Ming W1 only); Nhâm Khoa (Qing and Ming verses vs runtime/T1); Tân Quyền (T1 only). Six main stars are affected: Thiên Đồng, Thái Âm, Thiên Tướng, Thái Dương, Thiên Lương and Thiên Phủ. TU_VI_SCHOOL_VARIANTS.md lists none of these; this is a gap. |
| Birth-stem grades | 126 | 88 from branch lines and 38 from intro and verse clauses. All are in Mệnh; no palace section has a birth-stem grade for a main star. Valence: positive 92, mixed 7, negative 21, neutral 5, unstated 1. Each stem carries its Tứ Hóa alignment as an observation only. |
| Birth-year branch or birthplace direction | 6 | For example 西北/東南 and 午戌 birth. No engine operand. |
| Co-host pairs (pair × palace) | 263 | hard_contradiction 23, soft_divergence 20, compatible_on_reading 108, one_sided 103, parse_dependent 3, structurally_impossible 6. |
| Malefic counter-conditions | 263 | adverse_or_limiting 220, absence_required_or_mitigated 33, favourable_with_malefic 10. 199 are outside the blocked palaces. 殺 and 兇殺 are undefined sets, and the Không/Kiếp aliases are not implemented. |
| Tam hợp / opposite | 79 clauses + 6 formations | Includes 府相朝垣 (J3 L277 / W1-D L56), 日月夾財 and the Tử Vi–Phá Quân facing at Thìn/Tuất. |

Two qualifier findings matter for the resolver design:
1. **The Tứ Hóa leaf cannot rely on the variant document.** TU_VI_SCHOOL_VARIANTS.md records no stem disagreement. Against the runtime table and the Qing verse, only Nhâm Khoa differs. Adding the Ming verse adds Canh, and adding Tân Biên adds Tân. Which tables are registered decides which stems return `TU_HOA_SCHOOL_VARIANT`.
2. **Birth-stem grades are not Tứ Hóa conditions.** Only some favourable stem lists coincide with the star's own Lộc, Quyền or Khoa. Others follow Lộc Tồn, Kình/Đà or Khôi/Việt placement, or nothing stated. Rewriting a stem grade as a `tu_hoa` condition would invent a rule. It must stay a `birth_stem` qualifier.

## Method

1. **Sources.** All are committed files; nothing was downloaded.
   - J2: the registered Juan2 iztro transcription. Its Mệnh section runs L125–552; the palace sections run L553–846.
   - J3: the Juan3 transcription (unregistered), for its formation lines.
   - The Ming W1 AI transcriptions, for the Juan3 formation verses they share.
   - The brightness and Tứ Hóa research tables, the 14 claims, the domain-expansion and missing-palace candidates, and the domain candidate profile.
2. **What a cell covers.**
   - Palace cells: the star's own entry in the palace section, plus every clause in other entries of the same section that names it as co-host (reciprocal clauses).
   - Mệnh cells: the intro, the branch lines and the male and female verses.
   - Excluded: the period (入限) verses, the Thân-only Phá Quân verse (L379), and the intro physiognomy, which is generic description.
   - Nothing from the Mệnh section is carried to another palace.
3. **Classification by reading.**
   - Each opening clause was read to decide whether it is unconditioned (the base).
   - Each reciprocal pair was read and judged hard, parse-dependent, soft or compatible.
   - Mệnh intro, branch-line and verse clauses were compared for stem, branch, grade and co-host contradictions.
   - Co-host and branch clauses were checked against the placement rules (Tử Vi and Thiên Phủ series): three entries name a co-host that can never share the palace (four mentions), and one names an impossible branch.
   - The witness brightness disagreements come from BRIGHTNESS_SOURCE_MATRIX.
4. **Clause kinds by heuristic.** Each clause (split on ，。) is tagged by a documented regex for co-host, brightness, Tứ Hóa, malefic, auspicious, stem, branch, solo, sex, tam hợp and opposite. These tags count slices and detect operands. They do not decide a status. The base clauses and disputes were set by hand.
5. **Locators.** `{source, startLine, endLine, lfSha256}`: the sha256 of the UTF-8 lines joined by LF, with no trailing newline. Clause-level slices give the line and clause index, and the line hash is in `lineHashes`. Every hash was computed from the committed bytes.
6. **Quoting.** Han text is limited to runs of at most 4 characters, and a generator check rejects longer runs. Gists are paraphrases.

## Limits

- **Single witness for the palace prose.** No committed witness independent of the Qing iztro copy contains the Juan2 palace sections or the Mệnh branch lines. The Ming W1 transcription covers the star table and the formation verses, not this prose. Every SOURCE_SUPPORTED cell is therefore "explicit in one Qing transcription", and the confidence ceiling of star-library-v2 (MEDIUM) applies.
- **Heuristic slices.** Clause tagging can miss an abbreviated co-host (for example 會貪 for Tham Lang) or over-tag a word that only looks like a grade. Slice counts and `executableSliceCount` are approximate; statuses and disputes are not.
- **The judgement of "hard" is a reading.** For example, a sibling count of 3 against 2, or a petty-clerk grade against 財官格. A domain reviewer may downgrade some of these, or upgrade the soft ones. Each dispute keeps its lines so that it can be re-judged.
- **Reciprocal pairs only.** The matrix compares reciprocal pairs within one section. It does not compare a palace clause with the Mệnh section or with Juan3, except where a dispute says so.
- **Scope of the Juan3 corroboration.** Only Juan3 formation lines that name a palace and one of these stars were mapped. Juan3 Mệnh formations were not enumerated.
- **Policy-blocked cells.** They are classified, but their content stays out of scope for implementation.
- **Evidence score.** It is a planning heuristic. It does not measure accuracy or prevalence.

## Evidence receipt

- Worker A, classical source research. Model `claude-opus-5-5` (self-reported). Branch `claude/csi-matrix`, cut from `origin/claude/contextual-star-v1` at `6f9e4eb`.
- The three files were produced by a scratch generator, which is not committed because this packet takes no code. The generator reads only committed files. It recomputes every locator hash and rejects any Han run longer than 4 characters.
- No file under an existing research packet was edited.
- Nothing was downloaded, and no network access was used.
