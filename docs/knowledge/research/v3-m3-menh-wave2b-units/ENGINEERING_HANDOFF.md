# Engineering handoff (Codex P): menh:liem_trinh and menh:that_sat units

Research input for H-P2-1 (predicates), H-P2-3 (encoding STAR_PLACEMENT units), H-P1-3 (migration) and H-P2-4 (fixtures); see [INTERPRETATION_V3_CODEX_HANDOFF](../../../engineering/INTERPRETATION_V3_CODEX_HANDOFF.md) and [M3_P2_INTEGRATION_HANDOFF](../../../engineering/M3_P2_INTEGRATION_HANDOFF.md).
- Nothing here is encoded, executable or released. Every unit is `publication: WITHHELD`; `encodeStatus` is a proposal.
- AI domain research (Claude, claude-opus-5-5), not an owner decision.
- The generated `wave2b-units.json` and its verification are produced by the build in [SONNET_BUILD_SPEC.md](SONNET_BUILD_SPEC.md); consume them only after that build's validator passes.

## 1. What to consume

`wave2b-units.json` → `units[]` (62 units). The layout is the wave 1b layout ([wave 1b handoff §1](../v3-m3-menh-wave1b-units/ENGINEERING_HANDOFF.md#1-what-to-consume)), which follows the raw unit layout of `v3-p2-ref001-star-specs/star-specs.json` read by `p2Encoding.js` `compile()`. Unit ids are `M3:menh:<star>:<nn>[a-c]`, stable and source-bound (J2 line + clause hash).

Fields added in this wave (`compile()` ignores them):

| Field | Meaning |
| --- | --- |
| `seatWord` | The grade word that labels the seat in a table row or seat-labelled prose (和平, 入廟, 陷地, 利益, 旺地, 陷宮). The seat-label precedent still applies: it is not a leaf. |
| `nodes[].sourceWord` | For a brightness leaf: the J2 word (入廟, 廟旺, 陷地, 落陷). Letters in `grades` are only the evaluator vocabulary. |
| `alternatives[]` `SCH.BRIGHTNESS/SEAT_LABEL_SOURCE_BOUND` | The D-1 alternative, generated with source-bound semantics (§4). Replaces wave 1's `SEAT_LABEL_OWN_TABLE` projection (OD-D1-D6 R17). |
| `alternatives[]` `SCH.BRIGHTNESS/GRADE_AS_CONDITION_SOURCE_BOUND` | The seat word read as a condition of the host's own J2 table; generated for every unit with `seatWord`. |
| `alternatives[]` `EX-4/WHICH_ENTRY_<ENTRY>` | For MIGRATION_PENDING units: the existing SPECS candidate's exclusion (Thiên Phủ or Tử Vi entry). |
| `tuHoaDependent` | The unit's condition or exclusion names a Tứ Hóa star id. Its witnesses carry `tuHoaProfileResults` and `tuHoaAgreement`. |
| `witnesses[].tuHoaProfileResults` | The core result (MATCH / NO_MATCH / UNRESOLVED as DOES_NOT_APPLY / … ) under each registered complete D-3 profile, each profile's full row for the chart's stem, no slot mixing. |
| `witnesses[].leafStatus` | The status of each top-level determinate leaf on that chart (evidence for the role). |
| `existingEncoding.whichEntry`, `alsoRef001Unit` | The entry whose counter-clauses the SPECS exclusion uses; whether the candidate is also a Ref001 star-specs unit. |

## 2. What `compile()` needs before these units can be staged

1. **Registries.** Load `conventions.local.json` next to the P1 `conventions.json` and P2 `p2-conventions.json`: six packet-local conventions, all D-8 (M3W2B-EX-DOMAIN, M3W2B-ATT-CONT, M3W2B-IDLE-DEF, M3W2B-ABBREV-QU, M3W2B-STEM-BRANCH-LIST, M3W2B-SEAT-VARIANT). Without it `compile()` fails with `UNKNOWN_CONVENTION`. No unit that depends on D-1, D-3, D-8 or D-8a is READY.
2. **Pins.** As wave 1b: the per-cell corpus needs its own pin set and packetRef (M3 task 3); the J2 source descriptor is unchanged.
3. **Placeholder operands.** Tree placeholders use `operand: formation` (`nodes[].unresolvedReason`: PREDICATE_UNSUPPORTED, CONVENTION_OPEN, READING_OPEN, FORMATION_UNDEFINED; RU.MARKER maps to FORMATION_UNDEFINED). The generated D-1 alternatives use `operand: brightness` for an open grade cell; the evaluator accepts it (the reference build evaluated every alternative without an INVALID_LEAF).
4. **Tree limits.** Every tree and alternative is within 64 nodes, depth 8, 8 children (checked by the builder).

## 3. Migrations (do not encode twice)

| Unit | J2 | Existing | Action |
| --- | --- | --- | --- |
| `liem_trinh:22` | 224 | `CSI-v1-thien_phu-menh-11` (SPECS SOURCE_DISPUTED; also a Ref001 star-specs unit; migration-register D-8) | Migrate (H-P1-3) and add the menh:liem_trinh anchor. Keep both exclusion forms: this unit's Liêm Trinh-entry EX-4 (J2:228 male, J2:232 female) and the SPECS Thiên Phủ-entry exclusion (EX-4/WHICH_ENTRY_THIEN_PHU). Keep the cross-entry live peer J2:237 (MX-05). |
| `that_sat:15` | 355 | `CSI-v1-tu_vi-menh-24` (SPECS ELIGIBLE_CONTEXTUAL_CANDIDATE; migration-register D-8) | Migrate and add the menh:that_sat anchor. Keep both exclusion forms (EX-4/WHICH_ENTRY_TU_VI) and the live peers that_sat:07b and Tử Vi J2:139. |

Both have `encodeStatusIfNew` READY_PENDING_DECISION. Which entry governs a pair stated in two entries is D-8.

Cross-check: the existing-content reconciliation (branch `claude/m3-menh-wave2-existing-reconciliation` @4f0260bf, `v3-m3-menh-wave2-existing-reconciliation/migration-inventory.json`, `crossCellAnchors`, DUP-3) reserves exactly these two identities for these cells (`RESERVE_FOR_WAVE2`: J2:224 → M3B1-liem_trinh-22, J2:355 → M3B1-that_sat-15). No other line of either entry (J2:218-235, 348-365) is an existing primary locator.

## 4. Brightness (D-1): source-bound generation, for the runtime owner

The two hosts' J2 tables are recorded in `SEAT_LABELS` (raw words, 閑 overlay from J2:58) and equal profile `w2-iztro-juan2` v1 (content `f5bfb1c5…99555`) for these stars; the builder checks the equality. The generation rule (exact code in SONNET_BUILD_SPEC §3.2) matches the proposed source-bound evaluator in `backend/src/knowledge/semantics/sourceBrightness/` (OD-D1-D6 §4, not adopted):
- a word maps to the printed labels it names inside J2 only (`WORD_LABELS`; INF-W2-FOLD-01 folds); 不入廟 is "any documented label except 入廟";
- a word outside the vocabulary (落陷) → UNRESOLVED (`WORD_NOT_IN_PROFILE_VOCABULARY`);
- a word with no seat in the host's own table (陷 for Thất Sát) → UNRESOLVED (`WORD_HAS_NO_SEAT_IN_OWN_TABLE`, R13), never NO_MATCH;
- a 閑 seat is decided only if the word gives the same answer for the printed grade, 陷 and 閑 (R12); otherwise UNRESOLVED (`OVERLAY_PENDING_QBR01A`).

When OD-D1-D6 is adopted and the evaluator is wired, the units' brightness leaves (with `sourceWord`) and the `seatWord` rows can be evaluated by it directly; the generated alternatives then become the expected behaviour to test against. Until then they are school alternatives, recorded on every witness and never counted as decisive conventions.

## 5. Tứ Hóa (D-3)

Hóa operands are Tứ Hóa star ids (`hoa_loc`, `hoa_quyen`, `hoa_khoa`, `hoa_ky`) inside structural leaves; `transformedDependency` must evaluate them UNRESOLVED (TU_HOA_BINDING_UNRESOLVED). For an L-10 implementation, `witnesses[].tuHoaProfileResults` gives the expected core per registered profile (`backend/src/knowledge/tuHoa/profiles.v1.json`): substitute each Hóa id by that profile's carrier for the chart's stem (`tuHoaCarrier`), all four slots from the same profile, and evaluate the tree with no guard. Four witnesses disagree across profiles (Canh, Nhâm). Notable fixed carriers (every profile): Liêm Trinh is Hóa Lộc for Giáp and Hóa Kỵ for Bính births.

## 6. Missing predicates (H-P2-1) and open readings

| Need | Units | Definition question | Chart data |
| --- | --- | --- | --- |
| `birth_year_branch` | liem_trinh:12 (未申生人), that_sat:07b (午戌生人) | None: the year branch is the lunar year branch | `chart.lunar.chiName` (`observed.yearBranch`) |
| `body_palace` | liem_trinh:27 (身命值廉貞) | Thân and Mệnh both, or Thân holding the host | `palaces[].isThan` (`observed.thanPalace`, `thanBranch`) |
| Open readings (placeholders, never filled from a roster) | 四墓 (liem_trinh:10a/10b); 吉, 吉星, 諸吉, 惡殺, 兇曜; 落閑宮 for 廉貞; 無殺破; 生鄉; 刑囚; 殺強無製伏; 科祿; 空亡 (RU.MARKER) | Research (RU.*) | — |

Fixtures for the predicates: liem_trinh:12 POSITIVE is a Kỷ Mùi-year chart with Mệnh at Mùi (`observed.yearBranch` Mùi); that_sat:07b has POSITIVE (Quý stem arm) and CONTESTED (Nhâm at Hợi) charts; the pool holds Ngọ/Tuất-year charts for the branch arm.

## 7. Conventions and alternatives

471 alternatives. Uses: DSP-11 104, DSP-64 95, DSP-59 85, SCH.BRIGHTNESS 34 (generated; each carries `sourceBoundReasons` for the seat-label form), EX-2 32, DSP-58 26, EX-4 15 (two WHICH_ENTRY), DSP-12 13, SCOPE-1 12, M3W2B-IDLE-DEF 12, M3W2B-ATT-CONT 10, B3-ADJ-v1-016 8, M3W2B-ABBREV-QU 8, M3W2B-EX-DOMAIN 6 (PLACEHOLDER_ARM_SHOWN_TOGETHER), RU.READING_OPEN 4, M3W2B-SEAT-VARIANT 3, EX-1 2, DSP-65 1, M3W2B-STEM-BRANCH-LIST 1. NEUTRALIZE is side-aware (wave 1b). `notComputable`: SCH.BRIGHTNESS (profile not approved), SCH.BRIGHTNESS/GRADE_AS_CONDITION for other profiles (T1), SCH.TU_HOA, SCOPE-1/DIRECTIONAL, EX-1/PAIR_LEVEL and ENTRY_LEVEL, M3W2B-EX-DOMAIN/LITERAL_EX4. (The exhaustive reading of the J2:56-60 list is now generated as M3W2B-IDLE-DEF/LIST_EXHAUSTIVE.)

Exclusion arms (M3W2B-EX-DOMAIN; per-unit `exclusionRule`):
- Liêm Trinh table rows 16, 18, 19, 20, 22, 23: J2:228 (male, 落閑宮 + 貪破羊火忌 quorum) and J2:232 (female, 貪破曲 quorum + 陀火). Row 17 (FORTUNE): J2:229 26a (male). Verse 24: EX-1 J2:228. Verse 27: EX-1 J2:232.
- Prose sentence catalogs (EX-1): liem_trinh:10a (10b), that_sat:07a (07b), 08a (08b), 09a (09b); each arm is recorded and not included (domain or stem), but the units depend on the ruling (D-8).
- Thất Sát table rows 10-15: J2:349 落空亡 (RU.MARKER; PLACEHOLDER_ARM_SHOWN_TOGETHER recorded), 08b (羊陀火鈴 + 陷地), 09b (female, 陷地 + 羊火), J2:362 (female); row 11 also J2:358 17a (male). Verses 16a/16b: no arm (J2:358/359 share no domain).

## 8. Rule E relations

`relations[]`: 94 entries, `{left, right? | external?, type, relationStatus, peerEffect, basis}`.
- **LIVE_PEER (15, unruled, fail-closed per A3):** liem_trinh:24–02, 24–06, 15b–02, 14a–28, 14b–28, 14c–28, 10b–23, 10b–that_sat:13; that_sat:03a–02, 15–07b, 10–07b, 14–07b; external: liem_trinh:22 with Thiên Phủ J2:237, that_sat:11 with Vũ Khúc J2:183, that_sat:15 with Tử Vi J2:139.
- External peers carry their J2 line, clause and clause hash; a live external peer carries `external.condition` (a literal reading for liveness only). Wave 1 lines are referenced this way (J2:370 pha_quan:13/14, J2:367 pha_quan:08, J2:185 vu_khuc:09, J2:183 vu_khuc:06b, J2:314 thien_tuong:06, J2:312 thien_tuong:04c), never duplicated.
- ENCODED_AS_EXCLUSION (40, peerEffect NONE) are generated from `exclusionRule.included`.

## 9. Witness fixtures (ENGINE_CAST)

283 witnesses: 71 POSITIVE, 169 NEGATIVE, 36 UNRESOLVED, 4 CONTESTED, 3 EXCLUDED. Every unit has ≥1 POSITIVE (every stated determinate operand holds) and ≥2 NEGATIVE (a varied operand with the host in Mệnh where the unit has one; the host in the Mệnh zone but not in Mệnh; the host absent). Calendar certainty is COMPUTED for every one. Each records `cast {day, month, year, hour, gender}` (1 male, -1 female), `requiredFacts`, `observed`, `expected`, `decisive`, `alternativeResults`, `leafStatus` and, for Hóa units, `tuHoaProfileResults`. They are **not independent goldens** (F-01).

POSITIVE, CONTESTED and EXCLUDED fixtures (selection; the full set is in the JSON):

| Unit | Witness | Birth input (d/m/y h, sex) | Mệnh | Stem | Expected {decisive} |
| --- | --- | --- | --- | --- | --- |
| `liem_trinh:02` | positive | 20/4/2010 15h, F | Thân: liem_trinh | Canh | APPLIES |
| `liem_trinh:05` | positive | 20/8/1999 1h, M | Mùi: liem_trinh+that_sat | Kỷ | APPLIES |
| `liem_trinh:08a` | positive | 12/9/1964 14h, M | Dần: liem_trinh | Giáp | APPLIES |
| `liem_trinh:09` | positive | 12/2/1966 3h, M | Tí: liem_trinh+thien_tuong | Bính | APPLIES |
| `liem_trinh:11a` | positive | 6/7/1966 13h, F | Hợi: liem_trinh+tham_lang | Bính | APPLIES_UNDER_CONVENTION {DSP-12} |
| `liem_trinh:12` | positive | 28/12/1979 10h, F | Mùi: liem_trinh+that_sat | Kỷ | UNRESOLVED |
| `liem_trinh:16` | positive | 24/10/1987 8h, F | Ngọ: liem_trinh+thien_tuong | Đinh | APPLIES_UNDER_CONVENTION {DSP-58} |
| `liem_trinh:16` | excluded | 26/2/2024 15h, F | Ngọ: liem_trinh+thien_tuong | Giáp | EXCLUDED {DSP-12, DSP-59, DSP-64, EX-2, EX-4} |
| `liem_trinh:22` | positive | 1/10/1990 22h, F | Tuất: liem_trinh+thien_phu | Canh | APPLIES_UNDER_CONVENTION {DSP-58, EX-4} |
| `liem_trinh:22` | contested | 21/7/2014 5h, F | Thìn: liem_trinh+thien_phu | Giáp | CONTESTED {DSP-58, EX-4} |
| `liem_trinh:28` | positive | 6/2/1983 0h, F | Sửu: liem_trinh+that_sat | Nhâm | CONTESTED {DSP-12, DSP-59, DSP-64} |
| `that_sat:07a` | positive | 7/3/1997 4h, F | Tí: that_sat | Đinh | APPLIES |
| `that_sat:07b` | contested | 23/11/2022 23h, F | Hợi: that_sat+tu_vi | Nhâm | CONTESTED {M3W2B-STEM-BRANCH-LIST} |
| `that_sat:08a` | positive | 25/4/1970 23h, M | Thìn: that_sat | Canh | APPLIES |
| `that_sat:15` | positive | 11/8/1998 16h, F | Hợi: that_sat+tu_vi | Mậu | UNRESOLVED {EX-4} |
| `that_sat:16a` | positive | 20/11/1974 5h, M | Thân: that_sat | Giáp | APPLIES |
| `that_sat:18` | positive | 18/9/1982 9h, M | Thìn: that_sat | Nhâm | APPLIES_UNDER_CONVENTION {DSP-59, M3W2B-IDLE-DEF} |

## 10. Not done here

- No backend, script, frontend or CI change; no predicate implementation; no release, reviewer registration, approval or authorisation record.
- The mechanical build is committed (build-units.mjs, wave2b-units.json, tools/, witness-verification.json, validator and tests); after the review fixes it reports 0 failures and 0 D-3 per-profile mismatches.
