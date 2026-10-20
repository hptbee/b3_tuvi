# Vietnamese editorial adjudication v1

This is an append-only research packet plus strictly internal implementation. It turns the 92-row human-review backlog into Vietnamese-oriented product recommendations, with source-specific alternatives preserved and the uncertain items left open.

**What it is not.** The recommendations are AI research and engineering-readiness states.
- They are not human or expert verification.
- No Source Review gate is MET.
- No release gate changed.
- Chart output does not change.

The contract is in [CONTRACT.md](CONTRACT.md).

## Start here

| File | Content |
| --- | --- |
| [CHATGPT_REVIEW_HANDOFF.md](CHATGPT_REVIEW_HANDOFF.md) | Self-contained handoff for the final independent review |
| [PRODUCT_DECISION_REPORT.md](PRODUCT_DECISION_REPORT.md) | Product decisions, in Vietnamese |
| [VN_PROFILE_RECOMMENDATIONS.md](VN_PROFILE_RECOMMENDATIONS.md) | The recommended conventions, with alternatives and counterarguments |
| [FINAL_ASSESSMENT.md](FINAL_ASSESSMENT.md) | Outcome, findings and remaining blockers |
| [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md) | What was implemented, what was withheld, and the tests |
| [INTERNAL_IMPLEMENTATION_PLAN.md](INTERNAL_IMPLEMENTATION_PLAN.md) | Proposals for separate PRs |
| [MODEL_ORCHESTRATION_REPORT.md](MODEL_ORCHESTRATION_REPORT.md) | Models, efforts, waves and escalations |
| [VALIDATION.md](VALIDATION.md) | Checks run and their results |

**Data**, built by `build-integration.mjs`:
- [BACKLOG_ASSIGNMENT.json](BACKLOG_ASSIGNMENT.json)
- [DECISION_MATRIX.json](DECISION_MATRIX.json)
- [UNRESOLVED_AND_WITHHELD.json](UNRESOLVED_AND_WITHHELD.json)
- [RUNTIME_IMPACT_MATRIX.json](RUNTIME_IMPACT_MATRIX.json)
- [SOURCE_VARIANT_RESOLUTIONS.json](SOURCE_VARIANT_RESOLUTIONS.json)

**Reviews:** [reviews/](reviews/V1_CLASSICAL_TEXTUAL.md), covering V1 to V4. **Escalation rulings:** [escalations/](escalations/ESCALATION_RULINGS.md).

## Workers

| Directory | Worker | Model |
| --- | --- | --- |
| [a1-vn-practice/](a1-vn-practice/README.md) | Vietnamese practice and profile baseline | Sonnet 5.5 |
| [a2-tuhoa/](a2-tuhoa/README.md) | Tứ Hóa source and profile resolution | Opus 5.5 |
| [a3-brightness/](a3-brightness/README.md) | Brightness, 陷 and 閑宮 | Opus 5.5 |
| [a4-r10/](a4-r10/README.md) | R10 support classification | Sonnet 5.5 |
| [a5-terminology/](a5-terminology/README.md) | Vietnamese terminology | Sonnet 5.5 |
| [a6-citations/](a6-citations/README.md) | The 12 citation cases | Opus 5.5 |
| [a7-variants/](a7-variants/README.md) | Material textual variants | Opus 5.5 |
| [a8-engine/](a8-engine/README.md) | Engine and formation compatibility | Sonnet 5.5 |
| [a9-fortune/](a9-fortune/README.md) | Fortune and calendar conventions | Sonnet 5.5 |
| [a10-tuhoa-nham/](a10-tuhoa-nham/README.md) | tuhoa_nham pilot | Opus 5.5 |
| [a11-nc01/](a11-nc01/README.md) | NC-01 pilot | Opus 5.5 |
| [a12-rights/](a12-rights/README.md) | Rights-aware integration | Sonnet 5.5 |

## Checks

Run these from the repository root:

```bash
node docs/knowledge/research/vietnamese-editorial-adjudication-v1/validate-vn-editorial-adjudication.mjs
```

```bash
node --test docs/knowledge/research/vietnamese-editorial-adjudication-v1/validate-vn-editorial-adjudication.test.mjs
```

```bash
node docs/knowledge/research/vietnamese-editorial-adjudication-v1/build-integration.mjs --check
```

The copyright guards run only when `B3_T1_TEXT` and `B3_V1_TEXT` point to the external text layers.
