# Progress report: Tử Vi Semantic Engine V1 (2026-10-22)

**Base:** `main` at `0161af3`. The sprint is delivered in Draft PR #148, which also contains #146. **Nothing here is merged until #148 merges.** The four kinds of progress are kept apart:

- **Implementation:** code and tests.
- **Source confidence:** how well a rule matches its source.
- **Human approval:** recorded owner or panel decisions. AI work never counts.
- **Release:** whether anything may be shown publicly.

## Integration status found at the start
- #141, #143 and #144 are merged.
- #145 merged into its stacked base *after* that base had merged, so none of its content reached `main`. It is re-landed in #146 and included in #148.

## Before → after (fixed 1,152-chart cohort)

| Measure | Before | After (#148) |
| --- | --- | --- |
| Internal claims / charts with a claim / claim hits | 14 / 647 / 770 | 14 / 647 / 770 (byte-identical output, sha f6ba17c8…) |
| Public interpretation grants | 0 | 0 |
| Claim trees reproducible by a versioned evaluator | — | 13 of 14 (exact parity on all 1,152 charts; #1 is formula-bound) |
| Disputed-claim readings executable as diagnostics | 0 | 55 of 61 representable: 51 reproduce the adjudication counts exactly, 4 are bounded-unresolved (unapproved brightness) |
| Traceability links checked | — | 471, 0 broken |
| Recorded owner decisions for claim semantics | 0 (26 open) | 0 (26 open) |
| Approved brightness profiles / relations / qualifiers | 0 | 0 |

## Domains

1. **Chart calculation.** Unchanged and not touched. Default brightness output is pinned by hash. The supported date range is still an owner decision.
2. **Formation matching.** Unchanged. The overlaps of claim #1 and of #13/#14 with formations are recorded as inactive, UNRESOLVED candidates (no formation edge type exists).
3. **Internal interpretation.** New in #148, internal only, gated and not wired into the pipeline:
   - a three-valued condition engine with a `host_stars` condition;
   - the six qualifier kinds, with separate active and hypothetical views;
   - claim-relation diagnostics (`claim-relation/v1`);
   - versioned brightness profiles;
   - the diagnostics runner.
4. **Semantic correctness.**
   - The 7 disputed claims now have executable EXPERIMENTAL scenarios whose counts are checked against the adjudication.
   - 6 readings cannot be expressed: owner sex (5), and the year-stem operand for #7's I7-G (1).
   - No reading is applied to runtime eligibility.
5. **Source validation.**
   - Brightness: an engine-convention profile, W2 (159 documented, 9 unresolved, a 111-cell fold that needs its own approval) and WQC (unregistered; 24 inferred cells). All are unapproved, so every lookup returns UNRESOLVED.
   - Approval objects require a decision reference, 2 or more reviewers and an evidence tuple, and are pinned to the profile's content hash.
   - Source Review is still 0/19, and the claims are unscored.
6. **Time analysis.** Unchanged (modern placements; opt-in tuổi mụ).
7. **AI narration.** Unchanged (gated on public interpretation).
8. **Public release and safety gates.** Unchanged. Tests confirm that public output is byte-identical with diagnostics on, and that nothing outside `semantics/` imports the new modules.

## Independent verification in this sprint
- **Domain review:** 4 MEDIUM findings, fixed. Cross-profile contradictions are now blocked; approvals need a full approval object; the W2 fold is gated; approvals are pinned to content and clauses are checked against their profile.
- **Engineering review:** 4 MEDIUM findings, fixed. Brightness rejects forged chart facts; qualifier inputs are deep-copied; a cross-profile contradiction test was added; a CI-skipped check was replaced by pinned hashes. 19 of 19 mutations were caught.
- **Diagnostics review:** 1 MEDIUM finding, fixed, plus LOW items. The reviewer reproduced 14 counts independently.
- **Codex handoff:** contracts, scenario IDs, expected counts and commands are in `docs/engineering/semantic-engine/CODEX_HANDOFF.md`.

## Owner decisions that unlock the most
- **X-01 (R-CO) and X-02 (R-ZONE):** these turn the diagnostic readings into candidate predicate PRs.
- **Q-BR-02/04/05:** brightness approvals; they would resolve the 4 bounded readings.
- **An owner-sex operand:** needed for the #13/#14 gender readings. It is not representable today and needs a policy decision.

## Next priorities
1. Merge #148 (it includes #146).
2. Once the owner has decided, add one PR per claim that turns its chosen reading into an approved qualifier or predicate, with its witnesses as regression tests.
3. Codex: build independent oracles from the handoff counts.
4. Wire the opt-in relation and link validation into the default knowledge bundle once relations are approved.
