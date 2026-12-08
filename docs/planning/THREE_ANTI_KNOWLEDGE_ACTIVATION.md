# Orchestration Protocol (`b3_tuvi`) — Active Single-Orchestrator & Historical Three-Anti Architecture

## Active Single-Orchestrator Operating Model (Effective 2026-12-07 — Phase 3)

> **Superseding Operating Directive (Owner Directive 2026-12-07):** Effective with Phase 3 (`OD-DEL-CARBON-PHASE3-01`, PR `#1062`), B3 Tử Vi transitioned from three independent Main Orchestrators to **ONE Main Orchestrator (`[Anti1]`)** combining Release Commander, Knowledge Production, and Advanced Interpretation Engineering under a single central dependency graph and single canonical integration writer.
> - **PR Naming & Worktrees:** All new PRs use the **`[Anti1]`** prefix and isolated branches/worktrees (`anti1/*`). Historical `[Anti2]` and `[Anti3]` PRs, commits, and handoff records remain **immutable** — never rename or erase historical ownership provenance.
> - **Zero Cross-Anti Queues:** Do not park actionable work in artificial Anti-2 or Anti-3 handoff queues; execute end-to-end across specialized Antigravity sub-agents (research, implementation, independent code review, independent security review, and independent `carbon-high-editorial` editorial review).
> - **Preserved Hard Separation Boundaries:** Consolidating orchestration does **not** weaken governance separation. Domain adoption (`AUTHORITY_V2`), independent `b3-release-policy/3` editorial review (`gemini-4-carbon-high`), independent code/security review (`NO_BLOCKING_FINDINGS`), and non-delegable Owner holds (`sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `GATE-PLATE-NAJ-03`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`, `Docker DEFERRED`, `M0/M1 DEFERRED`) remain strictly enforced.
> - **Historical Reference Below:** The Three-Anti tables below are retained as historical provenance and architectural domain-boundary reference for earlier waves (`#722`–`#1061`).

---

> **Canonical Reference:** For live release/coverage numbers, read [`CURRENT_STATUS.md`](CURRENT_STATUS.md); for active milestone sequencing, read [`MASTER_ROADMAP.md`](MASTER_ROADMAP.md); for Antigravity Gemini model roles and editorial reviewer governance, read [`ANTIGRAVITY_AGENT_WORKFLOW.md`](../engineering/ANTIGRAVITY_AGENT_WORKFLOW.md).

---

## Orchestrator roles & authority boundaries

| Orchestrator | Role | Owned Scope | Hard Authority Boundary |
| --- | --- | --- | --- |
| **Anti 1** | **Release Commander** | Architecture integration; Chính Tinh & pending V3 releases; coordination of eligible AI editorial review & Owner-decision packages; `AUTHORITY_V2` & release governance; M6 synthesis & product integration; Release QA & canonical artifacts/ledgers | Sole canonical writer for shared release ledgers, generated artifacts, adoption pins, and `CURRENT_STATUS.md` / `MASTER_ROADMAP.md`. Coordinates editorial/Owner processes without self-granting Owner approval, source authentication, or rights clearance. |
| **Anti 2** | **Knowledge Production** | Phụ Tinh & supporting knowledge; source research & textual evidence; semantic predicates & chart witnesses; `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` packages; `SOURCE_READY` & release-ready candidate preparation; handoff to Anti 1 | **Cannot independently authorize publication**, modify canonical `v3-release.v1.json` / `adoptionPins*.json` directly, or release unreviewed units. |
| **Anti 3** | **Advanced Interpretation Engineering** | Trung Châu 60 Tinh Hệ; Formation AST (`formationsV3Ext`) & Thành–Phá–Biến; Tứ Hóa, Phi Tinh & Lai Nhân Cung; cross-school comparison; golden-chart verification; private integration & advanced engine/campaign engineering (including Supporting-150 expansion Q1–Q4 & 110-unit canonical witness remediation) | **Cannot independently activate experimental engines or public interpretation.** All new private engines, formations, temporal evaluators, and candidate batches stay strictly `INERT` / `WITHHELD` until applicable Owner adoption, independent review, and Anti 1 integration. |

---

## Shared operating rules

