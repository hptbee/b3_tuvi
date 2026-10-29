# Review package: what a fresh registered review needs

**Status: `REVIEW_PENDING`.** Blocked on (1) the owner provenance decision (OD-REL-PROV-01, [options brief](../../../planning/OD_RELEASE_PROVENANCE_OPTIONS.md)) and (2) an owner correction-path decision for approved-but-flawed text (MASTER_ROADMAP M1 task 4), followed by the governed registration of the revision. No review was performed or simulated for this packet.

## 1. What exists today

`node scripts/release/prepare-ai-review.mjs --library v3 --star v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy --dry-run` at the baseline (run with `--dry-run` only; nothing written):

```json
{"dryRun":true,"libraryId":"v3-interpretation-units","recordId":"v3-interpretation-units.v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy","contentDigest":"8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538","reportPath":"docs/knowledge/releases/v3-interpretation-units/ai-reviews/v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy-8eb8605e1f5c.json","currentEvaluation":{"reasons":["AI_NO_DECISION"],"checks":{"integrity":true,"regression":true,"aiVerification":false}}}
```

This is the **current** text's digest. A bundle prepared now would review the current text, which already has an (unrecorded) approval. A fresh review of the proposed text is only meaningful after the revision is part of the canonical inputs, so that `prepare-ai-review` prints the revised digest.

## 2. Bundle contents (from `buildV3Bundle`, `scripts/release/prepare-ai-review.mjs`)

The reviewer receives exactly one bundle, `b3.ai-review-bundle/1`, with:

- `notice` (internal, not released), `policy` `b3-release-policy/3`, `libraryId`, `starId` (token), `recordId`;
- `contentDigest`, `sourceRevision`, `editorialVersion` and `currentEvaluation`;
- `publicContent`: the exact served fields;
- `definition` (condition, exclusion, conventions, alternatives, attributes, lineage with the unit, source refs, relations and rulings) and `editorialDefinition` (editorial, sentence map, revision metadata);
- `citations`: the source refs (J2-691, J2-THIEN-DI, J2-THIEN-DI-CONTEXT, J2-700, P2-UNITS, EDITORIAL-POLICY, P1-RELATIONS, P1-RELATION-RULINGS, P1-SCOPE-RULINGS, J2-IDENTITY);
- `rubric` `b3-ai-editorial-rubric/1` (seven dimensions), `reportPath`, `servingRules` and a `reportTemplate`.

Nothing from this research packet goes into the bundle; the reviewer must judge the canonical content alone.

## 3. Reviewer

| Item | Requirement |
| --- | --- |
| Profile | Registered default tier **`claude-opus-editorial`** (`claude-opus-5-5`, rubric `b3-ai-editorial-rubric/1`), [ai-reviewers.json](../../releases/ai-reviewers.json) |
| Escalation | `claude-fable-escalation` only on a documented escalation criterion; the report states `escalationReason`. No criterion is foreseen: the clause is unambiguous and the polarity settled. |
| Not allowed | A new reviewer profile; any GPT/OpenAI reviewer (reviewer governance `NOT_APPROVED`, [OD-P7-T01](../../../planning/OD_P7_T01_SCOPE_DECISION.md)); a Codex research review as a substitute |

## 4. Independence

- A **separate session**, fresh context, no authoring history. Not this session, not the session that authors or registers the revision.
- Reads **only** the bundle, the cited lines of `derived-juan2.txt` with their section context, and the two policy documents. **Not** this packet, the cohort dossiers, the Sprint AB reports or audits.
- Recomputes the citation hashes itself.
- The `tu_vi` contamination disclosure (a grep surfacing earlier revisions) is the precedent to avoid: search only the cited source file.

## 5. Provenance evidence required

Depends on the owner's Q1 choice in OD-REL-PROV-01. Under every option:

- the report's `provenanceEvidence` names the review session and the base commit; nothing is back-filled or invented;
- the recording PR names the session and, as the chosen rule requires, the host-recorded request ids, labelled "host-recorded, not provider-confirmed";
- under Option A, a per-report attestation record outside `ai-reviews/` (transcript sha256, model set equal to the report's `model`, time window containing `reviewedAt`), verified by the owner before merge.

Under Option D (interim hold), nothing can be recorded and M2 stays blocked.

## 6. Order of the governed steps (none performed here)

1. Owner: provenance decision (Q1) and correction-path decision (M1 task 4).
2. ENG/GOV: register the revision through the decided path, with exactly the text in [candidate.proposed.json](candidate.proposed.json) (or an amended text with a new digest). Builder `--check` prints the revised digest; zero releases.
3. Fresh registered review of that digest (§3–§5). A rejection is kept as history; an approval is recorded in its **own** PR.
4. Approval-recording PR: builder `--write` then `--check`, the printed `WARNING … is RELEASED` line, the artifact diff, exact-head hosted CI; owner checks provenance before merge.
