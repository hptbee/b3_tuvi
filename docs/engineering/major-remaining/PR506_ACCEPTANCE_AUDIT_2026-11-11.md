# PR #506 acceptance audit — 2026-11-11

**Outcome: NO-GO.** Audited head `83ff3b1d648b9961e762f1e0491f78afe72c2bab` against accepted main `5bd73fd9deff2c33ec8e1e59680786f94ed4c44d`, Node v22.23.4, Linux, lock-equal local dependencies. This report adds no authority, source amendment, editorial decision or release. The existing source/reviewer ledgers were read only.

## Confirmed blockers

| Severity | Evidence | Impact / required next action |
| --- | --- | --- |
| HIGH | `freeze-research.mjs --check`: three changed existing entries and three `CONTENT_MISMATCH` results | PR #506 edits the already frozen Phu Thê D2 packet, `units.src.mjs`, and `tools/search-witnesses.mjs`. Preserve their historical bytes. Prepare a source-traceable successor and governed registration amendment, with fresh digest-bound review wherever definition/lineage changes. Do not update freeze hashes to legitimize this mutation. |
| HIGH | `p2Decisions2Served.integration.test.mjs`: 0/2 PASS; both tests fail capability assertions | Pinning an accepted main commit does not suffice: the immutable-record/append-only-pin history check refuses the authority. Keep the runtime fail closed; do not bypass the history verifier. |
| MEDIUM | PR description explicitly identifies committed `RELEASE_AUDIT.md` as describing the previous `57eee207` authority base | It is not current-head HTTP/runtime acceptance. Full release audit, backend/frontend, HTTP/React, privacy and independent security acceptance remain required after blockers are corrected. |

The three changed frozen paths are under `docs/knowledge/research/v3-p2-phu-the-units-d2/`: `phu-the-units-d2.json`, `units.src.mjs`, and `tools/search-witnesses.mjs`. The freeze result is `wouldAdd=0, changedExisting=3, pinBlobMismatch=3, eolEquivalentPin=0, overridesUnauthorised=0`.

## Authority diagnosis

Using `makeTrustedBase({repoRoot, revision: '5bd73fd9deff2c33ec8e1e59680786f94ed4c44d'})` and `loadDomainContractAuthority` on the intact audited checkout yields `adopted:false`, no active decisions, and `ADOPTION_HISTORY_INVALID` for all five contracts. The public wrapper therefore returns no capability.

The existing adapter's `recordHistoryProblems` returns:

- `M3-D1-D6.ai-delegated.json`: `RECORD_HISTORY_CHANGED`, `RECORD_HISTORY_DUPLICATE`, `PIN_HISTORY_REWRITTEN`.
- `M3-D8.adoption.json`: `PIN_HISTORY_REWRITTEN`.

A read-only history comparison identifies commit `4bff42f06779692a8271aeeeec254842f983ba50` removing pin `455b10b440c7492758d15d1706ed612cedb00aa389dfba1c05df878d614a602f` relative to parent `a308a979199c185172c22283c2a78bf894998516`. The commit describes re-pinning the fixed D-1 record after recording a Lead selection. Under the **currently implemented** immutable-history contract, this earlier rewrite poisons later capability loading, including old contracts whose records were unchanged. This observation does not decide whether the domain selection itself is valid or authorize acceptance of the rewrite.

A safe repair needs an explicit, reviewable authority-history resolution consistent with the current contract, or a separately authorized successor mechanism. Silently ignoring the historical edge, choosing a later base, or removing the check would weaken release authority. No such change was made here.

## Executed checks

Run from repository root with Node v22.23.4; the trusted base is a full SHA, not a public request parameter.

| Command | Result |
| --- | --- |
| `node backend/scripts/buildV3Release.mjs --check` | PASS, exit 0 |
| `RESEARCH_CI_BASE=5bd73fd9deff2c33ec8e1e59680786f94ed4c44d node scripts/release/check-star-ledger.mjs` | PASS, exit 0 |
| `RESEARCH_CI_BASE=5bd73fd9deff2c33ec8e1e59680786f94ed4c44d node scripts/research/freeze-research.mjs --check` | FAIL, exit 1; three immutable-source mismatches |
| `node --test backend/test/p2Decisions2Served.integration.test.mjs` | FAIL, exit 1; 0 passed /2 failed /0 skipped, 34.18 seconds |
| Direct trusted-base/domain-authority diagnostic | Refused authority as detailed above |

The committed artifact has **127 candidates /115 RELEASED /12 WITHHELD**, covering **87/168 cells**. A direct ID/digest comparison against main confirms all 106 existing released records retain their exact digests, with nine additional released IDs and no lost or changed released record. This confirms the artifact proposal only. It does not establish 115 runtime-authorized or HTTP-served records. In particular, the Thiên Tướng / Tử Tức candidate remains withheld by `V3_PUBLIC_RIGHTS_WORDING`; the 115 count is derived from actual candidate publication fields, not assumed to include that record.

Builder and ledger PASS do not override freeze or domain-authority failures. No new HTTP/React, full backend/frontend, packaging, deployment, source-authentication, rights-clearance or editorial-review PASS is claimed. The simulated and committed capability tests both failed before their chart loops could provide acceptance evidence.

## Successor implications and resume queue

1. Keep #506 draft and its nine proposed releases out of accepted-main coverage. Do not duplicate their units on the continuation branch.
2. Resolve the authority-history contract through the legitimate decision workflow. This audit does not invent an owner decision or waive immutable history.
3. Preserve frozen Phu Thê files and implement any correction through a successor packet; moving source paths or changing definition lineage may change content digests and require new eligible editorial review. Existing approvals cannot be assumed reusable.
4. Once both blockers are resolved, rerun the trusted capability tests, source integrity, builder and ledger; then execute exact-head real-chart HTTP/React and privacy regressions and refresh the release audit.
5. Continue unrelated source-supported major-star cells while these blockers are open. Historical main remains 106 released records and 79 cells; #506's 115/87 remains unmerged artifact scope.

Independent review is recorded separately by the integration owner. This engineering audit is not editorial approval, human authentication or a publication decision.
