# T01 source and domain verification

Independent re-verification on base `65aa241769ec77548ccb57ed7637c753299525cc`. Every hash below is recomputed by the [validator](validate-t01-contract-readiness.mjs) from [source-pins.json](source-pins.json). These are research evidence pins, not release digests.

**Authentication limits.**
- No span is authenticated against an original edition. No expert or human witness has read any span.
- Rights are `UNRESOLVED`.
- Agreement between witnesses does not establish predictive validity.

## 1. Clause and full section

| Id | File, inclusive lines | LF span SHA-256 | Witness family |
| --- | --- | --- | --- |
| Q-TAISUI | `juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt` L148–149 | `2f197ef9…d5d7e1` | `QING_TRANSCRIPTION_FAMILY`: a modern iztro mirror (commit `2f00e2ab0c80`, `ancientBook-3.html`) |
| W1-TAISUI | `knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt` L154–157 | `f5ce7ca2…ff923475` | `MING_PRINT_AI_ONLY`: an inherited single-pass AI transcription of NAJ 子060-0001, 冊2 frame 35L, columns 5–8 |

File hashes: derived-juan3.txt `bc1a8d8f…dfeffe35b`; w1_juan5a_I.txt `5d76db4c…41b26198`. Both match the frozen [T01 source binding](../v3-p7-t01-editorial-candidate/source-binding.authored.json) byte for byte. That binding is itself pinned by `temporalCanonicalProposal.js`.

The clause **太歲在命宮行者禍福尤緊** occurs exactly once in each witness. In W1 it wraps across columns 6–7.

The witnesses differ only outside the predicate:

| | Qing (Q-TAISUI) | Ming (W1-TAISUI) |
| --- | --- | --- |
| Heading | 論流年太歲**吉兇**星殺 | 論流年太歲**逢吉凶**星殺 |
| Example tail | 逢吉則吉**逢兇則兇** | 逢吉則吉**遇凶則凶** |

**New finding: the phrase 禍福尤緊 is not unique in W1.**
- W1 L144–145, in the 二限太歲 section (W1-ERXIAN, L142–146), lists three comparisons and then closes them with **禍福尤緊**:
  1. 大限與小限相逢;
  2. 大限逢太歲 (W1 writes 太限 for 大限, a variant or transcription slip);
  3. 小限逢太歲.
- The phrase closes the whole list. It does not attach to the last comparison only, and none of the three is 太歲 in Mệnh.
- The Qing parallel (L141–143) closes the same list with 禍福所定.
- W1 also ends that section 然後可斷**壽夭**, where the Qing reads 吉兇.

A T01 identity must therefore bind the exact span: path, lines, LF hash and the full clause. A phrase match is not enough. The validator pins the phrase counts: Q 1, W1 2.

## 2. What the source states, and nothing more

