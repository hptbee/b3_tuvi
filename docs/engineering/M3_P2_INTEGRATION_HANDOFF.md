# M3 P2 integration and engine-cast verification

This document records the PR #286 seed-library stage. The [Wave 1 successor](M3_WAVE1_INTEGRATION_HANDOFF.md) extends source registration and the private aggregate envelope to223 records/8MiB; public and preview wire limits are unchanged.

Implementation began at `b1786c50252f67e05606fd018fae9c9f72864094` (#273/#277),
then rebased onto `65aa241` (merged through #282/#281).
This engineering change adopts no new source meaning, predicate convention,
reviewer, release decision or research artifact. Claude's Mệnh wave1a/wave1b packets
are now merged (#278/#280). They remain research-only and require source-adapter,
convention/alternative and migration registration; they are not silently activated
by this capability-registry change. Codex P's formation code is untouched.

## Integration contract

The existing source adapters validate pinned /2 or /3 placement definitions into
opaque capabilities. `createP2Integration(primaryHandles, contextHandles)` accepts
only those validated capabilities, not raw JSON. The complete context pool runs
once so Rule E remains batch-wide. Primary/context overlap is deduplicated only
for the exact same handle; duplicates and conflicting identities fail closed.
Both input arrays and the unique evaluation batch are limited to 512 handles.

`createP2IntegrationFromCorpus(corpus, additionalHandles)` retains every original
119 source record, including source/domain/migration blockers. Additional prepared
placements do not need frozen Ref001 primary membership. The integration test
adds the existing `CSI-v1-tu_vi-menh-01` capability from the legacy context pool,
producing 120 primary records. Tử Vi Mệnh and Tử Vi Phu Thê retain distinct source
identities and function-palace anchors. This is not adoption of a new Mệnh rule.

`buildP2PalaceEvidence` produces private `b3.p2-palace-evidence/1`: twelve actual
function-palace projections, complete prepared definitions, source bindings,
conditions/exclusions, traces, peer relations, disputes and explicit status
sections. Source-blocked records retain available archival clauses and their
blockers; a missing clause is never reconstructed. Legacy /2 definitions retain
locators and the statement data actually present in the prepared definition.
`NOT_EVALUABLE`, `UNRESOLVED`, `CONTESTED`, convention-dependent applicability,
exclusion and negative results remain separate. Missing peer IDs are disclosed.
No borrowing, synthesis, scoring or new interpretation prose is performed.
All evidence is `WITHHELD`, method `NONE`, irrespective of applicability.

The private envelope is limited to 262144 JSON nodes, depth48, 1024 keys per
container, 24000 characters per string and 4MiB serialized UTF-8. Over-budget
output is rejected rather than truncated. The larger node budget accommodates
both definitions and evaluator traces (the original source encoder has a smaller
packet-only budget). Validation descriptor-copies bounded plain data and checks
exact rederivation against the registry and chart capability. No getter/proxy
execution is allowed. The calculation revision identifies the prepared request;
results are deterministic for the same capability and canonical registry order,
while a fresh request intentionally has a different revision identity.

No routes, frontend imports or public schemas are added. The old P4/P3 preview
contracts are unchanged. This P2-only projection avoids requiring a new frozen P4
artifact whenever a validated placement is registered; it is not a P4 synthesis.

## Reusable verification and current coverage

Run from backend: `node scripts/verifyP2Integration.mjs`. It prints a deterministic
read-only engineering report and exits nonzero for a failed witness. Declarations
must have a unique case ID, registered unit, exact bound source locator/hash,
ENGINE_CAST class, literal expected status, explanation and placement premises.
Expected statuses are supplied by source-rule authors, never learned from the
current evaluator. The actual canonical engine constructs the chart; no stars
are moved. Premises are checked before a case counts toward coverage.

The seed declarations reuse six frozen authored P2 cast witnesses and add two
explicit J2:691 controls for Vũ Khúc/Thất Sát and a solo Vũ Khúc negative. The six
reused witnesses retain their existing source locators and LF hashes from the
validated packet. These are source-comparative expectations relative to actual
engine placements, not independent natal formula verification, expert goldens,
historical source authentication or editorial approval.

Eight actual casts cover six unit IDs. They include APPLIES, DOES_NOT_APPLY,
UNRESOLVED and EXCLUDED outcomes. No all-axis completeness is claimed. CLI coverage
lists all119 seed records: six PARTIAL and113 UNVERIFIED; the additional-Mệnh
unit test lists120: six PARTIAL and114 UNVERIFIED. Every unit has explicit missing
status axes. No UNKNOWN is manufactured for a deterministic complete clause.
Missing required hour is a separate synthetic NOT_EVALUABLE control. Public
calendar-uncertainty withholding remains enforced by the existing gateway; a
private nominal chart evaluation is never permission to release content.

## Handoff for Claude's next Mệnh batch

1. Supply source-bound stable unit IDs, exact star/function-palace anchors,
   original clauses/locators/hashes, conditions and exclusions, node provenance,
   convention alternatives, dependencies and relation/dispute declarations.
2. Keep unsupported or undecided operands unresolved. Do not choose day/night,
   brightness, Tứ Hóa, SOLO-DEF, VCD borrowing or owner conventions here; see the
   existing [predicate readiness record](M3_PREDICATE_READINESS.md).
3. A reviewed source adapter/compiler registration is still required: the current
   source encoder and legacy reviewed registry remain hash-pinned. This change
   does not turn an arbitrary new JSON manifest into trusted executable source.
   Once that adapter produces validated placement handles, pass them as primary
   handles with the complete peer context; no chart-specific integration is needed.
   The merged wave1a/wave1b handoffs additionally require packet-local conventions,
   precise unresolved predicate reason codes, school-profile alternatives and
   migration-only identities. Do not encode wave1a's three migration rows or
   wave1b's existing Tử Vi/Thiên Tướng candidate as duplicate units. Those
   registrations remain follow-up engineering and domain-contract work; integration
   of the authored waves is not claimed complete by this PR.
4. Supply literal independently justified expected outcomes and actual-cast
   placement premises. Record missing positive/negative/unknown witnesses as
   evidence gaps. Add declarations to the verifier and keep coverage PARTIAL until
   the required axes have justified evidence. Synthetic controls stay separate.
5. Any public release still requires the existing digest-bound editorial,
   provenance, registry, ledger, builder and gateway gates. No gate is bypassed.

Remaining Ref001 dependencies are the pinned seed source adapter and the old P4
research/preview consumer. The new capability registry and P2-only projection do
not select units by Ref001 chart identity. Future P4 adoption and live transport
are separate integrations; no frozen source corpus was rewritten here.

## Validation status

Local environment: Linux, Node v24.19.0, cached base as above; existing locked
dependencies reused via an ignored node_modules symlink. Final changes were
tested on this branch; no frozen evidence or release artifact was changed.
Final unrestricted backend validation used code/test commit
`d6de9b901244a9b827bd68ef3a4e221ce7f23833`; subsequent handoff changes are docs-only.

| Command (backend directory unless noted) | Result |
| --- | --- |
| `node test/interpretationV3P2Integration.test.mjs` | 9/9 pass, zero skipped |
| `node test/interpretationV3P2Cells.test.mjs` | 3/3 pass |
| `node test/interpretationV3M3Predicates.test.mjs` | 11/11 pass |
| `node test/v3Publication.test.mjs` | 7/7 pass |
| `node test/fixtureClasses.test.mjs` | All backend tests classified exactly once |
| `node scripts/verifyP2Integration.mjs` | 8/8 declared casts pass, six units PARTIAL |
| Root: `node scripts/check-doc-links.mjs` | Pass, 1259 Markdown files scanned after rebase |
| Root: `node backend/scripts/buildV3Release.mjs --check` | Pass, four WITHHELD records |
| Root: `node scripts/research/freeze-research.mjs --check` | Pass, zero added/changed frozen files |
| `node --test test/interpretationV3P2Integration.integration.test.mjs` | 1/1 pass with unrestricted local socket access |
| `TEST_JOBS=4 npm run test:ci` | PASS, all236 registered files (187unit/49integration), coverage97.45% lines/92.14% branches; initial restricted failure superseded by this unrestricted run |
| Root: `RESEARCH_CI_BASE=65aa241769ec77548ccb57ed7637c753299525cc node scripts/release/check-star-ledger.mjs` | Pass, trusted base preserved |
| Root: `RESEARCH_CI_BASE=65aa241769ec77548ccb57ed7637c753299525cc node scripts/research/validate-research.mjs` | Pass, zero problems/policy changes |

Independent code/security review and re-review found all confirmed findings fixed:
aggregate byte counting before serialization, preservation of blocked source
uncertainty metadata, strict witness premise/ID validation, and engine-only casting
imports. The reviewer independently ran the final unit suite: 9/9 pass. This is
engineering review, not editorial approval or domain/source authentication.

The initial sandbox blocked local HTTP listen and Node-spawned processes (`EPERM`).
The HTTP test and trusted-base validators subsequently passed outside that sandbox;
the full-CI rerun passed. GitHub access subsequently succeeded: main was refreshed and no
existing PR for this branch was found. Claude's active research PRs #283/#285 have
no file overlap with this change. Hosted CI is `PENDING_QUOTA`; no
workflow is dispatched. No browser E2E is justified by this backend-only change.

Focused PR: https://github.com/hptbee/b3_tuvi/pull/286 (not merged).
