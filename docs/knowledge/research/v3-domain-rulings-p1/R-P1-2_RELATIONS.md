# R-P1-2: Relations between interpretation units

**Date:** 2026-10-25. **Status:** DOMAIN RULING (AI research by Claude, claude-opus-5-5). No production behaviour changes.

**Data:**

| File | Contents |
| --- | --- |
| [relations.json](relations.json) | Derived by `build-relations.mjs`. 170 relations plus 71 cell-level disputes. |
| [relation-rulings.json](relation-rulings.json) | The 8 authored rulings, each with quoted J2 text; every quote is verified by the build. |

**Consumer:** Codex H-P1-5 (generalized Rule E, contract §6.3, §7.1 row 6).

## 1. Vocabulary and effect

The relation types are the contract's: `supports | contradicts | qualifies | variant_of | supersedes`. `type: null` with a status marks a pair that has no relation, or whose relation is not yet ruled.

| `peerEffect` | Effect in the evaluator |
| --- | --- |
| `LIVE_PEER` | Contract §7.1 row 6. Where both units apply (or one is UNRESOLVED), both are CONTESTED and both are shown with the dispute. |
| `SHOWN_TOGETHER` | Both are shown; neither is CONTESTED (`qualifies`, `supports`, `variant_of`). |
| `NONE` | No interaction: disjoint conditions, or encoded as an exclusion. |
| `REPLACES_RIGHT` | `supersedes`. Not used yet. |

**`peerEffect` is normative, not `type`** (contract §6.3, amendment A3). Three rules follow:
- A `COMPATIBLE_NO_RELATION` pair can still be `SHOWN_TOGETHER` (REL-R-02).
- A `qualifies` pair that is encoded as an exclusion has `NONE` (REL-R-07).
- `UNRESOLVED` and `UNVERIFIED_LINT` are `LIVE_PEER` with `type: null`. No relation is ever inferred from valence.

| `status` | Meaning |
| --- | --- |
| `PACKET_RULED` | The research packet ruled it: a mutual-exclusion (MX) or agreement (AG) group, a declared SOURCE_CONFLICT that is not lint-driven, or a claim overlap. AI research, not individually re-verified here. |
| `DOMAIN_OWNER_RULED` | Ruled in relation-rulings.json from the quoted text |
| `UNRESOLVED` | Evidence is insufficient. **LIVE_PEER (fail-closed):** both units are shown CONTESTED and neither is dropped. |
| `UNVERIFIED_LINT` | Declared only because the linter could not prove two opposite-valence units disjoint (SPECS rules LINT-DISPUTE, `counts.lintDrivenDisputes`). **Valence alone is not a contradiction.** It stays LIVE_PEER until ruled, which keeps today's Rule E behaviour (lossless) without asserting a contradiction. |
| `DISJOINT_NO_RELATION` / `COMPATIBLE_NO_RELATION` | They never co-match on the packet grid, or both can hold without conflict |

## 2. Derivation rules (build-relations.mjs)

1. **Mutual-exclusion groups** (REPORT_BOTH_WITH_CONFLICT): every member pair is `contradicts`, PACKET_RULED.
2. **Agreement groups:** every member pair is `supports`, PACKET_RULED, `witnessIndependence: SAME_FAMILY` (one work; never corroboration).
3. **Dissolved groups** (MX-08, …) are history: no relation.
4. **conflictDisputes:**
   - NEVER_ON_GRID gives DISJOINT_NO_RELATION.
   - POSSIBLE and in the lint list gives UNVERIFIED_LINT.
   - POSSIBLE and not lint-driven gives `contradicts` PACKET_RULED, with the disputes the two units share.
5. **Profile-declared disputes** that conflictDisputes does not carry (the DSP-66 set on Thiên Đồng/Mệnh -08) are `contradicts`, PACKET_RULED ("reported both, no winner").
6. **Overlaps:** claim/REFINES gives `qualifies`; DISJOINT gives no relation; provisional-decision refinements are provenance (R-P1-3).
7. **Authored rulings override** a derived relation for the same pair, recording what they supersede.
8. **Lossless check.** Every dispute with `against` in the 161 profile entries is represented. Otherwise the build fails.

## 3. Result

| Status | Count |
| --- | ---: |
| DISJOINT_NO_RELATION | 70 |
| PACKET_RULED | 71 (contradicts 26 · supports 32 · qualifies 13) |
| UNVERIFIED_LINT | 22 |
| DOMAIN_OWNER_RULED | 4 (qualifies 2 · supports 2) |
| COMPATIBLE_NO_RELATION | 2 (REL-R-02, REL-R-06) |
| UNRESOLVED | 1 |

**120 relations are cross-star.** Today's Rule E (same star, same palace only) cannot represent them; contract §6.3 and H-P1-5 can.

## 4. The mandatory Reference Chart 001 cases

