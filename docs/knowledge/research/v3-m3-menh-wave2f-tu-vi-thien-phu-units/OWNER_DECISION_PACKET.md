# Owner decision packet: Tử Vi, Thiên Cơ, Thái Dương, Thiên Phủ × Mệnh (Lead B, 2026-11-02)

**Status:** an AI evidence packet for the Owner. It is **not** an owner decision, an adoption, a pin or a release. Nothing here is adopted. It creates no `docs/planning/adoption/*.adoption.json` and no `adoptionPins.json` entry. The decision contracts it points to are [M3_DECISION_CONTRACTS_INDEX](../../../planning/M3_DECISION_CONTRACTS_INDEX.md), and the simulated unlock counts come from [DOMAIN_ACTIVATION_PACKAGES_2026-11](../../../planning/DOMAIN_ACTIVATION_PACKAGES_2026-11.md) and the [next-cohort assessment](../v3-m3-menh-next-cohort-assessment/README.md) (simulation only, `SIMULATED_ADOPTION_TEST_ONLY`).

**Author:** Claude (claude-opus-5-5), AI domain research lead (Lead B).

## 1. What research alone delivered (this packet)

Five READY, production-verified successor units (wave 2f), with no unadopted decision:

| Unit | J2 | Polarity | Served on |
| --- | ---: | --- | --- |
| `M3:menh:tu_vi:09` | 128 | unfavourable | female, Tí, Nhâm (male charts and Quý charts are CONTESTED) |
| `M3:menh:tu_vi:19b` | 138 | unfavourable | male, Tử Vi + Tham Lang at Mão/Dậu |
| `M3:menh:thien_phu:05` | 237 | favourable | Kỷ, Dần/Ngọ/Tuất, no sát in the zone, no Không/Kiếp in Mệnh |
| `M3:menh:thien_phu:06a` | 237 | favourable | Ất/Bính/Mậu/Tân, Tị/Dậu/Sửu, same guards |
| `M3:menh:thien_phu:06b` | 237 | unfavourable | male, Giáp/Canh, Hợi/Mão/Dậu (Thìn, Mùi and female charts CONTESTED) |

## 2. Stars that need an Owner decision (no research step exists on this base)

### Thiên Cơ × Mệnh (21 units, 0 READY)

- **Exact blocker.** Every unit carries a D-1, D-3, D-8 or D-8a blocker. The cheapest unlock is **D-8 S1+S2** (`M3-DFR-D8/1`, D8-REG): it alone verifies `thien_co:03a` (與天梁會合善談兵) and `thien_co:03c` (得左右昌曲魁鉞太陰湊合…權祿不小) in simulation.
- **Exact written form** the AGENTS.md / M3_DOMAIN_CONTRACT_RUNTIME procedure expects: `ADOPT M3-DFR-D8/1 at <full reviewedCommit>: S1, S2.` (S3 and S4 are separate statements of the same one-shot record, G-3: deciding D-8 decides every statement it contains.)
- **Examined and not unlockable by research:** `thien_co:17` (J2:159, female, Thiên Cơ with Thái Âm). Its APPLIES result on stems outside J2:150 does not depend on D-8, but its frozen packet makes the M3W2A-EX-DOMAIN clause (c) relation carry the convention and holds both units not READY (wave 2a review H1). A successor that re-labelled it READY would overrule that review on the same facts; it is not proposed.

### Thái Dương × Mệnh (44 units, 0 READY)

- **Exact blockers.** D-1/D-6 (`M3-DFR-D1D6/1`; the 夜生陷日生廟旺 day/night grade M3W2C-DN-GRADE, and seat labels), D-3 and D-8.
- **Smallest decision set with a simulated verified unit:** D-1/D-6 with **S2 (DN-COMBINED)** plus **D-8 S3** → `thai_duong:04d` (六壬次之). Exact forms: `ADOPT M3-DFR-D1D6/1 at <full reviewedCommit>: S1, S2, S3, S4.` and `ADOPT M3-DFR-D8/1 at <full reviewedCommit>: S1, S2, S3, S4.` (each record is one-shot, G-3, so S3 cannot be added to a D-8 record later).
- **Research items that a decision does not replace:**
  - `thai_duong:05a` (命在亥，申生人下局): 申生人 is the only "<branch>生人" in J2, and whether it means a Thân year or a Thân hour is an open reading. A `birth_year_branch` predicate unlocks nothing until a source or gloss settles the reading.
  - `thai_duong:17` (戌宮陷反背孤寡): the seat word 陷 is decisive for day births under DN-COMBINED, so it is D-1, not research.

### Tử Vi × Mệnh (beyond `09` and `19b`)

- `J2:130` 卯酉宮貪狼同度，乙辛甲庚生人貴不耐久 (MIXED) was examined: under the recorded relations it can never APPLY (Giáp/Canh always put Kình Dương in the zone; Ất/Tân always meet the MX-01 Tham Lang row J2:274). No decision changes this except reading the SPECS EX-2 arm (CSI-v1-tu_vi-menh-14) as not a peer, which is D-8 (EX-2/EX-4).
- Rows J2:129, 131–134 carry seat words (D-1 GRADE_AS_CONDITION); favourable rows need EX-4 arm selection (D-8); 17a and 21 need the body-palace predicate **and** the 命身 reading (OQ-5, D-8).

### Thiên Phủ × Mệnh (beyond `05`, `06a`, `06b`)

- Table rows J2:238–243: EX-4 arm selection (D-8) and seat words (D-1).
- `16b`: M3W2D-SANHE-OWN (D-8).

## 3. One open practice question raised by this packet (not a decision request yet)

The waves differ on whether a **generic** opening or verse is a live peer of a **specific** stem/seat clause (wave 2d sweep: yes when domains overlap; wave 1b/2c/2e: no, shown together). Wave 2f takes neither side for new pairs: it carries every relation SPECS or wave 2d recorded and otherwise follows the released wave practice. If the Owner wants one rule, it would be a D-8 statement; adopting the wave 2d rule for new pairs would make `thien_phu:06b` CONTESTED on every chart (through CSI-v1-thien_phu-menh-14, always UNRESOLVED) and `tu_vi:09` CONTESTED on every chart (through CSI-v1-tu_vi-menh-13, always UNRESOLVED); `tu_vi:19b`, `thien_phu:05` and `thien_phu:06a` would not change.

## Limitations

- All readings are AI readings of an unauthenticated transcription (J2, iztro); source authentication and rights stay UNRESOLVED.
- Simulated unlock counts are copied from the committed observations, not re-run here.
