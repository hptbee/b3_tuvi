# OD-CHART: decision record (proposed, not decided)

**Status: `OWNER_DECISION_PENDING`.** The Lead drafted this record. It holds no decision. Only the project owner may fill in §4 and change the status. An AI agent must not fill it in or treat a draft as a decision.

Roadmap references: [TUVI_ACTIVE_ROADMAP.md](TUVI_ACTIVE_ROADMAP.md) R-B0 (§8), the P1 phase (§10) and the chart-only gate (§11). The evidence for each gate is in [CHART_ONLY_RELEASE_READINESS.md](CHART_ONLY_RELEASE_READINESS.md).

## 1. Question

Should B3 start the **chart-only release track**? That is, prepare a public deployment that offers chart calculation and structural formation matching, with **no interpretation prose, no fortune readings and no AI narration**.

This decision does **not** release anything. It authorises work on E-01 to E-05 and E-08. It does not change the research-first priority (2026-10-17) unless the owner says so explicitly in §4.

## 2. What a "yes" would and would not cover

| Covered | Not covered: these stay behind their own gates |
| --- | --- |
| Starting E-01 (rate limits on `/api/charts` and `/api/interpretations`, removing `/api/test-direct`, a threat review) | Any interpretation text, claim wording or claim id shown as a reading |
| E-02: agreeing on the exposed route list | `RECORD_GRANTS` and claim release grants: none, unchanged |
| E-03 to E-05: deploy, staging, rollback, release matrix, observability | Public fortune; AI narration (S13) |
| E-08: publishing the engine and calendar conventions | Rights clearance for T1, V1 or H1 text |

## 3. Options

| Option | Meaning | Main consequence |
| --- | --- | --- |
| A. Not now | Research-first continues unchanged | No release work starts. E-08 and the hygiene items may still land as documentation. |
| B. Start the track, research-first kept | E-01 to E-05 may start in parallel with research | Engineering capacity is split. The owner states what share of capacity goes to each. |
| C. Start the track, release first | The chart-only release becomes the top priority | Replaces the 2026-10-17 priority. This must be stated explicitly. |

Sub-decisions the owner must answer if B or C is chosen. Each is listed in the readiness file.

1. **Route list (E-02):** keep, label or remove `/api/meanings/*` (the v1 routes are unlabelled), `/api/interpretations/analyze` and `/ask` (these return withheld claim ids and locators), and `/api/combinations` (catalog prose is withheld).
2. **Disclosure:** whether the chart page must state that calendar conventions are engine conventions and that there are no expert-verified golden charts.
3. **Supported date range:** 1200–2199 as implemented, or narrower.
4. **Hosting target and data policy:** which hosting target to use; whether the service must stay stateless, with no storage of birth data (today's code stores none on the chart routes); and whether logs may hold anything beyond method and route template.

## 4. Decision (owner only)

| Field | Value |
| --- | --- |
| Option chosen | _(owner)_ |
| Answers to sub-decisions 1–4 | _(owner)_ |
| Priority statement | _(owner)_ |
| Decided by / date | _(owner)_ |
| Record location | this file, edited by the owner in a PR they author or approve |

Until §4 is filled in by the owner, the roadmap status of R-B0 stays "no decision", and E-01 to E-05 stay not started.
