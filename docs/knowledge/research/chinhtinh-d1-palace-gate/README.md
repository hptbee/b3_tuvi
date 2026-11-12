# chinhtinh D-1 palace-gate packet (research only, nothing adopted)

**2026-11-13. Successor of [`../chinhtinh-d1-ready/`](../chinhtinh-d1-ready/README.md).** The earlier packet is listed in `scripts/research/frozen-research-manifest.json`, so it is never rewritten. Its README, generators and generated files stay as they were. This packet re-runs the same scripts against the production D-1 hook after the D-1 palace gate (PR #560).

## What changed

- **The committed D-1 record does not authorize palace brightness.** `docs/planning/adoption/v2/M3-D1-D6.ai-delegated.v2.json` scopes D-1 and DN-COMBINED to Mệnh. Its `scope.leftUnresolved` lists "DK.D1 extension to P2 palace units". The contract `docs/planning/M3_DECISION_CONTRACT_D1_D6.md` is Mệnh-scoped as well.
- **The production gate now refuses palace brightness.** `createD1Hook` (`backend/src/knowledge/semantics/domainContracts/d1Brightness.js`) decides only brightness leaves that target `menh`. For any other target:
  - Thái Dương returns `DN_GRADE_OPEN`, even with DN-COMBINED active.
  - Every other star returns `PALACE_BRIGHTNESS_NOT_DECIDED`.

  Two further guards apply:
  - `MDC-D1-D6/1#D1` is no longer P2-reachable, so a palace unit that lists it fails to compile.
  - `p2PendingOutcome` never lifts such a unit.

  No bypass is used here. These scripts only record what the production hook answers.
- **The earlier per-palace tallies are superseded.** That covers the `../chinhtinh-d1-ready/` result "1 of 30 cells grade-decided under synthetic D1-B (no_boc:cu_mon)" and its DOES_NOT_APPLY witness. Under the gate, every one of the 29 palace cells is UNRESOLVED in all three states (`today`, `d1b`, `d1bPlusDnCombined`). The reason is `PALACE_BRIGHTNESS_NOT_DECIDED`, or `DN_GRADE_OPEN` for Thái Dương.
  - The one Mệnh row, `menh:thien_dong`, is unchanged. Its grades are decided under synthetic D1-B, and it still fails on its D-3 operands.
  - Result: `pass: []`, `fail`: all 30 cells.
- **A future palace-brightness decision must re-run a per-palace simulation.** Such a decision (proposed `MDC-P2BR/1`) would need its own record, its own key and its own evaluator. That simulation must use the new evaluator. It must not reuse the Mệnh-scoped D-1 hook or the superseded tallies.

## Files

| File | What |
| --- | --- |
| `simulate-d1b.mjs` → `simulation.generated.json` | The `../chinhtinh-d1-ready/simulate-d1b.mjs` simulation (same 30 D-1-only cells, same frozen 1152-chart grid, sha256 `832ede7a…b630`), re-run under the gate. |
| `candidate-witnesses.mjs` → `witnesses.generated.json` | The unregistered candidate `../chinhtinh-d1-ready/candidate-units.json` (No Bộc Cự Môn). It is UNRESOLVED (`PALACE_BRIGHTNESS_NOT_DECIDED`) on every solo-host chart, both today and under synthetic D1-B. |
| `validate-d1-ready.mjs`, `validate-d1-ready.test.mjs` | Re-runs both generators with `--check`. It also checks that no palace row is decided and that the candidate does not pass. A pass would mean the gate was bypassed. |

Run `node --test docs/knowledge/research/chinhtinh-d1-palace-gate/validate-d1-ready.test.mjs`.

Nothing here adopts, pins, activates, registers, reviews or releases anything. No release artifact, ledger or authority record changes.
