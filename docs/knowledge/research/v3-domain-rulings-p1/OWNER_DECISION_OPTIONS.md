# Owner decisions D-1 … D-8: options, evidence and recommendations

**Date:** 2026-10-25. **Status:** **NO DECISION IS RECORDED HERE.** Every decision stays open, and the defaults stay as they are (fail-closed). The recommendations are the domain owner's (Claude, AI) and become decisions only when the product owner records them.

**For each decision:** the options, the source evidence, a recommendation, consequences, affected units, blockers, and what Codex may safely implement before the decision.

## D-6: displaying unsourced engine brightness (most urgent: values users see today)

**Fact (audit A-02):**
- The chart output and the star inspector show brightness ("Độ sáng") for every star in `starStatus.json`.
- The 14 main-star rows equal Tân Biên (T1).
- The other 8 rows have **no single source** (BRIGHTNESS_PROVENANCE §3): Văn Xương, Văn Khúc, Thiên Mã, Lộc Tồn, Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ.
- Hóa Kỵ is H in all 12 branches, against T1 §3.26 (đắc at Thìn, Tuất, Sửu, Mùi).
- On Reference Chart 001, users see Hóa Quyền H, Hóa Lộc B, Hóa Khoa V and Hóa Kỵ H.

| Option | Description | Consequence |
| --- | --- | --- |
| D6-A | Keep the current display | Users keep seeing values no witness supports; the A-02 defect stays |
| **D6-B (recommended)** | Hide the 8 UNSOURCED rows, showing "chưa có nguồn" (no source yet). Keep the 14 main-star grades, labelled with their source ("theo Tân Biên") | Fixes A-02 without inventing values. The chart loses a column that was never sourced. |
| D6-C | Show all values with a generic caveat | The caveat does not tell the user which values are unsourced |
| D6-D | Replace the 8 rows with a sourced table | Needs research that has no single source; not available |

- **Affected:** chart display (`getStarStatus`, the inspector "Độ sáng" field). No interpretation unit, because brightness is never an operand while D-1 is open.
- **Blocker:** none on the domain side.
- **Codex may safely do now:** emit `factStatus` (CALCULATED / SCHOOL_SPECIFIC / UNSOURCED) per fact (H-P5-2), and the "theo Tân Biên" label for the 14 main stars. Both are metadata or labelling with no change of value. Hiding values waits for the owner (D6-B).

## D-1: brightness profile for interpretation

**Evidence:**
- Runtime = T1 in 168/168 main-star cells, with 16 hard polarity conflicts against the Qing 7-grade chart (WQC).
- Q-BR-01 is OWNER_DECISION_PENDING (`BRIGHTNESS_DECISION.md`); A3 recommends same-profile binding (`BRIGHTNESS_RESOLUTION.md` §4).
- J2 states its own seat grades inside the texts that the clauses come from. Example: in the Thiên Phủ Mệnh entry, **J2:239 卯宮入廟，酉宮旺地**. T1 says B for Thiên Phủ at Dậu.

| Option | Description | Consequence for Reference Chart 001 |
| --- | --- | --- |
| D1-A | No profile: brightness stays UNRESOLVED (current) | -14, Cự Môn, Thiên Tướng, Thiên Cơ, Thái Âm and the L818 clause stay UNRESOLVED |
| **D1-B (recommended)** | **Same-profile binding** (A3 OP-01, OP-12). A clause is evaluated only against grades its own source states. J2 clauses use J2's stated grades (the 17 `sourceSeatGrade` facts and the W2 profile `w2-iztro-juan2`) where J2 states the cell, otherwise UNRESOLVED. T1 clauses use T1. No crosswalk. | Thiên Phủ at Dậu: 旺 by J2:239, so -14's grade leaf is satisfied. -14 stays UNRESOLVED on its liked-star node, which is encoded as an unresolved placeholder because the meeting quorum for the liked stars is not encoded (DSP-59, DSP-12). Cells J2 does not grade stay UNRESOLVED. |
| D1-C | One table for every clause (T1 or WQC) | Imposes one school's grades on another's text. A known source of polarity errors. |
| D1-D | School-selectable profile | Requires D-3-like school records, and a choice per chart |

- **Affected:** 155 brightness leaves in 94 contextual units (R-P1-1 SCH.BRIGHTNESS, 163 tagged nodes). P2 units keyed to grades (e.g. Reference Chart 001 4.4, 4.5 unit 1, 4.10 陷宮, 4.11, 4.12 unit 1, L818).
- **Blocker:** a human reader for Q-BR-01 parts A and B (the textual senses of 陷 and 閑); the owner for part C (cross-profile policy).
- **Codex may safely do now:** the profile mechanism with `NONE` active (H-P2-2). Store the J2 seat grades as source metadata. No activation.

