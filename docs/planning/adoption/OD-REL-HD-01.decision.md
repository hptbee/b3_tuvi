# OD-REL-HD-01: decision-required source addition for V3 post-release corrections (AI decision under owner delegation)

## Owner instruction (verbatim, in the Claude Code chat session, 2026-11-15)

The owner wrote two messages:

> You desicion it

> i said, bnạ quyết định đi, đngừ hỏi nữa

The second message is Vietnamese with typos. The integration coordinator reads it as "you decide, don't ask again". These two messages are the whole of the owner's wording on this question. This record does not quote, paraphrase or attribute any other owner statement.

## Who decided

- **The owner did not choose an option.** The owner delegated the choice, in writing, in the chat session above.
- **The choice is option A.** It was made by the AI integration coordinator (Claude Opus) under that delegation. This is an **AI choice made under owner delegation, not an owner-authored statement.**
- **The owner did not post anything on GitHub.** This decision text was not written or posted by the owner on GitHub.
- **The audit trail does not prove authorship.** A GitHub account name or a merge is an audit trail; it does not prove that a particular human acted (AGENTS.md, lightweight decision procedure).
- **Who wrote this record.** Claude Code (claude-opus-5-5), an AI agent, recorded it at the coordinator's request. The recording agent did not see the owner's messages; they were relayed verbatim by the coordinator.

## Question

This is the question in [OD-REL-HD-01 decision package](pending/HD/OD-REL-HD-01.decision-package.md) §1.

An adopted decision may require a released V3 record to show a source line that the record's frozen definition does not cite. May a governed `post_release_correction` text revision then add that line to the record's citable sources? If so, under which limits?

## Decision: option A (narrow), as written in the package §3, with the trusted-base activity check left to the runtime authority loader (disclosed below)

`addedSourceRefs` is allowed only when **all** of the following hold:
1. **Motivation.** `motivatedBy.kind === 'post_release_correction'`, with a listed finding in `RECORDED_V3_QA_FINDINGS`.
2. **Shape.** Each ref is a single-line J2 ref:
   - `J2-<n>`, `LF_SPAN_NO_TERMINAL_LF`;
   - the same path and `fullFileSha256` as the record's own J2 refs;
   - its line sha256 and original text are recomputed from the committed bytes;
   - `sourceAuthentication` and `rights` stay `UNRESOLVED`.
3. **Decision mandate.** An adopted decision explicitly requires the locator.
   - The code-owned map `DECISION_REQUIRED_SOURCE_REFS` names the decision key and its required refs. Its first and only entry is `MDC-P2SETS/1#P2-J2-604 → ['J2-604']`. Adding an entry is a reviewed change.
   - The finding entry declares its `decisionKey`, and every added ref must be in that key's list.
   - The key must be a decision in the AUTHORITY_V2 genesis.
4. **Strict report binding.** The finding's sha-bound report must name the locator:
   - in a structured `requiredSourceRefs` field; **or**
   - as an exact token in the `defect` text of a finding of severity MEDIUM or above. Lowercase `medium` and `major` count as MEDIUM or above.

   A passing or negated mention anywhere else does not count. A mention inside a qualifying MEDIUM-or-above `defect` text binds even if it is worded as a negation: the code does not parse negation. This is contained by the one-entry `DECISION_REQUIRED_SOURCE_REFS` map and by the code-owned `decisionKey` of the finding entry, since both are reviewed changes.
5. **Storage.** The refs are stored under the revision, cumulative over the record's chain, and never in the definition. They are emitted only when present, so other digests stay byte-identical. Decision records stay in the rationale only.
6. **Unchanged.** One review per digest still holds. A new digest needs its own fresh editorial review, and stays withheld until that review is recorded.

## Implementation and limits

- **Implemented in:**
  - `backend/src/knowledge/v3Release/v3Revisions.js` (`DECISION_REQUIRED_SOURCE_REFS`, `reportBindsSourceRef`, `genesisListsDecision`, `addedSourceRefs`);
  - `backend/scripts/buildV3Release.mjs`, which passes the committed source bytes to the check;
  - `scripts/release/prepare-ai-review.mjs`, which adds the added refs to the review citations;
  - [RELEASE_GOVERNANCE_V2](../../tuvi/RELEASE_GOVERNANCE_V2.md), section "V3 post-release correction: decision-required source addition".
- **The genesis check is static (a disclosed difference from package §3.3).** The package asks that the key be active on the trusted AUTHORITY_V2 base. The code checks only that the key is a decision in the committed `AUTHORITY_V2.genesis.json`. Trusted-base activity is still enforced by the runtime authority loader, not by this check.
- **Negated mentions.** A mention inside a qualifying MEDIUM-or-above `defect` text binds even if it is worded as a negation: the code does not parse negation. This is contained by the one-entry `DECISION_REQUIRED_SOURCE_REFS` map and by the code-owned `decisionKey` of the finding entry, since both are reviewed changes.
- **This record changes nothing on its own.** It authorizes no revision, review or release, records no QA finding, and changes no published record. Publication is unchanged.
- **Source and rights.** No source is authenticated and no rights are cleared.
