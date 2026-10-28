# Sprint R — temporal clause preparation contract

`b3.temporal-clause-preparation/1` is an isolated, private engineering preparation
contract. It does not amend the canonical interpretation domain contract, adopt a
school, select D-7, create an InterpretationUnit or authorize evaluation. It is not
an HTTP or public presentation contract. No research envelope is accepted as a
production result.

`prepareTemporalClauseDefinition` re-reads and verifies the pinned research packet and
source records on every call, extracts only the named T01 or T05 clause, and returns
an immutable definition with a content digest and evidence revision. Sample context
and instance identities are deliberately removed. `validateTemporalClauseDefinition`
uses a bounded plain-data snapshot and exact rederivation; caller-supplied metadata,
status, polarity, evidence and provenance do not establish trust. Pinned byte integrity
is not source authentication or rights clearance.

T01 retains the source-stated ordered equality of a period pointer and natal Mệnh,
its explicit absence of stated exclusions, and MIXED / EMPHASIS_ONLY claim. It is
not a favourable or adverse year verdict. T05 retains annual Thiên Mã at a selected
natal physical branch, the natal function mapping convention and its missing-alternative
NEUTRALIZE counterfactual. Its neutral movement claim does not establish an event.
Annual identity and viewing-year driver are explicit; a natal star, minor-period pointer
or annual transformation is not an alias. The current T1 annual calculation remains
unimplemented.

The nodes retain research paths, origins and evidence and the whole condition/exclusion
trees. The preparatory representation does not implement a second AST evaluator;
future integration must preserve canonical status precedence, masked unknowns,
side-aware counterfactuals and declared Rule E peer relations, including explicit
cross-layer overlap or disclosed uncertainty. It must also bind every operand to a
trusted chart revision, convention, source/calculation profile, period and evidence
revision before any evaluation. `NONE` execution, null interpretation, `WITHHELD`
publication and `NONE` synthesis method are fixed independently of calculation
readiness. D-7, contract adoption, runtime capability and registered publication
review remain separate gates.

The private readiness adapter independently recasts the committed natal chart and rederives the pointer context. T01 exposes source-pinned Mệnh and year-pointer operands for preparation only; T05 accepts an explicit physical natal branch and derives its function from that chart. The proposed annual operand has no instance, value or bound context and its calculation remains unimplemented. A separate authenticated worker request returns compact gate diagnostics with the verified context identity; it never returns clause meaning or birth inputs. Contract adoption, D-7, execution and publication remain blocked.

## Readiness and independent controls

| Candidate | Prepared evidence | Execution boundary |
| --- | --- | --- |
| T01 | Pinned Quanshu clause; trusted natal Mệnh and explicit year-pointer operands under the existing P7-C-TAISUI profile | Contract unadopted; D-7 OPEN; predicate blocked and execution denied |
| T05 | Pinned T1 clause; explicit natal physical selection and its verified function; an unbound annual operand requirement | Annual calculation NOT_IMPLEMENTED; no annual instance, placement or interpretation |

The independent source-comparative controls are inherited from
[the hardening packet](../knowledge/research/v3-p7-contract-and-source-hardening/CANDIDATE_HARDENING.md).
The tests assert prepared operands against these fixed expectations; they do not
call a temporal predicate evaluator or produce runtime MATCH/APPLIES results.

| Natal fixture / viewing date | Natal Mệnh (Tý=0) | Year pointer (Tý=0) | Source-defined comparison |
| --- | --- | --- | --- |
| Ref001 / 2029-07-01 | 9 (Dậu) | 9 (Dậu) | Coincident |
| Ref001 / 2024-07-01 | 9 (Dậu) | 4 (Thìn) | Different |
| F02-F03-PT / 2022-07-01 | 2 (Dần) | 2 (Dần) | Coincident |
| F02-F03-PT / 2023-07-01 | 2 (Dần) | 3 (Mão) | Different |

The existing 19 major, 12 minor and four dated controls remain unchanged. T05's
source-derived annual Mã expectations remain research-only: Sprint R does not
calculate them. Physical branch selection is explicit, zero-based, and resolved
against the trusted natal chart; it is never inferred from the pointer position.

## Private integration and adoption handoff

