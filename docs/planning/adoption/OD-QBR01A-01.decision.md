# OD-QBR01A-01: Narrowed Kleene Option B for Masked Exclusion-Side `OVERLAY_PENDING_QBR01A` (`P2:vu_khuc:tat_ach:1`)

## How this decision was given and recorded

- On `2026-12-06`, the repository owner issued explicit written delegation **`OD-DEL-CARBON-ULTIMATE-01`** at [`https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-7455652225`](https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-7455652225), authorizing **`gemini-4-carbon-high`** to evaluate and decide eligible domain rulings across the `ULTIMATE-SUPPORTING` scope under dual-pass primary + independent adversarial verification, while holding non-delegable external-witness, rights, source-authentication, and quarantined gates closed.
- Under `OD-DEL-CARBON-ULTIMATE-01`, two independent `gemini-4-carbon-high` passes examined Family 9 (`OD-QBR01A-01`, pinned spec `Q-BR-01A.spec.json` `1a3cedb0c0c0d4e66892f6dd898d72957392a58a5dff52f6006e9e73b0bfe6b3`):
  - Primary domain analysis: [ULTIMATE-SUPPORTING.primary-analysis.md](records-2026-12-06/ULTIMATE-SUPPORTING.primary-analysis.md) (`sha256: 614a962cb29a2b172a0a2d4ed89b5c8939010356327bf178a997f3bf063844a2`, §3.9).
  - Independent adversarial review: [ULTIMATE-SUPPORTING.adversarial-review.md](records-2026-12-06/ULTIMATE-SUPPORTING.adversarial-review.md) (`sha256: 1a14eaeda8468459429509e1a0873a3e29d42d05276d275ddc11b46b872b04f6`, §4.9).
- Both passes converged on **`ADOPT_WITH_CONDITIONS` / `UPHOLD_WITH_CONDITIONS` for Narrowed Option B (`MASKED_UNRESOLVED_NON_BLOCKING_WHEN_CONJUNCT_FALSE`)** and explicitly rejected Option C (mutating `sourceBrightness.js` before human woodblock verification `HWF-05`).
- Under the simplified owner-decision workflow (effective `2026-11-01`), no cryptographic key or commit signature is required or claimed. No human is named as the author of the delegated AI domain analysis.

## Problem & Structural Scope

On released unit `P2:vu_khuc:tat_ach:1`, exclusion subtree `$.items[1]` encodes `and(brightness(vu_khuc, ["H"]), or(kinh_duong, da_la, hoa_tinh, linh_tinh))`. Because *Tử Vi Đẩu Số Toàn Thư* quyển 2 carries a seatless `陷` clause for `vu_khuc` without naming an explicit branch table for `H`, `MDC-P2BR/1` evaluates `brightness(vu_khuc, ["H"])` to `UNRESOLVED` with reason `OVERLAY_PENDING_QBR01A` whenever `vu_khuc` sits at Thìn or Tuất (`入廟`).

- When all four `四殺` (`kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`) are **absent**, the sibling conjunct `or(kinh_duong, da_la, hoa_tinh, linh_tinh)` evaluates determinately to `NO_MATCH`. By strong Kleene conjunction (`NO_MATCH ∧ UNRESOLVED = NO_MATCH`), the `and(...)` exclusion subtree evaluates to `NO_MATCH` and places the `OVERLAY_PENDING_QBR01A` row in `base.maskedUnresolved`. Previously, `leafReasons(base)` merged `base.maskedUnresolved` unconditionally into `meta.reasons`, blocking `servedUnderDecision` (`meta.reasons` non-empty) and returning `availability: 'not_evaluable'` even though no `四殺` star existed to trigger the exclusion.
- Conversely, when any `四殺` star **is** present (in the host palace or via the sibling `P2-KIAN` opposite-zone arm), the `OVERLAY_PENDING_QBR01A` row or sibling `UNRESOLVED` arm is **not** masked (`base.unresolved`), so the exclusion cannot be ruled out without `HWF-05`.

## Decision as implemented (`OD-QBR01A-01`)

1. **Narrowed Option B in `p2PendingOutcome` only:** In `backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js`, helper `p2PendingLeafReasons(result)` is wired exclusively at `p2PendingOutcome` (leaving `m3Intrinsic` `leafReasons(base)` across all `313` M3 units unchanged).
2. **Strict exclusion-masking predicate:** `p2PendingLeafReasons(result)` omits a trace row from `result.maskedUnresolved` if and only if:
   - `r.side === 'exclusion'`, and
   - `Array.isArray(r.contract?.reasons) && r.contract.reasons.length > 0 && r.contract.reasons.every(x => x === 'OVERLAY_PENDING_QBR01A')`.
3. **Preserved fail-closed invariants:**
   - Condition-side `OVERLAY_PENDING_QBR01A` rows (including any `or(MATCH, UNRESOLVED)` positive tree) are **never** omitted.
   - Unmasked exclusion-side `OVERLAY_PENDING_QBR01A` rows (`base.unresolved`, when one or more `四殺` sit in `tat_ach` at Thìn or Tuất) remain in `meta.reasons`, keeping `P2:vu_khuc:tat_ach:1` at `availability: 'not_evaluable'`.
   - Opposite-palace (`xung chiếu`) `四殺` encounters continue to withhold or exclude via the sibling `P2-KIAN` exclusion arm.
   - `base.maskedUnresolved` diagnostic trace metadata is retained intact on the underlying evaluation result.

## What it does not decide

- Does **not** adopt Option C or alter `sourceBrightness.js` seatless-`陷` tables (`HWF-05` human plate check remains open).
- Does **not** weaken `m3Intrinsic` (`M3:menh:that_sat:02`, `M3:menh:thai_duong:02a`, or any `D3` `hoaGuards`).
- Does **not** authenticate any source or clear any rights.
