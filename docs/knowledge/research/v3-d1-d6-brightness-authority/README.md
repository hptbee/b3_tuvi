# D-1/D-6 brightness source authority

Research successor for owner decisions **D-1** and **D-6** ([TUVI_INTERPRETATION_ROADMAP_V3 §5](../../../planning/TUVI_INTERPRETATION_ROADMAP_V3.md)):
- **D-1:** which brightness profile, if any, interpretation units may read.
- **D-6:** whether unsourced engine brightness is displayed.

It builds on the frozen packets below and changes none of them:
- [wave-2 matrix](../knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md);
- [wave-3 provenance](../knowledge-wave-3/supporting/BRIGHTNESS_PROVENANCE.md);
- [Q-BR-01](../human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.md);
- [A3 resolution](../vietnamese-editorial-adjudication-v1/a3-brightness/BRIGHTNESS_RESOLUTION.md);
- [D-1/D-6 options](../v3-domain-rulings-p1/OWNER_DECISION_OPTIONS.md);
- the M3 Wave [1a](../v3-m3-menh-wave1a-units/ENGINEERING_HANDOFF.md) and [1b](../v3-m3-menh-wave1b-units/ENGINEERING_HANDOFF.md) packets.

**Nothing is adopted.** It changes no runtime, profile, P2 runtime or Mệnh authoring packet.

| File | Content |
| --- | --- |
| [MATRIX.md](MATRIX.md) | Generated view: 168 cells, disputed cells, supporting rows, Wave 1 units |
| [brightness-authority.json](brightness-authority.json) | Generated data: pinned inputs, per-cell witnesses, checks, dispositions, Wave 1 leaf evaluations |
| [DECISION_PROPOSAL.md](DECISION_PROPOSAL.md) | Recommended D-1/D-6 convention and the exact text proposed for the owner |
| [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) | Contract for implementing brightness conditions once a decision exists |
| [REVIEW.md](REVIEW.md) | Independent review results |
| `build.mjs`, `validate.mjs`, `validate.test.mjs` | Deterministic generator, invariants, mutation tests |

## Method

1. **Independent re-read.** `build.mjs` re-parses two charts from the committed texts, without reading the frozen matrix's values:
   - the **Qing chart WQC**: WS2 rev 1963110, lines 517–565, simplified characters, branch labels printed;
   - the **Ming chart W1C**: NAJ 冊1 f88L–89R, a single-pass AI transcription.

   It then compares each cell with the frozen wave-2 record, with the unapproved `wqc-qing-ws2` profile and (for T1) with the independent wave-3 T1 parse.
2. **Recorded witnesses.** T1, W2, W1V, WS3, WS1, V1 and H1 are taken as the frozen records give them. They are not re-read, because their texts are not committed: T1's text layer and page images are not in the repository.
3. **Polarity.** The frozen wave-2 crosswalk (§C) classes a label as `+`, `+?`, `0`, `0?` or `−`. A hard conflict needs `+` against `−`. The crosswalk detects contradictions only; it never equates a Chinese grade with a Vietnamese one.
4. **Disposition per cell.** Cells are compared with T1, which the runtime equals.

   | Disposition | Rule |
   | --- | --- |
   | `OWNER_DECISION_REQUIRED` | Witnesses from both 全書 families (Ming: W1C/W1V; Qing: WQC/W2/WS3/WS1) hard-conflict with T1, and no usable 全書 witness shares T1's polarity |
   | `INSUFFICIENT_EVIDENCE` | The conflict rests on one witness or on one family only, or the 全書 family is itself split |
   | `SOURCE_VARIANT` | No hard conflict, but a different non-polar class |
   | `SOURCE_CONFIRMED` | Every usable 全書 witness shares T1's polarity. Scope (`confirmationScope`): the runtime value is T1's and no 全書 witness contradicts its polarity. It does **not** mean a 全書 source gives the same grade; e.g. 紫微 寅 is T1 miếu but WQC 旺. |
   | `TRANSCRIPTION_ERROR_CONFIRMED` | A frozen record contradicts an unambiguous re-read |

5. **Wave 1 leaves.** Every brightness leaf of the 50 units the frozen Wave 1 packets block on D-1 is evaluated on all 12 branches in two ways:
   - under T1 (runtime letters);
   - under the unit's own J2 seat table (same source and same lines as the clause).

## Results

| Finding | Value |
| --- | --- |
| Runtime = T1 (14 majors) | 168 / 168 |
| Hard conflicts T1 vs WQC | 16, the same 16 cells as the frozen record |
| Hard conflicts T1 vs W1C | 13 |
| Hard conflicts T1 vs W2 | 17 |
| Cells with a hard conflict against any 全書 witness | 20 |
| W1C vs WQC polarity reversals | 1 (太陰 寅) |
| Transcription errors found in the frozen WQC/W1C records | 0 |
| Dispositions | 100 `SOURCE_CONFIRMED` · 48 `SOURCE_VARIANT` · 13 `OWNER_DECISION_REQUIRED` · 7 `INSUFFICIENT_EVIDENCE` · 0 `TRANSCRIPTION_ERROR_CONFIRMED` |
| Wave 1 units blocked by D-1 | 50: 39 with brightness leaves, 11 seat-label rows |
| Wave 1 units where T1 and the J2 own table disagree on some branch | 37 |
| Wave 1 units with no other blocker once D-1 is decided | 6 |
| Wave 1 units whose word has no seat in the host's own J2 table (巨門 陷, 武曲 陷) | 18 |
| Wave 1 units with a seat carrying the unglossed 閑 overlay (pending Q-BR-01 part A) | 20 |