## D-2: conflicting formation definitions

**Evidence:**
- `combination-research.json` holds 63 formations: AI_ACCEPTED, PASSAGE_NOT_LOCATED, CONFLICT and UNRESOLVED decisions.
- `FORMATION_FORMULA_DISCREPANCIES.md` records 167 source-vs-formula observations.
- Phủ Tướng Triều Viên (combo_54) is CONFLICT.

| Option | Description |
| --- | --- |
| D2-A | Runtime rule wins |
| D2-B | Source definition wins, with a runtime change per reviewed PR |
| **D2-C (recommended)** | Both kept as `variant_of` units with school or source labels. A formation is never APPLIES while its own definition is disputed. A separate reviewed PR per formation changes runtime only when a located definition exists. |

- **Affected:** 63 formation units (M-D13). In Reference Chart 001, Phủ Tướng Triều Viên and Thiên Ất Củng Mệnh.
- **Blocker:** juan 1 for definitions (A-41).
- **Codex may safely do now:** H-P3-3 (a formation can never be APPLIES when disputed).

## D-3: Tứ Hóa table per school

**Evidence:**
- DSP-01: Nhâm Khoa is Thiên Phủ in WS2 and W1-K, Tả Phù in runtime, iztro and T1.
- DSP-02: Canh in the Ming W1-K AI reading.
- DSP-03: Tân Quyền (T1 text layer).
- See `TU_VI_SCHOOL_VARIANTS.md`.

| Option | Description |
| --- | --- |
| **D3-A (recommended for now)** | Keep the all-tables-agree rule (UNRESOLVED on disagreement). Register a school's table only with a school record (D3-B). |
| D3-B | A school-selected table (runtime = iztro for `vn-tam-hop-default`), with other tables as variants |
| D3-C | Deregister the AI-only Ming reading (HW-01), which makes the Canh cells determinate |

- **Affected:** 214 tu_hoa leaves (247 SCH.TU_HOA tags); 18 Thiên Đồng units under DSP-02. Reference Chart 001 (Quý) is unaffected.
- **Codex may safely do now:** nothing new. The current leaf is already fail-closed.

## D-4: palace and whole-chart synthesis method

**Evidence:**
- `INTERPRETATION_METHOD_COMPARISON.md` §4–10: the sources disagree on reading order, on natal vs hạn precedence and on counting 吉/凶; none gives numeric scores.
- New: J2:664 (Tật Ách) gives a source-stated reading order, Mệnh first and then the palace (R-P2-3).

| Option | Description |
| --- | --- |
| **D4-A (recommended)** | Evidence dossiers only (contract §8), `method: NONE`; no overall verdict |
| D4-B | Adopt source-stated, section-scoped methods where a section states one (e.g. J2:664 for Tật Ách), as `method` with that source ref. Still no numeric netting. |
| D4-C | A cross-section method chosen by the owner |

- **Affected:** P4/P5 dossiers.
- **Codex may safely do now:** H-P4-1 and H-P4-2 with `method: NONE`.

## D-5: vô chính diệu borrowing

**Evidence (new):** J2:602, in the Tử Tức section only: **如本宮無星曜專看對宮有何星宿主有幾子** ("if the palace has no stars, look at the stars of the opposite palace"). No other section in J2 states borrowing (search: 無星, 本宮無, 空宮, 借, 對宮). The source is **silent** about the other palaces: that is an absence of evidence, not a prohibition. There are VCD formations (combo_63) in T1 and V1.

| Option | Description |
| --- | --- |
| D5-A | No borrowing anywhere (current) |
| **D5-B (recommended)** | Section-scoped borrowing where the source states it: Tử Tức (J2:602) only. Elsewhere VCD stays UNRESOLVED. |
| D5-C | Borrow for every palace (common modern practice; no J2 support) |

- **Affected:** in Reference Chart 001, Tài Bạch (Tị) and Huynh Đệ (Thân) are VCD and stay UNRESOLVED under D5-B, because neither section states borrowing.
- **Codex may safely do now:** the `vo_chinh_dieu` predicate (H-P2-1), with borrowing off.

## D-7: temporal profiles

**Evidence:** classical Đại hạn and Tiểu hạn evidence is insufficient (A-44). The modern iztro profiles are calculation-only.

