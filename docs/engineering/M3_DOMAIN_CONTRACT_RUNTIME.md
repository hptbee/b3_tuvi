# M3 domain-contract runtime (authority-gated, not adopted)

> **Active mechanism (#340 Owner directive):** explicit GitHub/written decision records, pinned LF SHA-256, accepted main-base ancestry and immutable Git history. No Owner signing, OA-0/OA-1 or M0/M1 prerequisite. No decision is adopted by this implementation; all canonical adoption pins remain empty. Historical spec/proposal transport and pin-format notes are superseded by this authority workflow; their domain statements are unchanged.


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
  not in the future, `reviewedCommit`, explicit Owner decision evidence) **and**:
  - the decision spec present with the pinned hash (otherwise `DECISION_SPEC_MISSING` / `DECISION_SPEC_CHANGED`);
  - the reviewed contract text unchanged against its pin;
  - the record's LF SHA-256 in `TRUSTED_ADOPTION_RECORD_SHA256` at **both head and accepted base**; the canonical list remains empty. Pins are stored in strict JSON at `backend/src/knowledge/semantics/domainContracts/adoptionPins.json`, imported and frozen by the runtime; JavaScript/comment/string declarations are never parsed as permission;
  - a maintainer-selected accepted Git base constructed by `makeTrustedBase` from `scripts/trust/oa1-adapter.mjs` (legacy filename only). No signing option or signature verifier is consumed. The base must be reachable from `refs/remotes/origin/main` and an ancestor of the evaluated commit;
  - the same canonical LF record bytes, pinned spec and contract at head/base; `reviewedCommit` must be a base ancestor containing exactly the pinned spec/contract (`REVIEWED_CONTENT_CHANGED` closes stale reviews);
  - immutable record history: one introduction, no edits/deletions/re-adds or independent duplicate introductions. Ordinary merge commits are supported. The active pin history must remain append-only; duplicate or rewritten pins fail closed (`ADOPTION_HISTORY_INVALID`). No missing history check can be replaced by `verified:true`;
  - no replaced, grafted or shallow Git history. Readers use regular committed blobs, never working edits or symlinks. Missing/unaccepted bases stay closed.

    The pure authority resolver trusts the supplied Git reader as an internal dependency. Production callers must construct it through the adapter in trusted repository code and select the accepted main base themselves. Never accept a reader, ref, pin or revision from an HTTP client. Local repository/ref control is the procedural acceptance boundary; GitHub attribution and hashes do **not** independently authenticate a human. This is the accepted #340 model, without an E-2/M1 prerequisite.
  - Allowlisted READY units keep their unchanged result under an open gate. Only D8-REG not-computable flags are added. The chart-fact
    guards below do not apply to them. Calendar certainty is a caller input, not bound to the chart handle (known gap).
- One record schema. The spec's `adoptionRecordContract`, each proposal's `ownerSection.recordTemplate` and the runtime
  `ADOPTION_KEYS` / `DECISION_REF_KEYS` remain compatible. The three historical GitHub statement kinds remain supported; the runtime additionally accepts `github-issue` and `owner-written-decision` as described below. `backend/test/domainContractsTrust.test.mjs` verifies compatibility. A template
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
- The Git adapter is available for explicit internal use; default loading still supplies no accepted base, so a caller must deliberately wire the accepted base after actual decision adoption. No public route is wired by this change.
- D8-L-AGREE/2 joint composition across nodes is not computable. It fails closed, which costs many determinate
  negatives under simulation.
- D-6 display, AM-DAY-NIGHT and the R6 profile approval are owner-gated and not wired.


## Future D-8 / D-8a adoption (no signing)