- **Condition.** 太歲 (the year being lived; the section is 流年太歲) is in the natal 命宮.
- **Claim.** 禍福尤緊: good and bad fortune are *especially consequential*. This is emphasis. It gives no sign (favourable or adverse), no event, no timing and no severity score.
- **Preceding instruction.** 凡太歲看三方對照星辰吉兇何如以定禍福. The fortune sign comes from the stars in 太歲's 三方對照. T01 does not encode that algorithm, and it must not become a hidden auspicious-star gate.
- **Following text.** 如命在子宮太歲到子，又癸生人逢吉則吉逢兇則兇.
  - 如 introduces a worked example: Mệnh at Tý, Thái Tuế reaching Tý.
  - The attachment of the 又癸生人 sentence and the reason for 癸 remain **UNRESOLVED**. There are two readings, and this packet does not choose between them:
    - **Reading A:** 又癸生人逢吉則吉逢兇則兇 is a separate remark about the fortune *sign*, which T01 does not encode.
    - **Reading B:** 癸 qualifies the 子 example (for instance 癸祿在子, Lộc of the Quý stem at Tý), and 逢吉則吉逢兇則兇 closes the whole example.
  - Under both readings the general emphasis clause is not restricted to 癸 births. Neither reading supports a 癸-only predicate. See [DECISIONS.md D-T01-2](DECISIONS.md#d-t01-2-attachment-of-the-子癸-example).
- **Exclusion.** None stated. The exclusion stays the explicit `none_stated` node (evaluates NO_MATCH). It is not an unknown.
- **Applicability.** The source names no restriction by sex, age, Cục, brightness, Hóa or stem. None may be invented.

## 3. Natal Thái Tuế star versus the Lưu Thái Tuế pointer

| | Natal Thái Tuế (star) | Lưu Thái Tuế (T01 pointer) |
| --- | --- | --- |
| Year | Birth year (當生年太岁, WS2 L67) | Viewing year (流年太歲 / 行年, Q-TAISUI, Q-HEADINGS) |
| Engine | Star `thai_tue`, first of the 12-star ring at `chiYearIndex` (`backend/src/engine/tuviRules.mjs:151-157`) | `luuThaiTuePosition` (`backend/src/time/temporalStructure.js`): palace whose branch is the viewing lunar-year branch |
| Identity | A natal star instance | A period pointer (`LUU_THAI_TUE_POINTER`), not a star instance (`annualStarInstances: []`) |
| T01 role | **None.** Occupancy of Mệnh by the natal star is not the T01 predicate | Left operand `PERIOD_POINTER_BRANCH` |

The two coincide only in the natal lunar year and in viewing years with the birth-year branch. Scenarios S-N04 and S-P03 use one chart whose natal Thái Tuế sits in Mệnh (Ngọ):
- **S-N04:** the 2025 viewing year (Tỵ) is `NO_MATCH`, although natal Thái Tuế is in Mệnh;
- **S-P03:** the 2026 viewing year (Ngọ) is `MATCH`.

The pointer is a separate cycle from 小限 (Q-SEPARATE-POINTER / W1-ERXIAN; ruling E-A5-02). Tiểu hạn substitution is rejected (S-R04). The pointer never rotates natal functions (`flowYearMenhRotation: NOT_APPLIED`).

## 4. Year boundary: source, profile and engine

| Layer | Finding |
| --- | --- |
| Source | **Silent.** No retained witness states 立春, 歲首 or 正月初一 for the 太歲 year ([THAI_TUE_VALIDATION_V3 §6](../../../engineering/THAI_TUE_VALIDATION_V3.md)). WS2 L59 counts 正月 from the 流年太岁 palace, which does not decide the boundary. |
| Ruling / profile | E-A9-03: Tết is the Vietnamese **product convention** (a methodological justification, not a witness). 立春 is a named, valid, non-default profile. Calendar is `b3-vietnamese-utc7/v1` (OD-CAL-01/02/04). |
| Engine | Requires `view.date` + `timezone: Asia/Ho_Chi_Minh` + `yearBoundary: lunar_new_year`. Any other boundary gives `UNSUPPORTED_YEAR_BOUNDARY`. A bare civil year gives `CIVIL_YEAR_NOT_ACCEPTED`. The pointer evidence is always `SUPPORTED_WITH_CONVENTION` with `YEAR_BOUNDARY_TET_VN_CONVENTION`. |
| Decisiveness | A Lập Xuân boundary yields a **solar-term (節氣) year branch**, not a lunar year. Outside the window between Tết and Lập Xuân, the lunar-year branch and the solar-term year branch agree. Inside it, they differ by one branch. The scanned B3 Tết range for 1960–2199 is **01-21 to 02-20**. Lập Xuân on 3–5 February is **AI recall** (no repository witness; B3 computes no solar terms). Example: 2032-02-06 and 2032-02-10 are in the lunar year Tân Hợi under Tết, while the solar-term year branch would already be Tý (S-N02, S-N03). |

**Natal side.** The physical natal Mệnh depends on the lunar month and the hour branch, not on the year pillar. A Tết-versus-Lập Xuân year boundary therefore does not move natal Mệnh under B3's lunar-month frame.
- Example: S-P04 and S-N06 are born one civil day apart across Tết 2024. Their Mệnh differ (Mùi, Thân) because the lunar *month* changes (12 to 1).
- Solar-term (節氣) month schools are a different calculation and are out of scope.

## 5. Natal chart binding, revision and conventions

The natal operand comes from the committed chart recast by `prepareTemporalNatal`, under these bindings:
- `chartDigest` (stale gives `STALE_OR_MISMATCHED_NATAL_CHART`, S-R01);
- `LOCAL_PROFILE` (`b3-normalized-natal-v1`, calendar `b3-vietnamese-utc7/v1`);
- the B3 override table `dataSha256`.

Conventions that can change natal Mệnh, verified in code:

| Code | Rule | Recorded alternative | Can it change Mệnh? |
| --- | --- | --- | --- |
| `NATAL_LEAP_MONTH_CONVENTION` | Leap-month days 1–15 count as that month, 16+ as the next (`ENGINE_DAY15_SPLIT`) | The other month | Yes: S-P06 and S-N07 (Sửu versus Dần) |
| `NATAL_YEAR_TY_ROLLOVER_CONVENTION` | 23:xx stays on the civil day (E-A9-01 names the day-rollover alternative) | The next lunar day | Yes: S-P07 and S-N08 (Sửu versus Dần) |
| `NATAL_CALENDAR_BOUNDARY_UNCERTAIN` | B3 uncertainty table | No decided value | The operand is unavailable: `NOT_EVALUABLE` (S-U01 to S-U03) |

## 6. Uncertain calendar behaviour, verified read-only

| Case | Natal or view | Observed (current code) |
| --- | --- | --- |
| 1967-07-20, 2031-05-01, 2054-05-20 | Natal (`BOUNDARY_UNCERTAIN`, `NEW_MOON_NEAR_LOCAL_MIDNIGHT`) | Context pointer stays `SUPPORTED`. Readiness `BLOCKED` with `NATAL_CALENDAR_BOUNDARY_UNCERTAIN`; binding `NOT_EVALUABLE`; no operands. Forging availability is rejected (S-R10). |
| 2024-02-09 / 2024-02-10 | Natal (`COMPUTED`; lunar 2023-12-30 / 2024-01-01) | Available. Mệnh Mùi / Thân. |
| 2117-02-01 | View (one of only **4** lunar-year-uncertain dates in range: 2117-02-01, 2175-01-22, 2179-02-06, 2199-01-26) | Context `UNRESOLVED` (`CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN`); no pointer; binding `NOT_EVALUABLE` |
| 2031-05-01 as a **view** | View (day uncertain, year certain) | The pointer is unaffected: only the lunar *year* matters to it |
| Views after 2025-12-31 | View | Pointer available, with the disclosure `CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED` |

The natal guard is conservative. It closes on any day-level uncertainty, even when both candidate readings might give the same Mệnh. A dual-reading refinement is optional future work and needs a calendar decision ([DECISIONS.md D-T01-5](DECISIONS.md#d-t01-5-uncertain-natal-dates)).

## 7. Rule E and P4/P5

- T01 declares no peers. No natal Mệnh unit currently declares a `peerEffect` against a temporal unit.
- No cross-layer (temporal-to-natal) overlap mapping exists.
- Rule E integration therefore depends on these, and it must disclose `crossLayerOverlap: NOT_DECLARED` rather than treat it as false:
  - M5 (explicit cross-palace Rule E semantics);
  - M3 (natal Mệnh units and their declared relations).
- A public T01 reading also waits for P4/P5 (V3 roadmap P7 dependencies) unless the owner records an exception.
