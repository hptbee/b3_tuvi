# R-P2-1 … R-P2-4: rulings that P2 (individual star interpretation) depends on

**Date:** 2026-10-25. **Status:** AI domain research by Claude (claude-opus-5-5), V3 domain owner.
- **R-P2-1** is **escalated** (convention SCOPE-1, owner decision D-8a).
- **R-P2-2** is **escalated** (UNRESOLVED, fail-closed).
- **R-P2-3** and **R-P2-4** are ruled.

None of these is a human, expert or product-owner decision. An independent AI review session (2026-10-25) found defects in the first draft of R-P2-1 and R-P2-4. This version corrects them (§5).

**Source:** J2 (`docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt`, the W2 iztro transcription of 紫微斗數全書 juan 2). It is a single witness family (audit A-40). Line numbers are J2 lines. Every quoted phrase is a literal substring of its cited line.

**Evidence class.** Results marked **engine** come from [ref001-decisiveness.json](ref001-decisiveness.json): the resolver's per-entry path over all 242 SPECS candidates, with no mismatch against the resolver for the 161 profile entries. Results marked **hand** are derived by the domain owner from the J2 line and the chart, for P2 units that are not SPECS candidates. Neither class is a human or expert check.

## R-P2-1: base clause vs co-host variant (ESCALATED: SCOPE-1, D-8a)

**Question.** A main star's entry gives a generic opening, then `X同…` variants for co-hosting main stars. On a chart where the star co-hosts with X and the entry lists a variant for X, does the generic opening still apply?

**Scope** (review M5):
- Main stars only.
- The variant must be in the host star's **own** entry.
- Variants for minor stars (左右, 昌曲, 羊陀 …) and end-of-entry tails are not SCOPE-1; they are EX-1 / CO-1.
- A co-host with **no** listed variant (e.g. Tử Vi with Thất Sát in Phu Thê: L577 lists 天府同, 天相同, 破軍同 and 貪狼同, but no 七殺同) is also a SCOPE-1 case (review 2, MED-1): REPLACE gives DOES_NOT_APPLY (the solo gate), while ADD and DIRECTIONAL give APPLIES (no variant withholds the opening). It is handled like a listed variant: encoded units keep their result and report SCOPE-1; new units are UNRESOLVED.

### Three recorded readings

| Reading | Semantics | Recorded in | Rewrite |
| --- | --- | --- | --- |
| **REPLACE** | The opening is solo-scoped; the variant governs the pair | SPECS practice (rules EX-3 (CO-1), R-GRADE): `host_stars` exact + implied branch | current SPECS form |
| **DIRECTIONAL** | Only an **opposite-direction** variant withholds the opening; a same-direction one co-applies. Undefined when either side is MIXED or NEUTRAL. | AI board B3-ADJ-v1-003 (9B), encoded for claim #9 (Thiên Lương/Nô Bộc) only | hand only |
| **ADD** | The opening and the variant both apply | B3-ADJ-v1-003 alternatives; [CLAIMS_09_12_13_14](../../../engineering/quality/adjudication/CLAIMS_09_12_13_14.md) | `SOLO_GATE_REMOVE` (removes the solo gate and its implied branch together) |

