# D-2 / D-4 / D-7 minimal adoptions: what turns them on (prepared, inert)

**Status: nothing adopted, pinned or activated.** Prepared on `domain/d2-d4-d7-adoption-readiness` from `main` `1120e1f4` by an AI author. This follows the #606 (MDC-P2BR/1) pattern. Decision records: [D2](../D2/D2.decision-record.md), [D4](../D4/D4.decision-record.md), [D7](../D7/D7.decision-record.md).

## Already in place (this branch, inert)

| Piece | Where | State |
| --- | --- | --- |
| Contracts `MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1` (5 keys) | `domainContracts/contracts.js`, `DK.D2_STRUCT`, `D2_DIGEST`, `D2_UNIT`, `D4_A`, `D7_LN1` | registered. Record and spec digests pinned. Not in any AUTHORITY_V2 scope |
| Decision spec `D2-D4-D7-DFR/1` | `domainContracts/d2-d4-d7-decisions.v1.json` (sha256 `ac0df917…`) | pinned |
| Scope extension `AUTHORITY_V2.scope-002` | `pending/D2-D4-D7/AUTHORITY_V2.scope-002.staged.json` | placeholders; refused by `parseV2ScopeExtension` as is |
| Owner records | `pending/D2/D2.adoption.v2.staged.json`, `pending/D4/…`, `pending/D7/…` | placeholders; refused by `adoptionRecordProblems` (`ADOPTION_MALFORMED`) |
| D-2 consumer | `d2FormationAuthority.js` `applyD2Policy({authority})`, `d2UnitEligibility`, `definitionDigestV1` | reads `MDC-D2/1#*` only from the AUTHORITY_V2 lane of a genuine capability |
| D-2/D-4 authority | `d245Contracts.js` `d245Authority`, `v2ActiveStagedKeys` | exactly `CLOSED` today |
| D-4 consumers | `d4Synthesis.js` `synthesize({authority})`; `releasedSynthesis.js` `wholeChart.domain.d4` | hold kept; status `NOT_ADOPTED` |
| D-7 resolver | `d7Temporal.js` `d7ConventionAdoption` | not imported by `temporalEvaluation.js` |
| Tests | `backend/test/d2d4d7AdoptionReadiness.test.mjs` | **written, not run** |

## After a real owner comment: the adoption PR (coordinator-owned shared files)

1. Fill the staged files from the real comment: `url`, `verbatim`, `adoptedAt` and `reviewedCommit` (the merge commit of the PR that added these contracts). Drop any contract or record the owner did not adopt. Copy them to `docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json` and `docs/planning/adoption/v2/<D>.adoption.v2.json`.
2. **Pin the scope** (proposed patch, `authorityV2.js`): append `{ path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json', sha256: <LF sha256> }` to `V2_SCOPE_EXTENSIONS`, and the same entry to `v3Inputs.js` `V3_V2_SCOPE_EXTENSIONS`.
3. **Pin the records** (proposed patch, `adoptionPins.v2.json`): append the LF sha256 of each adopted record.
4. Update the tests that assert the inert state (`d2d4d7AdoptionReadiness.test.mjs` "inert" and the D-4/D-7 assertions; `domainAuthorityV2ScopeExtension.test.mjs` pinned-list assertions).
5. **Base move** (separate PR after merge): set `V3_DOMAIN_AUTHORITY_V2_BASE` (`v3Runtime.js`) to that merge.

D-2 and D-4 then need nothing else. D-7 also needs one consumer PR: pass the runtime capability into the private temporal evaluator, route `candidateOf`'s `profileAdoption` through `d7ConventionAdoption`, and move the "no RESOLVED anywhere" tests to the adopted scope.

None of these steps releases text. FD-P3-28 still needs an independent registered AI editorial review of `P3C-28-02`, a formation unit type in the release artifact and HTTP/UI integration.
