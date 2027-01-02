# Scope-010 — Phase 14 Research-Only Owner Decision Package (`INERT_RESEARCH_ONLY`)

> **Status: `INERT_RESEARCH_ONLY` — Prepared `2027-01-03` against post-Wave-14C `origin/main` `03f13ed4704526d2dff0876b3b3471138d96ba00`.**
> This package consolidates the remaining domain-gated items from Dot's Phase 14 preparation handoff ([`dot-prep/HANDOFF.md`](../../../phase14/dot-prep/HANDOFF.md)), the post-Phase-13 reconciliation ([`PHASE_14_DOT_HANDOFF_RECONCILIATION.md`](../../../phase14/PHASE_14_DOT_HANDOFF_RECONCILIATION.md)), the Phase 14B CO1-NONNET closure ([`PHASE_14B_CO1_BACKLOG_AUDIT.md`](../../../phase14/PHASE_14B_CO1_BACKLOG_AUDIT.md)), and the 5 Category-C formations held fail-closed by Scope-009.
> **It adopts nothing, activates no contract, allocates no new V3 unit IDs, registers no candidate, authenticates no source, clears no rights, and publishes no reading.**
> Under `AUTHORITY_V2` ([`authorityV2.js`](../../../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js)), any subset activates **only** after an explicit Owner GitHub decision comment (`OWNER_INSTRUCTION_URL`) followed by the mandatory Two-PR sequence (`Adoption PR A` -> `Base-Move PR B`) and subsequent independent `b3-release-policy/3` editorial review.

---

## 1. Reconciled Live Baseline (`03f13ed4`)

- **Active Domain Authority:** **`86` active keys** (`2` V1 on `57eee207` + `84` V2 on `V3_DOMAIN_AUTHORITY_V2_BASE = 74af4ae8`, [`AUTHORITY_V2.scope-009.json`](../../v2/AUTHORITY_V2.scope-009.json)) — **0 new Owner authority keys added in Phase 14**.
- **Live V3 Release Inventory:** **`1,879` registered / `1,655` `RELEASED` / `224` `WITHHELD`** (`0` `WITHHELD` `publicContent` leaks; `MAJ_EXP=536`, `SUP_EXP=235`, `LEVEL_C=847` [high-Dice `>= 0.80` **`1,152 <= 1,200`**], `FORMATION=37`; `v3-release.v1.json` LF SHA-256 `d631a26264fcd744832bcd557edd06aeadb3c24dbc804e7ef5c85db998c44626`).
- **Completed Zero-New-Authority Phase 14 Waves Already Merged:**
  - Wave 14A (PR `#1214`, `585f53ec`): Dot PR `#1212` preserved & reconciled; `REVISIONS-92` (`J2:616` vs preliminary Ming NAJ `v2_f0008.jpg` edition disclosure on `P2:tham_lang:tu_tuc:3,:4`).
  - Wave 14B-1 (PR `#1216`, `f7086a52`): Honest `AI_REJECTED` disposition for 10 pending Phase 13C-2/3 successors + `major-p14b1-co1-nonnet` (`20/20` `RELEASED`, Tết `emptyTier1Charts: 2 -> 0`).
  - Wave 14B-2 (PR `#1217`, `867e8933`): `major-p14b2-co1-nonnet` (`12/12` `RELEASED`: 9 P13C remediations + 3 `P2-BR-DN` Thái Dương successors; cumulative Phase 14B `tet624` `clean_released: 2,248 -> 2,356 [+108]`, `not_evaluable: 2,662 -> 2,514 [-148]`).
  - Wave 14C-1 (PR `#1219`, `ccdb2785`): `REVISIONS-93` (`60/60` Bác Sĩ-ring `LEVEL_C` cards `RELEASED`; global `LEVEL_C` high-Dice `1,482 -> 1,152 [-330]`).
  - Wave 14C-2 (PR `#1220`, `03f13ed4`): `P13K-01` direct `explicitSupportingReadings` hydration within `256 KiB` cap (`grid1728` max `82.56 KiB`, `0` `LEVEL_C` embedded, `8,120` pre-hydrated `SUP_EXP` incl. `902` Mệnh).
- **Machine-Readable Inventory:** [`scope-010-research-inventory.v1.json`](scope-010-research-inventory.v1.json) (`status: "INERT_RESEARCH_ONLY"`).

---

