# Engineering handoff: M3 Mệnh wave 2a (Thiên Cơ, Thiên Lương)

For Codex B (P2 encoder / runtime owner). Research only: nothing here authorizes activation, a release, or an owner decision. Read with [README.md](README.md) and [SOURCE_EVIDENCE.md](SOURCE_EVIDENCE.md). The generated `wave2a-units.json` does not exist yet; it is produced by the builder specified in [SONNET_BUILD_SPEC.md](SONNET_BUILD_SPEC.md). Until that builder, its `--check`, the validator and witness verification pass in CI, treat this packet as `UNKNOWN / INCOMPLETE`.

## 1. What to load

| Input | Use |
| --- | --- |
| `wave2a-units.json` (generated) | 44 units in the wave 1b field layout (`star-specs.json` unit layout plus the wave 1b extras) |
| Convention registries | `v3-domain-rulings-p1/conventions.json`, `v3-p2-ref001-star-specs/p2-conventions.json`, `v3-m3-menh-wave1a-units/m3w1a-conventions.json` (ATT-CONT only), and this packet's `conventions.local.json`. Refuse any id found in none. |
| `witness-inputs.json` | 194 ENGINE_CAST fixtures; use them as regression inputs, not as goldens (F-01) |

Extra unit fields beyond wave 1b: `hoaStatement` (a Tứ Hóa verdict checked against the D-3 profiles), `hoaLeaves` (prose note), `variantEvidence` (S90 scan row), `entailedArms` (counter-clauses kept as LIVE_PEER, M3W2A-EX-DOMAIN clause c), `existingEncoding.entryStar`. Node records may carry `clauseWord` (the clause's own brightness word, from `_w`).

## 2. Encodings

- **Trees** use only the wave 1b op set (`and, or, not, star_present, same_palace, opposite, branch, tam_hop, tam_phuong_tu_chinh, host_stars, birth_stem, native_sex, tu_hoa, brightness, unresolved`). Limits 64 nodes / depth 8 / 8 children hold for every tree and every alternative.
- **Brightness leaves** are `{op:'brightness', target:'menh', star, grades:[letters]}`. The letters are the wave 1 authoring code; the clause word is in `nodes[].clauseWord` (入廟, 陷地). Under the proposed D-1 (OD-D1-D6, not adopted) a J2 leaf is evaluated with `w2-iztro-juan2` v1 through `evaluateSourceBoundCondition` using the **word**, never the letters against the runtime table. Today every brightness leaf stays `UNRESOLVED` (BRIGHTNESS_UNAPPROVED).
- **閑宮** is an SCH.BRIGHTNESS placeholder (`unresolved` operand `brightness`, `clauseWord: 閑`); the source-bound evaluator also returns `UNRESOLVED` (`WORD_PENDING_QBR01A`). Its school alternative `IDLE_SEAT_J2_59` (Thiên Cơ: Tị; Thiên Lương: Tị, Dậu) is recorded, not adopted.
- **Seat-label alternative** (`SCH.BRIGHTNESS / SEAT_LABEL_OWN_TABLE`) is generated with source-bound semantics by `seatLabelLeaf` in units.src.mjs. It is a research projection; it differs from the frozen wave 1 projections (it never turns a no-referent, UNKNOWN, CONTESTED or 閑-pending seat into NO_MATCH). Do not wire it as D-1. For Thiên Lương a second projection `SEAT_LABEL_OWN_TABLE×M3W2A-341-READING/SEAT_LIST` grades 申 陷 only (the profile's value); which applies is HWF-10.
- **天梁 申** is CONTESTED in this packet (J2:338 陷 / J2:341 入廟, B4D03). The bound profile prints 陷 only. If D-1 is adopted before HWF-10 is answered, the profile cell needs a reviewed decision (CONTESTED or not); this packet cannot make it.
- **Tứ Hóa.** `tu_hoa(menh, thien_co, hoa_ky)` (thien_co:15 and the J2:156 arms) is evaluated by the resolver across every registered table (TU_HOA_ALL_TABLES_AGREE at Mậu). Tứ Hóa star ids inside lists (`hoa_ky`, `hoa_khoa`, `hoa_quyen`, `hoa_loc`) stay under the transformed-operand guard (`UNRESOLVED`). Witnesses record `tuHoaProfiles`: per D-3 complete profile, each used slot's carrier, its branch, and whether it is in Mệnh / the zone. Never mix slots across profiles; never pick a profile per clause (OD-D3 L-10/L-11).

## 3. Conventions that need a ruling

| Id | Where | Decision |
| --- | --- | --- |
| M3W2A-EX-DOMAIN (incl. clause c) | every table row and verse block with arms; LIVE_PEERs thien_co:08–04, 09–17, thien_luong:17a–17b | D-8 |
| M3W2A-WITNESS-VARIANT | thien_co:07, :09 (Nhâm) | D-8 / a print collation |
| M3W2A-TWO-SEAT | thien_luong:13 (Thân) | D-8; DSP-40; B4D03 |
| M3W2A-341-READING | thien_luong:15 | D-8; HWF-10 |
| ATT-CONT (wave 1a) | thien_co:02b, :14b, :16b; thien_luong:17c | D-8 |
| SCOPE-1 | generic clauses | D-8a |
| SCH.BRIGHTNESS / SCH.TU_HOA | grade and Hóa leaves | D-1 / D-3 |

The builder enforces that a unit depending on any of these is never `READY`, including through a relation: a LIVE_PEER that carries `convention` (M3W2A-EX-DOMAIN clause c) makes both of its units depend on D-8 (review H1; thien_co:17 is therefore READY_PENDING_DECISION). The one READY unit (thien_luong:06b) has only SOURCE_STATED nodes and no convention-created peer; the validator enforces that invariant. M3W1B-ROW-SEAT (wave 1b registry, D-8) now also applies to thien_co:13 and thien_luong:12, and every unit with a Thiên Lương brightness leaf carries D-8 (M3W2A-341-READING) / HWF-10.

## 4. Migration (do not encode twice)

| Unit | Existing candidate | Action |
| --- | --- | --- |
| `M3:menh:thien_luong:13` (J2:338) | `CSI-v2-thien_dong-menh-24` (starId thien_dong, sourceEntry thien_luong; H-P1-3 MIGRATED_UNRESOLVED; reserved for this cell in the wave 2 reconciliation inventory `crossCellAnchors`) | Keep one identity. Add the `menh:thien_luong` anchor. The SPECS tree equals this unit's `M3W2A-TWO-SEAT/INTERSECTION` alternative; its exclusion (Thiên Đồng entry J2:208/J2:211) is the `EX-4/WHICH_ENTRY_THIEN_DONG` alternative here. Which entry governs is D-8. `encodeStatusIfNew` = READY_PENDING_DECISION. |

No other J2 line of the two cells is a primary locator in SPECS or star-specs.

## 5. Relations

7 LIVE_PEER (all `relationStatus: UNRESOLVED`, fail-closed → CONTESTED when the other side is live; the first, second and fourth carry `convention: M3W2A-EX-DOMAIN`, and each of their units has a computed `M3W2A-EX-DOMAIN/ENTAILED_AS_ARM` alternative with `dropsRelations`, side `exclusion` on the entailed unit and side `relation` on its peer; an evaluator must drop those peers when computing that alternative): thien_co:08–thien_co:04; thien_co:09–thien_co:17; thien_co:03c–thien_co:04; thien_luong:17a–thien_luong:17b; thien_co:11–thien_luong:17b (cross-cell, both in this packet); thien_co:08–J2:295 丁戊生人有成敗; thien_co:04–J2:295 乙辛己丙生人財官格. The two J2:295 peers carry their literal row condition for liveness; wave 1b holds the same pair from the Cự Môn side (`M3:menh:cu_mon:11/12`): when both packets are encoded, the peer must be one relation, not two.

## 6. Unreachable and masked conditions

- thien_co:14a/14b: DSP-59 ALL_MEMBERS inadmissible (Thái Dương never in Thiên Cơ's zone).
- thien_luong:15: 機日 in one palace inadmissible.
- thien_luong:17b: a zone reading of 破軍 inadmissible (never in the zone); the FDEF seat leaf (Thìn/Tuất) is the exact structural equivalent of 破軍卯酉.
- thien_luong:05b / 07c: never APPLIES under the J2 table (no unconditional 陷 seat; Thân CONTESTED).
- thien_co:09 on female charts: the J2:159 live peer is masked by the open J2:147 female arm (UNRESOLVED, not CONTESTED).

## 7. Predicates

None is needed by a condition (no NEEDS_PREDICATE unit). Open readings are RU placeholders: 遇之 (03b), 沖合財帛 (06; OTHER_PALACE Tài Bạch), 吉星 (16a), 守照 (16b), 同行 beyond the palace (thien_luong:03), 耗殺 (06a), 殺 (07c), 機日文昌左右同 (15), 破軍卯酉 (17b), 得此 (17c). A future `star_at_branch` predicate would let 17b drop FDEF; it changes no result.

## 8. Note on CONTESTED seat cells

OD-D1-D6 (line 73) proposes that a `CONTESTED` profile cell gives a `CONTESTED` leaf. This packet's tree evaluator is three-valued, so it emits `UNRESOLVED` for the CONTESTED Thiên Lương Thân cell. Neither form ever collapses to `NO_MATCH`. If D-1 is adopted with that rule, Codex must apply the OD outcome (`CONTESTED`) when encoding. No packet result changes.