1. **Antigravity-native execution & model governance:** All workstreams run on Antigravity Gemini sub-agents per [`ANTIGRAVITY_AGENT_WORKFLOW.md`](../engineering/ANTIGRAVITY_AGENT_WORKFLOW.md). Do not assign new tasks to external Codex CLI or Claude Code sessions (historical Codex/Claude attribution remains immutable).
2. **High-parallelism sub-agent execution:** Decompose independent research, coding, verification, and documentation work across parallel specialized sub-agents; capacity and risk determine concurrency without sacrificing isolation.
3. **Separate branches & isolated worktrees:** Each PR executes in its own isolated branch and clean worktree using prefix `anti1/`, `anti2/`, or `anti3/` corresponding to the owning stream.
4. **PR naming discipline:** All PRs **must** be prefixed with **`[Anti1]`**, **`[Anti2]`**, or **`[Anti3]`** according to workstream ownership.
5. **One integration writer for shared files:** Never concurrently modify canonical release artifacts, ledgers, adoption pins, or shared status/roadmap docs across workstreams. **Anti 1** is the designated integration writer unless explicitly delegated for a single bounded task; Anti 2 and Anti 3 deliver patches or self-contained PRs in disjoint scopes.
6. **Rebase & independent verification before merge:** Always rebase (`git rebase origin/main`) or create a fresh worktree off `origin/main` — **never** run `git reset --soft origin/main` on a feature branch (a soft reset preserves stale branch index diffs as deletions/modifications against concurrent `main` commits). Run independent/adversarial verification separate from the author sub-agent, verify tests and link integrity, and merge only after applicable repository gates pass. Existing exhaustive research is reused unless new evidence or a concrete audit defect justifies re-checking.
7. **2-orchestrator rotation fallback:** When only two orchestrators operate, rotate pairs (`Anti 1+2`, `1+3`, `2+3`) by dependency while preserving each stream's strict ownership, authority prohibitions, and handoff records; Anti 1 retains integration ownership when absent.

---

## Ownership & work queue matrix

Contributors do not acquire the primary owner's write scope. Priority `P0` covers release/decision readiness, `P1` covers source-grounded coverage & private engine engineering, and `P2` covers dependent product integration & QA. Live baseline metrics stay in [`CURRENT_STATUS.md`](CURRENT_STATUS.md).

| ID / Priority | Owner; Contributors | Dependencies; Source of Truth / Scope | Workstream Scope | Acceptance, Decision Gate & Downstream Handoff |
| --- | --- | --- | --- | --- |
| **KA-01 / P0** Authority & Decisions | Anti 1; 2, 3 | [OWNER_DECISION_MASTER_INDEX.md](adoption/pending/OWNER_DECISION_MASTER_INDEX.md), [MDC-SUP-ALL](adoption/pending/MDC-SUP-ALL/README.md), D-2/D-4/D-7 memos; `domainContracts/`, adoption pins | Active `MDC-SUPCTX/1` (`S1–S3`); pending `S4` plus `MDC-SUPBR/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1`, `MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1`, and Chính Tinh remaining-cell rulings. | Genuine Owner adoption instruction + reviewed `AUTHORITY_V2` pin PR; verify digests, ancestry, fail-closed gating & regressions; notify Anti 2/3 of exact active pins. |
| **KA-02 / P0** Major Stars & Withheld | Anti 1; 2 source support | [COVERAGE_MATRIX.md](chinhtinh-campaign/COVERAGE_MATRIX.md), [CURRENT_STATUS.md](CURRENT_STATUS.md), `backend/src/knowledge/v3Release/` | Reconcile remaining unreleased Chính Tinh cells (`BD1`/`BD3`/`BOD`/`SL`/`NS`), `WITHHELD` records, and `NAJ W1` human folio verification (`W1-J4-CORRECTIONS`). | Applicable D-1/D-3/Owner rulings + independent `carbon-high-editorial` review (`b3-release-policy/3`); never auto-publish rejections. |
| **KA-03 / P0** Supporting Cohorts | Anti 2; 1 integration, 3 witnesses | [supporting-campaign/README.md](../engineering/supporting-campaign/README.md), [Wave 7 queue](../engineering/release-preparation/supporting-wave7-release-queue/README.md), [Supporting-150 (`Q1–Q4`)](../engineering/release-preparation/supporting-150-expansion-anti3/README.md) | Reconcile prepared `INERT` cohorts, locator/rights dependencies, and remediated numeric witnesses (`HANDOFF_ANTI_1_AND_ANTI_2_150.md`) for clean waves (`SUPBR`, `SUPSET`, `SUPGRP`, extended batches). | Applicable `MDC-SUP*` / extended-blocker adoption, `preflightSupportingBatches` clean pass, and eligible AI review; hand off candidate packages to Anti 1. |
| **KA-04 / P1** Supporting Semantics & Evidence | Anti 2; 3 technical | `backend/src/knowledge/semantics/`, [SUP-EXT-BLOCKERS](adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md) | Maintain source-grounded semantic cases, explicit provenance/rights classification, and reconciled canonical chart witnesses (preserving per-control live/target expectations across all 948 cells). | Validate positive, negative, and unresolved evaluations independently; hand off evidence to `KA-03` and engine discrepancies to Anti 3. |
| **KA-05 / P1** Formation Pilot | Anti 3; 1 release, 2 evidence | `backend/private/formationsV3Ext/`, `formationsV3/`, [D-2 memo](adoption/pending/D2/DECISION_MEMO.md); `FD-P3-28` (`P3C-28-02`) | Private Formation AST, Thành–Phá–Biến specs, fixed definition/passage digests, and positive/negative golden witnesses. | D-2 adoption & authority, source/rights eligibility, dual-verifier digest checks, and independent review; hand off technical readiness to Anti 1. |
| **KA-06 / P1** School & Structural Engineering | Anti 3; 2 evidence, 1 integration | `backend/private/trungChau60/`, `backend/private/phiTinh/`, `backend/private/integrationHub/` | Trung Châu 60 Tinh Hệ, Phi Tinh / Lai Nhân Cung vectors, cross-school matrices (`Nam Phái` vs `Trung Châu` vs `Bắc Phái`), and AST extensions. | Applicable school decisions (`D-2`/`D-3`/`D-5`); independent mathematical & adversarial vectors; send predicates/witnesses to Anti 2 and readiness to Anti 1. |
| **KA-07 / P2** Whole-Chart Synthesis | Anti 1 + Anti 3; Anti 2 evidence | `releasedSynthesis.js`, `releasedSynthesisSections.js`, `backend/private/unifiedEvidenceV2/` | Private M6 synthesis hooks, 4-layer isolation diagnostics, formation linkage, countervailing evidence preservation; zero public synthesis prose. | `MDC-D4/1` and applicable D-2/D-5 adoptions; unknown propagation and zero numeric polarity netting; Anti 1 integrates shared files. |
| **KA-08 / P2** Temporal Structural Pilot | Anti 3; 1 domain/release | `temporalEvaluation.js`, `d7Temporal.js`, `backend/private/phiTinh/` | Private `Đại Vận`, `Tiểu Vận`, `Lưu Thái Tuế`, `Lưu Niên`, and `Phi Hóa` temporal boundary specs; zero dated-event claims or public prose. | Explicit `D-3` and `D-7` decisions, adversarial vector suites, strict period-position disclosers; hand off integration evidence to Anti 1. |
| **KA-09 / P2** Product & Release QA | Anti 1; 2, 3 | `backend/src/knowledge/v3Release/`, routes, `scripts/qa/`, frontend | Chart-to-authorized-reading parity, HTTP/React integration, privacy boundaries, and exact-revision acceptance (`supporting150-acceptance.mjs`). | Exact-HEAD unit/HTTP/integration/acceptance checks; record unrun checks (`NOT_RUN — Docker DEFERRED`, hosted CI, full E2E) truthfully. |

