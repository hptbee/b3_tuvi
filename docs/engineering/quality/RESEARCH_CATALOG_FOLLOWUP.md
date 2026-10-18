# Research and public catalog follow-up

Baseline: `cb499ce2a9ca0564d339476c437f92693ff87344` (PR84, PR85 and PR86 merged).
This is an engineering follow-up, not AutoDev or a Source Review invocation.
After the user requested main synchronization, official main `788c4cb` (merged PR87) was integrated without conflicts. Only that committed Wave 2 packet is inspected; no unfinished branch is an input. The new feature branches have no `origin/main` push upstream.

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


## Read-only validation of merged Wave 2

The merged handoff reports that Wave 2 lacked a packet validator (H-C1). An external
checker under `scripts/research` validates its 63 formation IDs, 94 gap IDs, eleven
transcription hashes, JSON structures, README references and maturity figures.
This avoids adding files to the frozen historical packet. It grants no source or
runtime approval and executes no packet code. Historical report figures use the
frozen Batch37 checkpoint metrics; current canonical integrity is checked separately.
Source/formation/brightness/Tứ Hóa proposals from the handoff are not implemented.

## Findings and compatibility

| Finding | Reproduction | Correction | Limit |
| --- | --- | --- | --- |
| Public catalog exposure | GET serialized all legacy descriptions and interpretation arrays; matcher summaries copied raw catalog text. | Explicit allowlisted DTOs with English structural-only placeholders; profile gates preserved; source/evidence free text omitted from HTTP. | No catalog interpretation is released merely because a structural profile is display-eligible. |
| Historical packet extension | An added JSON and matching manifest hash passed the actual base-anchored CLI without a packet validator. | Reject in-place additions regardless of nesting/filename; require separate validated addenda. | Exact Markdown correction declarations remain a manual review boundary, not authenticated approval. |
| Alias mismatch | A real chart's Tả/Hữu match disappeared only on the legacy path after replacing Tả Phù with Tả Phụ. | One shared spelling resolver used by all matching helpers and catalog resolution. | Malformed duplicate input records retain raw identity/brightness rather than being silently merged. |
| Wave2 H-C1 | Merged research data had no dedicated integrity checker. | External read-only checks, with historical metrics isolated from future canonical growth. | Green metadata checks do not authenticate AI readings or approve research conclusions. |

Public GET retains all 63 stable identities and status metadata. Matching still
excludes disabled/internal/non-public variants even if a client sends forged
`includeNonPublic` or `useV2` options. The routes accept only the existing source-profile
selection. Existing frontend string/array fields remain usable; no new internal
endpoint is introduced. Direct legacy/normalized matching no longer returns raw
catalog prose. Internal pipeline evidence stays internal; chart generation has no
combination payload, and analysis/narration release gates remain closed.

Independent reviewers examined API/security, Research CI and domain engineering.
The first full backend run caught missing classification of the new alias test;
its regression/synthetic provenance was then registered in TEST_FIXTURES.md and
full CI passed. No assertion or coverage floor was disabled.

Executed on Node 22.23.3: standard backend CI passed (89.35% lines,90.11% branches);
frontend CI passed 314 tests across 9 files, plus lint/build. Actual Express tests
exercise all 63 catalog identities across 23 profile cases and 19 structural matches,
including catalog, match, chart, analyze and ask paths; forged internal options and
nested prose are rejected. Research tests, the frozen check, docs checks and final
independent review are recorded in the PR body. Remote Actions status is not inferred
from local results while GitHub API access is Forbidden. No browser E2E is required
by these internal/API changes.


Final research validation: 62 Node 22 tests passed (33 core, 15 PR83 audit, 14 Wave2),
with 1768 frozen files checked, 187 records, 182 comparison objects and zero current-state
problems. Freeze found zero additions or mutations. The frozen Wave2 report regression
now explicitly accepts future current-index 168/0 while retaining historical 167/1;
corrupting that historical snapshot still fails. Independent review confirmed the fix.
Documentation-link tests and the 590-file scan passed; whitespace checks passed.
No disabled checks, lowered floors or rewritten expected hashes were used.