| Option | Description |
| --- | --- |
| **D7-A (recommended)** | No period interpretation until temporal units exist. Calculation stays opt-in and disclosed. |
| D7-B | Named, disclosed modern profiles for calculation, with interpretation only from sourced temporal units |

- **Codex may safely do now:** H-P7-1 anchors only.

## D-8: project coding conventions

**Evidence:** R-P1-1. 1,402 of 4,690 nodes are PROJECT_CONVENTION, and 1,525 carry at least one non-school convention. The decisive conventions on Reference Chart 001 ([P2_RULINGS](P2_RULINGS.md) consequences table):
- DSP-59 and DSP-64 (Thiên Phủ/Mệnh -12, v2-01; engine);
- SCOPE-1 (D-8a below);
- B3-ADJ-v1-016:
  - L577 tail (-09, engine);
  - L691 and L700 tails;
  - L700 武曲同動中則吉, through its tail exclusion;
  - L828 tail;
- R-P1-1-ATT-01 (EX-1 attachment, Thiên Tướng J2:750/751);
- EX-1 / DSP-36 attachment (L797 tail, R-P1-1-ATT-04).

| Option | Description |
| --- | --- |
| **D8-A (recommended)** | Keep every convention as a disclosed PROJECT_CONVENTION. Results that depend on one are `APPLIES_UNDER_CONVENTION`, and public text says so. |
| D8-B | The owner rules individual conventions (e.g. OQ-ML1 zone, DSP-59 quorum), turning them into owner policy, still labelled as B3 policy and not as source |
| D8-C | Drop conventions; every such node goes UNRESOLVED (most results become UNRESOLVED) |

- **Affected:** every unit whose decisive conventions are non-empty.
- **Codex may safely do now:** everything in H-P1-4. Decisiveness reporting is the same under D8-A and D8-B.

## D-8a: SCOPE-1, the scope of a base clause when a main star co-hosts (R-P2-1)

**Evidence:** [P2_RULINGS](P2_RULINGS.md) R-P2-1. The text is mixed:
- restatements of the opening (L577 天府同諧老; L665 天府同亦少; L590 武曲同亦克) point to REPLACE;
- 獨守 (L797, L696, L678, L727) cuts both ways.

The existing encodings disagree. Contextual entries use REPLACE (SPECS EX-3 (CO-1), R-GRADE). Claim #9 (Thiên Lương/Nô Bộc) uses DIRECTIONAL (AI board B3-ADJ-v1-003 9B, PROVISIONAL, LOW-MEDIUM). The other 12 host claims evaluate the host gate only, which behaves as ADD on a co-hosted chart.

| Option | Description | Consequence on Reference Chart 001 |
| --- | --- | --- |
| **D8a-0 (recommended for now)** | Record no choice. Encoded units keep their form and report SCOPE-1 as decisive; new units whose result differs by reading are UNRESOLVED | -01 and Thiên Đồng v2-01 DOES_NOT_APPLY (decisive SCOPE-1); the Thiên Lương claim APPLIES_UNDER_CONVENTION; the Phá Quân, Vũ Khúc, Thất Sát and Tham Lang openings UNRESOLVED |
| D8a-R | REPLACE everywhere: re-encode the host claims | Every co-hosted opening DOES_NOT_APPLY, including the Thiên Lương claim (a released-pipeline behaviour change for claim #9 and the other host claims) |
| D8a-D | DIRECTIONAL everywhere; needs a rule for MIXED and NEUTRAL sides | Same-direction openings apply (Thiên Đồng v2-01, Thiên Lương claim, Tham Lang L800); -01 withheld; MIXED/NEUTRAL undecided |
| D8a-A | ADD everywhere | Every co-hosted opening applies next to its pair clause (-01 APPLIES; engine) |

- **Recommendation and why:** D8a-0 until a second witness (W1, pending human image checks) or an expert reading speaks to the base-plus-variant pattern. A choice made on mixed evidence would turn one reading into policy for every star. D8a-0 is fail-closed for new units, and it changes no encoded result.
- **Affected:** 44 SCOPE-1 nodes (the contextual solo gates and their branches), the 13 host claims (M-D16), and every P2 opening with a listed co-host variant.
- **Blocker:** a source reading, then the owner.
- **Codex may safely do now:** carry SCOPE-1 in `conventions[]`; the `SOLO_GATE_REMOVE` rewrite for decisiveness; treat an unlisted co-host like a listed one (encoded units keep their result and report SCOPE-1). Do not re-encode any unit to another reading.
