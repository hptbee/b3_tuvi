# a4-r10 (worker A4): R10 interpretation support classification

Scope: backlog row R10 (alias SA-01) only. The question is a **methodology** question (`questionKind: METHODOLOGY`): which unit decides the support class of a served legacy Vietnamese star-meaning entry. It is not a historical reading. Output is a methodology recommendation and an impact list. No historical status is rewritten, no code is edited, and no git command was run.

## Files

| File | Content |
| --- | --- |
| [R10_METHOD.md](R10_METHOD.md) | Readable recommendation, risk table (false approval, false rejection), impact counts |
| [DECISIONS.json](DECISIONS.json) | `records[]` with the full contract fields, plus `dispositions[]` for R10 |
| [IMPACT.json](IMPACT.json) | Per statement in the 5 Track A flattening entries: current class and class under A, C and P; scope totals |
| [ESCALATIONS.json](ESCALATIONS.json) | One escalation: scope of the W2:164 入廟 clause (SA-02), left `UNRESOLVED_CONFLICT` |
| [counts.mjs](counts.mjs) | Read-only self-check; drift-guarded (warn and exit 0 if an input sha256 differs) |

## Result in one paragraph

Select **P** (provisional): keep the per-attribute class (rule R3) and add a non-gating entry flag `ENTRY_OMITS_ADVERSE_BRANCH` (`FLAGGED`, `ASSESSED_NOT_FLAGGED`, `NOT_ASSESSED`), with a reporting rule that a source-supported count is always given with its flagged and not-assessed parts. C alone has the highest false-approval risk; A alone has the highest false-rejection risk and cannot yet give a complete total, because 49 of 69 source-supported statements are in entries Track A never read at entry level. Served API output and chart output are unchanged under every option (0 code references to any class). Implementation permitted now: NONE.

## Limits

- Inherits R2's findings (`human-review-preparation-v1/r10-adjudication/`); none was reopened.
- The definition of "adverse branch" (陷/反背 only, or also co-host conditions) is not settled by any source; it is an owner-level definition.
- SA-02 (W2:164 scope) is a classical reading and is escalated, not decided. The methodology choice does not depend on it.
- AI research only. No human or expert verification is claimed. No gate (c7, c9, RECORD_GRANTS, publicRelease) is changed.
- All governing witnesses are one Qing family under one iztro pin.

## Evidence receipt

Inputs (all read-only; sha256 over LF-normalised content):

| sha256 | Path |
| --- | --- |
| 896ec94adfa7f8224405ee9a51f01d474c2c10ca63d3030aed73b84d5d0204a0 | docs/knowledge/research/vietnamese-editorial-adjudication-v1/CONTRACT.md |
| 7d1bee83c53b16ed1e1f4ae218a6cc6c7851cf5d942f9e680f85f6ad1e7e7dad | docs/knowledge/research/vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json |
| b130a7209f274402615852de2f574cdaf8d682f60121a5a487592955516edf61 | docs/knowledge/research/human-review-preparation-v1/r10-adjudication/R10_DECISION.json |
| 04a283c9fd7ff7a932d7e156fe4e9a4f4643356076ddef7df6caed18cf1385e3 | docs/knowledge/research/human-review-preparation-v1/r10-adjudication/counts.mjs |
| 538df7abb4058f441efb2058f3d5a0c679c3c96fc2fb2291720babc7b827319c | docs/knowledge/research/knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json |
| ab09e187796990ca0c5c3a12ab51ac1cfdd0aa20361dbea41bd76638188f1bee | docs/knowledge/research/knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json |
| 2cdcd9f61d4bcfa9b3ac53bd817fa37f7e5a50796f181409a38c3f2798a651be | backend/src/data/meanings/legacy-stars.v1.json |

Commands and outputs:

- `node -e` read-only queries over the audit and matrix (statement classes, `missingConditions`, notes, store lines). Result: 178 current statements, 69 SOURCE_SUPPORTED; SS split 7 in A-flagged entries, 13 in judged non-flagged palace entries, 8 in palace entries with no A result, 41 non-palace. No SS statement has a non-empty `missingConditions`.
- `grep -rln "SOURCE_SUPPORTED\|ENTRY_OMITS_ADVERSE\|LEGACY_FLATTENS" backend/src backend/tests` returned no files (runtime impact NONE).
- `sed -n` of store lines 68, 69, 91, 93, 106 to confirm the served Vietnamese entries.
- `node counts.mjs` exit 0: `a4-r10 counts: OK (SS 69: 7 in A-flagged entries, 13 judged not flagged, 8 palace no A result, 41 non-palace; R10 scope 5 SS)`.
- IMPACT.json was produced by a throwaway script in the scratchpad (not in the repository) and is re-verified by `counts.mjs`.

Model id (self-reported, quoted from my system prompt): "You are powered by the model named Sonnet 5.5. The exact model ID is claude-sonnet-5-5."

Review fixes (Lead, V4-08, V2-09): W2 fragments in R10_METHOD.md and ESCALATIONS.json replaced by locators and line sha256; added the R1/R3 ranking paragraph; cited the Opus ruling on E-A4-01; kept VN_EDITORIAL_CHOICE with a one-sentence justification. No record has a non-null selected together with an unresolved state, so no statesScope was needed. counts.mjs re-run, exit 0.
