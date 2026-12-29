# Decision Contract — `MDC-P2-SCOPE1/1` (`P2-SCOPE1-LISTED-PAIR-NEG`)

- **Contract ID:** `MDC-P2-SCOPE1/1`
- **Adoption Name:** `P2-SCOPE1`
- **Decision Spec ID:** `P2-SCOPE1-DFR/1` (`docs/planning/adoption/contracts-2026-12-29/p2-scope1-decisions.v1.json`)
- **Decision Key:** `MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG`
- **Authority Lane:** `AUTHORITY_V2` (`AUTHORITY_V2.scope-008.json`)
- **Delegation Reference:** `OD-DEL-CARBON-PHASE10-01` (`OWNER-DELEGATION-2026-12-29`, `AI_DELEGATED_DOMAIN_DECISION`)
- **Governance Status:** `PROPOSED_AWAITING_OWNER_MERGE_TO_MAIN` · `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `expertVerified: false` · `claimedReleasedDelta: 0`

## Statement `S1` — Non-Mệnh Listed-Pair Negative Settlement (`DOES_NOT_APPLY` Only)

1. **Authorized Scope:** Applies strictly to non-Mệnh `toan_thu` `J2:553–847` P2 major-star solo-host units (`isJ2BoundUnit(unit) === true`, `chartRef.schoolId === 'vn-tam-hop-default'`, host star in the 14 major stars, target palace in the 11 non-Mệnh function palaces `{huynh_de, phu_the, tu_tuc, tai_bach, tat_ach, thien_di, no_boc, quan_loc, dien_trach, phuc_duc, phu_mau}`, `!m3.units.has(unitId)`).
2. **Exact Runtime Settlement Rule:** When `calendarCertainty === 'COMPUTED'`, `mainStarInventory` at `target` is complete (`inventory.complete === true`), `errors.length === 0`, `unresolved.length === 0`, `meta.reasons.length === 0`, `meta.flags.length === 0`, no broken/unbound `SCOPE-1` alternative exists (`!uncomputableAlternatives.some(u => u.convention === 'SCOPE-1' && u.alternativeMissing !== true)`), and a listed co-host main star `X` occupies `target` (or the clause is branch-restricted to solo-only seats such as `P2:pha_quan:dien_trach:1` `J2:779`) such that the unit's compiled predicate evaluates deterministically to **`intrinsicResult === 'DOES_NOT_APPLY'`** with decisive `SCOPE-1` alternative(s) on `condition` (`ADD` / `SOLO_GATE_REMOVE`), `'SCOPE-1'` is cleared from `conventions` so the unit settles to convention-free **`DOES_NOT_APPLY`**.
3. **Multi-Profile `L-10` Conjunction:** On `MDC-D3/1#L-10` multi-profile evaluations, clearance runs per profile across all unique Tứ Hóa runs and the merged `conventions` array retains the sorted union of remaining conventions across every profile.
4. **Strict Preservation & Non-Expansion Invariants:**
   - **Unlisted co-hosts stay `UNRESOLVED`:** All `35` `NM-S1-B` units carrying explicit `and(same_palace(target, [host, Y]), unresolved)` arms for omitted co-hosts `Y` evaluate to `intrinsicResult === 'UNRESOLVED'` and MUST remain `UNRESOLVED` (`not_evaluable`).
   - **`Mệnh` stays isolated in `AUTHORITY_V1`:** All `14` M3 `Mệnh` `SCOPE-1` units and `P3:formation:phiem_thuy_dao_hoa:1` remain governed exclusively by `MDC-D8A/1#D8A-SOLO` (`AUTHORITY_V1`).
   - **Zero `servedUnder` positive-path mutation & zero prose drift:** `MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG` is NEVER added to `meta.decisions` on `POSITIVE` (`APPLIES` / `APPLIES_UNDER_CONVENTION`) outcomes, preserving `sortedEqual(meta.decisions, declared.decisions)` on all `58` existing `servedUnder` `SCOPE-1` records (`0 / 77` prose revisions required; `0` `MDC-LEVELC/2` `derived_fallback` activations because `0 / 168` major cells overlap `LEVEL_C`).
   - **Incomplete host inventory stays `UNRESOLVED`:** Missing `mainStarInventory` emits `HOST_STARS_INVENTORY_INCOMPLETE` (`UNRESOLVED`) and is never cleared.
   - **Zero automatic V3 releases:** Activates `0` new V3 release records.

## Explicit `leftUnresolved`

- Unlisted co-host seats where the host star's own `J2:553–847` palace entry omits `Y同` (`35` `NM-S1-B` units).
- Co-hosted `Mệnh` placements on M3 solo-opening units (`MDC-D8A/1#D8A-SOLO` `leftUnresolved`).
- Non-`toan_thu` schools, non-`COMPUTED` calendar certainty, and incomplete main-star inventories.
- `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.
