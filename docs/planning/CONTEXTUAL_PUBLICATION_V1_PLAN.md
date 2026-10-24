# Plan: Contextual publication V1 (release governance V2)

**Date:** 2026-10-24. **Status:** implemented on branch `claude/zen-maxwell-e02b0f`, Draft PR. **Nothing is enabled or published.** **Canonical spec:** [CONTEXTUAL_PUBLICATION_V1](../tuvi/CONTEXTUAL_PUBLICATION_V1.md).

**Author.** AI engineering work by Claude, model `claude-opus-5-5`. This is not a review, an approval or a release grant.

**Stacking.** The branch contains PR #187 (`claude/ai-review-governance`, release governance V2), which was still open when this work started. It reuses `aiReleasePolicy.js`, the AI ledger schema and the review tools from that PR. Merge #187 first; this PR's own diff is then only the contextual work.

## 1. Goal

Contextual star interpretations need a public publication path under `b3-release-policy/2` (OD-REL-01..04). They are the 161 disabled entries of `b3-contextual-stars/v2` plus their Vietnamese editorial (`b3.contextual-editorial-vi/2`). The path must:
- release per candidate, bound to a digest;
- add no new gate and no bypass;
- serve, per chart, only released candidates that MATCH, with no internals;
- stay fail-closed and WITHHELD until a real review by a registered AI reviewer (default Claude Opus; Fable on escalation) is recorded.

## 2. Inputs read