The existing encodings already disagree: the contextual entries use REPLACE; the Thiên Lương/Nô Bộc claim (#9) uses DIRECTIONAL (B3-ADJ-v1-003 9B, its one encoded co-host exclusion); the other 12 host claims encode the host gate only, with co-host branches `preserved_not_evaluated`, which behaves as ADD on a co-hosted chart (review 2, MED-4). That disagreement is the reason this is escalated, not ruled.

### Evidence (quoted), both directions

| Points to | Lines | What it shows | Weight |
| --- | --- | --- | --- |
| REPLACE | L577 紫微晚聘諧老性剛，天府同諧老 | The variant restates the opening's outcome (諧老). That would be redundant if the opening already covered the pair. | moderate; classical prose often repeats |
| REPLACE | L665 紫微災少，天府同亦少; L590 七殺早克，武曲同亦克 | The variant restates the **opening** with 亦 ("also"), which is needed only if the opening does not already cover the pair | moderate |
| neither | L554 破軍同亦有三人 | 亦 echoes the count of an earlier **variant** (天府同三人; the variant just before it is 天相同三四人), not the opening (紫微有倚靠年長之兄 gives no count). *Correction: the first draft cited it for REPLACE.* | none |
| neither | L582 巨門同加四殺亦克 | 亦 restates the **tail** (加四殺欠和生離), not the opening. *Correction, as above.* | none |
| both | L797 廉貞獨守忙中生福; L696 貪狼獨守在外勞碌; L678 文昌獨守災少; L727 文昌入廟獨守得力助主 | Solo scope is written out where it is meant. Read one way, unmarked openings are therefore **not** solo (ADD). Read the other way, the author marks solo only where it matters (REPLACE). | cuts both ways |
| DIRECTIONAL | B3-ADJ-v1-003 (9B, PROVISIONAL, LOW-MEDIUM) | An AI board reading for one claim. It is not a source statement. | convention only |

**Verdict:** the text does not decide between the readings. SCOPE-1 is a PROJECT_CONVENTION with no single chosen form ([conventions.json](conventions.json) `SCOPE-1`), escalated as **D-8a** ([OWNER_DECISION_OPTIONS](OWNER_DECISION_OPTIONS.md)). Until D-8a:
- the **encoded** units keep their current form and report SCOPE-1 as decisive wherever another reading gives another result (contract §7.2: any result, DOES_NOT_APPLY included);
- **new** P2 units whose result differs between readings are **UNRESOLVED** (fail-closed), with the per-reading results listed;
- migration resolves nothing ([R-P1-3](R-P1-3_MIGRATION_DECISIONS.md) M-D8, M-D16).

**Tagging.** [build.mjs](build.mjs) (structural pass) tags SCOPE-1 on every `host_stars` exact one-star gate and its implied-branch sibling: 44 nodes.

### Reference Chart 001: every co-hosted opening, per reading

| Unit | Opening (L) | Listed variant for the actual co-host | Direction | REPLACE | DIRECTIONAL | ADD | Result until D-8a | Class |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `CSI-v1-tu_vi-phu_the-01` | L577 紫微晚聘諧老性剛 (FAV) | 破軍同刑克 (UNFAV) | opposite | DNA | DNA | APPLIES | **DOES_NOT_APPLY**, decisive SCOPE-1 (encoded REPLACE) | engine (REPLACE, ADD); hand (DIRECTIONAL) |
| `P2:pha_quan:phu_the:1` | L591 破軍男女俱克別聚主生離 (UNFAV) | 紫微同宜年長之妻 (MIXED) | undefined | DNA | UNRESOLVED | APPLIES | **UNRESOLVED** (SCOPE-1) | hand |
| `CSI-v2-thien_dong-no_boc-01` | L717 天同得力旺相 (FAV) | 天梁同助主 (FAV) | same | DNA | APPLIES | APPLIES | **DOES_NOT_APPLY**, decisive SCOPE-1 (encoded REPLACE) | engine (REPLACE, ADD); hand (DIRECTIONAL) |
| `interp-quanshu-no-boc-thien-luong-host` | L724 天梁奴多旺主 (FAV) | 天同同有衛家之奴 (FAV) | same | DNA | APPLIES | APPLIES | **APPLIES_UNDER_CONVENTION**, decisive SCOPE-1 (encoded DIRECTIONAL, B3-ADJ-v1-003) | hand |
| `P2:vu_khuc:thien_di:1` | L691 武曲鬧忙中進少不宜靜守 (MIXED) | 七殺破軍同身心不得靜守 (UNFAV) | undefined | DNA | UNRESOLVED | APPLIES | **UNRESOLVED** (SCOPE-1) | hand |
| `P2:that_sat:thien_di:1` | L700 七殺在外日多，在家日少 (NEUTRAL) | 武曲同動中則吉 (FAV) | undefined | DNA | UNRESOLVED | APPLIES | **UNRESOLVED** (SCOPE-1) | hand |
| `P2:tham_lang:phuc_duc:1` | L800 貪狼勞心不安 (UNFAV) | 廉貞同福薄 (UNFAV) | same | DNA | APPLIES | APPLIES | **UNRESOLVED** (SCOPE-1) | hand |
| `P2:liem_trinh:phuc_duc:1` | L797 廉貞獨守忙中生福 (FAV) | none (no 貪狼同) | — | DNA | DNA | DNA | **DOES_NOT_APPLY**: source-stated 獨守; not SCOPE-1 | hand |

Notes:
- **4.7 corrected (review H1).** The first draft's "replace" ruling contradicted B3-ADJ-v1-003 9B, which the Thiên Lương/Nô Bộc claim implements. That claim is now listed under its actual encoded reading.
- The pair clauses themselves (-05, -06, 4.8 unit 2, 4.9 unit 2, 4.13 unit 2, -04, -10) are not SCOPE-1 units. Their results are below.

## R-P2-2: Tử Vi / Phá Quân in Phu Thê (CSI-D-027) — ESCALATED

| Unit | Text | Valence |
| --- | --- | --- |
| CSI-v1-tu_vi-phu_the-05 | L577 破軍同刑克 (with Phá Quân: harm) | UNFAVOURABLE |
| CSI-v1-tu_vi-phu_the-06 | L591 紫微同宜年長之妻 (Phá Quân entry: with Tử Vi, an older wife is suitable) | MIXED; male charts (RD-10) |

- **Context in the same entries.** The Phá Quân entry restates harm for Liêm Trinh (廉貞亦克且欠和) but not for Tử Vi. The Tử Vi entry writes avoidance explicitly where it exists (貪狼同有吉星免刑).
- **What follows.** 宜年長之妻 is not "no harm", and it is not shown to be a remedy either.

**Ruling: UNRESOLVED (REL-R-01).**
- Both readings are kept whole.
- Both are evaluated as live peers. On Reference Chart 001 both are **CONTESTED**: both are shown with CSI-D-027, and neither is dropped.
- Engine: both MATCH; no computable convention is decisive. Their brightness alternatives are not computable (D-1).
- Escalation: a second witness (W1 Ming print, pending human image checks) or an expert reading is needed.
- This is a classical-reading question that stays open. It is not a product-owner decision (not D-1..D-8).

## R-P2-3: section-preamble conditions (Tật Ách, Tử Tức, Phụ Mẫu)

The section openings hold two kinds of text.

**Method (a reading order, not an outcome):**
- L664 (Tật Ách) 先看命宮星曜落陷加羊陀火鈴空劫化忌守照如何，又看疾厄宮星曜善惡廟旺落陷如何斷之: first the Mệnh stars, then the Tật Ách stars.

**Section-wide clauses (outcomes):**
- L601 若加羊陀火玲空劫殺忌主生子女有刑克: malefics in Tử Tức, harm to children. The same line adds 次看對宮有沖刑否 (next, look at the opposite palace). That is a source-stated host-then-opposite step (cf. B3-ADJ-v1-016's W2:601 reading).
- L602 如本宮無星曜專看對宮有何星宿主有幾子: an empty Tử Tức palace, read the opposite palace.
- L603 又看三方四正得南鬥星多主生男，北鬥星多主生女: more south-dipper stars in the four directions, sons; more north-dipper stars, daughters. *Correction (review): the first draft called this method; it states outcomes.*
- L604 專看刑殺守本宮無製化相生，必然絕祀: punishing malefics guarding the palace without mitigation, no descendants. *Added (review).*
- L818 太陽在陷宮主先克父，太陰星在陷宮主先克母 … 日生者主父存，夜生者主母在: Phụ Mẫu. With the Sun fallen, the father is harmed first (先克父); with the Moon fallen, the mother first (先克母); when both are fallen, a day birth keeps the father and a night birth the mother. A traditional kin image under Rule G, never a prediction about a parent's life.

**Ruling (DOMAIN_OWNER_RULED):**
1. **A preamble adds no hidden condition to a star clause.** Each star clause is evaluated on its own stated conditions. The COVERAGE_MATRIX `section_preamble` condition kind is resolved accordingly.
2. **Method statements become P4/P5 method candidates.** L664 is recorded with D-4, never as a leaf. Disclosure: L664 puts the Mệnh stars before the Tật Ách stars; a P4 dossier must show that order, and the Tật Ách unit L667 does not inherit it as a condition.
3. **Section-wide clauses become their own units** with source-stated conditions:
   - L601 → `P2:tu_tuc:section:malefics` (UNFAVOURABLE, CHILDREN, Rule G; host, then the opposite palace, as the line states);
   - L603 → `P2:tu_tuc:section:dipper` (CHILDREN; its "south / north dipper star" sets need a source definition first: UNRESOLVED, RU.UNDEFINED_SET);
   - L604 → `P2:tu_tuc:section:no_descendants` (UNFAVOURABLE, CHILDREN; 製化相生 is undefined, so the clause stays UNRESOLVED until it is defined). The text is kept whole and never euphemised (OD-INTERP-02), and it is **never a fertility prediction** (Rule G, contract §12);
   - L818 → `P2:phu_mau:section:sun_moon` (brightness-keyed, D-1);
   - L602 → **evidence for D-5**: borrowing is stated in the Tử Tức section only. The source is **silent** elsewhere, which is not a prohibition.

**Effect on Reference Chart 001 (hand):**
- **Thái Dương in Tật Ách:**
  - L667 太陽頭風: **APPLIES**. Solo, with no preamble condition. Under Rule G it is a traditional symbolic image ("head wind"), never a diagnosis.
  - 陷宮亦主目疾欠光明: **UNRESOLVED** (D-1). Under T1 Thìn is V, so the would-be result is DOES_NOT_APPLY.
  - 太陰同加化忌，羊陀主眼目有傷: **DOES_NOT_APPLY** (Thái Âm is not in Tật Ách).
- **L601:** DOES_NOT_APPLY. There is no malefic in Tử Tức (Ngọ) or in the opposite palace (Tí). Disclosure: Triệt is at Tí, and whether 空 can also be read as Tuần/Triệt is an open COVERAGE_MATRIX alias (as in 4.5). Under that reading the opposite-palace step would be UNRESOLVED.
- **L603 and L604:** UNRESOLVED (undefined operands).
- **Thiên Cơ in Tử Tức (L607 天機廟旺二人) and Thái Âm in Phụ Mẫu (L828 太陰入廟無克):** **UNRESOLVED** on brightness only (D-1).
- **L818:** **UNRESOLVED** (D-1). Under T1, Thái Dương at Thìn is V and Thái Âm at Tuất is M, so neither is fallen. That is a would-be result, not an operand.

## R-P2-4: Vũ Khúc / Thất Sát co-host clauses (CSI-D-042)

| Unit | Text | Valence |
| --- | --- | --- |
| P2:vu_khuc:thien_di:2 | L691 七殺破軍同身心不得靜守 (with Thất Sát or Phá Quân: body and mind cannot keep still) | UNFAVOURABLE |
| P2:that_sat:thien_di:2 | L700 武曲同動中則吉 (with Vũ Khúc: auspicious in movement) | FAVOURABLE |

**Ruling: COMPATIBLE, no relation type (REL-R-02), DOMAIN_OWNER_RULED.** *Correction (review M8): the first draft said `qualifies`.*
- Neither clause names the other as its condition or exception, so `qualifies` would read in a dependency the text does not state.
- Restlessness and fortune-in-motion can hold together, and neither negates the other. Opposite valence alone is not contradiction.
- `peerEffect` SHOWN_TOGETHER: both are shown with their full text, and neither is CONTESTED.
- **DSP-12 is not decisive for L691.** The 七殺破軍 pair is not a 左右/空劫 pair. Its conjunctive reading is also structurally impossible, because Vũ Khúc never sits with both (admissibility A2, A3).

**Results on Reference Chart 001 (hand):**
- 4.8 unit 2 (L691 pair clause): **APPLIES**. The entry's tail 加羊陀火鈴在外招是非 is unfavourable, so it is not an exclusion of an unfavourable clause.
- 4.9 unit 2 (L700 武曲同動中則吉): **APPLIES_UNDER_CONVENTION, decisive B3-ADJ-v1-016.** The end-of-entry tail 加羊陀火鈴空劫又操心不寧或流蕩天涯 is this favourable clause's exclusion (EX-1: an end-of-entry tail covers the co-host sub-clauses).
  - No malefic is in Thiên Di (Mão), so under the host gate the clause APPLIES.
  - Hỏa Tinh is in the opposite palace (Mệnh, Dậu). Under the host-plus-opposite reading the exclusion becomes UNRESOLVED, so the result would be UNRESOLVED.

## Consequences for REFERENCE_CHART_001 §4 (changed and new rows)

This table governs over the stale §4 rows for H-P1-4 and H-P2-3. Rows it does not list keep their §4 value, and the R-P2-3 section units are listed in R-P2-3 above. These are listed by unit. "Engine" means verified in ref001-decisiveness.json; "hand" as above.

| § | Unit | Result | Decisive | Class | Change |
| --- | --- | --- | --- | --- | --- |
| 4.1 | -01 | DOES_NOT_APPLY | **SCOPE-1** | engine | decisive added |
| 4.1 | -05, -06 | **CONTESTED** (R-P2-2) | — (brightness alternatives not computable, D-1) | engine | — |
| 4.1 | `CSI-v1-tu_vi-phu_the-09` (SPEC_ONLY): L577 加羊陀火鈴亦刑 | DOES_NOT_APPLY | **B3-ADJ-v1-016** (Kình Dương at Sửu, opposite Mùi) | engine | **new row** (review H3) |
| 4.2 | unit 1 (L591 base) | **UNRESOLVED** (SCOPE-1) | SCOPE-1 | hand | was "DNA under replace" |
| 4.3 | -12 | APPLIES_UNDER_CONVENTION | **DSP-59 only** | engine | DSP-11 removed (not decisive); DSP-12 inadmissible |
| 4.3 | v2-01 | APPLIES_UNDER_CONVENTION | DSP-59, DSP-64 | engine | — |
| 4.3 | -14 (SPEC_ONLY) | UNRESOLVED | brightness (D-1; not computable) | engine | DSP-12 removed: **not testable**, because the liked-star node is a placeholder and PAIR_CONJUNCTIVE cannot apply to it (review 2) |
| 4.5 | unit 1a (L750 天相入廟文武皆宜食祿千鐘) | **EXCLUDED** (the L751 tail fires: Kình Dương is in the host) | **R-P1-1-ATT-01**: under pair-level attachment the tail does not exclude the opening, which is then UNRESOLVED (D-1) | hand | split, review H3 |
| 4.5 | unit 1b (L750 陷地成敗) | UNRESOLVED (D-1) | — | hand | split; the unfavourable tail does not exclude an unfavourable clause |
| 4.5 | unit 2 (L751 tail) | APPLIES_UNDER_CONVENTION | **R-P1-1-ATT-01** (ENTRY_LEVEL chosen; pair-level needs Liêm Trinh) | hand | — (DSP-12 and B3-ADJ non-decisive: Kình is in the host) |
| 4.6 | base (v2-01) | DOES_NOT_APPLY | **SCOPE-1** | engine | was "UNRESOLVED until R-P2-1" |
| 4.6 | -04, -10 | APPLIES | none computable (EX-1 attachment not computable; its trigger is absent in the host and the opposite palace, hand) | engine | — |
| 4.7 | Thiên Lương claim | **APPLIES_UNDER_CONVENTION** | **SCOPE-1** (DIRECTIONAL, B3-ADJ-v1-003) | hand | review H1. Note for the Nô Bộc dossier: the same pair and palace take opposite SCOPE-1 encodings (4.6 base REPLACE: DOES_NOT_APPLY; 4.7 DIRECTIONAL: APPLIES_UNDER_CONVENTION). Both are shown with SCOPE-1 until D-8a. |
| 4.8 | unit 1 (L691 base) | **UNRESOLVED** (SCOPE-1) | SCOPE-1 | hand | — |
| 4.8 | unit 2 (L691 pair) | APPLIES (R-P2-4) | — | hand | — |
| 4.8 | unit 3 (L691 tail 加羊陀火鈴在外招是非) | DOES_NOT_APPLY | **B3-ADJ-v1-016** (Hỏa Tinh in the opposite palace, Dậu) | hand | **new row** (review H3) |
| 4.9 | unit 1 (L700 base) | **UNRESOLVED** (SCOPE-1) | SCOPE-1 | hand | — |
| 4.9 | unit 2 (L700 武曲同動中則吉) | **APPLIES_UNDER_CONVENTION** | **B3-ADJ-v1-016** (through its tail exclusion) | hand | was APPLIES |
| 4.9 | unit 3 (L700 tail) | DOES_NOT_APPLY | **B3-ADJ-v1-016** (Hỏa Tinh at Dậu) | hand | **new row** (review H3) |
| 4.10 | L667 太陽頭風 | APPLIES | — | hand | — |
| 4.10 | L667 陷宮亦主目疾欠光明 | UNRESOLVED (D-1) | — | hand | **new row** (review H3) |
| 4.12 | unit 2: L828 加羊陀火鈴克母，**不然過房棄祖** | DOES_NOT_APPLY | **B3-ADJ-v1-016** (Linh Tinh at Thìn, opposite Tuất) | hand | text completed (review H3) |
| 4.13 | unit 1 (L800 base) | **UNRESOLVED** (SCOPE-1) | SCOPE-1 | hand | — |
| 4.13 | unit 2 (L800 廉貞同福薄) | APPLIES | — | hand | — |
| 4.14 | unit 1 (L797 獨守) | DOES_NOT_APPLY | — | hand | — |
| 4.14 | unit 2: L797 tail 再加羊陀火鈴勞苦終身，末年如意 | **APPLIES_UNDER_CONVENTION** (Đà La is in Phúc Đức) | **EX-1 / DSP-36 attachment** (R-P1-1-ATT-04): entry-level (EX-1, chosen for a standalone tail unit); under pair-level it needs Phá Quân and would be DOES_NOT_APPLY | hand | **new row** (review H3). *Corrected (review 2, MED-2):* DSP-36's pair-level choice is the wider *exclusion* for the Thiên Phủ candidate. Borrowing it for a standalone unfavourable unit would narrow it and hide it, which is not fail-closed. |

The P2 star specifications carry the full unit lists (separate P2 PR).

## 5. Corrections from the independent review (2026-10-25)

| Finding | Correction |
| --- | --- |
| H1 | R-P2-1 "replace" contradicted B3-ADJ-v1-003 9B. It is now escalated as SCOPE-1 with three readings; §4.7 is listed under its actual encoded reading |
| H2 | L554 and L582 removed as REPLACE evidence; 獨守 shown to cut both ways; the solo openings now report SCOPE-1 decisiveness (engine for -01 and Thiên Đồng v2-01, through `SOLO_GATE_REMOVE`, which removes the gate and its branch together) |
| H3 | Missing units and decisive conventions added: L577 tail (-09), L691 and L700 tails, L700 pair clause, L797 tail (EX-1/DSP-36; result corrected in review 2), L828 不然過房棄祖, L667 陷宮…; 4.5 split into its 入廟 and 陷地 clauses |
| M5 | SCOPE-1 scope defined (main stars; the host's own entry; minor-star variants excluded) |
| M7 | Every result is labelled engine or hand |
| M8 | R-P2-4 is COMPATIBLE, not `qualifies` |
| LOW | L603 is an outcome (not method); L604 added; L664 order disclosed; D-5: the source is silent elsewhere, not prohibitive |
| Review 2 MED-1 | An unlisted co-host is a SCOPE-1 case, not "outside every reading"; the `unlistedCoHost: UNRESOLVED` instruction for encoded units is withdrawn |
| Review 2 MED-2 | L797 tail: APPLIES_UNDER_CONVENTION under EX-1 entry-level (ATT-04), not DOES_NOT_APPLY |
| Review 2 MED-3 | This table governs over stale §4 rows (handoff H-P1-4, H-P2-3); the encoded §4 rows are updated |
| Review 2 MED-4 | DIRECTIONAL is encoded for claim #9 only; the other host claims are host-gate-only |
| Review 2 LOW | L554 wording; L818 outcome restored; L601 Triệt alias disclosed; -14 "not testable"; 4.6/4.7 dossier note |
