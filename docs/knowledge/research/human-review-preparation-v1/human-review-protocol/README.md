# Human review protocol (R9)

Worker R9 of [human-review-preparation-v1](../CONTRACT.md). This directory defines the operational process a real reviewer, an independent test designer and the project owner can follow, plus blank forms for every record the process needs.

**Preparation only.** No step has been performed. No reviewer, panel, designer, decision, date or signature exists here. No Source Review gate is MET; c7 and c9 stay NOT_MET for all 19 candidates. Nothing here grants runtime use, engineering binding or release, and no state in this protocol is `SOURCE_VERIFIED`, `HUMAN_VERIFIED`, `EXPERT_APPROVED` or `RELEASE_AUTHORIZED`.

## Files

| File | Content |
| --- | --- |
| [PROCESS.md](PROCESS.md) | Roles, qualifications, independence (IND-01–10), panel rule, packet distribution, the six layers, steps P0–P10 (with P2b panel constitution), record header and provenance, state transitions, disagreement, correction, application to the proposed first batch. Every rule is marked [REPO] with file:line or [PROPOSED]. |
| [PROTOCOL.json](PROTOCOL.json) | Machine-readable layers, roles, independence rules, workflow states and transitions, steps, template ids/paths, required fields and enumerations per record type. |
| [templates/](templates/) | Ten blank forms, each as Markdown and `*.template.json`. |
| [counts.mjs](counts.mjs) | Read-only self-check. Exits 1 on any problem. |

### Template ids (stable; R7 and R8 cite these)

| Id | Form | Markdown | JSON |
| --- | --- | --- | --- |
| TPL-OWNER | Owner policy decision (incl. rights records) | [owner-decision.md](templates/owner-decision.md) | [json](templates/owner-decision.template.json) |
| TPL-ADJ | Domain adjudication / qualified human reading | [domain-adjudication.md](templates/domain-adjudication.md) | [json](templates/domain-adjudication.template.json) |
| TPL-C7 | c7 panel decision (with c3 operand acceptance) | [c7-panel-decision.md](templates/c7-panel-decision.md) | [json](templates/c7-panel-decision.template.json) |
| TPL-C9 | c9 independent case design (positive / negative / boundary) | [c9-case-design.md](templates/c9-case-design.md) | [json](templates/c9-case-design.template.json) |
| TPL-REACH | Reachability confirmation | [reachability-confirmation.md](templates/reachability-confirmation.md) | [json](templates/reachability-confirmation.template.json) |
| TPL-DISAGREE | Disagreement (minority preserved) | [disagreement.md](templates/disagreement.md) | [json](templates/disagreement.template.json) |
| TPL-COI | Conflict-of-interest and independence disclosure | [conflict-of-interest-disclosure.md](templates/conflict-of-interest-disclosure.md) | [json](templates/conflict-of-interest-disclosure.template.json) |
| TPL-CORR | Correction / supersession | [correction-supersession.md](templates/correction-supersession.md) | [json](templates/correction-supersession.template.json) |
| TPL-PANEL | Panel constitution and appointment (owner act) | [panel-constitution.md](templates/panel-constitution.md) | [json](templates/panel-constitution.template.json) |
| TPL-DIST | Evidence packet distribution | [evidence-packet-distribution.md](templates/evidence-packet-distribution.md) | [json](templates/evidence-packet-distribution.template.json) |

There is deliberately no template for engineering validation (L5) or release authorization (L6); both are outside this protocol.

## Limits

- Panel size and quorum, reviewer qualifications, the signature scheme, the COI procedure, reachability methods, disagreement handling and the filing location are not defined anywhere in the repository. They are [PROPOSED] here and bind only after an owner record adopts them.
- "Independent" in c9 is grounded two ways: independent of the implementation (Batch 33 L25, Batch 17 L80) and, as a research requirement, of the research authors (READINESS.md:74). Adopting the second as part of the standard is open owner question HW3-C-08.
- Qualification statements are self-declared; nothing here checks credentials.
- `counts.mjs` checks structure and blankness only. It is not an approval or validation tool.

## Review fixes (Lead round 1)

Applied: TPL-C9 gained conventions (with decision ids), expectedValue, rivalOutcome, notTested, lunar input fields, partial input tied to a recorded scope, and boundaryKind with CONVENTION_PARTITION; TPL-C7 gained optional relationToRuntimeProfile, witnessBasis, rivalReadings, c10Bounding and a TPL-PANEL reference; new TPL-PANEL; roles LEGAL_ADVISOR, ENGINEERING_OWNER, READER_VN (all PROPOSED); first-batch owner acts in PROCESS.md §12 extended (HW-10.a/.b, SA-14, TP-03 + HW3-C-10, TP-04, TP-05, HW3-C-08); S1–S6 described as an unadopted proposal; HUMAN_REVIEW_PENDING vs PANEL_DECISION_PENDING separation stated. All additions are PROPOSED. The ids TP-03/04/05, SA-14 and HW-10.a/.b are cited as the Lead supplied them; I did not open R6's output to confirm them.

