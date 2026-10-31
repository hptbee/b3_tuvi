# M3 domain-contract runtime (authority-gated, not adopted)

> **Policy update (2026-11-01):** The Owner retired mandatory cryptographic signatures, Owner keys, fingerprints and `allowed-signers` for future approvals. The OA-1 hook and signer-dependent adapter documented below are **legacy implementation**, not a renewed request for credentials. They have **not yet been migrated**: keep the domain gate closed until a reviewed, tested no-signature trusted-base/decision-record implementation replaces them. No domain contracts are adopted by this note. Current workflow: [AGENTS.md](../../AGENTS.md#owner-decisions--simplified-workflow-effective-2026-11-01).


Base: `main` at `ecad6c3f` (activation-readiness revision; first built on `e30e0987`). This is private engineering support for the four M3 decision contracts
([D-8](../planning/M3_DECISION_CONTRACT_D8.md), [D-1/D-6](../planning/M3_DECISION_CONTRACT_D1_D6.md),
[D-3](../planning/M3_DECISION_CONTRACT_D3.md), [D-8a](../planning/M3_DECISION_CONTRACT_D8A.md)) as amended by the final
decision spec `M3-DFR/1` (`docs/planning/m3-domain-decisions.v1.json`, PR #322, pinned LF sha256
`077a0803c68204d426d4b4e78f1c922abd8ab86deb1483cea443c9cba107b67a`). The earlier pin is superseded: the spec's activation gates
told the owner to complete the `.adoption.proposed.json` files (QA #322 MEDIUM). They now name the separate record and a new
`adoptionRecordContract` section; no decision content changed.
**Nothing is adopted.** No owner decision, approval, reviewer or authorization record is created or implied. No route,
publication, release or chart-output change. Every record stays WITHHELD.

## Gate

- Code: `backend/src/knowledge/semantics/domainContracts/authority.js` (pure) and `loadAuthority.js` (fs reader).
- An active decision needs a future owner record `docs/planning/adoption/<M3-D8|M3-D1-D6|M3-D3|M3-D8A>.adoption.json`
  (schema `b3.owner-adoption/1`, `decision: "ADOPT"`, the statement set that maps to the decision, owner login, `adoptedAt`
  not in the future, `reviewedCommit`, owner statement URL) **and**:
  - the decision spec present with the pinned hash (otherwise `DECISION_SPEC_MISSING` / `DECISION_SPEC_CHANGED`);
  - the reviewed contract text unchanged against its pin;
  - the record's LF sha256 listed in `TRUSTED_ADOPTION_RECORD_SHA256`, which is an empty frozen array. Adding a pin must be an
    owner-signed commit (OA-1). The runtime cannot verify signatures, so the code pin is the trust anchor;
  - **trusted base (QA #325 MEDIUM).** A record, pin or spec in the evaluated tree alone never activates. The caller passes
    `trustedBase = { revision, readText, isAncestor, oa1 }` read from the trusted base revision, never from the working tree. A present
    record is refused unless the base shows the same record bytes (`ADOPTION_NOT_ON_TRUSTED_BASE`, `ADOPTION_BASE_HEAD_DIFFER`), the pinned
    spec and contract (`TRUSTED_BASE_SPEC_CHANGED`, `TRUSTED_BASE_CONTRACT_CHANGED`), the same pin in the base copy of `authority.js`
    (`ADOPTION_PIN_NOT_ON_TRUSTED_BASE`, `TRUSTED_BASE_PIN_UNPARSEABLE`) and `reviewedCommit` as an ancestor
    (`REVIEWED_COMMIT_NOT_ON_TRUSTED_BASE`). An OA-1 verifier must also confirm the commits (`OA1_VERIFIER_ABSENT`, `OA1_NOT_VERIFIED`). Its
    interface is `OA1_VERIFIER_INTERFACE`: evidence `b3.oa1-evidence/1` in, exactly
    `{ schema: 'b3.oa1-verification/1', verified: true, trustedBaseRevision, recordSha256 }` out. The verifier itself is built by the attestation
    lead under `scripts/trust/`; this layer only consumes it. No trusted base or no verifier keeps the gate closed
    (`TRUSTED_BASE_UNAVAILABLE`). **Residual risk (review MEDIUM):** the whole `trustedBase` (reader, ancestry check and verifier) is
    injected and cannot be authenticated here. A caller inside the change under review could pass the head tree as "base". The guarantee
    therefore holds only when activation is evaluated by base-revision code (OD_M1 E-2, base-side activation), which is not built. Until it
    is, no record can be shown to be authentic. Today the frozen head pin list is empty, so nothing activates whatever a caller passes. The
    base pin must use the documented `pinFormat`: single-quoted lowercase hex inside the one `Object.freeze([...])`. Any other form fails
    closed.
  - Allowlisted READY units keep their unchanged result under an open gate. Only D8-REG not-computable flags are added. The chart-fact
    guards below do not apply to them. Calendar certainty is a caller input, not bound to the chart handle (known gap).
- One record schema. The spec's `adoptionRecordContract`, each proposal's `ownerSection.recordTemplate` and the runtime
  `ADOPTION_KEYS` / `DECISION_REF_KEYS` / `STATEMENT_KINDS` are pinned equal by `backend/test/domainContractsTrust.test.mjs`. A template
  filled as instructed fails only on the empty pin list. Only `ADOPT` activates; `ADOPT_WITH_CHANGES` and `DECLINE` are recorded and never activate.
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

## Chart-fact guards (open gate only)

These apply to every pending M3 result that the open gate would otherwise keep determinate (positive, `DOES_NOT_APPLY` or `EXCLUDED`); it
becomes `UNRESOLVED` instead. A closed gate never applies them.

- **Calendar certainty.** The prepared chart does not carry `calendar.certainty`. The caller passes it:
  `evaluateV3BatchUnderDomainContracts(handles, chart, capability, { calendarCertainty })`. If it is absent the reason is
  `CALENDAR_CERTAINTY_UNKNOWN`; any value other than `COMPUTED` gives `CALENDAR_CERTAINTY_NOT_COMPUTED`.
- **HOST-STARS-EXACT/2.** A unit with a `host_stars` leaf needs a complete main-star inventory (`HOST_STARS_INVENTORY_INCOMPLETE`).
  `mainStarInventory` now requires 12 distinct function palaces and catalog/category agreement. The old `evaluateScope1` default treated
  absent chart facts as complete; that fail-open default is removed. `condition.js` is unchanged: `prepareV3Chart` already refuses a
  missing main star, and the guard lives in this layer.
- **Tứ Hóa cross-profile consistency.** Under L-10 the chart's own Hóa casting must be exactly the `RUNTIME_ENGINE` row for the natal
  stem (`TU_HOA_RUNTIME_CASTING_INCONSISTENT` / `_UNKNOWN`).

## Static scan of the 313 units (mixed computed/uncomputable shapes)

`domainContractsTrust.test.mjs` classifies every unit under all decisions, with the most permissive synthetic engine. 167 units have
agreement inputs; 98 have uncomputable inputs. Exactly one unit, `M3W2:menh:tu_vi:17b`, has a computed input on one node
(`condition|$.items[2]`) and an uncomputable one elsewhere (`RU.READING_OPEN/ASSISTING_STARS_GENERAL`, no side). It is refused for
positives, exclusions and negatives alike. Two units (`tu_vi:17b`, `tu_vi:21`) carry side-less uncomputable inputs, and both are refused.
No unit reaches the soft forced-UNRESOLVED path with more than one computed node.

## D-2 / D-4 / D-5 readiness modules (inert)

`domainContracts/d245Contracts.js` pins the LF sha256 of `d2-d4-d5-contracts.v1.json` and the three contract documents. `d245Authority()`
is always closed: no adoption mechanism exists, and no capability can carry a D-2/D-4/D-5 key. Nothing in `backend/src` imports these
modules. Every output is `publication: WITHHELD` with a null interpretation.

- `d2FormationAuthority.js` (D2-C/v1):
  - seven-field definition identity, so definitions never merge by name;
  - disputed definitions are never positive, while negatives keep their status;
  - undefined breaking conditions are `UNRESOLVED`, never `DOES_NOT_APPLY`;
  - qualifiers never raise a result, and their effect is `NOT_AUTHORIZED`;
  - `capBySource`, and decisive unapproved conventions give `CONVENTION_UNAPPROVED`;
  - attachment to listed function-palace anchors only, with no relocation by branch or geometry;
  - formation and star-unit peers have no precedence or netting, and relations must be id-bound;
  - positives stay `UNRESOLVED (D2_NOT_ADOPTED)`.
- `d4Synthesis.js` (D4-A/v1):
  - claims are references to evidence, with full attribution per item; a claim mixing sources is refused;
  - unknowns propagate and are always disclosed. Only `APPLIES`, `APPLIES_UNDER_CONVENTION`, `DOES_NOT_APPLY`, `EXCLUDED` and `COMPUTED`
    count as known (allowlist); every other status is `UNKNOWN`;
  - contradictions are only those declared by a relation, a dispute or `CONTESTED`, never by polarity;
  - `method: NONE`, with no conclusion, score or ranking;
  - `presentationOrder` orders the evidence only;
  - `eligibleForText` is always false, and D4-R7 prerequisites are listed.
- `d5VoChinhDieu.js` (D5-B/v1-narrow):
  - only D5-S1 (Tử Tức, J2:602). The trigger needs all three readings to agree: `MATCH` only when no star of any class is there, and
    `NO_MATCH` when a chính tinh is there;
  - the source does not say whether Tuần/Triệt markers count as stars under R-LITERAL. This reading stays open for the owner: a Tử Tức
    holding only markers is `UNRESOLVED (D5_MARKER_READING_OPEN)`, never `MATCH`;
  - the opposite palace (branch + 6) gives citation context only. Stars keep their own palace, no count is produced (D5-S1b withheld)
    and no brightness is re-evaluated;
  - Mệnh (D5-S2) and the other palaces (D5-S3) are `WITHHELD`, with `UNRESOLVED_D5` and empty borrowed lists.

## Closed-gate byte equivalence (witness casts)

`origin/main` `ecad6c3f` and this branch were each hashed over all 496 distinct witness casts (124 Wave 1, 372 Wave 2 ENGINE_CAST):

- natal cast: `1049b60996efa1c6f92a1e02ac328b3e2260f899b494979183e52f9a2c184cf1`;
- `evaluateV3Batch`: `9cc95c841deee99b1674a48c9369b34ede14fbf8653e609ce9382d2dc61cc097`;
- closed-gate `evaluateV3BatchUnderDomainContracts`: `9cc95c841deee99b1674a48c9369b34ede14fbf8653e609ce9382d2dc61cc097`.

The hashes are identical on both trees, and closed equals the batch on 496 of 496 casts. Default natal chart calculation is unchanged.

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

- `condition.js` `hostStars()` itself has no inventory-completeness check. This layer guards it, and `prepareV3Chart` refuses incomplete
  casts. Calendar certainty is a caller input, not a chart fact.
- The OA-1 verifier and the trusted-base reader are not built here. Until they are, every present record stays closed.
- D8-L-AGREE/2 joint composition across nodes is not computable. It fails closed, which costs many determinate
  negatives under simulation.
- D-6 display, AM-DAY-NIGHT and the R6 profile approval are owner-gated and not wired.