---

## Required handoff record

Use the active handoff artifact for that deliverable rather than duplicating status across extra docs. Every cross-Anti handoff **must** record:

1. **Source Anti & Target Anti**, linked PR(s), and exact commit SHA (never just a branch name).
2. **Scope, owned files & designated integration writer**, completed work, and current stage (`INERT` / `WITHHELD` / etc.).
3. **Evidence**, source references/digests, verification tests, positive/negative witnesses, and explicit **unrun checks**.
4. **Remaining blockers**, source authentication & rights limitations, and exact required **Owner decisions** (or `"none for this preparation"`).
5. **Next implementation task**, upstream dependencies, acceptance criteria, and downstream owner.

Required handoff flows: **Anti 3 → Anti 1** (formations, Phi Tinh, M6/M7 readiness, release-candidate witnesses), **Anti 3 → Anti 2** (structural predicates, school discrepancies, canonical chart witnesses), **Anti 2 → Anti 1** (clean supporting candidate packages & evidence bundles), and **Anti 1 → Anti 2 / 3** (adopted Owner decisions, exact `AUTHORITY_V2` pins, review rejections, and unblocked tasks). **Handoff is evidence transfer, never approval.**

---

## State boundaries

`RESEARCHED ≠ AUTHORED ≠ REGISTERED ≠ REVIEWED ≠ RELEASED ≠ RUNTIME_AUTHORIZED ≠ SERVED ≠ DEPLOYED`

- A private module, prepared batch (`INERT`), `preflightValid: true`, or passing test suite grants **zero** release or runtime serving authority.
- Keep `WITHHELD`, `AI_NO_DECISION`, Pending Owner Decision, private experimental engines, and public runtime routes strictly separated across all layers per [`FOUR_LAYER_ARCHITECTURE_CONTRACT.md`](../tuvi/FOUR_LAYER_ARCHITECTURE_CONTRACT.md).
