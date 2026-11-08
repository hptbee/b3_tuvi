# D-1 brightness (Miếu/Vượng/Đắc/Bình/Hãm): owner-decision package for the chính tinh campaign

**Status: AWAITING OWNER.** Prepared by an AI agent (Claude Opus 5.5, `claude-opus-5-5`) on 2026-11-08, base `origin/feature/chinhtinh` `ddcccf5b`. This is research. It is not an owner decision, an adoption, an approval or a review. Nothing here activates a profile, adopts a binding or changes what is served. `method: NONE`, `releaseAuthority: NONE`.

## 0. Adoption state (checked, not assumed)

- `backend/src/knowledge/semantics/domainContracts/adoptionPins.json` holds two pins. Their LF sha256 values match `docs/planning/adoption/M3-D8A.adoption.json` (`b00cd033…`) and `M3-D8.adoption.json` (`6508046b…`). There is no pin for any D-1 record.
- `docs/planning/adoption/` has `M3-D1-D6.adoption.proposed.json` (`status: PROPOSED_NOT_ADOPTED`) and no `M3-D1-D6.adoption.json`.
- `backend/src/knowledge/semantics/sourceBrightness/bindings.js` has a single binding (`J2 -> w2-iztro-juan2`) with `adopted: false`. All three committed profiles have `approval.status: unapproved`.
- Q-BR-01..05, the #285 AI proposal and `OD_D1_D6_BRIGHTNESS_DECISION.md` are proposals. None of them records an owner choice.

**Conclusion.** D-1 is not adopted. Every grade leaf is UNRESOLVED today. The real-chart check in section 4 confirms this: on 1,512 of 1,512 leaves the reason is `BINDING_NOT_ADOPTED`.

## 1. Existing work reused (not redone)

