# R53/R54 — inactive fresh-review receipt preflight

**Status: implementation for independent review, not an operative authority policy or
registration.** Neither a successful preflight, the private journal, the owner delegation,
nor a test fixture proves which model actually completed a review. The accepted release,
domain and QA mechanisms are unchanged. This work does not grant rights, source
authentication, expert verification, domain adoption, editorial approval or publication.

## Purpose and integration boundary

The preflight reduces a concrete future intake risk: a real review's bytes can be paired
with the wrong digest, role, source, revision, reviewer or execution, and replay can hide
across queues or processes. It accepts normalized **internal** proposal metadata
([JSON schema](../../scripts/release/fresh-review-proposal.schema.json), with additional
checks in [the validator](../../scripts/release/fresh-review-intake.mjs)). This is not
a claim that any provider exposes these fields or that a normalized envelope is a proof.
There is no command that reads a submitted trust snapshot as authoritative. None of the
live record/release paths imports this code.

The independent provider/base adapter, still absent, must:

1. Select an accepted main base through a trusted maintainer channel, verify ancestry,
   exact accepted policy bytes and separately accepted registration bytes; resolve roles,
   exact model/provider/tier, registered date, and role-specific rubric from these bytes.
   The policy and registration commits must differ, both be accepted before assignments,
   and independently corroborated. Mere supplied SHA strings are not ancestry proof.
   [The native Git pin checker](../../scripts/release/fresh-review-base.mjs) verifies
   exact immutable blob bytes across separate first-parent acceptance commits and
   a previously selected base, using rehashed raw Git commit parent headers rather
   than graph commands affected by local grafts. Graft files in either the worktree
   metadata or common Git directory are refused, as is simultaneous policy adoption
   and registration. It is read-only: the caller still independently selects main,
   verifies policy/registration content, and binds the host proof to the same base.
2. Authenticate an assignment containing repository, exact queue, item and record
   identity, reviewed commit/digest, pinned source, bundle and rubric bytes, actual
   author/accountable/canonical identity aliases and sessions, plus holds and revision
   constraints. For V3 the star token must be the canonical token of the unit; an
   old QA event, revision transition, and replacement editorial must all retain the
   same library, star and unit. Bind execution evidence for that same task/turn/assignment and report:
   COMPLETED, executed model and provider, no fallback, real reviewer identity,
   actual completion time. A requested model or catalogue, a task admission, a
   self-asserted completion, a report's provenance claim, engineering execution,
   or a domain-only evidence alternative cannot replace QA/editorial execution evidence.
3. Independently verify transition and revision bytes, exact old/new commit ancestry
   and content digests, immutable source/author lineage and previously accepted QA
   event, when a replacement is reviewed. Each old digest needs real independent QA;
   its replacement needs an independent editorial review of the new digest. Neither
   review retroactively authorizes the other.
4. Bind an independently protected journal head and complete prior history across
   relevant queues. Resolve all identity aliases from authoritative provenance, never
   from the submission. Review the implementation independently before any live adapter
   is accepted. The current private filesystem helper is not a remotely trusted store.

The [QA owner record](../planning/adoption/OD-REV-ASTRA-QA-01.decision.md) is prospective.
Astra's exactly three QA IDs remain in the pending-policy refusal branch — no provider
is inferred, and no wildcard or fallback is accepted. Editorial and domain owner
records follow their own independent policy and registration sequence. For this fresh
preflight, current known QA tuples are separate from editorial's existing
modelPolicyProblem, with only Carbon High's existing Phase 13 route supported by
the domain analysis adapter. This is not a rewrite of historical allowlists.
A future accepted role-specific policy may extend only that role.

## Native adapters and binding

| Role | Input | Checks (structural, not authority) |
| --- | --- | --- |
| QA | b3.v3-qa-finding/1 | Old V3 unit/star/digest, exact native bundle SHA, provider/model/actor, reviewed time, confirmed nonempty findings with evidence and a HIGH/MEDIUM finding. Refutation cannot create a finding. |
| Editorial | b3.ai-review-report/1 | Existing strict readReport parser, native library/star/digest/profile/model/rubric/time/verdict, all dimensions and severity rules, unresolved source and rights, documented escalation when applicable. |
| Domain | Exact analysis bytes and separately pinned composite delegated-decision record/spec | Match primary or adversarial analysis slot, model, actor, analysis path, reviewed commit, spec pin. Independent primary completes strictly before the adversarial assignment, start and completion on the same composite record, with disjoint identity sets and sessions. A structural analysis is not a selected ruling/adoption. Live delegated-decision validation remains mandatory. |

Exact raw SHA-256 of source, rubric, bundle, report, runtime evidence, domain spec/record
and revision evidence bytes is verified wherever applicable. The adapter must independently
resolve these bytes from allowed, immutable sources; a hash match alone does not prove
source rights, evidence substance or authorization. Native LF report pins remain governed
by the existing release mechanisms; this proposal additionally binds exact received bytes.
Reviewer identity comparisons include all actor/accountable/canonical/alias identifiers,
both old/new authorship contexts, and author sessions.

Each successful check returns STRUCTURALLY_VALID_PENDING_AUTHORITY and a proposed
event with **all authority/publication/registration/status flags false**. Wrong role,
profile, model/provider, digest, scope, stale/future time, unresolved fallback, incomplete
completion, replay, malformed/altered evidence, claimed source status, and self-review
fail closed. A unit+digest is one review item across queues for QA and editorial;
domain primary/adversarial stages are distinct. Assignment, execution, task/turn,
session and receipt cannot be consumed twice. This initial protocol permits one item
per fresh execution/session; a future independently verified batch envelope needs an
explicit binding for each item, not arbitrary reuse of a one-item receipt.

## Private journal (no production hookup)

[The private journal](../../scripts/release/fresh-review-journal.mjs) persists only
normalized proposal events, never report or host evidence bytes. Event schema /2
retains the exact library/star lineage; older incomplete /1 events fail closed and
cannot be reused as review authority. It requires an
already-created private directory, an independently protected expected chain head,
and caller-owned secure ancestor permissions. It serializes competing local processes
with exclusive mkdir locking and atomically links an immutable sequence file without
overwriting earlier entries. Faults, stale expected heads, corrupt or missing files,
unexpected entries, symlinks, hardlinks, and unrecovered interrupted locks fail closed.
The returned head must be protected outside the journal before reuse; journal storage
alone is *not* an authenticated durable authority or protection against a directory
owner rewriting history. Native Windows ACL/durability verification remains pending.
Do not place real journals, aliases, transcripts, tokens, private exports, or raw source
materials in Git. No public runtime or API reads the journal.

## Verification and next steps

The scoped test [freshReviewIntake.test.mjs](../../backend/test/freshReviewIntake.test.mjs)
uses native report formats and fictitious fixtures, actual local filesystem appends and
replay checks. These are regression controls, not real reviewer executions. Run:

    node --test backend/test/freshReviewIntake.test.mjs backend/test/v3AstraQaAuthorityPending.test.mjs backend/test/freshReviewBase.test.mjs

Before any operational change: obtain independently verified host execution evidence
with exact role/model/provider and no fallback, accept a focused role-specific policy,
then accept registration in its own change (including the mechanical release artifacts
where required), and only then commission actual independent per-digest reviewers.
Preserve all historical reports, profiles, QA findings and ledgers. The release builder,
independent review, source/rights, and publication gates remain separate.
