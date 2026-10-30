# Engineering handoff: T01 remaining work

This handoff is for the Codex engineering owner. Current behaviour stays as it is:
- execution `NONE`;
- `interpretation: null`;
- method `NONE`;
- publication `WITHHELD`.

None of the tasks below activates T01 meaning.

## 1. Independently implementable now (decision-free)

These tasks are private and calculation/preparation only. None changes contract semantics or the canonical proposal `contentDigest`. Each is its own reviewed PR.

| # | Task | Files | Acceptance |
| --- | --- | --- | --- |
| E-1 | Readiness must require a viewing lunar-year identity, not just a branch. The binding emits `MISSING_VIEW_LUNAR_YEAR_IDENTITY` instead of empty reasons (G-2). This is the required-fact rule already in the frozen source binding (`VIEWING_LUNAR_YEAR_IDENTITY`). | `temporalClauseReadiness.js:13-15`, `temporalCanonicalProposal.js:72,81` | S-U06: readiness `BLOCKED`, binding reason non-empty |
| E-3a | A private helper computes the alternative Mệnh for the leap-month split and the 23:xx rollover, with unit tests. It is not yet attached to the binding (G-3). | new helper under `backend/src/time/` | Equals `independent.alternativeMenh` for S-P06, S-P07, S-N07 and S-N08 |
| E-4a | A private helper returns the B3 Tết date of a civil year (calendar fact only; no Lập Xuân) | `backend/src/calendar/` | Scanned range 01-21 to 02-20 |
| E-7 | Port this packet's **current observed** fields into a backend unit test. It must not assert expected applicability. | `backend/test/` + `runTests.mjs` + `TEST_FIXTURES.md` | Unit tests first, per [TEST_STRATEGY](../../../engineering/quality/TEST_STRATEGY.md) |
| E-8 | Correct CURRENT_STATUS F-02/F-24: PR #270 implemented the guard (G-1) | `docs/planning/CURRENT_STATUS.md` | Doc-only. The maintainer decides. |
| E-9 | Add a regression proving that a phrase-only match (W1's second 禍福尤緊) cannot satisfy the source binding. The code already checks exact spans (G-10). | `backend/test/` | A moved span is rejected |

Keep the four admitted calculation profiles, the T05 annual Mã foundation and the reviewer registry unchanged.

## 2. Dependent on owner adoption (D-T01-1 to D-T01-5)

These change contract semantics or identity. They are implemented only after adoption. Their resulting digests go into a reviewed confirmation record ([DECISIONS D-T01-1](DECISIONS.md#d-t01-1-contract-adoption)).

| # | Task | Decides or needs | Notes |
| --- | --- | --- | --- |
| E-2 | Pre-applicability `REJECTED_REQUEST` / `REJECTED_BINDING` in the binding (proposal schema `b3.temporal-canonical-binding/2`; keep `/1` for existing callers), covering G-5 and G-11 | D-T01-1 | S-R05, S-R06, S-R13, S-R14, S-R15 |
| E-3b | Attach the E-3a alternatives and the decisive/nondecisive convention lists to the Mệnh operand | D-T01-3 (A/B/C) | S-P06, S-P07, S-N07, S-N08 |
| E-4b | Write the Tết/Lập Xuân window flag and neighbouring branch into the period identity | D-T01-3 (A only). The Lập Xuân bounds are AI recall, so this would put recall into runtime identity. | S-N02, S-N03 |
| E-5 | Convention registry: reject unregistered values with `UNSUPPORTED_CONVENTION_VALUE` | D-T01-1 | S-R12; S-P09 unchanged |
| E-6 | Role fields and the typed mapping (G-7); natal operand bound to the natal profile (G-8); per-operand `bindingDigest` (G-9). Use a typed wrapper; do not edit frozen research. | D-T01-1, D-T01-4 | New definition digest; old digests are rejected |

**G-7 deferral.** No code change is made before D-T01-4. Until then the overloaded `sourceProfileId` stays as it is, and S-R02 keeps refusing the family id as a technical id.

## 3. Dependent on M3 / M5

- **Rule E cross-layer relations.** A natal Mệnh unit with a declared `peerEffect` versus T01, and an explicit temporal-to-natal overlap mapping, need:
  - M5 "Make Rule E cross-palace semantics explicit" (`applicability.js:317-318`);
  - M3 natal Mệnh units.

  Until then a result carries `declaredPeers: []` and `crossLayerOverlap: NOT_DECLARED`.
- **Canonical evaluator integration** of the typed `same_branch` predicate with temporal operands. It reuses the M3 typed-predicate engine (#277) and the generalized V3 applicability (#273). No research evaluator.

## 4. Dependent on publication governance

- Registered digest-bound AI editorial verification of the proposed Vietnamese text (`v3-p7-t01-editorial-candidate`) under `b3-release-policy/3`. It is not done.
- A versioned temporal public DTO extension. The current `b3.v3-public-interpretations/1` is natal-only.
- The P4/P5 dependency, or an owner exception.
- An explicit owner publication authorization (D-T01-6). T01 never auto-publishes.

## 5. Effect of these tasks on this packet

This packet is frozen once merged. Its validator pins the T01 code files (`source-pins.json` upstream). Its node:test re-observes the engine.

Any task that touches those files makes the old evidence stale:
- E-1 drifts S-U06.
- E-2 drifts S-R05, S-R06, S-R13 and S-R14.
- E-5 drifts S-R12.
- E-3b, E-4b and E-6 change binding shapes and digests.

**Do not edit this packet.** Supersede it with a new research packet that re-observes against the changed code and cites this one. The static validator here then reports upstream drift by design.

## Sequence

1. Decision-free tasks: E-1, E-3a, E-4a, E-7, E-8, E-9.
2. Independent contract review of this delta.
3. Owner decisions D-T01-1 to D-T01-5, with the delta pinned by hash.
4. E-2, E-3b, E-4b, E-5, E-6, then a confirmation record of the new digests.
5. Private evaluator (M7.3), after the M5/M3 Rule E inputs.
6. Regressions (M7.4) in a superseding packet.
7. Editorial review and D-T01-6 (M7.5).