1. Obtain an explicit Owner decision naming the exact contract version, reviewed commit and statements. A recommendation or `*.proposed.json` is never an adoption. D-8 and D-8a remain independent; adopting one does not grant the other.
2. Use the existing `b3.owner-adoption/1` template at `adoptionPathFor(contract.id)` (the final `.adoption.json`, not the proposal). Fill exact spec/decision/contract identities, `ADOPT`, statement IDs, owner login, actual timestamp, reviewed commit and answers. Keep the currently pinned spec SHA `077a0803c68204d426d4b4e78f1c922abd8ab86deb1483cea443c9cba107b67a` and contract hashes; a different contract needs its own reviewed version.
3. Attach real evidence in `ownerStatement`: `{kind: "github-pull-request", url}` for an exact repository PR, `{kind: "github-issue", url}` for an issue, `{kind: "github-issue-comment", url}` with an `#issuecomment-N` permalink, or `{kind: "github-pull-request-review", url}` with `#pullrequestreview-N`. For an Owner-provided written decision use `{kind: "owner-written-decision", text}` whose text is exactly `ADOPT <decisionId> at <full-reviewedCommit>: <sorted statement IDs joined by comma-space>.` (for example, the suffix `: S1, S2.`). Negated prose, added qualifiers, another contract/commit or a different statement set are rejected rather than guessed. The actual Owner must supply this exact written instruction; do not rewrite a refusal into it. The exact text is included in the record pin. This field records evidence; the runtime does not fetch GitHub or certify its author/content. A maintainer must inspect the actual instruction and conflicts before accepting its pin.
4. In a reviewable PR add the immutable record and append its canonical LF SHA-256 as a lowercase 64-hex JSON string to `backend/src/knowledge/semantics/domainContracts/adoptionPins.json` (strict array, no duplicates). Preserve all earlier records/pins. Prepare the final record before committing; unmerged draft edits must be squashed before acceptance, never by rewriting accepted main history. Run unit/Git-history tests, relevant engine regressions and independent review. Before acceptance, checking against the old base **must refuse** the new head-only record/pin. Do not manufacture a positive production decision for tests.
5. After maintainer merge, fetch main and select that accepted commit as the base. The base must already contain the record and pin. Use trusted repository code to construct and pass the base explicitly:

   ```js
   import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
   // loadDomainContractAuthority is the existing private backend loader.
   const trustedBase = makeTrustedBase({repoRoot, revision: acceptedMainSha});
   const result = loadDomainContractAuthority(repoRoot, Date.now(), {trustedBase});
   ```

   Check the exact resulting decisions; missing dependencies remain closed. Do not use a feature branch as an accepted ref. Default callers that omit this dependency remain closed.
6. Domain applicability is separate from source/editorial review and publication. All four V3 records remain WITHHELD. No decision record or domain capability grants release permission. New/refined contract versions require a separately reviewed identity; never overwrite an accepted record to change its meaning.

The historical signed EOL correction #334 and historical QA reports are unchanged. M0/M1 remain deferred and hosted Actions are not required by this workflow.


## Migration verification

Executable source: `d252672eb219627ccea2cca0a02df13861a9d1c0`; fixture-classification/documentation fix: `8ce81bd1991e89670b6a43b9047beb8af199f8d9`. `git diff --exit-code d252672e 8ce81bd1 -- backend scripts/trust scripts/verification` confirms identical executables.

- Focused authority/Git-history tests: 72/72, exit 0. Fresh independent security review found and rechecked two MEDIUM fixes: contradictory written scope now fails exact canonical matching; JavaScript/comment pin decoys now fail strict JSON parsing. No unresolved HIGH/MEDIUM finding.
- The canonical `B3_CROSS_WAVE_FULL=1 npm run test:ci --prefix backend` attempt exited **1**, after 186 passing files, because the new suite lacked a fixture-class entry. The entry was added to `TEST_FIXTURES.md`; the assertion was retained and passes. This is not reported as a clean full-run PASS.
- After that documentation-only fix, the failed/pending 37 unit files were resumed from the registered inventory (exit 0), followed by canonical `node scripts/runTests.mjs integration` with `TEST_JOBS=2` (59/59 files, exit 0). c8 `--clean=false` retained the initial raw coverage. The isolated temporary resumption helper is ignored, not a new test framework or production runner mode. Combined inventories account for **all 282 unique registered files** with passing results and **2,096 reported Node cases**, zero failed/skipped/todo/cancelled cases; the earlier classification assertion failure remains recorded separately.
- Final cumulative coverage floor check exits 0: statements/lines 96.06%, functions 97.99%, branches 91.05%, with unchanged floors. M3 cross-wave and closed gates, M5/M6, Unified V2, public HTTP/privacy and the new unsigned decision-record integration all executed.
- Research validator/freeze, three release builders in check mode, ledger consistency, 18 trust-root/attestation compatibility cases, head-only conformance and documentation links/checker exit 0. A separate temporary D-8a fixture grants only `D8A-SOLO`; actual repository adoption stays false for all four contracts and all four V3 records remain WITHHELD.

