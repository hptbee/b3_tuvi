# M3 domain-contract runtime (authority-gated, not adopted)

Base: `main` at `e30e0987`. This is private engineering support for the four M3 decision contracts
([D-8](../planning/M3_DECISION_CONTRACT_D8.md), [D-1/D-6](../planning/M3_DECISION_CONTRACT_D1_D6.md),
[D-3](../planning/M3_DECISION_CONTRACT_D3.md), [D-8a](../planning/M3_DECISION_CONTRACT_D8A.md)) as amended by the final
decision spec `M3-DFR/1` (`docs/planning/m3-domain-decisions.v1.json`, PR #322, pinned LF sha256 `33facb9a…c6ad`).
**Nothing is adopted.** No owner decision, approval, reviewer or authorization record is created or implied. No route,
publication, release or chart-output change. Every record stays WITHHELD.

## Gate

- Code: `backend/src/knowledge/semantics/domainContracts/authority.js` (pure) and `loadAuthority.js` (fs reader).
- An active decision needs a future owner record `docs/planning/adoption/<M3-D8|M3-D1-D6|M3-D3|M3-D8A>.adoption.json`
  (schema `b3.owner-adoption/1`, `decision: "ADOPT"`, the statement set that maps to the decision, owner login, `adoptedAt`
  not in the future, `reviewedCommit`, owner statement URL) **and**:
  - the decision spec present with the pinned hash (absent on `main` today: `DECISION_SPEC_MISSING`);
  - the reviewed contract text unchanged against its pin;
  - the record's LF sha256 listed in `TRUSTED_ADOPTION_RECORD_SHA256`, which is an empty frozen array. Adding a pin must be an
    owner-signed commit (OA-1). The runtime cannot verify signatures, so the code pin is the trust anchor.
- `*.adoption.proposed.json` files and the `b3.owner-adoption-proposal/1` schema are refused (`ADOPTION_PROPOSAL_NOT_RECORD`).
  `ADOPT_WITH_CHANGES`, partial statement sets, placeholders and non-owner logins are refused.
- No environment variable or flag is read. Capabilities are opaque and WeakMap-registered; forged objects fail
  `CONTRACT_AUTHORITY_INVALID`.
- With no active decision, `evaluateV3BatchUnderDomainContracts` returns exactly the `evaluateV3Batch` result. The overlay
  primitives in `applicability.js` are private and are reached only through a one-shot channel registered by
  `interpretationV3/domainContractBatch.js`.
- Simulation (`domainContracts/simulation.js`, label `SIMULATED_ADOPTION_TEST_ONLY`) is accepted only by the test entry
  `evaluateV3BatchUnderDomainContractsForSimulation`. A static test forbids any `backend/src` import of either one.

## Decisions and predicates

| Decision (statements) | Runtime |
| --- | --- |
| D8-REG (D8 S1+S2) | 11 registry ids (PVE not adopted). A registry id decides only through registry-recorded alternatives. `ALTERNATIVE_NOT_COMPUTABLE:<id>/<alt>` flags come from each unit's `notComputable` data. A changed registry hash gives `REGISTRY_HASH_MISMATCH`. |
| D8-L-AGREE/2 (D8 S3) | The inputs are packet-local ids, unregistered alternatives under registry ids, and RU.READING_OPEN alternatives. Same-node alternatives must agree. Inputs on two or more nodes give `CONVENTION_JOINT_NOT_COMPUTABLE`, for positives and negatives alike, because recorded rewrites are whole-tree and cannot be composed. The product cap is 64. |
| CONVENTION-NOT-ADOPTED/1 | A non-adopted id gives UNRESOLVED when a positive, a DOES_NOT_APPLY or an EXCLUDED depends on it (checked by forced-UNRESOLVED re-evaluation). D8-AM5 keeps a condition-side NO_MATCH as DOES_NOT_APPLY. |
| D1 (D1-D6 S1+S4) | `w2-iztro-juan2` v1 only (pinned hash), through the existing source-bound evaluator. It also requires the profile approval record (R6), which does not exist, so production gives `PROFILE_NOT_APPROVED`. Other rules: `FOLD_NOT_APPROVED`; BR-CONTEST/1 leaf agreement over the contested cells (天梁申, 太陰酉戌亥, 貪狼辰戌丑未), otherwise `CROSS_LINE_GRADE_CONTEST`; 閑, no-referent, 利/利益 and unknown cells stay UNRESOLVED. The evaluated grade (J2) and the displayed grade ("theo Tân Biên") are separate attribution fields. |
| DN-COMBINED (D1-D6 S1+S2) | DN-AGREE/1: 子 is night, 午 is day, any other hour gives `DN_BOUNDARY_OPEN`. COMBINED follows MDC-D1-D6 §1.1. Without it, Thái Dương grade leaves give `DN_GRADE_OPEN`. |
| D6 (D1-D6 S3) | Attribution only; the chart display is not wired. |
| L-10 (D3 S1+S2+S4) | The whole tree is evaluated per profile over all five profiles (pinned hashes), with `profileSet` identity. A disagreement gives `TU_HOA_PROFILE_DEPENDENT`. Guarded cases: the 化…祿 / 化吉 subtree, the 化X lexical reading (`TU_HOA_LEXICAL_HUA_X_OPEN`), decadal leaves and unknown stems. Chart casting stays `RUNTIME_ENGINE`. |
| D3-HUA-AGREE (D3 S3) | HUA_AUSPICIOUS_ONLY and HOST_KY_NOT_COUNTED are determinate only if every combination of profile and alternative agrees. |
| D8A-SOLO (D8A S1+S2) | The waiver needs the exact `or(host_stars exact [host], unresolved)` condition-side shape and a complete inventory of the 14 main stars (`INSUFFICIENT_FACTS` otherwise). A co-host gives UNRESOLVED with SCOPE-1 decisive. |

Only the 313 M3 units are affected. Legacy, Ref001, P3 and P4 units are untouched. Review-withheld READY units
(`thien_luong:06b`, `liem_trinh:05`) and archives are never lifted. A lifted positive is always `APPLIES_UNDER_CONVENTION`.
Blocker groups follow the package §2 rule; any group no active decision covers (MIG, BODY, SET, OPEN, and so on) keeps
the existing downgrade.

## Metrics (actual evaluation)

Reproduce with `node backend/scripts/m3DomainContractMetrics.mjs` (read-only; about 15 minutes). It covers 1437
ENGINE_CAST witness observations on 496 distinct canonical charts (Wave 1: 124, Wave 2: 372). The oracle is the
research literal `witness.expected`.

| Mode | Registered | Compiled | Positive-eligible | Verified | Partial | Unresolved | Publication |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gate closed (real loader; equals `verifyP2Wave1/2` per unit and witness) | 313 | 303 | 20 | 17 | 3 | 0 | 0 |
| Simulated: all decisions, real unapproved profile | 313 | 303 | 57 | 46 | 11 | 33 | 0 |
| Simulated: all decisions + simulated R6 profile approval | 313 | 303 | 88 | 53 | 35 | 33 | 0 |
| Simulated: no DN-COMBINED + simulated R6 approval | 313 | 303 | 81 | 52 | 29 | 33 | 0 |

How each column is counted:
- **Positive-eligible:** the unit is allowlisted, or it is lifted on at least one canonical chart.
- **Verified:** the unit is eligible, has a passing uncontested positive witness, and has a passing DOES_NOT_APPLY witness.
- **Partial:** the unit is eligible but not verified.
- **Unresolved:** a compiled M3 unit whose every witness is UNRESOLVED or CONTESTED. The closed gate shows 0 because pending
  units still return source-proven negatives. The simulated count is higher because the joint-agreement and
  not-adopted rules also withhold negatives.

The simulated rows are hypothetical and are never adoption. They are a cross-check against the spec's tag-level target
(62 strict / 2 agreement-gated / 7 withheld), which the data-derived classifier reproduces exactly.

## Tests

- `backend/test/domainContractsUnit.test.mjs` covers the gate, each contract (positive, negative, unknown, contested and
  boundary cases), literal oracles from the spec and profile data, data-fact pins and static isolation.
- `backend/test/domainContracts.integration.test.mjs` covers:
  - closed-gate byte equivalence on every witness cast;
  - the spec regression cases;
  - no plain-APPLIES lift;
  - legacy units unchanged;
  - EXCLUDED and negative invariants.

Documented conservative differences from the spec oracles:
- `pha_quan:21b neg_stem` gives UNRESOLVED (the 化…祿 guard covers the only disjunction);
- Thiên Lương 旺 at 申 gives `NO_REFERENT` (R13 precedes the contest);
- `thai_duong:21b` is guarded by a fail-closed extension.

## Known gaps

- `condition.js` `hostStars()` still has no inventory-completeness check outside this layer (HOST-STARS-EXACT/2). Chart
  facts carry no calendar certainty, so the TUHOA-GUARD and D8A calendar-certainty checks rely on stem presence only.
- D8-L-AGREE/2 joint composition across nodes is not computable. It fails closed, which costs many determinate
  negatives under simulation.
- D-6 display, AM-DAY-NIGHT and the R6 profile approval are owner-gated and not wired.
