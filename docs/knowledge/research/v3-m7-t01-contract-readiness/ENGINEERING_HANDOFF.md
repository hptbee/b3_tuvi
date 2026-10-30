# Engineering handoff: T01 remaining work

This handoff is for the Codex engineering owner. Current behaviour stays as it is:
- execution `NONE`;
- `interpretation: null`;
- method `NONE`;
- publication `WITHHELD`.

None of the tasks below activates T01 meaning.

## 1. Independently implementable now

Private, calculation/preparation only. No adoption is needed; each is its own reviewed PR.

| # | Task | Files | Acceptance |
| --- | --- | --- | --- |
| E-1 | Readiness must require a viewing lunar-year identity, not just a branch (G-2). The canonical binding emits `MISSING_VIEW_LUNAR_YEAR_IDENTITY` when it is absent. | `temporalClauseReadiness.js:13-15`, `temporalCanonicalProposal.js:72,81` | S-U06 gives readiness `BLOCKED` and a non-empty binding reason. Every other scenario observation is unchanged. |
| E-2 | Distinguish an inconsistent request from missing input in the binding (G-5). Add `bindingStatus: REJECTED_REQUEST` (proposal schema revision `b3.temporal-canonical-binding/2`), keeping the `/1` shape for existing callers. | `temporalCanonicalProposal.js` | S-R05 and S-R06 report rejection, not `NOT_EVALUABLE` |
| E-3 | Carry natal operand conventions and their alternative Mệnh on the private Mệnh operand: leap split and 23:xx rollover. Calculation only (G-3). | `temporalContext.js` `temporalNatalFacts`; binding | The alternatives equal `independent.alternativeMenh` for S-P06, S-P07, S-N07 and S-N08 |
| E-4 | Add the Tết/Lập Xuân window flag and the neighbouring branch to the period identity (G-4). Window bounds come from the calendar; the Lập Xuân bounds are disclosed as recall. | `temporalContext.js` | S-N02 and S-N03 flagged; S-P02 not flagged |
| E-5 | Reject unregistered `ageConvention` / `leapMonth` values on `luu_thai_tue` requests, or declare them ignored and excluded from identity (G-6) | `temporalContext.js` / request schema | S-P09 gets a reason code |
| E-6 | Per-operand `bindingDigest` (G-9). Bind the natal operand to the natal profile, not the temporal calculation profile (G-8). This needs a definition revision: the prepared definition is frozen-derived, so add a typed wrapper rather than editing frozen research. | `temporalClauseContract.js`, `temporalCanonicalProposal.js` | The digest changes; old digests are rejected |
| E-7 | Port `scenarios.json` observations into a backend unit test that asserts **current observed** fields only, never expected applicability | `backend/test/` + `runTests.mjs` + `TEST_FIXTURES.md` | 40 cases. Unit tests first, per [TEST_STRATEGY](../../../engineering/quality/TEST_STRATEGY.md) |
| E-8 | Correct CURRENT_STATUS F-02/F-24 (the guard is implemented by PR #270) (G-1) | `docs/planning/CURRENT_STATUS.md` | Doc-only. The maintainer decides. |

Keep the four admitted calculation profiles, the T05 annual Mã foundation and the reviewer registry unchanged.

## 2. Dependent on M3 / M5

- **Rule E cross-layer relations.** A natal Mệnh unit with a declared `peerEffect` versus T01, and an explicit temporal-to-natal overlap mapping, need:
  - M5 "Make Rule E cross-palace semantics explicit" (`applicability.js:317-318`);
  - M3 natal Mệnh units.

  Until then a result carries `declaredPeers: []` and `crossLayerOverlap: NOT_DECLARED`.
- **Canonical evaluator integration** of the typed `same_branch` predicate with temporal operands. It reuses the M3 typed-predicate engine (#277) and the generalized V3 applicability (#273). No research evaluator.

## 3. Dependent on owner adoption

See [DECISIONS.md](DECISIONS.md):
- D-T01-1 (contract adoption; condition 1) gates the private evaluator, conditions 3 and 4.
- D-T01-2 (子/癸 attachment), D-T01-3 (operand-convention decisiveness and the year boundary), D-T01-4 (label mapping) and D-T01-5 (uncertain natal) fix the expected outcomes in [SCENARIOS.md](SCENARIOS.md).

Applicability regressions (condition 4) run after adoption, against the adopted revision.

## 4. Dependent on publication governance

- Registered digest-bound AI editorial verification of the proposed Vietnamese text (`v3-p7-t01-editorial-candidate`) under `b3-release-policy/3`. It is not done.
- A versioned temporal public DTO extension. The current `b3.v3-public-interpretations/1` is natal-only.
- The P4/P5 dependency, or an owner exception.
- An explicit owner publication authorization (D-T01-6). T01 never auto-publishes.

## Sequence

1. E-1 to E-7, in any order.
2. Independent contract review of this delta.
3. D-T01-1 to D-T01-5.
4. Private evaluator (M7.3) after M5/M3 Rule E inputs.
5. Regressions (M7.4).
6. Editorial review and D-T01-6 (M7.5).