No browser E2E or hosted Actions were run. Detailed local inventories/logs remain ignored under `.b3/verification/domain-decision-record/`; the initial incomplete run is retained. M0/M1 are deferred and are not prerequisites. No canonical Owner decision, key, signature, registered editorial review report or publication grant was created.

## Delegated decisions (`AI_DELEGATED_DOMAIN_DECISION`, schema `b3.ai-delegated-domain-decision/1`)

**Policy finding (2026-11-09).** Before this section the runtime accepted only `b3.owner-adoption/1` records with an exact Owner
statement. A general Owner delegation ("make evidence-based recommendations and decisions") is not such a statement and could not
activate any decision. This section adds one explicit, separate decision kind; it does not change the Owner-adoption path.

A delegated record lives at `docs/planning/adoption/<adoptionName>.ai-delegated.json` (`delegatedDecision.js`). It is active only when all hold:

- (a) `delegation` quotes a registered Owner instruction verbatim (`DELEGATION_INSTRUCTIONS`: id, date, registered channel, owner login), with `signature: null`. No GitHub comment or signature is invented. The registered instruction is a general delegation, not an Owner adoption of any profile.
- (b) `analyses.primary` (PRIMARY_ANALYSIS) and `analyses.adversarial` (INDEPENDENT_ADVERSARIAL_REVIEW): distinct AI agent ids, permitted models and distinct attached `docs/**.md` files whose LF sha256 match.
- (c) `leadSelection` {by, option, rationale}.
- (d) `scope.decisionKeys` equals exactly the decisions the selected statements activate; `scope.leftUnresolved` lists what stays UNRESOLVED. A D-1 record must carry `profileApproval` for the pinned `w2-iztro-juan2` v1 covering exactly `INF-W2-FOLD-01`; the runtime then approves the profile in memory only (`delegatedD1Profiles`, reviewers = the two agent ids). Any other contract carries `profileApproval: null`.
- (e) the record LF sha256 is in `adoptionPins.json` (the existing append-only pin list).
- (f) the record and pin are on the trusted base (`origin/main`, `scripts/trust/oa1-adapter.mjs`) with immutable history, i.e. only after the Owner (CODEOWNERS) merges the PR that introduces it into main. On `feature/*` the runtime keeps it inactive; tests there inject a base.

An Owner record for the same contract always wins: if both exist the contract is closed (`DELEGATED_CONFLICTS_WITH_OWNER_RECORD`). Report fields: `contracts[id].authorityKind`, `delegatedDecisions`. Tests: `backend/test/domainContractsDelegated.test.mjs`.

### Permanent extension from Phase 13