## Evidence receipt

**Inputs read** (sha256 of LF content):

| Path | sha256 (LF) |
| --- | --- |
| `docs/knowledge/research/human-review-preparation-v1/CONTRACT.md` | `fcb8a3ce7a53858ce2b6647f2001e6853adfa19c3b929c7f470710307756f333` |
| `docs/knowledge/research/knowledge-wave-2/SOURCE_REVIEW_READINESS.md` | `a766d2711ecd10e81837b0ea6b4c3c98c0a74ac02f928b031ebbf3ca3c586e69` |
| `docs/knowledge/research/knowledge-wave-3/temporal/SOURCE_REVIEW_CRITERIA_REASSESSMENT.md` | `a17d4e13caa78ed63ae72f60160372f9bbb68e376f05491d79833ea50c54120f` |
| `docs/knowledge/research/knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md` | `3b41774558a25c5a9091efeb6e9939433aa4711a675f9c8f629f88e1b54f27ca` |
| `docs/knowledge/research/knowledge-first-batch-33/SOURCE_REVIEW_PREFLIGHT.md` | `1e68d43741add1674f2561d5164e4720c1e8d32148111f02f02a50d44d4d7c2f` |
| `docs/knowledge/research/knowledge-first-batch-17/source-review-preparation.json` | `e679f2ef59d880f7ca98cfda40fe3dd6837f3c21c2b7de1ef1df97b121da0720` |
| `docs/knowledge/research/citation-readiness-v1/source-review-readiness/READINESS.md` | `296d4b47744c1e48ef7dfd288ee2fbcea8920a5a2f198420cd382bfcfd297865` (drift note: C3's receipt records `59f26acb…`; the Lead edited the file in PR #103 after C3 recorded it) |
| `docs/knowledge/research/citation-readiness-v1/HUMAN_DECISION_PACKET.md` | `f7d1fc9edcf6e0f286231474fc0969d0705ad8554de4290fb9059cba31b80f7f` |
| `docs/knowledge/research/source-reproducibility-v3/source-review-update/README.md` | `518a41380744045a76eee4e24fbdea86fa10bd38ecca9bad2a3c9e6e860b59ea` |
| `docs/knowledge/research/source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md` | `71ae50394f57c41cbe774df2402b3d55b545f95e53ac56c486684e31d17df8c7` |
| `docs/engineering/KNOWLEDGE_PROJECTION_CONTRACT.md` | `eccc9b66629f622454c724c226a0523528875d8bb5ddabc63a0a60ac83daa5a8` |
| `docs/knowledge/provenance-contract.json` | `184bc8b3003f136ce1a2fb01706e4bece7ce4fb97859b33532368bf82c9b4b56` |
| `docs/DOCUMENTATION_POLICY.md` | `47ef431778a6db627782452db1710342727a3c72f728fd9f1a06489a9db59e91` |
| `docs/knowledge/decisions/am-loc.json` | `4be5dffa6d03d9248bcfb2981dd1d50e64f5231e8e10958d6939b411fa095a4b` |
| `docs/knowledge/reviews/am-loc/review-a.json` | `b421f39ec433a04a2dc53ce01ef2bd17dfb98a6c98481d773f4adbcf3113bb7e` |
| `scripts/research/research-ci.config.json` | read only (lines 1–12, 300–332); not hashed, per the contract's no-pin rule for CI tooling |

Also listed (directory listings only): `docs/knowledge/reviews/`, `docs/knowledge/decisions/`. Searched with grep for `c7`, `c9`, `preflight`, `independen`, `approv`, `release`, `DESIGNER`, `READER_MING`.

**Commands** (repository root; no git command was run):

```
node <scratch>/r9/gen.mjs docs/knowledge/research/human-review-preparation-v1/human-review-protocol
node docs/knowledge/research/human-review-preparation-v1/human-review-protocol/counts.mjs
```

`gen.mjs` (scratch only, not committed) wrote the ten `templates/*.template.json` skeletons and `PROTOCOL.json`. The Markdown files were written by hand. A negative check on a scratch copy (one `doesNotAuthorize` value set true, one signature filled in) made `counts.mjs` exit 1 with three problems.

**Output of counts.mjs:** exit 0; `templates` 10, `templateFiles` 20, `roles` 14, `layers` 6, `steps` 12, `independenceRules` 10 (6 PROPOSED), `problems` [].
