# Decision Contract — `MDC-P2-EX1/1` (`P2-EX1-ENTRY-TAIL-EXCL`)

- **Contract ID:** `MDC-P2-EX1/1`
- **Adoption Name:** `P2-EX1`
- **Decision Spec ID:** `P2-EX1-DFR/1` (`docs/planning/adoption/contracts-2026-12-29/p2-ex1-decisions.v1.json`)
- **Decision Key:** `MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL`
- **Authority Lane:** `AUTHORITY_V2` (`AUTHORITY_V2.scope-008.json`)
- **Delegation Reference:** `OD-DEL-CARBON-PHASE10-01` (`OWNER-DELEGATION-2026-12-29`, `AI_DELEGATED_DOMAIN_DECISION`)
- **Governance Status:** `PROPOSED_AWAITING_OWNER_MERGE_TO_MAIN` · `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `expertVerified: false` · `claimedReleasedDelta: 0`

## Statement `S1` — Conservative Non-Mệnh `ENTRY_LEVEL` Adverse-Tail Exclusion Settlement (`EXCLUDED` Only)

1. **Authorized Scope:** Applies strictly to non-Mệnh `toan_thu` `J2:553–847` P2 major-star units (`isJ2BoundUnit(unit) === true`, `chartRef.schoolId === 'vn-tam-hop-default'`, host star in the 14 major stars, target palace in the 11 non-Mệnh function palaces, `!m3.units.has(unitId)`) whose compiled `exclusion` AST encodes `ENTRY_LEVEL` attachment of an own-entry contrary adverse tail (`115` eligible released units = `113` `PAIR_LEVEL`-only + `2` `NO_TAIL`-only; `P2:cu_mon:tu_tuc:1` remains `WITHHELD`).
2. **Exact Runtime Settlement Rule (Incorporating Adversarial Guardrails `F-B1-03` & `F-B1-05`):**
   - Requires `calendarCertainty === 'COMPUTED'`, `inventory.complete === true`, `errors.length === 0`, `unresolved.length === 0`, `meta.reasons.length === 0`, `meta.flags.length === 0`, and `!uncomputableAlternatives.some(u => u.convention === 'EX-1' && u.alternativeMissing !== true)`.
   - Requires **`intrinsicResult === 'EXCLUDED'`**.
   - **Unit-level & per-check dual-alternative guard (`F-B1-03`):**
     1. Rejects any unit whose `EX-1` alternative checks include an `ENTRY_LEVEL` alternative (`!allEx1Checks.some(c => altName(c.alternative) === 'ENTRY_LEVEL')`), wholly excluding competing-count units such as `P2:cu_mon:tu_tuc:2` (`J2:617 有吉星同二人`, which carries both `PAIR_LEVEL` at `$.items[0]` and `ENTRY_LEVEL` at `$.items[2]`); AND
     2. Requires `decisiveEx1Checks.length > 0 && decisiveEx1Checks.every(c => c.side === 'exclusion' && (altName(c.alternative) === 'PAIR_LEVEL' || altName(c.alternative) === 'NO_TAIL'))`.
   - When all guards hold, `'EX-1'` is removed from `conventions` while keeping **`result === 'EXCLUDED'`** intact.
3. **Multi-Profile `L-10` Conjunction (`F-B1-05`):** On `MDC-D3/1#L-10` multi-profile runs, clearance executes independently per Tứ Hóa profile and the merged `conventions` list preserves the sorted union of remaining conventions across all profiles.
4. **Strict Preservation & Non-Expansion Invariants:**
   - **Zero positive readings manufactured:** Never alters `APPLIES` or `APPLIES_UNDER_CONVENTION` and never adds `MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL` to `meta.decisions` on positive runs (`72` `servedUnder` records remain digest-compatible; `0 / 115` prose revisions needed).
   - **Unknown & opposite-palace operands stay `UNRESOLVED`:** `D-04` `Thiên Không` arms (`P2:thien_luong:tai_bach:1`, `P2:pha_quan:tai_bach:1,2`), `RU.UNDEFINED_SET`, `BRIGHTNESS_UNAPPROVED`, profile-dependent `Tứ Hóa`, and opposite-palace `UNRESOLVED` arms return `intrinsicResult === 'UNRESOLVED'` and are never cleared.
   - **Co-occurring conventions stay intact:** Decisive `CO-1`, `DSP-12`, `DSP-64`, `B3-ADJ-v1-016` remain in `conventions` unless authorized by their own active contract.
   - **`MDC-LEVELC/2` negative-control block preserved:** Settled outcomes keep `result === 'EXCLUDED'` (`!== 'DOES_NOT_APPLY'`), blocking `derived_fallback`.
   - **`Mệnh` isolation:** `P2M3:vu_khuc:menh:04a` remains governed strictly by `MDC-D8/1#D8-REG` (`AUTHORITY_V1`).

## Explicit `leftUnresolved`

- Competing favourable modifier/count attachment (`P2:cu_mon:tu_tuc:2` `J2:617 有吉星同二人`, carrying `ENTRY_LEVEL` `EX-1` alternative).
- Whether detached end-of-entry adverse tails in `J2:553–847` can ever be promoted to separate standalone adverse readings or omitted via `PAIR_LEVEL` to permit positive readings.
- Unknown/unapproved tail operands (`D-04` `Thiên Không`, `RU.UNDEFINED_SET`, unapproved brightness, disputed `Tứ Hóa`) and same-direction adverse gradation counts (`J2:506`).
- `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.