The existing `/__internal/v3-preview` loopback transport admits the separate
`temporal-readiness` request kind. A request includes the same committed input,
chart digest and calculation profile as the inspector, plus candidate, period,
opaque chart/request identifiers, and optionally T05's `selectedBranch`. Extra
fields, caller-provided annual instances or permission claims are refused.
The response is `v3-temporal-readiness/1`, a compact private gate diagnostic with
selection and rederived context/revision/period identity. It omits clause text,
raw source records, operands and natal birth inputs. The existing
`v3-temporal-preview/1` response and four-profile inspector are unchanged.
No frontend toggle or public gateway consumes the diagnostic.

To enable the first interpretation, obtain explicit adoption of the temporal
clause/operand/status contract and an owner decision selecting D-7's source and
meaning scope. Then integrate typed predicates and counterfactuals with the
existing V3 evaluator and Rule E; test all canonical status-precedence rows,
missing facts, source uncertainty, peers and convention alternatives. T01 needs
no annual-star formula. T05 additionally needs a separately reviewed and
authorized T1 annual Mã calculation profile and independently verified annual
instance identity. Neither path grants publication: each future public unit
needs its own canonical identity/digest, registered review and current release
decision under existing governance. Source authentication and rights remain
unresolved; matching pins and engineering reviews do not clear them.

## Verification record

Baseline: `6ae2d02cc9f2e12fbbec48eb838e7577782a49bc` (merged #239, #240,
#241). Contract slice: `fd0b1d3cf6dd56ccc5c27761af4a134e1dde223d`.
Verification used Node v24.19.0. Source/test bytes were recorded and checked
before the readiness commit; later edits affected this handoff only.

| Check | Executed command | Observed result |
| --- | --- | --- |
| Full backend regression | `cd backend && TEST_JOBS=auto npm run test:ci` | PASS, 222 registered files (176 unit / 46 integration); coverage 97.39% lines / 92.10% branches |
| Contract/readiness mutations | `node --test backend/test/temporalClauseContract.test.mjs backend/test/temporalClauseReadiness.test.mjs` | PASS, five tests; 1.916s |
| Frozen P7 research controls | `node --test docs/knowledge/research/v3-p7-temporal-domain/validate.test.mjs docs/knowledge/research/v3-p7-contract-and-source-hardening/validate.test.mjs` | PASS, 96 tests; 2.406s |
| Existing frontend regression | `cd frontend && npm run test:ci` | PASS, 65 files / 1,148 tests; 220.61s, before the additive readiness worker changes |
| Real temporal inspector against final worker | `cd frontend && npx vitest run src/preview/RealTemporalInspector.integration.test.jsx` | PASS, four tests; 21.14s, including all four profiles, actual HTTP, stale selections and timeout isolation |
| Frontend lint / production build | `cd frontend && npm run lint` and `npm run build` | PASS; no frontend runtime source changed |
| Production/private isolation | `node frontend/scripts/v3-preview-security.mjs` | PASS, six checks; 17.181s, including new raw-module denial and both production build modes |
| Research integrity / freeze | `RESEARCH_CI_BASE=6ae2d02cc9f2e12fbbec48eb838e7577782a49bc node scripts/research/validate-research.mjs` and `node scripts/research/freeze-research.mjs --check` | PASS, 2,685 frozen files, zero problems, zero additions or changed existing entries |
| Release governance | Same base with `node scripts/release/check-star-ledger.mjs`; `node backend/scripts/buildStarRelease.mjs --check`, `buildContextualRelease.mjs --check`, `buildV3Release.mjs --check` | PASS; one general Tử Vi released, 13 main / 12 supporting / 161 contextual withheld, V3 pilot WITHHELD / AI_NO_DECISION |
| Documentation / whitespace | `npm run docs:links:test`, `npm run docs:links`, `git diff --check` | PASS; 1,169 Markdown files checked |

Initial overlapping HTTP runs hit the existing 30s worker startup deadline;
one default-sandbox run also failed to bind a loopback port. These were not
reported as passes. Network-enabled serial execution in the canonical backend
run passed both the existing four-profile HTTP test and the new readiness HTTP
test (39.925s for that file). Resource limits and tests were not loosened.
No browser-only risk was introduced; no browser E2E was added or run.

Independent Terra Medium contract, engineering, security and cumulative reviews
reported no remaining HIGH/MEDIUM/LOW findings. One HIGH source-span verification
gap was fixed and independently verified before the contract commit. Separate
Sol Medium analysis checked source scope and witness provenance. These are AI
engineering reviews, not contract adoption, source authentication, owner decisions
or registered editorial review. Hosted CI is separately unverified; local PASS
results do not certify GitHub checks or another Node/OS configuration.
