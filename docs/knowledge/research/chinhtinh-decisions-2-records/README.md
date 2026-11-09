# Delegated-decision evidence for P2-SETS and M3-D3

These files are the attached evidence for two `AI_DELEGATED_DOMAIN_DECISION` records:

- `docs/planning/adoption/P2-SETS.ai-delegated.json` covers `MDC-P2SETS/1`, statements S1 to S9, all nine P2 keys.
- `docs/planning/adoption/M3-D3.ai-delegated.json` covers `MDC-D3/1#L-10`, statements S1, S2 and S4.

Each record binds one primary analysis and one independent adversarial review. Each is a separate fresh Claude Opus subagent, attached by LF sha256.

| Record | Primary analysis | Adversarial review |
| --- | --- | --- |
| P2-SETS | `a713b8118dbac3a7e`, `P2-SETS.primary-analysis.md` | `a6f00f653615e93df`, `P2-SETS.adversarial-review.md` |
| M3-D3 | `a4d06ea35fc334353`, `M3-D3.primary-analysis.md` | `a5fe9c63e4f3dc5b9`, `M3-D3.adversarial-review.md` (the earlier per-packet review, reproduced verbatim) |

The Lead (a Claude agent, not a human) selected the options. No owner decision, human review, signature, source authentication or rights clearance is claimed.

Per the contract, both records are inactive on every branch except `origin/main`. They become active only after the Owner merges them to main.