| Case | Units | Ruling | Effect on Reference Chart 001 |
| --- | --- | --- | --- |
| Tử Vi + Phá Quân, Phu Thê | -05 (L577 破軍同刑克) · -06 (L591 紫微同宜年長之妻) | **UNRESOLVED** (REL-R-01, R-P2-2): contradicts or qualifies cannot be decided from the text | Both CONTESTED, both shown with CSI-D-027 |
| Vũ Khúc + Thất Sát, Thiên Di | L691 七殺破軍同身心不得靜守 · L700 武曲同動中則吉 | **compatible, no relation type** (REL-R-02, R-P2-4; *corrected from qualifies*, review M8): neither clause names the other as its condition | Shown together (SHOWN_TOGETHER), neither CONTESTED. L691 pair APPLIES; L700 pair APPLIES_UNDER_CONVENTION (B3-ADJ-v1-016, through its tail exclusion) |
| Liêm Trinh + Tham Lang, Phúc Đức | L797 廉貞獨守… · L800 廉貞同福薄 · L800 base 貪狼勞心不安 | L797 vs L800 pair: **disjoint** (REL-R-04; 獨守 source-stated). L800 pair vs base: **qualifies** (REL-R-03); whether both apply is SCOPE-1 (R-P2-1, D-8a), and SHOWN_TOGETHER holds under every reading | L800 廉貞同福薄 APPLIES; the L797 solo reading DOES_NOT_APPLY; the L800 base UNRESOLVED (SCOPE-1); the L797 tail APPLIES_UNDER_CONVENTION (EX-1 entry-level, ATT-04; decisive) and is shown with the L800 units (both unfavourable; no relation ruled) |
| Thiên Phủ, Mệnh, favourable and unfavourable | -12 (L246 奸詐) · v2-01 (L237 好詐) · -14 (L237 喜…中高第) | -12 vs v2-01: **supports**, SAME_FAMILY (REL-R-05). -14 vs v2-01: **compatible, no relation** (REL-R-06): different conditions and domains in adjacent sentences | -12 and v2-01 APPLIES_UNDER_CONVENTION (DSP-59 / DSP-64); -14 UNRESOLVED (brightness). All three shown. |
| Thiên Tướng, Quan Lộc | L750 opening · L751 tail 加羊陀火鈴空劫有貶謫 | **qualifies** as an exception (REL-R-07); encoded as the opening's exclusion (SOURCE_TAIL_EXCLUSION) | The tail applies under convention (ATT-01). The favourable 入廟 clause is EXCLUDED by it, also with decisive ATT-01. The 陷地成敗 clause is UNRESOLVED (D-1); an unfavourable tail does not exclude it. |
| Thiên Đồng + Thiên Lương, Nô Bộc | -04 (L717 助主) · -10 (L724 衛家) | **supports** (REL-R-08). -10 vs -05 and -06 stays UNVERIFIED_LINT (DSP-60) | -04, -10 APPLIES. -05 and -06 DOES_NOT_APPLY, so the lint pair is not live. |

**Distinctions applied:**
- **Genuine contradiction:** MX groups, and the non-lint SOURCE_CONFLICT declarations.
- **A general clause qualified by a co-host clause:** REL-R-03 and REL-R-07.
- **Compatible clauses that can both apply:** REL-R-02 and REL-R-06.
- **School or edition variants:** `variant_of`. None is in this packet, because the tables are school *operands* (SCH.*), not units.
- **Supersession by editorial revision:** the star-library revisions REVISIONS-1/2 of `tu_vi` (identity units). These are R-P1-3 provenance, because they are a unit's own versions, not two units.

## 5. Review queue (R-P1-2-Q): not ruled here

- **The 22 UNVERIFIED_LINT pairs** (relations.json, `status: UNVERIFIED_LINT`). Mostly Thiên Đồng/Mệnh female verses against Canh/Hợi or Tuất readings, Thiên Phủ/Mệnh -03 vs v2-02, Tử Vi/Mệnh -19 vs -10, -21 and -22, and the Nô Bộc tails. Each needs a reading of both clauses. They stay fail-closed.
- **The 71 CSI-D cell disputes** (`cellDisputes`). They concern star×palace cells, not units, and become unit relations only when both cells are encoded (P2/P3). A `proposedHandling` is given per kind:
  - contradiction kinds are *candidates* only;
  - divergence, mismatch and variant kinds are UNRESOLVED by default, never contradicts;
  - textual and structural kinds are evidence notes.
- **Corrections to earlier citations.** CSI-D-066 (Liêm–**Phủ** in Phúc Đức) and CSI-D-061 (Dương–Cự in Điền Trạch) do not concern Reference Chart 001's pairs. REFERENCE_CHART_001 §4 had cited them; the P2 specification corrects this. CSI-D-032 concerns a Thiên Cơ pair clause, not the solo reading in Tử Tức.

## 6. For Codex (H-P1-5)

- Read relations.json. Peers are related units whose anchors share a function palace (contract §6.3); `peerEffect` is normative.
- Treat UNRESOLVED and UNVERIFIED_LINT as LIVE_PEER and expose `relationStatus` in `peers[]`, so the UI and review can show "chưa phân định quan hệ".
- Never derive a relation from valence, wording or polarity labels.
- Units prefixed `P2:` are proposed and are defined in the P2 specification. Ignore them until those units exist.
