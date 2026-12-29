# Phase 10B — `AUTHORITY_V2` Scope-008 Decision Register (`P10B-01`..`P10B-03`)

- **Pre-Adoption Baseline (`origin/main`):** `44a80288bf50003d6cac9290cc8eebb1ad9e69dc` (post PR `#1182` Phase 10A & PR `#1183` Phase 10G)
- **Active Authority Before Scope-008 (`71` keys):**
  - `AUTHORITY_V1` (`V3_DOMAIN_AUTHORITY_BASE = 57eee2073cd44fc8c19cfb8aad15f92f2804af3f`): **`2` keys** (`MDC-D8/1#D8-REG`, `MDC-D8A/1#D8A-SOLO`)
  - `AUTHORITY_V2` (`V3_DOMAIN_AUTHORITY_V2_BASE = cef7ab004cc4688c225f8e1d76e8c8da6d89ff17`): **`69` keys** across `genesis` + `scope-001..007` (`31` pins in `adoptionPins.v2.json`)
- **Delegation Authority:** `OD-DEL-CARBON-PHASE10-01` (`OWNER-DELEGATION-2026-12-29`, `AI_DELEGATED_DOMAIN_DECISION`, Owner written instruction 2026-12-29 relayed on [Issue #1149](https://github.com/hptbee/b3_tuvi/issues/1149)).
- **Paired Independent `gemini-4-carbon-high` Sessions (`4` disjoint conversations):**
  - **Batch 1 (`SCOPE-1`, `EX-1`, `B3-ADJ-v1-016`):**
    - `PRIMARY_ANALYSIS`: `docs/planning/adoption/records-2026-12-29/PHASE10-SCOPE008-BATCH1.primary-analysis.md` (`agentId: a08c8096374f153ff`)
    - `INDEPENDENT_ADVERSARIAL_REVIEW`: `docs/planning/adoption/records-2026-12-29/PHASE10-SCOPE008-BATCH1.adversarial-review.md` (`agentId: a6facc98296324262`)
  - **Batch 2 (`CO-1`, `Q-BR-01a`, `DN_BOUNDARY_OPEN`, `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01`):**
    - `PRIMARY_ANALYSIS`: `docs/planning/adoption/records-2026-12-29/PHASE10-SCOPE008-BATCH2.primary-analysis.md` (`agentId: a3bea4fa53a906df4`)
    - `INDEPENDENT_ADVERSARIAL_REVIEW`: `docs/planning/adoption/records-2026-12-29/PHASE10-SCOPE008-BATCH2.adversarial-review.md` (`agentId: a339cd1c96a0d7f23`)

---

## 1. Seven-Row Scope-008 Decision Register (`P10B-01`..`P10B-03`)

| # | Decision Group | Existing Active Permission | Live Phase 10A 10k Footprint (`phase10a-diagnosis.v1.json`) | Primary Verdict | Adversarial Verdict | Final Scope-008 Disposition | Contract / Decision Key in `AUTHORITY_V2.scope-008.json` |
| :-: | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | **`SCOPE-1`** (Solo-host outside Mệnh) | `MDC-D8A/1#D8A-SOLO` (`AUTHORITY_V1`, Mệnh only); `MDC-CT13/1#CT13-SOLO` (24 new units) | `24,652` `not_evaluable` (`19,266` primary) + `2,835` `undet_peer` (`1,342` primary) | `NARROW` | `CONCUR_NARROW` (`F-B1-04/06/07/08`) | **ADOPT (`NARROW`)** | **`MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG`** |
| **2** | **`EX-1`** (Exclusion-tail generalization) | `MDC-D8/1#D8-REG` (`AUTHORITY_V1`, 1 Mệnh unit) | `9,705` `not_evaluable` (`8,886` primary) + `90` `undet_peer` | `NARROW` | `TIGHTEN` (`F-B1-03/05/07`) | **ADOPT (`NARROW` + tightened guard)** | **`MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL`** |
| **3** | **`B3-ADJ-v1-016`** (Bare `加/見` opposite-palace locus) | None (`CONVENTIONS` proposed; contradicted by active `P2-KIAN`, `P2-SISHA`, `SUP-ZONE`) | `4,788` `not_evaluable` (`2,983` Regime A + `1,805` Regime B) | `REJECT` | `CONCUR_REJECT` | **REJECT (Keep Fail-Closed)** | None (omitted) |
| **4** | **`CO-1`** (Co-host non-netting beyond `P2:liem_trinh:quan_loc:1`) | `MDC-CT13/1#CO1-REPORT-BOTH` (`quan_loc:1` r2 only) & `MDC-P2SETS/1#P2-RECIPROCAL` (5 named pairs) | `6,449` `not_evaluable` (`634` primary) + `17` `undet_peer` | `NARROW` | `TIGHTEN` (`F-B2-01/02/03`) | **ADOPT (`NARROW` + tightened guard)** | **`MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET`** |
| **5** | **`Q-BR-01a`** (`閑` Nhàn brightness) | `MDC-D1-D6/1#D1` (Mệnh R12), `MDC-P2BR/1#P2-BR` (`OD-D1D6-P2-01` `Q1b` + `OD-D1D6-P2-01a`), `OD-QBR01A-01` | `501` `not_evaluable` (`468` `OVERLAY_PENDING_QBR01A` + `33` `OVERLAY_ONLY`) | `DEFER` | `CONCUR_DEFER` (`F-B2-04`) | **DEFER (Uphold Fail-Closed)** | None (omitted) |
| **6** | **`DN_BOUNDARY_OPEN`** (Thái Dương 10 intermediate hours) | `MDC-D1-D6/1#DN-COMBINED`, `MDC-P2BR/1#P2-BR-DN` (`OD-D1D6-P2-01` `Q3`), `MDC-CT13/1#OD-CT13-01` (`子`/`午` only) | `1,670` `not_evaluable` | `DEFER` | `CONCUR_DEFER` (`F-B2-05/06`) | **DEFER (Uphold `DN-AGREE/1`)** | None (omitted) |
| **7** | **`MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01`** (Supporting brightness: `van_xuong`, `hoa_tinh`, `linh_tinh`, `huu_bat`) | `MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01` (`AUTHORITY_V2.scope-004.json`, Option A fail-closed) | `656` `not_evaluable` (`BRIGHTNESS_UNAPPROVED`) | `DEFER` | `CONCUR_DEFER` (`F-B2-07`) | **DEFER (Uphold `scope-004` Opt A)** | None (omitted) |

---

## 2. Related Requests Explicitly Separated Outside Scope-008 (`P10B-01`)

- **`OD-SUP-KV-01`** (`docs/planning/adoption/OD-SUP-KV-01.decision.md`, `DEFERRED_UNADOPTED` — joint `天魁天鉞` `ANY` vs `ALL` semantics blocking 12 supporting cells): **OUTSIDE Scope-008** (untouched).
- **`OD-SUP-QUANTITY-01`** (`眾吉星` / `吉星多` / `加殺多` numeric threshold undefined): **OUTSIDE Scope-008** (untouched).

---

## 3. Non-Delegable Holds & Two-PR Boundary Preserved

- Preserved unchanged: `GATE-PLATE-NAJ-03` (`expertVerified: false`), `GATE-HIST-AUTH-04` (`sourceAuthentication: "UNRESOLVED"`), `OD-RIGHTS-WIKISOURCE-02` (`rights: "UNRESOLVED"`), `OD-SRC-TB-01`, `P3:formation:tai_loc_giap_ma:1` (`WITHHELD`), `M0`/`M1` `DEFERRED`, `Docker` `DEFERRED`.
- **Two-PR Authority Sequence:** Adoption PR A (`P10B-04`, 2-commit `--no-ff` merge) introduces `AUTHORITY_V2.scope-008.json` and the `3` `AI_DELEGATED_DOMAIN_DECISION` records while keeping `V3_DOMAIN_AUTHORITY_V2_BASE` unchanged at `cef7ab00...`. Runtime activation occurs strictly in separate post-merge Base-Move PR B (`P10B-05`, raising active keys from `71` → `74`).
