# Decision Memo — `MDC-SUPSET/1` (Supporting Star Operand Sets: `吉星` & `煞星`)

- **Status:** `DRAFT_PENDING_LEAD_SELECTION` / **`INERT`** (staged `contractSpec` wired in `contracts.js` [`S9-12`]; not in `AUTHORITY_V2.genesis.json` or `V2_SCOPE_EXTENSIONS`, no pin in `adoptionPins.v2.json`, inactive on trusted `AUTHORITY_V2` base).

## 1. Problem Statement
`MDC-P2SETS/1` (`backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_SETS.md`) defines `P2-JI`, `P2-SISHA`, and `P2-SHA` exclusively for Wave 5 major-star P2 units (`contracts.js`). Likewise, `MDC-SUPCTX/1` explicitly leaves `吉`/`吉星`/`諸吉`/`會吉` and bare `殺`/`諸殺` `UNRESOLVED`.

As a result, supporting-star units across Wave 3 (`16` blocked candidates, including `7` standalone set-blocked cells `kinh_duong:tat_ach`, `da_la:dien_trach`, `linh_tinh:phuc_duc`, `dia_kiep:menh:1`, `loc_ton:quan_loc`, `loc_ton:tu_tuc`, `thien_ma:phu_the`) and `loc_ton:dien_trach` (`J2:783`, `會吉星承祖業榮昌`) fail closed (`P2_DECISION_PENDING` / `UNRESOLVED`) until a supporting-scope contract defines set membership and **host self-exclusion**.

## 2. Structural Self-Exclusion Requirement
Five supporting-star families are **members of `JI-B'` itself**:
`文昌` (`van_xuong`), `文曲` (`van_khuc`), `左輔` (`ta_phu`), `右弼` (`huu_bat`), `天魁` (`thien_khoi`), `天鉞` (`thien_viet`), `天馬` (`thien_ma`).
Without explicit **host & co-host self-exclusion** (`EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH`), evaluating `吉星` on `van_xuong:dien_trach` (`加吉星`) or `van_khuc:phu_the` (`諸吉`) would trivially self-match the host star itself.

Similarly, `擎羊` (`kinh_duong`), `陀羅` (`da_la`), `火星` (`hoa_tinh`), and `鈴星` (`linh_tinh`) belong to `SISHA` (`四殺`), so `SUP-SISHA` / `SUP-SHA` must exclude the host star and declared co-hosts from matching the set predicate.

## 3. Exact Owner Choices
- **Q1 (`SUP-JI` — Auspicious Set `吉`/`吉星`/`諸吉`/`會吉`/`加吉`):**
  - **Option A (Recommended — `JI_B_PRIME_WITH_SELF_EXCLUSION`):** Mirrors `P2-JI` (`左輔`, `右弼`, `文昌`, `文曲`, `天魁`, `天鉞`, `天馬`), keeps `祿存` + listed major stars in the disclosed `UNRESOLVED` wider arm, keeps `化祿`/`化權`/`化科` under D-3, excludes `貴`, and **strictly excludes the host star and declared co-hosts** from matching `JI-B'`. Requires `MDC-SUPCTX/1#SUP-ZONE`.
  - **Option B (Strict bar):** Keep all supporting `吉星`/`諸吉`/`會吉` clauses `UNRESOLVED`.
- **Q2 (`SUP-SISHA` & `SUP-SHA` — Malefic Sets `四殺` & bare `殺`/`煞`):**
  - **Option A (Recommended):** Mirrors `P2-SISHA` (`擎羊`, `陀羅`, `火星`, `鈴星` in host palace; `空劫`/`忌`/`諸殺` excluded and returning `NO_MATCH` under `SUP-SISHA`; `三方`/opposite stays `UNRESOLVED`) and `P2-SHA` narrowed (four `SISHA` core members match in host, while `七殺`, `地空`, `地劫`, `劫殺` sitting in the host palace without a core `SISHA` match evaluate `UNRESOLVED` with `SHA_WIDER_ARM_UNRESOLVED`), plus **strict host & co-host self-exclusion**.
- **Q3 (`loc_ton:dien_trach` `J2:783` `會吉星承祖業榮昌`):**
  - Authorize `MDC-SUPSET/1#SUP-JI` (+ `MDC-SUPCTX/1#SUP-ZONE`) only for `loc_ton:dien_trach` successor review; note `祿存` itself is in the wider arm, not the core 7 `JI-B'` set, while non-self-matching `三方` vs host `會` follows `SUP-ZONE` fail-closed rules.
- **Q4 (Adoption Posture):** Staged `DRAFT_PENDING_LEAD_SELECTION` / `INERT` (`AUTHORITY_V2.scope-supset.staged.json`).

## 4. Non-Goals & Fail-Closed Boundaries
- Does **not** relax `P2:loc_ton:dien_trach:1` (remains `HOLD_DO_NOT_SUBMIT` due to omitted adverse clause).
- Does **not** decide `貴星`, `諸殺`, `兇殺`, `惡殺`, `耗殺`, `Tứ Hóa`, `MDC-SUPCTX/1`, `MDC-SUPBR/1`, or `MDC-SUPGRP/1`.
- Activates nothing without an explicit reviewed Owner adoption commit & pin on `main`.
