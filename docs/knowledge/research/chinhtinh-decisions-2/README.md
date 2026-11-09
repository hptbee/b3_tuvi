# Chính tinh decisions 2: owner-decision packets for the blockers after D-1

> **Status: AWAITING OWNER.** This is AI-prepared research (Claude, claude-opus-5-5). It contains no owner decision, adoption, editorial verification or release, and it changes no unit. "AI-preferred" options are research preferences only. The source is 紫微斗數全書 Juan 2 (`../juan2-palace/foundational-family-packet/derived-juan2.txt`, J2). The transcription is not authenticated, and no rights are cleared.

## What this covers
After D-1 ([chinhtinh-d1](../chinhtinh-d1/OWNER_DECISION_PACKAGE_D1.md), option D1-B), [remaining-cells.json](../chinhtinh-remaining-cells/remaining-cells.json) records the next blockers on the 91 BLOCKED cells. Seventy-seven of the 168 cells are released. There is one packet per blocker type:

| Id | Packet | Builds on |
| --- | --- | --- |
| JI / GUI | [DS-JI-GUI](DS-JI-GUI.md): 吉 and 貴 | D-8-STAR-GROUPS, A-45 |
| SISHA | [DS-SISHA](DS-SISHA.md): 四殺 | D-8-STAR-GROUPS |
| SHA | [DS-SHA](DS-SHA.md): bare 殺 and 兇殺 | OD-H5-SCOPE-01 (left open) |
| SHENGZHI | [DS-SHENGZHI](DS-SHENGZHI.md): 相生 and 製 | RU.READING_OPEN |
| HAO / KONG | [ID-HAO-KONG](ID-HAO-KONG.md): 耗, 空亡 and bare 空 | D-04-KONG-IDENTITIES |
| D3 | [D3-TU-HOA](D3-TU-HOA.md): Tứ Hóa operands across palaces | D-3-TU-HOA, M3-D3 |
| KIAN | [KIAN-ZONE](KIAN-ZONE.md): the zone of 見 | EX-2, B3-ADJ-v1-016, DSP-11/64 (D8-REG S1, adopted in #430) |
| H5 | [H5-J2-604](H5-J2-604.md): the Tử Tức sentence J2:604 | OD-H5-SCOPE-01, chinhtinh-h5-section-scope |
| RC | [RC-RECIPROCALS](RC-RECIPROCALS.md): reciprocal contradictions | CO-1-OPPOSITE-RECIPROCALS |

Every packet states:
- the question;
- the J2 occurrences, with line numbers;
- how the Quanshu itself uses the term, where in-edition definitions take precedence over external ones;
- the options and their source support;
- the cells each option unlocks alone and together with D1-B.

`occurrences.generated.json` lists every J2 occurrence of every term, with its line, section, a short window and a lexical tag. The tags only sort the occurrences; they are not readings.

## Counting rule
`build.mjs` derives the requirements of each BLOCKED cell from its blocker rows. The requirements come from the blocker type plus any further operand that the row's verbatim clause or authored detail names, such as 忌, 四殺, bare 殺, 吉, 耗, 空亡 or 見 zone.

- A cell counts as **fully source-ready** under a set of decisions only if the set covers every one of its requirements.
- If the cell needs D-1, every relevant row in `d1-options.generated.json` must also be fully determinate under W2_FOLD (that is, under D1-B). A relevant row is one whose host or co-host is the cell's star, or that sits on one of the cell's blocker lines.
- Some requirements are not addressed by any packet here. They are marked `NEVER:` in `unlocks.generated.json`:
  - NO_ENTRY (4 cells);
  - SOLO-DEF (單居 / 獨守);
  - FABRICATED_PAIR, BRANCH_CONTRADICTION, CLAUSE_BOUNDARY, SOURCE_LIMITED, FAMILY_NOT_ON_BASE, EXISTING_REF001;
  - MID_ENTRY_TAIL, R-PP1, DSP-65, CSI-D;
  - an EX-1 change, a source variant, 兇殺 and bare 兇, and a contradiction named in a blocker detail that no packet maps.
- The D-1 matrix has no rows for Mệnh or Tài Bạch, so D1-B coverage is not computed for those cells. They are counted as not ready.

Ready is not released. AI editorial verification, digest binding and regression validation still apply to every unit.

## Minimum decisions for 85% and 90%
**Neither target can be reached with these decisions under D1-B.** Taking every decision here, with D1-B, gives at most **99/168 (58.9%)**. 143/168 (85%) needs 66 more cells, and 152/168 (90%) needs 75 more.

| Target | Cells needed beyond 77 | Under D1-B | Minimum set |
| --- | --- | --- | --- |
| 143 / 168 (85%) | 66 | **Not reachable** (maximum 99) | — |
| 152 / 168 (90%) | 75 | **Not reachable** (maximum 99) | — |

### Best set for each number of decisions (D1-B, strict rule)
| Decisions | Best set | Total | % |
| --- | --- | --- | --- |
| 0 | — | 77 | 45.8 |
| 1 | D1B | 82 | 48.8 |
| 2 | D1B + SHA | 84 | 50.0 |
| 3 | D1B + SISHA + D3 | 86 | 51.2 |
| 4 | D1B + SISHA + HAO + D3 | 89 | 53.0 |
| 5 | + JI | 91 | 54.2 |
| 6 | + SHA | 93 | 55.4 |
| 7 | + KONG | 95 | 56.5 |
| 8 | + KIAN | 97 | 57.7 |
| 9 | + SHENGZHI | 98 | 58.3 |
| 10 | + RC | 99 | 58.9 |
| 11-12 | + GUI, H5 | 99 | 58.9 |

GUI and H5 add nothing on their own: no remaining cell is blocked on 貴, and every H5 cell has a further blocker no packet addresses. D1B + SHA + KIAN also gives 86.

### Sensitivity
The bottleneck is D-1. Under D1-B, 47 cells have at least one relevant grade row that is not fully determinate, and 9 cells are in palaces the D-1 matrix does not cover. The same exhaustive search (all 2^12 subsets) under other D-1 assumptions:

| D-1 assumption | Maximum with all decisions | 143 (85%) | 152 (90%) |
| --- | --- | --- | --- |
| D1-B, strict (the counting rule) | 99 (58.9%) | not reachable | not reachable |
| D1-B, a row counted if any seat is determinate | 116 (69.0%) | not reachable | not reachable |
| D-1 option T1 instead of D1-B | 121 (72.0%) | not reachable | not reachable |
| Hypothetical: every grade word decided on every seat, all palaces | 147 (87.5%) | **10 decisions** (below) | not reachable |

Under the hypothetical assumption, 143 is reached by D-1 + JI + SISHA + SHA + HAO + KONG + D3 + KIAN plus two of SHENGZHI, H5 and RC (SHENGZHI + RC gives 145, H5 + RC 144, SHENGZHI + H5 143). Even then 21 cells stay blocked for reasons no packet addresses, capping the total at 147, below 152.

Reaching 85% would therefore need, beyond these packets, a D-1 ruling that covers 閑, 利 and the other words D1-B leaves open and that extends the D-1 matrix to Mệnh and Tài Bạch, plus nine of the ten non-D-1 decisions that matter. Reaching 90% would also need rulings on the cell-specific defects in `neverCells` (SOLO-DEF, 兇 / 兇殺, MID_ENTRY_TAIL, an unmapped J2:604 contradiction and the others). The four NO_ENTRY cells can never be filled from J2.

## Check
`node build.mjs --check` (regenerate with `--write`).

## Review
See the [domain review](REVIEW.md).