| Item | Where |
| --- | --- |
| Three profiles: T1/RT (= engine = Tân Biên, 168 cells), W2 (J2's own table, 159 DOCUMENTED, 9 UNRESOLVED), WQC (Qing chart, 144 DOCUMENTED, 24 INFERRED Sun and Moon cells) | `backend/src/data/brightness-profiles/`, `docs/engineering/semantic-engine/D_BRIGHTNESS.md` |
| Source-bound evaluator (no fallback, no crosswalk, 利/利益 pending, 閑 overlay pending Q-BR-01A) | `backend/src/knowledge/semantics/sourceBrightness/` |
| Decision contract `MDC-D1-D6/1` (BR-BIND/1, BR-CONTEST/1, DN-COMBINED, BR-ATTRIBUTION/1), hook used only when the adoption authority activates `DK.D1` | `backend/src/knowledge/semantics/domainContracts/d1Brightness.js`, `contracts.js`, `interpretationV3/domainContractBatch.js` |
| Cross-source matrix (T1 vs WQC only: 16 hard polarity conflicts; section 2 counts 18 across all three tables) | `docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md` |
| Per-palace packets: Quan Lộc (`OWNER_DECISION_PACKET_D1_BRIGHTNESS.md`), Tài Bạch (`D:\tb\out2\H\decision-packet-D1-brightness.md`, 15 units), Mệnh (`MENH_14_STAR_COVERAGE_2026-11.json`, `menh-wave1-blockers`) | as named |

**Engineering prerequisites (task 5).** Everything a D-1 decision needs already exists. It is gated behind an absent adoption pin, and its existing tests prove it is inactive (`brightnessSourceProfile*.test.mjs`, `brightnessProfiles.test.mjs`). This campaign therefore adds **no engine code** and opens no `chinhtinh/d1-integration` branch. The only code added is two read-only research scripts in this folder.

## 2. Classical conventions compared and contradictory cells

The three tables use different vocabularies:

- **T1 / common Vietnamese table** (Tân Biên; what the chart shows): M V Đ B H.
- **W2 / Quanshu juan 2** (J2's own table, iztro transcription, edition not authenticated): 入廟, 旺地, 得地, 利益, 利, 和平, 不得地, 陷地, plus the 閑 overlay.
- **WQC / Qing chart**: 廟 旺 得地 利益 平和 不得地 落陷.

Cells were classified by polarity: favourable (M V Đ, 廟/旺/得地), neutral (B, 平和, 利, 利益) and adverse (H, 陷, 落陷, 不得地). Across the 168 major-star cells:

- **18 cells are hard contradictions.** At least one table marks the cell favourable and another marks it adverse.
- **40 cells are soft contradictions.** The tables differ by one class (for example, one neutral and one favourable).

Full list: `d1-options.generated.json` → `contradictions`. The counts include WQC INFERRED Sun/Moon cells (pending INF-WQC-01); 5 of the 18 hard cells rest on one.

| Star | Branch | T1 (VN) | W2 (J2) | WQC |
| --- | --- | --- | --- | --- |
| Thiên Cơ | Sửu | Đ | 陷地 | 落陷 |
| Thiên Cơ | Dần | H | 得地 | 得地 |
| Thiên Cơ | Mùi | Đ | 陷地 | 落陷 |
| Thái Dương | Sửu | Đ | 陷 | 不得地 (INFERRED) |
| Thái Dương | Thân | H | 得地 | 得地 (INFERRED) |
| Thái Âm | Dần | H | 入廟 | 旺 (INFERRED) |
| Thái Âm | Mùi | Đ | 利益 | 不得地 (INFERRED) |
| Tham Lang | Tý | H | 旺地 | 旺 |
| Tham Lang | Ngọ | H | 旺地 | 旺 |
| Cự Môn | Tỵ | H | 旺宮 | 旺 |
| Thiên Lương | Thân | V | 陷地 (J2:341 入廟 also; BR-CONTEST entry in `domainContracts/contracts.js`) | 落陷 |
| Thiên Lương | Dậu | H | 得地 +閑 | 得地 |
| Thất Sát | Mão | H | 旺地 | 旺 |
| Thất Sát | Thìn | H | 入廟 +閑 | 廟 |
| Thất Sát | Dậu | H | 旺地 | 旺 |
| Thất Sát | Tuất | H | 入廟 | 廟 |
| Phá Quân | Dần | H | 得地 | 得地 |
| Phá Quân | Thân | H | 得地 +閑 | 得地 |

**Reading.** In 17 of the 18 cells, the two Chinese tables agree in polarity with each other against the Vietnamese table. This is the pattern of a school difference, not a transcription error. Three of those 17 rest on INFERRED WQC Sun and Moon cells. The one exception is Thái Âm at Mùi, where all three tables differ. Applying T1 to J2 text would therefore reverse the polarity of J2's own grade words at these seats. For example, J2 says 七殺…入廟 at Tuất, but T1 calls that seat Hãm. This is why the package prefers **source-specific profiles over a universal mapping**. A J2 clause is checked against the grades J2 itself states, and a gap is never filled from another table.

## 3. Options and the units each would unlock

**Inputs:**
- `D:\tb\out3\palace-matrix.json`: 10 palaces, 683 clauses on base `1fe65288`.
- Mệnh: `docs/planning/MENH_14_STAR_COVERAGE_2026-11.json`, with its own `SIMULATED_ALL_PROFILE_APPROVED` run.
- Tài Bạch: `D:\tb\out2\H\blockers.json`.

**Method:** `node docs/knowledge/research/chinhtinh-d1/d1-options.mjs D:\tb\out3\palace-matrix.json`.
- For every unit whose blockers include D-1, the script extracts the grade words of the grade-keyed text and the host star's possible seats (from the configuration, or all 12 branches for a grade-keyed unit).
- It then asks, per option, whether the host's grade leaf is determinate (MATCH or NO_MATCH) at every seat.
- W2 uses the real evaluator on a SYNTHETIC in-memory approval and adoption. BR-CONTEST cells count as undetermined.

"Fully determinate" means D-1 no longer blocks the unit. It does **not** mean releasable: encoding, engine witnesses, the other blockers and a fresh AI editorial review are still required.

| | Units with D-1 | D-1 the only blocker |
| --- | --- | --- |
| 10-palace matrix | 125 | 83 |

| Option | Fully determinate | Partly | None | **Fully determinate and D-1-only** | Determinate seats |
| --- | --- | --- | --- | --- | --- |
| **D1-B: W2 source-bound, fold `INF-W2-FOLD-01` approved** (preferred) | 56 | 47 | 22 | **40** | 1023 / 1378 |
| D1-B': W2 without approving the fold (raw labels only) | 0 | 0 | 125 | 0 | 0 / 1378 |
| D1-C: T1/RT universal (Vietnamese table for every clause) | 120 | 0 | 5* | 83 | 1354 / 1378 |
| D1-C': WQC universal (INF-WQC-01 not approved) | 80 | 0 | 45 | 57 | 884 / 1378 |
| D1-AGREE: decide only where W2 (fold), T1 and WQC agree | 7 | 65 | 53 | 5 | 499 / 1378 |
| D1-A: status quo | 0 | 0 | 125 | 0 | 0 |

\* The five rows that no option decides are Tử Tức units whose grade text is a host-entry clause that the matrix does not quote. They need manual encoding under any option.

**Per palace, for D-1-only units** (fully determinate under W2 / T1 / WQC / AGREE):

| Palace | D-1-only units | W2 | T1 | WQC | AGREE |
| --- | --- | --- | --- | --- | --- |
| Huynh Đệ | 13 | 6 | 13 | 10 | 0 |
| Phu Thê | 2 | 1 | 2 | 2 | 0 |
| Tử Tức | 4 | 3 | 4 | 2 | 0 |
| Tật Ách | 11 | 5 | 11 | 6 | 2 |
| Thiên Di | 5 | 1 | 5 | 2 | 1 |
| Nô Bộc | 12 | 6 | 12 | 8 | 0 |
| Quan Lộc | 20 | 11 | 20 | 17 | 0 |
| Điền Trạch | 9 | 4 | 9 | 5 | 0 |
| Phúc Đức | 4 | 2 | 4 | 3 | 2 |
| Phụ Mẫu | 3 | 1 | 3 | 2 | 0 |

**Mệnh.** The coverage file records its own simulation of D1-B (`SIMULATED_ALL_PROFILE_APPROVED`):
- Under MDC-D1-D6/1#D1, 31 units become eligible.
- 12 units are lifted by D1 alone.
- 7 of the 31 also pass witness verification: `cu_mon:12`, `cu_mon:16`, `liem_trinh:07`, `liem_trinh:21`, `thai_am:08`, `tham_lang:10`, and `thien_tuong:08`.
- `thien_tuong:08`'s D8_ATT blocker is lifted by `MDC-D8/1#D8-L-AGREE/2`, which is adopted (D-8 S1/S2, #430).
- So **7 Mệnh units** would be D-1-unblocked and witness-verified under D1-B. 21 Mệnh units have `blockerGroups == ["D1"]`; 175 include D1.

**Tài Bạch.** The 15 units in `blockers.json` (`D-1/Q-BR-01`) were not re-run here. The Tài Bạch packet's own reading is that Phá Quân 廟 at Tý/Ngọ is agreed by every witness.

**Why W2 without the fold decides nothing.** J2's words 入廟, 陷宮 and similar reach the table only through `INF-W2-FOLD-01`. The evaluator therefore refuses (`FOLD_NOT_APPROVED`) whenever the fold is not covered. Approving the W2 profile and approving the fold are separate owner statements, and D1-B needs both.

## 4. Grade predicates and UNRESOLVED behaviour on real charts

**Method:** `node docs/knowledge/research/chinhtinh-d1/d1-real-charts.mjs`. The script uses 36 charts from `calculateTuVi`, with the same argument generator as `brightnessProfiles.test.mjs`. That gives 504 major-star seats, each evaluated against 廟, 旺 and 陷 (1,512 leaves).

| State | Result |
| --- | --- |
| Committed (binding adopted:false, W2 unapproved) | **0 / 1512 decided**; every leaf UNRESOLVED with `BINDING_NOT_ADOPTED`. The script exits 1 if this ever changes. |
| Synthetic D1-B | 282 MATCH, 766 NO_MATCH, 392 UNRESOLVED (利/利益 pending, 閑 overlay, word with no seat in the star's own row, unmarked cells), 72 CONTESTED (BR-CONTEST cells) |
| D1-B vs the T1 letter the chart shows | Of the 1048 leaves D1-B decides, 768 agree and **280 disagree (27%)** |

Two examples of the disagreement:
- Thất Sát at Tuất: J2 入廟 against T1 H.
- Thái Dương at Sửu: J2 陷 against T1 Đ.

So under D1-B the grade the chart **displays** (T1, "theo Tân Biên") and the grade a J2 clause is **evaluated** on differ on about a quarter of real seats. The divergence runs both ways: a favourable J2 reading can sit beside a displayed H, and an adverse J2 reading (Thái Dương Sửu 陷) beside a displayed Đ. BR-ATTRIBUTION/1 already requires both to be shown with their sources, and neither may be suppressed in favour of the other (OD-INTERP-02). Path C compares the displayed letter directly and tests only 廟/旺/陷. The owner should know this before adopting D1-B: a reading may say 入廟 on a seat the chart labels H.

## 5. Preferred statement set (AI recommendation, not a decision)

The owner would adopt **`M3-DFR-D1D6/1`**, using the existing proposal file and record template, with these statements:

1. **BR-BIND/1 (J2 → W2 same-source binding).** The binding `w2-iztro-juan2` v1 is pinned to `contentSha256 f5bfb1c5…`. J2 clauses are evaluated only against J2's own table: no crosswalk, no fallback, gaps UNRESOLVED.
2. **W2 profile approval covering `INF-W2-FOLD-01`** (入廟→廟, 旺地/旺宮→旺, 陷地/陷宮→陷, 和平→平和). Without it, statement 1 decides nothing.
3. **BR-CONTEST/1.** A cell that J2 grades on two lines is decisive only when both candidates agree.
4. **BR-ATTRIBUTION/1.** The evaluated J2 grade and the displayed T1 grade are shown separately, with their sources.
5. Leave open, and therefore UNRESOLVED:
   - 利 vs 利益 (`LI_LIYI_OPEN`);
   - the 閑 overlay (Q-BR-01 part A);
   - WQC registration (Q-BR-03);
   - DN-COMBINED for Thái Dương. DN-COMBINED is a separate statement in the same contract. If the owner adopts it, it lifts `thai_duong:17` and the 08b–d family in Mệnh.

**Consequence:**
- 40 D-1-only matrix units and 7 witness-verified Mệnh units stop being blocked by D-1.
- 47 matrix units become partly determinate. They stay UNRESOLVED on the seats J2 does not grade.
- No polarity is imported from another school.
- Nothing is released automatically. Each unit still needs encoding, witnesses and a fresh AI editorial review.

## 6. Alternatives and their release consequences

| Option | Unblocks (matrix D-1-only / Mệnh) | Release consequence and risk |
| --- | --- | --- |
| D1-A status quo | 0 / 0 | Safe. 125 matrix units and every D1 Mệnh unit stay WITHHELD/UNRESOLVED. |
| **D1-B (preferred)** | 40 / 7 verified (31 eligible) | No cross-school import. Display ≠ evaluation on 27% of real seats; BR-ATTRIBUTION handles the disclosure. Partial by design. |
| D1-B' (W2 approved, fold not approved) | 0 / 0 | Equivalent to the status quo for J2 clauses. Listed only so that a partial approval is not mistaken for activation. |
| D1-C T1 universal | 83 / not computed | Decides almost everything. It imposes the Vietnamese table on J2 text. In 18 hard-contradiction cells (for example Thất Sát Tuất, Thiên Cơ Sửu/Mùi, Phá Quân Dần/Thân) this reverses J2's own polarity, and on 280/1048 real leaves it would contradict J2's table. This conflicts with policy: preserve classical meaning, and attribute statements to their source. **Not recommended.** |
| D1-C' WQC universal | 57 / not computed | Same cross-source defect. The Sun and Moon cells are INFERRED (INF-WQC-01) and the edition is unregistered (Q-BR-03). |
| D1-AGREE | 5 / not computed | Very safe, but almost nothing becomes determinate: the three tables share few seats that are both determinate and equal for a given word. |
| D1-D school-selectable | not computed | Needs school records and a per-chart choice. Largest scope; can follow D1-B later. |

**Never demoted.** No option changes a RELEASED unit. The released `Thiên Tướng :5` was flagged in the Quan Lộc packet as possibly affected by D1-C only. It is unaffected by D1-B, because D1-B evaluates J2 clauses only.

## 7. Limits

- The grade words come from the matrix text by a longest-match tokenizer. Every word is attributed to the **host** star, so where a clause grades the co-host (for example 太陰同陷宮), the seat test is on the wrong star. Counts are an estimate to ±a few units. A per-unit encoding is still required.
- Seats come from the matrix `config` field. A grade-keyed unit (or a config with no recognised branch in parentheses) is tested on all 12 branches.
- All W2 and WQC cells are AI transcriptions (wave-2 matrix). No human verified any cell, and no source edition is authenticated or rights-cleared.
- The Tài Bạch and Mệnh figures are taken from their own committed simulations, not recomputed with this script.

## 8. Files

| File | What |
| --- | --- |
| `OWNER_DECISION_PACKAGE_D1.md` | this package |
| `d1-options.mjs` | per-option unit and seat counts, plus the contradiction list (read-only; `--write` for the JSON) |
| `d1-options.generated.json` | output on `palace-matrix.json` (base `1fe65288`) |
| `d1-real-charts.mjs` | real-chart UNRESOLVED and disagreement check (exits 1 if the committed state ever decides) |
