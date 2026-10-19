# Human review preparation v1

This is an append-only research packet. It turns the existing research into a structured human-review process:
- small decision packets;
- competing interpretations;
- evidence locators;
- reviewer questions;
- case-design requirements;
- owner decision forms;
- Source Review gate dependencies.

**Preparation only.**
- Nothing is approved, verified, activated or released. Source Review eligibility stays **0 of 19**.
- AI research is never presented as human adjudication.
- No T1, V1 or H1 text appears in the packet. Qing text is cited only as already committed in v3 `qing-excerpts/`.

**Not modified:**
- `backend/`, `frontend/` and `scripts/research/` (including `citation-remediation/`);
- runtime tables and formulas, SQLite;
- existing research packets, canonical records and Source Review records.

The contract is in [CONTRACT.md](CONTRACT.md).

## Start here

| File | What it is |
| --- | --- |
| [FINAL_ASSESSMENT.md](FINAL_ASSESSMENT.md) | Summary of results, reviews and next actions |
| [OWNER_DECISION_PACKET.md](OWNER_DECISION_PACKET.md) | Owner decisions in three proposed sessions |
| [DOMAIN_ADJUDICATION_PACKET.md](DOMAIN_ADJUDICATION_PACKET.md) | Readings for qualified human reviewers |
| [SOURCE_REVIEW_BATCH_1.md](SOURCE_REVIEW_BATCH_1.md) | tuhoa_nham and NC-01: what a real review session needs |
| [HUMAN_REVIEW_PROCESS.md](HUMAN_REVIEW_PROCESS.md) | The six layers, the state transitions, and grounded vs PROPOSED rules |
| [DEPENDENCY_GRAPH.md](DEPENDENCY_GRAPH.md) | What depends on what, and the smallest high-reach decisions |
| [CROSS_AGENT_RECONCILIATION.md](CROSS_AGENT_RECONCILIATION.md) | Canonical ids, Lead rulings, corrections, open disagreements, deviations |
| `HUMAN_REVIEW_PRIORITY_MATRIX.json` | 91 canonical decision rows, rebuilt by `build-priority-matrix.mjs` |
| [VALIDATION.md](VALIDATION.md) | Checks run and their results |

## Workstreams

Nine research workers ran in parallel. Each owned one directory, and none ran git, apart from two disclosed read-only commands. Three independent reviewers followed, then one bounded follow-up review.

| Directory | Worker | Content |
| --- | --- | --- |
| [rights-policy/](rights-policy/README.md) | R1 | Quotation policy and rights options (RP-01–14) |
| [r10-adjudication/](r10-adjudication/README.md) | R2 | R10 decision packet |
| [brightness-adjudication/](brightness-adjudication/README.md) | R3 | 陷 / 閑宮 coordinated question Q-BR-01 |
| [repin-human-review/](repin-human-review/README.md) | R4 | The 12 remaining re-pin cases |
| [textual-variant-adjudication/](textual-variant-adjudication/README.md) | R5 | 30 textual variant items |
| [tuhoa-profile/](tuhoa-profile/README.md) | R6 | Tứ Hóa profile and operand decisions |
| [tuhoa-nham-review/](tuhoa-nham-review/README.md) | R7 | tuhoa_nham Source Review dossier |
| [nc01-review/](nc01-review/README.md) | R8 | NC-01 Source Review dossier |
| [human-review-protocol/](human-review-protocol/README.md) | R9 | Process, roles and blank templates |

## Checks

Run these from the repository root:

```bash
node docs/knowledge/research/human-review-preparation-v1/validate-human-review-preparation.mjs
```

```bash
node --test docs/knowledge/research/human-review-preparation-v1/validate-human-review-preparation.test.mjs
```

```bash
node docs/knowledge/research/human-review-preparation-v1/build-priority-matrix.mjs --check
```

The copyright guards run only when `B3_T1_TEXT` and `B3_V1_TEXT` point to the external text layers.
