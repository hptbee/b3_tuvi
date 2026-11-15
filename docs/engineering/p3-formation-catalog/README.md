# P3 formation catalog (cách cục, structural)

> **Catalog V2 update (branch `p3/formation-catalog-v2`, `main` `3b47f537`).** §8 adds 18 conflict variants and 12 capture-bound definitions, and links the [D-2 interpretation-authority package (DRAFT)](D2_INTERPRETATION_AUTHORITY_PACKAGE_DRAFT.md). §§1–7 describe catalog V1 (merged in #609) and stand as written, except where §8 updates the counts.

Branch `p3/formation-catalog-v1`, baseline `main` `e267b36a`. Engineering and research state only. **Nothing here is released, reviewed or served.** A structural `APPLIES` is not a meaning (D2-R3), and every result keeps `interpretationAllowed: false`.

## 1. What already existed (inventory)

| Layer | Location | Count | State |
| --- | --- | --- | --- |
| Legacy formulas | `backend/src/data/formulaV1.mjs`, `combinations.json`, [COMBINATION_SOURCE_MATRIX](../../tuvi/COMBINATION_SOURCE_MATRIX.md) | 63 | Geometry only; 58 rules v2, 4 disabled; `/api/combinations` |
| Research table | `docs/knowledge/combination-research.json` | 63 | AI_ACCEPTED 14, PASSAGE_NOT_LOCATED 39, CONFLICT 9, UNRESOLVED 1; `expertVerified: false` |
| Located passages | `docs/knowledge/passages/*/span.txt` (+ `reviews/nguyet-lang-thien-mon`) | 24 | Tân Biên retypeset `tan-bien-retypeset-277-cover-1956`; passage hash only, no PDF page check |
| Formation V3 definitions | `backend/src/knowledge/semantics/formationsV3/definitions.js` | 7 | FD-01..FD-06 source-bound, FD-P58 unsourced peer |
| Legacy P3 runtime | `interpretationV3/p3Runtime.js` ([D1 P3 runtime](../INTERPRETATION_D1_P3_RUNTIME.md)) | 8 records | Every positive forced to UNRESOLVED; zero interpretation grants |
| D-2 contract | [D2_FORMATION_AUTHORITY_CONTRACT](../../planning/D2_FORMATION_AUTHORITY_CONTRACT.md), `domainContracts/d2FormationAuthority.js` | 1 | `RECOMMENDED_PENDING_OWNER_ADOPTION`, inert |

What D-2 requires before any formation prose can be public: (1) owner adoption of `D2-FORMATION-AUTHORITY/v1`; (2) a definition identity with a `definitionDigest` (D2-R1); (3) a separately reviewed interpretation unit bound to that digest and released under [Release governance V2](../../tuvi/RELEASE_GOVERNANCE_V2.md); (4) disputed definitions (research CONFLICT, formula CONFLICT, non-null `readingRelation`, open dispute) never positive (D2-R2); (5) qualifier effects (19.5 "chiết giảm") stay `NOT_AUTHORIZED` until a successor qualifier contract (D2-R5); (6) a runtime formula change needs its own reviewed PR (D2-R9). Adoption alone unlocks structural registration, not prose.

## 2. What this branch adds

All additions are inside the existing formation V3 engine; no competing engine, route or API.

| File | Change |
| --- | --- |
| `formationsV3/catalogV1.js` (new) | 9 definitions, 1 convention, `TRUSTED_FORMATION_*` pools (V1 + catalog) |
| `formationsV3/sources.js` | Optional `evidenceHolds` on a definition can only lower evidence below COMPLETE (never raise it); holds are listed as `EVIDENCE_HOLD:*` limitations. `normalizeEvidence` applies them from the evaluator's own pooled definition, so evidence loaded from a hold-free copy cannot bypass them |
| `formationsV3/leaves.js` | New leaves `flank_any` (giáp by a star set), `cluster` (≥ n of an explicit source-bound set in a zone), scoped `marker` syntax (Tuần/Triệt on a named zone). No Tuần/Triệt scope contract exists, so every marker leaf stays `BLOCKED_OPERAND:marker` (`MARKER_LEAF_CONTRACT.active: false`). The zone reader `scopedMarkerFacts` is inert and exported only for fixture tests. `BRIGHTNESS_LEAF_CONTRACT` records that brightness stays `BLOCKED_OPERAND:brightness` while `MDC-P2BR/1` is not adopted for formations |
| `formationsV3/definitions.js` | Validator support for the new leaves; `tu_hoa` may record its seat (still blocked); origin `RESEARCH_ENUMERATED`; builders exported for the catalog |
| `formationsV3/structure.js` (new) | `cachStateOf` (thành cách / phá cách structural labels), `analyzeFormationSet` (geometry-derived mutual exclusion FX-01, FX-02; priority list empty, any priority `NOT_APPLIED`) |
| `backend/test/formationsV3Catalog.test.mjs` (new, registered in `runTests.mjs`) | Covers the catalog, `flank_any`, `cluster`, the gated marker and `scopedMarkerFacts`, `markersKnown`, `structure.js` (FX-01/FX-02, priority `NOT_APPLIED`) and `evidenceHolds`, with a regression test for the hold bypass. **Not run** (owner-directed development mode) |
| `backend/scripts/formationCatalogCohort.mjs` (new) | Read-only cohort oracle that prints the §3 figures as JSON |
| `formationsV3/evaluate.js`, `chartFacts.js` | Evaluator trusts V1 + catalog; `markersKnown` fact (engine cast, or synthetic `markersCast: true`). V1 line positions cited by D-2 (`evaluate.js:99-102`) unchanged |
| `engine/ruleEngine.js` | `zoneIds` exported (reuse, no behaviour change) |

V1 exports and the m5P3 adapter (which reads `FORMATION_DEFINITIONS_V1` only) are unchanged.

## 3. Catalog (new definitions)

All source-bound entries: Tân Biên retypeset, digest pinned in code, every accepted-decision condition accounted for.

| Id | Formation | Locator | Formula (structural) | Evidence state | Blocking operands | 1,152-chart cohort |
| --- | --- | --- | --- | --- | --- | --- |
| FD-P3-06 | Minh Châu Xuất Hải (alias Nguyệt Sinh Thương Hải, by 19.2.12 cross-reference) | 19.2.12+19.2.13+19.5 | Mệnh or Quan Lộc at Tý, Thái Âm tọa thủ; Q-19.5 | CONFLICT (formula) | Q-19.5 sets undefined | DNA 1120 / U 32 |
| FD-P3-18 | Khoa Minh Lộc Ám | 19.2.25+19.5 | Mệnh/Quan Lộc: Khoa tọa + Lộc nhị hợp, or Lộc tọa + Khoa nhị hợp; two readings (Lộc = Lộc Tồn / Hóa Lộc) | INCOMPLETE (NOT_IMPLEMENTED) | Tứ Hóa, Q-19.5 | U 1152 |
| FD-P3-19 | Lộc Mã Giao Trì | phu-giai/42 (sub-bullet of T1 3.30 Thiên Mã, p.42) | Thiên Mã seated, Lộc Tồn in the opposite palace; Mệnh anchor is an encoding scope | INCOMPLETE (held: ANCHOR_NOT_SOURCE_STATED, 3.30 context needs fresh review) | evidence hold | DNA 1142 / U 10 |
| FD-P3-25 | Lộc Phùng Xung Phá | phu-giai/107 | Mệnh: Lộc tọa thủ, Phá Quân xung chiếu; two readings for Lộc | CONFLICT (formula) | Tứ Hóa (Hóa Lộc reading) | DNA 1048 / U 104 |
| FD-P3-27 | Cự Hỏa Kình Dương | phu-giai/90 | Mệnh: Cự tọa, Hỏa + Kình + Đà hội hợp (CONV-HOI-HOP-ZONE), plus undefined "nhiều sao xấu" | COMPLETE | undefined set, convention | DNA 1148 / U 4 |
| FD-P3-28 | Phiếm Thủy Đào Hoa | phu-giai/84 | Mệnh at Hợi/Tý, Tham tọa, Kình or Đà đồng cung | COMPLETE | none | **APPLIES 2** / DNA 1150 |
| FD-P3-33 | Ám Lộc (Minh Lộc Ám Lộc) | phu-giai/108 | bright Mệnh (undefined), Lộc Tồn and Hóa Lộc reciprocal across nhị hợp | INCOMPLETE (NOT_IMPLEMENTED) | undefined set, Tứ Hóa | DNA 970 / U 182 |
| FD-P3-54 | Phủ Tướng Triều Viên | 19.2.5+19.5 | Mệnh/Quan Lộc: bright Phủ tọa + Tướng chiếu, or reverse (CONV-CHIEU-ZONE); Q-19.5 | CONFLICT (recorded against a superseded rule; flagged for re-review) | brightness, convention, Q-19.5 | DNA 868 / U 284 |
| FD-P57 | Không Kiếp Giáp Mệnh | none (PASSAGE_NOT_LOCATED) | Địa Không / Địa Kiếp split flanks (formulaV1 geometry) | unsourced peer | never positive | DNA 1058 / U 94 |

Cohort: 1,152 engine casts (years 1960–2007 × months 1/4/7/10 × hours 1/9/17 × both sexes, day 15), produced by `node backend/scripts/formationCatalogCohort.mjs`. That oracle is a local script run at this branch's head, not a test or CI result. V1 results on the same cohort were unchanged in kind (FD-02 APPLIES 196, FD-06 APPLIES 174). `analyzeFormationSet` found 0 exclusion violations. Geometry checked on the cohort: Thiên Tướng is always 4 branches after Thiên Phủ, Cự Môn 1 after Tham Lang, Kình Dương and Đà La 2 apart.

Convention added (`UNAPPROVED`): `CONV-CHIEU-ZONE` (aspect | opposite) for bare "chiếu". The `opposite` alternative is recorded as unsatisfiable and not source-stated. A `CONV-LOC-MA-SEAT` convention from the first revision was dropped: its `opposite` seat contradicted the source.

## 4. Not encoded

| Group | Count | Why |
| --- | --- | --- |
| Research CONFLICT | 9 (combo_05, 07, 11, 12, 26, 34, 38, 48, 55) | Encoded in catalog V2 as 18 variant definitions (§8), held UNRESOLVED |
| Research UNRESOLVED | 1 (combo_41) | Open review outcome |
| PASSAGE_NOT_LOCATED | 37 (39 minus combo_57, combo_58 encoded as unsourced peers) | Re-checked in catalog V2 (§8.2): 11 entries encoded from repository T1 captures, 26 not encoded |

## 5. Counts

| Measure | Value |
| --- | --- |
| Definitions existing / added / total | 7 / 9 / 16 |
| Source-grounded (source-bound, located, AI_ACCEPTED decision) | 14 / 63 research entries (all 14 AI_ACCEPTED are now encoded: 6 V1 + 8 new) |
| Evidence COMPLETE | 8 (FD-01..06, FD-P3-27, 28) |
| Executable (evaluate on an engine cast without NOT_EVALUABLE) | 16 / 16 |
| Can reach structural APPLIES today (cohort) | 3 (FD-02, FD-06, FD-P3-28) |
| Interpretation-eligible | **0** (D-2 not adopted; no reviewed interpretation unit) |
| Vietnamese drafts | 6, all WITHHELD, NOT_REVIEWED ([interpretation-candidates.withheld.json](interpretation-candidates.withheld.json)) |

## 6. Escalations

Escalations 1 and 3 were revised after a Fable escalation review relayed by the coordinator (2026-11-15); escalation 2 was confirmed.

1. **Phủ Tướng "chiếu" (19.2.5), revised.** Bare "chiếu" is generic in this chapter, which writes "xung chiếu" or "hợp chiếu" when it means them. The "opposite" condition ids in `decisions/phu-tuong-trieu-vien.json` are a vocabulary artefact of `reviews/phu-tuong-trieu-vien/prompt-v1.txt`, which offered only `star_*_opposite` ids. The recorded `formulaComparison: CONFLICT` was made against a superseded `tam_hop_partners` rule. Current formulaV1 uses `aspect` (tam hợp + xung) with host brightness M/V/Đ. Thiên Tướng is always tam hợp to Thiên Phủ, so `opposite` is unsatisfiable. Under `aspect` the partner star is always present, which leaves host brightness (blocked) as the only real gate besides Q-19.5. `CONV-CHIEU-ZONE` stays UNAPPROVED. The decision bytes are not rewritten. **Proposed:** re-review `formulaComparison` against current formulaV1 (`reviewFlags: FORMULA_COMPARISON_REREVIEW_AGAINST_CURRENT_FORMULAV1`). No separate "both converge on Mệnh from the tam phương" variant was added, because no located source for it exists in the repository.
2. **"Lộc" identity** in 19.2.25 and phu-giai/107 (Lộc Tồn or Hóa Lộc): confirmed UNRESOLVED. Both readings are kept with `UNRESOLVED_SOURCE_DISAGREEMENT`, and no winner is chosen.
3. **phu-giai/42, revised.** The span is a sub-bullet of T1 3.30 Thiên Mã, p.42 (`docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt`), not a Phú giải entry. Its subject is Thiên Mã with Lộc Tồn in the palace opposite Mã. The preceding bullet, Chiết Tiễn Mã (Lộc Tồn đồng cung), is a different pattern. The encoding is now Mã seated plus Lộc Tồn opposite, with the Mệnh anchor as a disclosed encoding scope (`ANCHOR_NOT_SOURCE_STATED`). Evidence is held INCOMPLETE until the 3.30 context gets a fresh review. formulaV1 `loc_ma_tan_bien_xung` (`menh_or_opposite` for Thiên Mã) has the same defect; this is noted only, and formulaV1 is not edited.
4. **Cự Hỏa Kình Dương (phu-giai/90)** carries mortality wording (hanging, drowning). The draft keeps it as a traditional warning, never a certain prediction; editorial review must decide safe presentation, because self-harm-adjacent wording in product UI is a safety question beyond OD-INTERP-02.
5. **Formation brightness.** `MDC-P2BR/1` binds star brightness for P2 units; formation definitions are not registered with it. Activating formation brightness needs an explicit contract scope decision, not only adoption of P2BR.
6. **Tứ Hóa operand** stays blocked for formations (`BLOCKED_OPERAND:tu_hoa`), although the chart carries Hóa stars. Unblocking needs the HUA lexical/agreement alternatives decided.

## 7. Proposed shared-file follow-ups (coordinator)

None of these files were edited.

- `docs/tuvi/COMBINATION_SOURCE_MATRIX.md` / `combination-source-matrix.json`: add a column for the V3 definition id (FD-*/FD-P3-*).
- `docs/planning/CURRENT_STATUS.md` F-14 row: formation V3 definitions 7 → 16 (14 source-bound, 2 unsourced peers); public formation prose still 0.
- `docs/planning/d2-d4-d5-contracts.v1.json` `FD` source ref: list `catalogV1.js` beside `definitions.js` when D-2 is next revised.
- Research and review owners: re-review combo_54 `formulaComparison` against current formulaV1 (aspect). Freshly review the T1 3.30 context for combo_19 and correct its research locator label (sub-bullet of 3.30 Thiên Mã, not Phú giải).
- formulaV1 owner (separate reviewed PR, D2-R9): `loc_ma_tan_bien_xung` seats Thiên Mã at `menh_or_opposite`; the `opposite` seat contradicts the source.

## 8. Catalog V2 (`formationsV3/catalogV2.js`)

### 8.1 Conflict variants (task a)

For each of the 9 CONFLICT research entries there are two definitions, `FD-V<nn>A` (REVIEW_A, grok-4.7-high) and `FD-V<nn>B` (REVIEW_B, gpt-5.6-terra-medium). Each one has these properties:

- It is `variant_of` its research entry.
- It carries `attribution` (reviewer, model, review file, verdict).
- Its `decisionConditions` equal that reviewer's condition list exactly.
- It holds `conflictHold.decided: false`.

`evaluate.js` reads the hold from the pooled definition and reports **UNRESOLVED** (`VARIANT_CONFLICT_OPEN:combo_nn`) on every chart, including charts where the geometry matches or fails. The held structural status is disclosed in `variantHold`. Evidence is CONFLICT.

| Group | Formation | How the readings differ |
| --- | --- | --- |
| V05 | Nhật Nguyệt Tịnh Minh | REVIEW_A also lists `avoid_tuan`; the predicate is the same |
| V07 | Cự Nhật Đồng Cung | Same conditions; the runtime verdicts differ (PARTIAL / MATCH) |
| V11 | Thất Sát Triều Đẩu | Same conditions; verdicts CONFLICT / PARTIAL |
| V12 | Tham Vũ Đồng Hành | REVIEW_B adds `branch_suu`; read conjunctively that is Sửu only |
| V26 | Mã Lạc Không Vong | REVIEW_B adds `bright` (undefined) and labels the Tuần/Triệt requirement `avoid_tuan_triet` |
| V34 | Tử Phủ Triều Viên | REVIEW_B adds a palace-level `bright` |
| V38 | Nhật Nguyệt Đồng Lâm | REVIEW_A seats Nhật at Tý and Nguyệt at Hợi; REVIEW_B's ids carry no seats (encoded literally as both in the opposite palace) |
| V48 | Hình Tù Giáp Ấn | REVIEW_A also lists `avoid_tuan`; "Ấn" stays an unresolved identity |
| V55 | Nhật Lệ Trung Thiên | REVIEW_B gates on brightness (blocked) |

Held structural status on a 3,840-chart smoke run (local, uncommitted): never APPLIES, because blocked operands, undefined sets and CONFLICT evidence apply before the hold.

### 8.2 PASSAGE_NOT_LOCATED re-check (task b)

Sources searched: `knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json` (Tân Biên T1, Toàn Thư WS1/WS3/IZ3, W2 and V1 witness captures) and `knowledge-wave-3/formation/FORMATION_ADJUDICATION.json`. No new span file and no external source was added.

| Outcome | Count | Entries |
| --- | --- | --- |
| Encoded as `capture_bound` (T1 excerpt digest pinned, evidence INCOMPLETE) | 11 entries, 12 definitions | FD-C08, C20, C24, C29, C39, C40, C43, C49, C60A, C60B, C61, C63 |
| T1 capture exists but is not encoded (label only, related clause, T1 differs from the catalog name, or fragment) | 11 | combo_02, 22, 30, 31, 37, 42, 44, 47, 53, 56, 62 |
| Only Toàn Thư (Chinese) captures; not encoded without a reviewed reading of the passage | 15 | combo_04, 10, 13, 14, 15, 16, 17, 21, 23, 35, 45, 46, 50, 51, 52 |

`capture_bound` is a new usage. It is pinned to `FORMATION_EVIDENCE_DELTA.json#<combo>.governingPassages[i].excerpt`, and the loader verifies the digest (`CAPTURE_DIGEST_VERIFIED`, or `CAPTURE_DIGEST_MISMATCH`). The evidence state is always INCOMPLETE (`CAPTURE_NOT_REVIEWED`), so no capture can be positive. A short AI research transcription is located evidence, not a reviewed span. No research table, passage table or decision file was changed.

On the 1,152-chart cohort (`node backend/scripts/formationCatalogCohort.mjs`, run locally at this head, not a test) every capture is DOES_NOT_APPLY or UNRESOLVED.

### 8.3 Engine changes

- New leaf `star_on_branch`, for absolute seats such as "Nhật tọa thủ tại Tý".
- New usage `capture_bound`.
- New validator fields `variantOf`, `conflictHold`, `attribution` and `sourceCapture`.
- `conflictHold` is enforced in `evaluate.js` from the pooled definition.
- Formation brightness stays `BLOCKED_OPERAND:brightness`. MDC-P2BR/1 is active for P2 palaces only, and no adopted decision covers formations.

New unrun test: `backend/test/formationsV3CatalogV2.test.mjs`, registered in `runTests.mjs`.

### 8.4 Counts after V2

| Measure | Value |
| --- | --- |
| Definitions | 46 (V1 7, catalog V1 9, catalog V2 30) |
| Research entries with a definition | 14 AI_ACCEPTED + 9 CONFLICT + 11 capture-bound + 2 unsourced peers = 36 / 63 |
| Evidence COMPLETE | 8 (unchanged) |
| Executable | 46 / 46 |
| Can reach structural APPLIES | 3 (unchanged) |
| Interpretation-eligible | **0** |

### 8.5 Proposed shared-file follow-ups

- Research owners: run a tie-break review for each conflict group (package D2P-3). Turn usable captures into reviewed span files plus decisions (D2P-4).
- CURRENT_STATUS F-13/F-14: formation definitions 16 → 46; public formation prose still 0.