## 2. Group A — Reconciled Dot Conditional `NEEDS_DOMAIN_DECISION` Clauses (`7` Items, Zero Duplicates)

All `8` historical Dot conditional prose drafts (`dot-prep/HANDOFF.md`) plus non-draft `B.TL.TB.MV-SOLO` have been reconciled against live `03f13ed4`: `C2-TL-TT-ziwei` (`1` of the `8` drafts) was already superseded by live `P2:tham_lang:tu_tuc:4` (and edition-disclosed in Wave 14A `REVISIONS-92`), and non-draft `B.TL.TB.MV-SOLO` was already superseded by `P2:tham_lang:tai_bach:6` (`#1203`). The remaining `7` conditional drafts genuinely require narrow Owner domain rulings before any authoring/encoding:

| ID | Dot Key | Cell | Source Locator | Already-Released Siblings (`03f13ed4`) | Exact Domain Question Required |
| --- | --- | --- | --- | --- | --- |
| `S10-A1` | `A.NB.ADVERSE-TAIL` | `thai_duong\|no_boc` | `J2:715` ([`A-thai-duong.md`](../../../phase14/dot-prep/A-thai-duong.md)) | `:3,:4,:5,:6` (`:5,:6` released Wave 14B-2) | Exact adverse-tail quantifier & host/zone geometry; preserve existing branches without netting |
| `S10-A2` | `B.TL.PT.M-TIME` | `tham_lang\|phu_the` | `J2:586` ([`B-coverage.md`](../../../phase14/dot-prep/B-coverage.md)) | `:2,:3,:4,:5` | Single-`M` brightness applicability and historical male-perspective qualifier without inventing a gender predicate |
| `S10-A3` | `C-TL-TB-fall` | `thien_luong\|tai_bach` | `J2:649` ([`C-three-cell-source-audit.md`](../../../phase14/dot-prep/C-three-cell-source-audit.md)) | `:2,:3,:4,:5` (`:5` released Wave 14B-1) | `Hãm` at Thân + Thiên Đồng co-host negative limb while keeping positive peer separate |
| `S10-A4` | `A2.HD.THAML.SIX` | `tham_lang\|huynh_de` | `J2:562` ([`A2-top15.md`](../../../phase14/dot-prep/A2-top15.md)) | `:2,:3,:4,:6` (`:6` released Wave 14B-2) | Six-malefic adverse tail quantifier & host geometry |
| `S10-A5` | `B2.TL.DT.HL-TAIL` | `tham_lang\|dien_trach` | `J2:775` ([`B2-remaining.md`](../../../phase14/dot-prep/B2-remaining.md)) | `:2,:3,:6` (`:6` released Wave 14B-2) | Hỏa/Linh adverse tail group & mixed non-netted scope |
| `S10-A6` | `C2-TS-M-stem-seat` | `that_sat\|menh` | `J2` Mệnh ([`C2-top15.md`](../../../phase14/dot-prep/C2-top15.md)) | `:19,:02` (existing `:1..4` withheld) | `D8 EX-DOMAIN` sentence-arm boundary (`:08a`, `:16a`); zero duplicate allocation |
| `S10-A7` | `B.CM.DI.INTENSIFY` | `cu_mon\|thien_di` | `J2:697` ([`B-coverage.md`](../../../phase14/dot-prep/B-coverage.md)) | `:2` (CO1-NONNET solo released `#1203`) | Non-CO1 six-malefic intensification tail scope & co-host/group quantifier |

---

## 3. Group B — Brightness, Day/Night & Peer-Scope Boundary Rulings (`5` Items)