**The 16 frozen T1/WQC conflicts.**
- **12 are `OWNER_DECISION_REQUIRED`:**
  - 天機 丑寅未;
  - 太陽 申;
  - 貪狼 子午;
  - 天梁 申酉;
  - 七殺 卯辰酉戌.
- **4 are `INSUFFICIENT_EVIDENCE`:**
  - 太陰 寅: W1C and W1V side with T1;
  - 破軍 寅: W1V sides with T1, W1C conflicts;
  - 破軍 申: W1V sides with T1, W1C is missing;
  - 巨門 巳: only Qing-family witnesses conflict (WQC, W2, WS3); W1C is missing and W1V reads 平.

**Four further cells conflict only with non-WQC witnesses.**
- 太陽 丑 (W2, W1V) is a tradition difference across both families. Neither 7-grade chart conflicts there: WQC and W1C read 不得地.
- These three rest on one witness or a split family:
  - 太陰 未 (WS1 against T1, W1C with it);
  - 貪狼 卯 (W1C only);
  - 巨門 丑 (W1V only).

**What the tables are.**
- **The W2 profile is a set of seat labels, not a chart.** For Phá Quân, Vũ Khúc, Cự Môn and Thiên Tướng, its cells are the J2 Mệnh seat rows the units cite: J2 369–374, 184–189, 294–299 and 314–319. The builder checks seat by seat that each W2 label (閑 dropped, folded) equals the Wave 1 packets' `SEAT_LABELS` letter, and that unmarked seats are absent from both. Those rows label the seat in which a reading applies. WQC and W1C are 12-palace 廟旺 charts. T1 §3 is a per-star branch list.
- **The scales differ.** WQC/W1C use seven grades (廟 旺 得地 利益 平和 不得地 落陷), and T1 uses five. No witness read here glosses the grades or their order (wave-2 §E2), so any mapping between the scales is a convention.
- **The 48 `SOURCE_VARIANT` cells** differ in class without reversing polarity, for example 不得地 against hãm, or 利益 against đắc.

## Unresolved evidence (explicit inventory)

| Item | What is missing | Cells or rows affected |
| --- | --- | --- |
| T1 page images | The T1 values rest on the PDF text layer (wave-2/wave-3 parses). No page image was checked here; HW-09 and HW3-B-10 are open. | All 168 |
| T1 provenance | Which table Thái Thứ Lang used, or whether T1 is a school revision (wave-2 §E3) | The 13 tradition-difference cells |
| Ming human read | W1C/W1V are single-pass AI reads (HWF-05, wave-2 §E1). The W1C cells listed below are unusable. | The 7 `INSUFFICIENT_EVIDENCE` cells |
| Grade-scale gloss | No source defines 廟/旺/得地/利益/平和/不得地/落陷 or how they relate to 陷/地/利/平 | Any cross-scale mapping |
| WQC edition | Not registered in `sources.json`; Q-BR-03 is open | `wqc-qing-ws2` |
| J2 unmarked cells | The frozen W2 record has no grade at these cells (`(無標)` or blank). The W2 profile counts 9 `UNRESOLVED` cells: these 8 plus 天梁 巳, which carries only 閑. They are UNKNOWN under same-source binding. | 8 cells (list below) |
| 閑 overlay | J2's 落閑 list overlaps graded cells (e.g. 七殺 辰 入廟;閑, 破軍 申 得地;閑); its meaning is Q-BR-01 part A. The polarity comparison drops it only to find contradictions. In Wave 1 leaf evaluation, a seat with 閑 stays pending whenever a reading of 閑 could change the result. | 20 Wave 1 units |
| Supporting rows (D-6) | No single source for the row; frozen verdicts carried forward | 8 rows |

The W1C cells that are unusable:

| Reason | Cells |
| --- | --- |
| Missing from the row | 天機 未, 巨門 巳, 七殺 子, 七殺 未, 破軍 申 |
| 破 printed twice in the row | 破軍 未 |
| `[日/月]` token (ambiguous) | 太陽 亥, 太陰 亥 |

The J2 unmarked cells are 紫微 子卯酉, 天府 子午, 天梁 亥 and 破軍 巳亥.

## Validation

```bash
node docs/knowledge/research/v3-d1-d6-brightness-authority/build.mjs --check
```

```bash
node docs/knowledge/research/v3-d1-d6-brightness-authority/validate.mjs
```

```bash
node --test docs/knowledge/research/v3-d1-d6-brightness-authority/validate.test.mjs
```

Hosted CI: `PENDING_QUOTA`.

## Limits

This is AI research. It is not a source authentication, an expert verification, an owner decision or an editorial approval. A Qing digital transcription (WQC) cannot verify a Ming cell. Agreement among dependent witnesses (H1 relays T1; W2, WS1, WS3 and WQC are one Qing family) is not independent corroboration.