- [RELEASE_GOVERNANCE_V2](../tuvi/RELEASE_GOVERNANCE_V2.md) (PR #187): the policy, ledger, report, rubric, regression and status rules, reused unchanged.
- [INTERPRETATION_EDITORIAL_POLICY](../tuvi/INTERPRETATION_EDITORIAL_POLICY.md): Rules A to H. Rule E (keep both polarities) and Rule G (no certain prediction) shape §3.3.
- [CONTEXTUAL_DTO_PROPOSAL](../engineering/semantic-engine/CONTEXTUAL_DTO_PROPOSAL.md): the leak-free DTO principles, the REPORT_BOTH rule and the isolation requirement.
- [L_CONTEXTUAL_RESOLVER](../engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md): entry semantics, the anchor invariant, conflict kinds and isolation.
- `b3-contextual-stars.v2.json` (161 entries, all `enabled: false`) and `inputs/editorial-vi.json` (161 entries, revision 7).

## 3. Decisions

### 3.1 Release unit = entry definition + editorial entry, one digest

The digest covers the trees as well as the text. The review dimension `conditional_applicability` judges the text against the exact conditions that decide where it is shown. If the trees could change without a new review, an approved text could be served under new conditions.

`contentDigest` binds four things: `entrySha256` (the entry without `enabled`), `editorialSha256` (the whole editorial entry, including the attribution and the conflict note), the exact `publicContent`, and the candidate id. The release packet is derived in memory at build time and never committed, so there is no third copy of the text to drift.

### 3.2 Reuse the V2 evaluator as is

The contextual library is one more `createAiReleaseEvaluator` base: packet reading and record integrity only. The following are all shared:
- the ledger schema, the registry and the rubric;
- the report schema, the reason codes and the statuses;
- the one-review-per-digest rule;
- the record tool and the append-only check.

The shared ledger schema keys its records by `starId`. For this library that field holds the candidate id, and this is documented rather than worked around with a new schema. The review tools take `--library contextual`.

### 3.3 Serving rule: MATCH only, no silent side-picking

The server evaluates the whole committed profile as if enabled, but only to find related peers.

A released candidate is served when all of these hold:
- its condition is MATCH, its exclusion does not fire, and its star is present in its palace;
- no related candidate of the same palace and star is MATCH or UNRESOLVED. A related candidate is one with the same mutual-exclusion group, the opposite valence, a dispute declared either way, or the same scope.

A related peer is ignored only when the released candidate wins by a strictly lower explicit precedence.

This is the public form of the resolver's REPORT_BOTH rule, and it protects Rule E. A favourable reading is never shown alone while its unfavourable counterpart applies, or may apply, on the same chart. That holds whether or not the counterpart is released.

### 3.4 Public shape

`{ schema, availability, interpretations: [{ starId, palace, polarity, paragraphs, conditionVi, cautionVi, provenance }] }`.

- `cautionVi` is served because it carries the counter-readings (Rule E).
- The attribution (a source citation) and `conflictNote` (no reviewed public role yet) are reviewed through the digest but not served.
- `starId` and `palace` are the public catalog ids already served by `/api/stars`.

This is narrower than the five-layer proposal of the DTO document. It carries no `NOT_EVALUABLE` or `unresolvedFactors` layer, because the task scope is "the released interpretations that MATCH". Exposing unresolved factors is listed as a follow-up.

### 3.5 Server-cast chart

The endpoint takes the same birth input as `POST /api/charts/generate` and casts the chart itself. A client-supplied chart is never trusted, because a forged chart could select any candidate. While nothing is released, no chart is cast at all.

### 3.6 Isolation guards changed deliberately

Four guards said that no contextual module is reachable from a served path. They now allow exactly one served path, `contextualReleaseRuntime.js`. Its semantics imports are pinned: the entry evaluator, its leaves, the condition engine and the snapshot helper.

The resolver, the quality linter, the preview, the generators, the provisional profile and every release evaluator stay unreachable from the server, `app.js` and every route. The runtime also reaches `candidateProfile.js` (the shared core) and the domain-candidate JSON it loads at import. The runtime never names or evaluates a domain candidate, and a test asserts that.

The four guards are:
- `contextualResolver.test.mjs`;
- `candidateProfile.test.mjs`;
- `provisionalProfile.test.mjs`;
- `backendHardening.test.mjs`.

## 4. Steps (done)

1. `contextualContent.js`: the unit, the digest and the public shape (pure).
2. `contextualReleasePolicy.js`: packet derivation and the V2 evaluator over a contextual base.
3. `buildContextualRelease.mjs`: report, `--write`, `--check` and `--sync-ledger`, reusing the `buildStarRelease` helpers. The ledger and artifact are committed: 161 withheld.
4. `contextualReleaseRuntime.js`, `contextualRoutes.js`, and the `app.js` mount with the `contextualRelease` test seam.
5. Review tools (`--library contextual`) and the append-only check (third library).
6. Tests:
   - committed state;
   - digest binding;
   - derivation fail-closed;
   - Rule G regression on every served field;
   - artifact and runtime fail-closed;
   - a differential check against the internal resolver;
   - leak tests over the runtime and HTTP;
   - request-channel isolation and log privacy;
   - the tool flow in a temporary copy;
   - the append-only check.
7. CI runs `buildContextualRelease.mjs --check`, and CODEOWNERS covers the new paths.
8. Documentation: the spec, this plan, API contract §14, the Codex handoff, and pointers from the governance, editorial and DTO documents.

## 5. What remains before anything is published (not done here)

1. The owner enables the `main` branch ruleset (RELEASE_GOVERNANCE_V2 §6, hard precondition).
2. A registered AI reviewer profile (default Claude Opus; RELEASE_GOVERNANCE_V2 revision 3) is added in a separate change. That PR also regenerates both star artifacts and the contextual artifact.
3. A real review per candidate by the registered AI reviewer (default Claude Opus; Fable on escalation), in its own session and recorded in its own PR with `provenanceEvidence`.
4. Codex implements the UI ([handoff](../engineering/CONTEXTUAL_PUBLICATION_CODEX_HANDOFF.md)). Its contract tests must pass before the first release merges.

## 6. Follow-ups (proposed, not started)

- Expose a coarse `unresolvedFactors` / `NOT_EVALUABLE` layer (DTO proposal §2), once the owner decides it is wanted publicly.
- Owner decision on the coarse peer rule. An UNRESOLVED opposite-valence peer, often brightness-dependent, withholds a matching reading.
- Split `CANDIDATE_CORE` out of `candidateProfile.js`, so the served graph stops loading the domain-candidate JSON.
- Share the chart-casting steps of `chartRoutes.js` and `contextualRoutes.js` in one engine helper.