| ID | Topic / Dot Key | Target Cell(s) | Source / Audit Reference | Exact Boundary Question Required |
| --- | --- | --- | --- | --- |
| `S10-B1` | `A.TB.DN-M-ONLY` / `DN_BOUNDARY_OPEN` | `thai_duong\|tai_bach`, `thai_duong\|no_boc` | `J2:637`, `J2:715` ([`A-thai-duong.md`](../../../phase14/dot-prep/A-thai-duong.md)) | Exact `M-only` source-grade boundary and treatment of the `10` intermediate hours currently held fail-closed by Phase 10B `DN_BOUNDARY_OPEN` DEFER |
| `S10-B2` | `H02` `thien_phu\|quan_loc` (`:4`) | `thien_phu\|quan_loc` | `J2:745` ([`F-female-major-empty.md`](../../../phase14/dot-prep/F-female-major-empty.md), [`H-source-expansion.md`](../../../phase14/dot-prep/H-source-expansion.md)) | Source-grade `M-only` vs raw brightness `B` and opposite/peer scope (intersects female empty major group `F04`; raw `B` cannot be inferred as `M`; preserve `:5` Không/Kiếp) |
| `S10-B3` | `H03` `tu_vi\|quan_loc` (`:3`) | `tu_vi\|quan_loc` | `J2:738` ([`F-female-major-empty.md`](../../../phase14/dot-prep/F-female-major-empty.md), [`H-source-expansion.md`](../../../phase14/dot-prep/H-source-expansion.md)) | `Tử–Tướng` Thìn/Tuất local Tả Phù peer scope (intersects female empty major group `F06`; preserve reciprocal Tướng `:6` and existing `:5`) |
| `S10-B4` | `H01` `thien_phu\|huynh_de` (`:2`) | `thien_phu\|huynh_de` | `J2:560` ([`F-female-major-empty.md`](../../../phase14/dot-prep/F-female-major-empty.md), [`H-source-expansion.md`](../../../phase14/dot-prep/H-source-expansion.md)) | Opposite Đà La / peer scope on `:2` (intersects female empty major group `F07`; distinct from `Phủ–Vũ` `F01/02/03/05` which is strictly `NEEDS_SOURCE`) |
| `S10-B5` | `Q-BR-01a` (`tham_lang` `BR_CONTEST`) | `tham_lang` contested brightness cells | [`PHASE13C5_THAM_LANG_BR_CONTEST_AUDIT.md`](../../../../engineering/release-preparation/phase13c5-tham-lang-audit/PHASE13C5_THAM_LANG_BR_CONTEST_AUDIT.md) | Explicit Owner ruling if `Q-BR-01a` is ever lifted; currently preserved fail-closed |

---

## 4. Group C — Scope-009 Held Category-C Formations (`5` Definitions)

Phase 13G achieved `37/37` released formations (`34` distinct definitions = `100%` of lawful Scope-009 authority). The following `5` Category-C definitions were honestly held fail-closed by Scope-009 (`AUTHORITY_V2.scope-009.json`) and remain out of active runtime unless explicitly ruled in a future Scope-010 adoption:

1. `FD-01`
2. `FD-P3-27`
3. `W3-GATED-04-DINGGUI-01`
4. `FD-P3-25`
5. `W3-DISP-24-DINGFU_02`

---

## 5. Explicit Non-Scope: `NEEDS_SOURCE` Gaps & Non-Delegable External Holds (NEVER Bundle Into Domain Decisions)

No domain decision can substitute for missing classical source text, human paleographic authentication, or source rights clearance:

- **`NEEDS_SOURCE` (Classical Source Acquisition Required):**
  - `C-VK-TA-gaps` (`vu_khuc|tat_ach` hãm + four malefics & Phủ/Phá pairs — `J2:668` has no hãm seat).
  - `B2.TV.HD.HOSTS` (`tu_vi|huynh_de` Tử–Sát direct host clause absent in `J2:554`/`562`).
  - `H01` `Phủ–Vũ` Huynh Đệ (`F01/02/03/05` — direct host source absent in `J2:560`/`557`; never infer from solo or Tử Vi reciprocal count).
  - `H06` `that_sat|tai_bach` solo direct host clause absent in `J2:633–661` (derived fallback is not Tier-1A).
  - Absent local `J1 問天梁` primary capture.
- **Non-Delegable External Holds & Deferred Infrastructure (Preserved Unchanged):**
  - `J2:616` vs Ming NAJ woodblock (`v2_f0008.jpg` L6-8, `W23-C01-J4-05`) paleographic adjudication (`expertVerified: false`; disclosed transparently in Wave 14A `REVISIONS-92`).
  - `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`, `OD-SUP-KV-01`, `OD-SUPBR-EXT-01`, `OD-SUP-QUANTITY-01`, `B3-ADJ-v1-016` (`REJECT`), `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`.
  - Astra operational runtime activation (policy PRs `#1204`/`#1208`/`#1211` merged on `main`; awaits authenticated native Astra runtime receipts).
  - Deferred infrastructure (`Docker`, `M0`, `M1`, `P6C-T001C`, `P7B-T005`).
