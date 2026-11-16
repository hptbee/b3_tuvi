# Supporting-Star Brightness Decision Contract (`MDC-SUPBR/1`)

> **Status:** `DRAFT_PENDING_LEAD_SELECTION` — **INERT / NOT ADOPTED**. Registered in `contracts.js` as an inactive draft specification only. Grants **no** runtime authority, **no** editorial approval, and **no** publication eligibility.

## 1. Scope & Boundary

- **Contract ID:** `MDC-SUPBR/1`
- **Decision Key:** `MDC-SUPBR/1#SUP-BR`
- **Bound Source Profile:** `supbr-j2-wave3` v1 (`backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json`), sourced exclusively from `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (`iztro-juan2-2f00e2ab0c80`).
- **In-Contract Supporting Stars (3):**
  1. `van_khuc` (`J2:404–407`, 12 branches: `子辰申` `得地`, `丑巳酉` `入廟`, `寅` `和平`, `卯未亥` `旺地`, `午戌` `陷地`)
  2. `kinh_duong` (`J2:454–455`, 8 reachable branches: `辰戌丑未` `入廟`, `子午卯酉` `陷地`; `寅申巳亥` structurally impossible / `NOT_LISTED`)
  3. `da_la` (`J2:468–469`, 8 reachable branches: `辰戌丑未` `入廟`, `寅申巳亥` `陷地`; `子午卯酉` structurally impossible / `NOT_LISTED`)
- **Out-of-Scope:**
  - Major-star `MDC-P2BR/1` and `MDC-D1-D6/1` authority never extends to supporting stars.
  - Supporting contextual contract `MDC-SUPCTX/1` remains completely independent; units requiring both must satisfy both gates separately.
  - All other 26 brightness-conditioned supporting cells (`van_xuong`, `hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `loc_ton:menh`) remain outside `MDC-SUPBR/1`.
  - Unmapped terms such as `閑宮` (`J2:459`) remain `UNRESOLVED` (`UNMAPPED_BRIGHTNESS_TOKEN` / `MISSING_REFERENT`).

## 2. Fail-Closed Guarantees

1. Unadopted contract (`!active.has('MDC-SUPBR/1#SUP-BR')`) → `UNRESOLVED` (`P2_DECISION_NOT_ACTIVE:MDC-SUPBR/1#SUP-BR` / `BRIGHTNESS_UNAPPROVED`).
2. Star outside `{van_khuc, kinh_duong, da_la}` → `UNRESOLVED` (`STAR_NOT_IN_SUPBR_CONTRACT`).
3. Structurally impossible chart placement (`kinh_duong` at `寅/巳/申/亥`; `da_la` at `子/卯/午/酉`) → `UNRESOLVED` (`IMPOSSIBLE_CHART_GEOMETRY`).
4. Missing/mismatched profile pin or `contentSha256` → `UNRESOLVED` (`PROFILE_HASH_MISMATCH`).
5. Unmapped token (e.g. `閑宮`) or `UNRESOLVED` cell → `UNRESOLVED` (`UNMAPPED_BRIGHTNESS_TOKEN` / `UNKNOWN_CELL`).
6. Engine `starStatus.json` brightness is never used for evaluation (display attribution only, if present).
