# Research and public catalog follow-up

Baseline: `cb499ce2a9ca0564d339476c437f92693ff87344` (PR84, PR85 and PR86 merged).
This is an engineering follow-up, not AutoDev or a Source Review invocation.
Research Wave 2 branches and unfinished evidence are not inputs to this work.

## PR86 backend failure

The original formation-integration test hashed checkout bytes directly. A CRLF
checkout changed the hash despite identical source text. Existing commit `b0d8511`
already normalizes CRLF before hashing and is included in baseline main. An isolated
copy with CRLF-converted bound files fails using the original `7ee4f20` test and
passes using current main. No snapshot, expected hash or historical artifact was
changed to hide the failure. Remote Actions results remain unavailable when the
GitHub API returns Forbidden; this is a local reproduction, not a remote CI claim.

## Historical packet extension policy

Before this change, an added evidence JSON file beneath Batch37 plus a matching
new manifest hash passed the complete base-anchored CLI with zero packet checks.
The freeze check also passed: a hash protects bytes, not admissibility of new data.

Historical research groups are immutable in place. Any newly added path, regardless
of extension or nesting, is rejected. New research belongs in a separate versioned
addendum with its own README scope, validator and tests. Old checkpoint-bound
validators are not replayed against a later canonical index.

A documentation-only Markdown correction can use the existing protected
`frozenOverrides` mechanism: exact content hash, reason and review declaration.
Non-Markdown evidence cannot use this exception. A filename alone never grants an
exception, and a declaration is not authenticated owner approval. Repository review
is still required; branch protection settings and maintainer identities are unchanged.

Regression scenarios include JSON, MJS, nested paths, Markdown, text/CSV masquerading,
invalid references, newly declared source evidence and Windows-style separators.
Frozen modifications still fail the existing hash check. A real isolated-clone
regression demonstrates baseline acceptance, fixed rejection, accepted separate
addendum, and propagation of an addendum's broken-reference validator failure.
Base-policy comparison, fail-closed CI, source registry protection, append-only
manifest entries, claim pins and disposition continuity remain active.

## Public response contract

Public identity and structural-match metadata are distinct from permission to
publish interpretation. FormulaV1's existing display eligibility is not approval
of prose in `combinations.json`. A disclaimer does not authorize protected prose.
Public responses must use explicitly selected fields and preserve the frontend's
required string/array types without serializing raw interpretation, source notes,
research metadata or disabled predictions. Internal engineering evaluation retains
its existing purpose; it does not create an unauthenticated internal endpoint.

## Star identity

Spelling aliases belong in one shared name-cleaning path used by normalized and
legacy matching. `Tả Phụ` and `Tả Phù` identify the same `ta_phu`; raw spelling and
brightness remain instance data. The change does not merge distinct historical
stars, move a star, rewrite a quotation or change predicate/public eligibility.

## Protected state

Canonical state remains 187 records, 167/168 contextual cells, 41 cells compared
including disputed scopes, 20 official dispositions and 14 approved internal claims
with public release withheld. The 63 identities and FormulaV1 states remain 29 ACTIVE,
24 VARIANT, 2 INTERNAL_ONLY and 8 DISABLED. The existing formation integration artifact
is an engineering comparison, not an authentication registry, and is unchanged.

No source registry, formula, placement, brightness, fortune calculation, T034,
claim approval, historical evidence or official disposition is changed. New
interpretations and AI narration remain gated. No merge or deployment is performed.

Executed tests, independent review and remote-delivery limitations are recorded
with the final PR description. The last-cell investigation remains isolated from
this engineering diff; no canonical update is made without admissible evidence.