The Owner instruction of 2026-12-31 (ChatGPT Dot, 01:35:06.089745 UTC) is registered as OWNER-DELEGATION-2026-12-31. Its verbatim domain grant is in delegatedDecision.js. It covers methodology, source-backed conflict resolution, brightness and applicability, formations, cross-palace and multi-star reasoning, NOT_EVALUABLE analysis and reconsideration of withheld candidates. It applies to existing and future scopes. Track its relay in [issue #1149](https://github.com/hptbee/b3_tuvi/issues/1149#issuecomment-8241069511) separately from actual decisions.

For new records use the registered instruction and include provider on each analysis. Choose either authorized model independently per role, including two separate agents of the same model. Retain the runtime's exact agent, model and provider metadata with the independent analyses, bind each file by LF SHA-256, and verify their provenance before adoption. Do not substitute aliases or manufacture identifiers. For Carbon, start each evidence file with the exact line `B3-DOMAIN/1 <role> <agentId> <model> <provider>` followed by a newline and the substantive analysis. The header checks consistency only. Independently verify the runtime receipt and reject unconfirmed authorship. Check the trusted-base copy in both authority lanes. Earlier instructions are closed to new records. Their 37 existing LF digests at 0f96d3ff are frozen in legacyDelegationDigests.js.

Gemini Carbon High uses gemini-4-carbon-high with google. Astra uses the Dot task and turn receipt procedure below.

### Dot task and turn receipts

[Owner clarification, 2026-12-31](https://github.com/hptbee/b3_tuvi/issues/1149#issuecomment-8241322092) permits the ChatGPT Dot admission route for gpt-6.3-astra, gpt-6.2-astra and gpt-6-astra independently of Carbon. It documents host admission and completion only. It cannot cryptographically establish which backend served generation. A catalog, requested override, task alias, completion message or self-authored Markdown header alone is insufficient. Use either eligible identity for either role, always with different agents and independent work.

1. Retain the original host admission and completion exports privately. A separate verifier must inspect the native task and turn identifiers, actual admitted model, execution host, completed result, role, approved scope and exact reviewed commit against the original host record. Reject uncertain identity, mismatched results and missing receipts. Never export private URLs, credentials, prompts or raw IDs to Git. No automatic provider inference is allowed. This route requires executionHost equal to ChatGPT Dot and a literal null provider when it was unavailable.
2. Commitments are lowercase SHA-256. Hash each exact opaque task and turn ID separately as UTF-8 without extra whitespace. Hash the immutable raw receipt export bytes, retaining both admission and completion. If supplied separately, archive the two unchanged exports as one immutable private evidence bundle and hash its exact bytes. Hash the reviewed Git commit payload as raw bytes returned by git cat-file commit, without the Git object prefix. Hash the completed public analysis as UTF-8 after LF normalization and trimming, and require that it matches the independently inspected result. Never repurpose an engineering review as a domain decision.
3. In each Astra analysis add executionHost, provider, receiptSha256 and turnSha256. Use dot- followed by taskSha256 as agentId. Begin evidence with the exact line `B3-DOMAIN/2 <role> <agentId> <model> Dot <receiptSha256> <turnSha256>`, LF then the substantive public analysis. Hash the entire LF evidence file as usual. Carbon keeps the version 1 header. Prepare the exact decision text privately before registration so its LF digest binds every field.
4. After independent inspection append a sanitized row per Astra review in [the register](../planning/adoption/dot-receipts.v1.json). The exact fields are taskSha256, turnSha256, receiptSha256, resultSha256, commitSha256, recordSha256, model, executionHost, provider, status (completed), role, completedAt (UTC ISO), reviewedCommit (full Git SHA) and recordPath (exact adoption path). See [the parser](../../backend/src/knowledge/semantics/domainContracts/dotReceipts.js). Different tasks and turns are required globally. The trusted main register is the audited acceptance boundary. Its maintainers must compare the row with private originals before approving the separate registry PR. A digest match alone does not authenticate a private receipt.
5. Merge registration before decision adoption. The runtime checks the earlier first-parent snapshot, append-only history, commit payload, evidence and exact record digest. Only then follow normal adoption, separate authority-base movement and publication controls. Missing trusted readers or any mismatches fail closed. Preserve the private receipts for reinspection. The empty initial register grants no decisions.

Use verified Astra without waiting for Carbon recovery. Neither model needs the other's approval. Keep unresolved claims withheld. This grant does not authorize editorial publication, substitute for authentication or rights checks, override human-only gates, activate decisions on a feature branch or combine adoption and authority-base movement.

## P2 palace decision hook (`MDC-P2SETS/1`, spec `P2-DFR/1`)

`MDC-P2SETS/1` is a fifth contract with its own versioned spec, `backend/src/knowledge/semantics/domainContracts/p2-domain-decisions.v1.json` (`P2-DFR/1`), and contract text `P2_DECISION_CONTRACT_SETS.md` in the same directory. It is additive: `DECISION_SPEC` (`M3-DFR/1`, `077a0803…`) is unchanged, so the M3-D8 and M3-D8A records keep binding the same bytes. Each contract now names the spec its records bind (`specOf`) and its own statement ids. P2 records use S1..S9.

| Statement | Key |
| --- | --- |
| S1 | `MDC-P2SETS/1#P2-JI` (requires `P2-KIAN`) |
| S2 | `MDC-P2SETS/1#P2-SISHA` |
| S3 | `MDC-P2SETS/1#P2-SHA` (requires `P2-SISHA`) |
| S4 | `MDC-P2SETS/1#P2-XIANGSHENG-ZHI` |
| S5 | `MDC-P2SETS/1#P2-HAO` |
| S6 | `MDC-P2SETS/1#P2-KONG` |
| S7 | `MDC-P2SETS/1#P2-KIAN` |
| S8 | `MDC-P2SETS/1#P2-J2-604` |
| S9 | `MDC-P2SETS/1#P2-RECIPROCAL` |

A record is `docs/planning/adoption/P2-SETS.adoption.json` (owner) or `P2-SETS.ai-delegated.json` (delegated). The rules are the same as for M3: the record must be pinned and must be on the trusted base. The public runtime reads authority at `V3_DOMAIN_AUTHORITY_BASE`, so a new record takes effect only after a reviewed change moves that pin to a main commit that carries it.

**Unit side.** A palace-family (wave 5) source unit opts in with `encodeStatus: "READY_PENDING_DECISION"` and `blockers` set to a non-empty list of `P2_REACHABLE_DECISION_KEYS`. The allowed keys are `MDC-D3/1#L-10` and the nine P2 keys (`p2Encoding.palacePendingDecisions`). Any other wave-5 unit with blockers fails to compile.

**D-1 palace gate.** `MDC-D1-D6/1#D1` is not P2-reachable. The D-1 record (`docs/planning/adoption/v2/M3-D1-D6.ai-delegated.v2.json`) is Mệnh-scoped, and its `scope.leftUnresolved` lists "DK.D1 extension to P2 palace units". The code enforces this in three places:
- A palace unit that lists D-1 fails to compile (`PALACE_DECISION_BLOCKER_INVALID`).
- `p2PendingOutcome` is a second guard. A unit that lists D-1 keeps its default `UNRESOLVED` evaluation with `PALACE_BRIGHTNESS_NOT_DECIDED`, even when D-1 is active. No palace overlay ever receives the D-1 hook.
- The D-1 hook decides only brightness leaves that target `menh`. Any other target is `UNRESOLVED`. A Thái Dương leaf gets `DN_GRADE_OPEN`, because DN-COMBINED is Mệnh-scoped too, even with DN-COMBINED active. Any other star gets `PALACE_BRIGHTNESS_NOT_DECIDED`.

Mệnh units are unchanged: every M3 brightness leaf targets `menh`. Deciding palace brightness needs a separate recorded decision with its own key.

**Default path.** Every determinate result of such a unit is `UNRESOLVED`, with `P2_DECISION_PENDING:<keys>`.

**Domain-contract path.** `domainContractBatch.p2Intrinsic` lifts the unit only when every listed key is active:
- L-10 runs the all-profile Tứ Hóa agreement, natal only, with the D3 guards.
- A P2 key authorises the unit's explicit member encoding and adds no hook.
- A listed L-10 key with no matching leaf is refused (`P2_DECISION_NOT_USED`).
- The open-gate chart guards apply.

A lifted positive is `APPLIES_UNDER_CONVENTION`, with `meta.decisions` equal to the listed keys. A negative is restored as it was. `UNRESOLVED` and `CONTESTED` are never changed.

**Publication.** The executor evaluates palace units under the capability only for records that declare `servedUnder`. A palace cohort declares it with schema `b3.v3-wave-editorial-candidates/2`: `servedUnder: { decisions, adoptionRecordSha256s }`, with one cited `DECISION-RECORD:<adoptionName>` source per contract, each pinned in `adoptionPins.json`.

No palace unit waits on a decision today, so nothing evaluated or released changes (`backend/test/p2DecisionHook.integration.test.mjs`).

## P2 palace brightness (`MDC-P2BR/1`, spec `P2-BR-DFR/1`; inactive)

`MDC-P2BR/1` implements owner decision [OD-D1D6-P2-01](../planning/adoption/OD-D1D6-P2-01.decision.md). It has its own spec `p2-brightness-decisions.v1.json` (`P2-BR-DFR/1`) and contract text `P2_DECISION_CONTRACT_BRIGHTNESS.md`, both in `backend/src/knowledge/semantics/domainContracts/`. `M3-DFR/1`, `P2-DFR/1` and the Mệnh key `MDC-D1-D6/1#D1` are unchanged. No record or pin exists, so every key below is inactive.

| Statement | Key | Effect when active |
| --- | --- | --- |
| S1 | `MDC-P2BR/1#P2-BR` | P2-reachable. A J2-bound palace unit that lists it gets `createD1Hook({ palace: { dn } })`: W2 at the branch of the function palace holding the star, with the Mệnh rules (BR-CONTEST/1 agreement-only with 天梁申 contested, R13 `NO_REFERENT`, `UNKNOWN_CELL`, fold) and a strict 閑 rule ([OD-D1D6-P2-01a](../planning/adoption/OD-D1D6-P2-01a.clarification.md)): every leaf at a 閑 seat is `OVERLAY_PENDING_QBR01A`. The Mệnh R12 path is unchanged. A Mệnh target is `MENH_NOT_IN_P2_SCOPE`. A non-J2 unit is `PROFILE_NOT_BOUND`. B10D18/B4D08 are disclosed by host star and branch |
| S2 | `MDC-P2BR/1#P2-BR-DN` (requires `P2-BR`) | P2-reachable. When the unit lists it: DN-AGREE/1 + COMBINED for a Thái Dương leaf targeting `no_boc` or `tai_bach`, decided only at 子/午 (`DN_BOUNDARY_OPEN` otherwise). Only such a leaf may carry a grade-letter set (廟旺). Every other Thái Dương palace leaf stays `DN_GRADE_OPEN` |
| S3 | `MDC-P2BR/1#P2-D6-LABELS` | Not a unit blocker. D6-B labels in the frontend (`frontend/src/tuvi/brightnessProvenance.js`, `D6_LABELS_ACTIVE = false`). They change labels only |

The key approves no profile. The hook reads the W2 approval from the capability (`d1Profiles`), and today only an active delegated D-1 record supplies one. Without it, every leaf is `PROFILE_NOT_APPROVED`. A listed `P2-BR` key with no brightness leaf, or a `P2-BR-DN` key with no Thái Dương leaf at Nô Bộc/Tài Bạch, is refused (`P2_DECISION_NOT_USED`). Tests: `backend/test/p2PalaceBrightness.test.mjs`.

## AUTHORITY_V2 lane (wired at the reviewed base; the mechanism adopts nothing by itself)

Owner decision OD-AUTH-HIST-1 selected option B of [FORWARD_OPTIONS](major-remaining/authority-history/FORWARD_OPTIONS.md) (instruction relayed at https://github.com/hptbee/b3_tuvi/pull/506#issuecomment-6800649518). This section describes the forward-only lane mechanism only:

- Genesis `docs/planning/adoption/v2/AUTHORITY_V2.genesis.json`, LF sha256 pinned as `V2_GENESIS_SHA256` in `domainContracts/authorityV2.js`. It names the owner instruction, keeps edge `4bff42f0` as `INVALID_RETAINED`, declares the in-scope contracts (MDC-D1-D6/1, MDC-D3/1 L-10 only, MDC-P2SETS/1) and marks every prior v1 record digest `HISTORICAL_RETIRED`. Missing, edited or forged genesis closes the lane.
- Records use separate identities `docs/planning/adoption/v2/<name>.adoption.v2.json` / `.ai-delegated.v2.json`, validated by the unchanged v1 validators, pinned only in `adoptionPins.v2.json` (three pins, one per v2 record).
- `scripts/trust/authority-v2-adapter.mjs` `makeTrustedBaseV2` reuses the v1 acceptance checks (origin/main ancestry, base precedes HEAD, full SHAs, no shallow/replaced/Git-less history) and applies immutable-record / append-only-pin history to v2 paths only, starting at the single genesis introduction. v1 paths and `adoptionPins.json` are never consulted, so the v1 edge neither validates nor poisons v2.
- `resolveDomainContractAuthorityV2` / `loadDomainContractAuthorityV2` mint a capability in mode `OWNER_ADOPTION_V2`, inspected with `inspectAuthorityV2` / `activeDecisionsV2` (the v1 helpers return nothing for it). Unknown operands, a v1 base, retired digests or missing v1 evidence close it. A contract active in both lanes is closed; there is no precedence or fallback.

### Add-only scope extensions (generic mechanism PROPOSED; one-off extensions for MDC-P2BR/1, MDC-SUPCTX/1, Tier-1, and Scope-004 only)

> **Status.** The generic, reusable mechanism stays PROPOSED and is not settled policy. The owner has authorized only four one-off extensions:
> - `AUTHORITY_V2.scope-001.json` (LF sha256 `e3ad08e9…89089`) for **`MDC-P2BR/1`** in `OD-D1D6-P2-02` (https://github.com/hptbee/b3_tuvi/pull/606#issuecomment-6893396379), active at runtime since `V3_DOMAIN_AUTHORITY_V2_BASE` moved to `d539bf6e`.
> - `AUTHORITY_V2.scope-002.json` (LF sha256 `b30a45d8…66295`) for **`MDC-SUPCTX/1`** (`S1`, `S2`, `S3`; `S4` deferred) in `OD-SUPCTX-W7-01` (https://github.com/hptbee/b3_tuvi/pull/852#issuecomment-7063630057), active at runtime since `V3_DOMAIN_AUTHORITY_V2_BASE` moved to `048371b3` (#854 merge).
> - `AUTHORITY_V2.scope-003.json` (LF sha256 `e77bdd88…7a16a`) for Tier-1 **`MDC-SUPBR/1`**, **`MDC-SUPSET/1`**, **`MDC-SUPGRP/1`** in `OD-SUP-TIER1-01` (https://github.com/hptbee/b3_tuvi/issues/1026#issuecomment-7418239685), active at runtime since `V3_DOMAIN_AUTHORITY_V2_BASE` moved to `84b94e33` (#1027 merge).
> - `AUTHORITY_V2.scope-004.json` (LF sha256 `ab644e26…9d514d5`) for Cluster-94 **`MDC-P2-HAO/1`**, **`MDC-COSTAR/1`**, **`MDC-SUPBR-EXT/1`**, **`MDC-SPEC-AUX-VAR/1`**, minimal **`MDC-D2/1`**, **`MDC-D4/1`**, **`MDC-D7/1`**, and **`MDC-LEVELC/1`** in `OD-DOM-CLUSTERS-94-01` / `OD-DEL-CARBON-ULTIMATE-01` (https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-7455652225), active at runtime since `V3_DOMAIN_AUTHORITY_V2_BASE` moved to `e66d483b` (#1052 merge).
> Any further extension needs a new owner decision on the mechanism itself, not only on its contract.

The genesis scope cannot grow in place. An edited genesis closes the lane. A contract outside it (`MDC-P2BR/1`, `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1`, `MDC-P2-HAO/1`, `MDC-COSTAR/1`, `MDC-SUPBR-EXT/1`, `MDC-SPEC-AUX-VAR/1`, `MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1`, `MDC-LEVELC/1`) therefore needs a separate immutable **scope extension** at `docs/planning/adoption/v2/AUTHORITY_V2.scope-NNN.json` (schema `b3.domain-authority-v2-scope-extension/1`).

- **Pinning.** Its LF sha256 is pinned in code: `V2_SCOPE_EXTENSIONS` in `authorityV2.js`, mirrored by `V3_V2_SCOPE_EXTENSIONS` in `v3Inputs.js`. Only a reviewed change that carries an owner instruction may append one.
- **Content.** It names the genesis sha and an owner-instruction GitHub URL. It may only add contracts that are not already in scope.
- **When it counts.** `effectiveV2Scope` uses an extension only when its pinned bytes are at head and on the v2 trusted base, with one immutable introduction after the genesis (`scopeExtensionHistoryProblems` in `authority-v2-adapter.mjs`).
- **Failure.** A failing extension adds no scope and is never a lane-wide problem.
- **What it grants.** It activates nothing. The added contract still needs its own pinned v2 record on the base.

Both lists hold the four one-off pins (`V2_SCOPE_EXTENSIONS` in `authorityV2.js`, `V3_V2_SCOPE_EXTENSIONS` in `v3Inputs.js`). At the current production v2 base `e66d483b` (the #1052 merge) `scope-001`, `scope-002`, `scope-003`, and `scope-004` are on the base, so the effective runtime scope is genesis plus `MDC-P2BR/1` plus `MDC-SUPCTX/1` (`SUP-EX1`, `SUP-ZONE`, `SUP-SOLO`; `SUP-XIANGSHENG` deferred) plus Tier-1 (`MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1`) plus Scope-004 (`MDC-P2-HAO/1`, `MDC-COSTAR/1`, `MDC-SUPBR-EXT/1`, `MDC-SPEC-AUX-VAR/1`, `MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1`, `MDC-LEVELC/1`). At the previous v2 base `84b94e33` (#1027 merge) `scope-001`..`scope-003` were on the base; at `048371b3` (#854 merge) `scope-001` and `scope-002` were on the base; at `d539bf6e` (#606 merge) only `scope-001` was on the base; at the first v2 base `8bb26890` none was on the base. The build-time mirror in `v3Inputs.js` checks less than the runtime: it reads the working tree and does not check base or history. It fails closed, because serving needs the runtime capability. A v2 owner record's citation keys come from `statementsAdopted`; a delegated record's come from `scope.decisionKeys`. The MDC-P2BR/1 adoption is described in [P2-BR.ADOPTION_HANDOFF.md](../planning/adoption/P2-BR.ADOPTION_HANDOFF.md). Tests: `backend/test/domainAuthorityV2ScopeExtension.test.mjs`.

### Runtime wiring (switched on)

`v3Runtime.js` exports `V3_DOMAIN_AUTHORITY_V2_BASE = 'e66d483bd6d244bee657a0181f06be2f9faf6b64'`: the merge of #1052. It carries the genesis, the v2 records, all four one-off scope extensions (`AUTHORITY_V2.scope-001` for `MDC-P2BR/1` / OD-D1D6-P2-02, `AUTHORITY_V2.scope-002` for `MDC-SUPCTX/1` S1-S3 / OD-SUPCTX-W7-01, `AUTHORITY_V2.scope-003` for Tier-1 `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1` / OD-SUP-TIER1-01, and `AUTHORITY_V2.scope-004` for Cluster-94, D2/D4/D7, and Level-C / OD-DOM-CLUSTERS-94-01), the adopted v2 records, and the 16-entry `adoptionPins.v2.json`. Previous v2 bases: `8bb26890` (#530 merge, when the lane was first switched on by #600), `d539bf6e` (#606 merge, activated in #621), `048371b3` (#854 merge), and `84b94e33` (#1027 merge). Only a reviewed change may move it, to the full SHA of an accepted origin/main commit carrying the v2 records; no env var, flag, option or request input sets it. With it null (the lane-off control the tests pass explicitly), `loadPublishedDomainAuthority` returns the v1 capability exactly as before and never resolves the v2 lane. The Git-less production image still yields no domain capability at all, so it serves no `servedUnder` record (v1 or v2).

When set, the loader resolves v1 as today, then v2 (`makeTrustedBaseV2` + `loadDomainContractAuthorityV2`, with the genuine v1 capability as ambiguity evidence), and `domainContracts/authorityCombined.js` `combineDomainAuthority` mints ONE capability in mode `OWNER_ADOPTION_V1_V2` in the v1 registry (one-shot `__claimCombinedAuthorityMinter`, claimed only by that module). Existing consumers read it through the unchanged v1 helpers; `decisionLanes(capability)` gives per-decision lane provenance. A raw v2 capability is still refused by every v1 helper, and a combined capability is refused as v1 evidence by the v2 resolver. Any v2 failure (adapter absent, base refused, lane problem, contract active in both lanes) drops the whole v2 contribution and keeps v1 unchanged; a closed v1 yields no capability at all. `servedUnderDecision` accepts `OWNER_ADOPTION` or `OWNER_ADOPTION_V1_V2` only when the result's `authorityMode` equals the capability's mode. The v2 D-1 record's `profileApproval` (w2-iztro-juan2) is validated by the same `delegatedRecordProblems` and carried as the same in-memory profile set (`delegatedD1Profiles`); `backend/test/domainAuthorityV2Wiring.test.mjs`.
