# Antigravity Agent Workflow & Runtime Model Governance

**Status:** canonical active agent workflow (effective 2026-11-18, `Asia/Saigon` / `2026-11-17T17:15:00Z`).
**Supersedes:** previous active operating assumptions assigning live work to external Codex CLI or Claude Code sessions, and the previous preference for `claude-fable-5-2` (`Claude Fable Low`) in research, verification, advisory, and new escalation editorial review.
**Preserves:** all historical commits, pull requests, `.decision.md` files, research provenance, AI review reports, ledgers, and recorded delegations (`OD-P2-02`, `OD-REV-FABLE52-01`) as immutable history.

---

## 1. Active Antigravity Agent Architecture

All live B3 Tử Vi development, classical source research, verification, engineering, independent review, and QA run natively on **Antigravity**:

| Workflow Function | Canonical Role / Model | Governance / Boundary |
| --- | --- | --- |
| **Main Orchestrator** | **Argon** (`gemini-pro-orchestrator-argon` / `gemini-4-argon-*`) | Owns planning, task decomposition, sub-agent delegation, integration, merge serialization, and final state classification (`PASS`, `FAIL`, `UNKNOWN / INCOMPLETE`). Never fabricates owner decisions or test passes. |
| **Research, Source Verification, Advisory & Escalation** | **Carbon Medium** (`gemini-4-carbon-medium`, provider `"google"`) | Replaces the former Claude Fable Low preference for source authentication triage, cross-edition textual verification, advisory adjudication, and new `escalation`-tier editorial reviews (`OD-REV-CARBON-01` after registration). |
| **Coding & Integration** | Orchestrator-selected Antigravity sub-agents (`invoke_subagent` / `swarm`) | Execute isolated implementation, fixture authoring, release-builder verification, and frontend/backend changes in bounded worktrees/scopes. |
| **Independent Code Review & QA** | Separate Antigravity sub-agents (`invoke_subagent` / `swarm`) | Run adversarial source audits, regression checks, security/privacy checks, and independent review separate from the author sub-agent. |
| **Official Editorial Release Review (`b3-release-policy/3`)** | Strictly registered, policy-authorized `ai` profiles in `docs/knowledge/releases/ai-reviewers.json` | Requires an exact `default`-tier or `escalation`-tier authorization in `REVIEWER_MODEL_POLICY` and `RECORDED_DELEGATIONS`. Escalation profiles never replace first-pass `default`-tier review without an explicit owner ruling. |

**External session rule:** Do not assign new tasks to external Codex CLI or Claude Code sessions. Historical attribution to Codex (`openai`), Claude Code (`anthropic`), `claude-opus-5-5`, `claude-fable-5-1`, and `claude-fable-5-2` remains untouched in Git history, review reports, and historical checkpoints.

---

## 2. Discovered Antigravity Runtime Model Identity Catalog

Inspected live via Antigravity `swarm(action="models", all=true)` on 2026-11-17 UTC (`2026-11-18 Asia/Saigon`). All **18** runtime models exposed to this workspace are recorded below across all six required identity dimensions:

| Display Name | Runtime Model ID | Actual Provider | Reviewer Registration Identity (`ai-reviewers.json`) | Orchestration Role | Authorized Editorial-Review Role (`b3-release-policy/3`) |
| --- | --- | --- | --- | --- | --- |
| Orchestrator (Argon) | `gemini-pro-orchestrator-argon` | `google` | `NONE` (registering agent model only under `OD-REV-CARBON-01`) | Main Orchestrator (Argon) | `NONE` (forbidden as reviewer model; registerer-only under `OD-REV-CARBON-01`) |
| Gemini 4 Argon (High) | `gemini-4-argon-high` | `google` | `NONE` (registering agent model only under `OD-REV-CARBON-01`) | Orchestrator / complex reasoning sub-agent | `NONE` (not authorized as editorial reviewer model) |
| Gemini 4 Argon (Medium) | `gemini-4-argon-medium` | `google` | `NONE` | Orchestration / coding sub-agent | `NONE` |
| Gemini 4 Argon (Low) | `gemini-4-argon-low` | `google` | `NONE` | Lightweight orchestration / sub-agent | `NONE` |
| Gemini 4 Carbon (High) | `gemini-4-carbon-high` | `google` | `NONE` | High-capacity coding / deep research sub-agent | `NONE` (not on `REVIEWER_MODEL_POLICY`) |
| **Gemini 4 Carbon (Medium)** | **`gemini-4-carbon-medium`** | **`google`** | **`carbon-medium-escalation`** (pending PR B registration under `OD-REV-CARBON-01`) | **Research, source verification, advisory & escalation replacement for Claude Fable Low** | **Escalation reviewer (`tier: "escalation"`, replacing `claude-fable-5-2` for new escalations under `OD-REV-CARBON-01`)** |
| Gemini 4 Carbon (Low) | `gemini-4-carbon-low` | `google` | `NONE` | Lightweight research / support sub-agent | `NONE` |
| Gemini Pro Orchestrator | `gemini-pro-orchestrator` | `google` | `NONE` | Generic Antigravity orchestrator alias | `NONE` |
| Gemini 4 Hydrogen (XHigh) | `gemini-4-hydrogen-xhigh` | `google` | `NONE` | Heavy coding / synthesis sub-agent | `NONE` |
| Gemini 4 Hydrogen (High) | `gemini-4-hydrogen-high` | `google` | `NONE` | General coding / verification sub-agent | `NONE` |
| Gemini 4 Hydrogen (Medium) | `gemini-4-hydrogen-medium` | `google` | `NONE` | General coding / sub-agent | `NONE` |
| Gemini 4 Hydrogen (Low) | `gemini-4-hydrogen-low` | `google` | `NONE` | Fast sub-agent | `NONE` |
| Gemini 3.8 Flash (High) | `gemini-3.8-flash-high` | `google` | `NONE` | Fast parallel sub-agent | `NONE` |
| Gemini 3.8 Flash (Medium) | `gemini-3.8-flash-medium` | `google` | `NONE` | Fast parallel sub-agent | `NONE` |
| Gemini 3.8 Flash (Low) | `gemini-3.8-flash-low` | `google` | `NONE` | Trivial / high-volume sub-agent | `NONE` |
| Claude Opus 4.6 (Thinking) | `claude-opus-4-6-thinking` | `anthropic` | `NONE` | High-capability reasoning sub-agent | `PENDING_OWNER_DECISION` (proposed candidate for `tier: "default"` in [OD-REV-DEFAULT-AGY-01](../planning/adoption/pending/OD-REV-DEFAULT-AGY-01.proposal.md); not yet authorized) |
| Claude Sonnet 4.6 (Thinking) | `claude-sonnet-4-6` | `anthropic` | `NONE` | Balanced reasoning sub-agent | `PENDING_OWNER_DECISION` (optional candidate for `tier: "default"` in [OD-REV-DEFAULT-AGY-01](../planning/adoption/pending/OD-REV-DEFAULT-AGY-01.proposal.md); not yet authorized) |
| GPT-OSS 120B (Medium) | `gpt-oss-120b-medium` | `openai` | `NONE` | General open-weight sub-agent | `NONE` (not on `REVIEWER_MODEL_POLICY`) |

### Important Identity Mappings vs. Historical Policy Catalog

- **Legacy registered editorial models still kept for historical verification:** `claude-opus-5-5` (`claude-opus-editorial`), `claude-sonnet-5-5` (unregistered), `claude-fable-5-1` (`claude-fable-escalation`), `claude-fable-5-2` (`claude-fable52-escalation`). None of those four model IDs is exposed by the current Antigravity runtime.
- **Zero identity fabrication rule:** Antigravity never registers or invokes `claude-opus-4-6-thinking` or `claude-sonnet-4-6` under a `claude-opus-5-5` or `claude-sonnet-5-5` claim, and never claims `provider: "anthropic"` for a Google model (`gemini-4-carbon-medium`). Cross-provider spoofing is mechanically blocked by `modelPolicyProblem()` in `backend/src/knowledge/stars/aiReleasePolicy.js`.

---

## 3. Separation of Concerns: Sub-Agent Execution vs. Editorial Release Gate

1. **Orchestration, Research, Coding, and QA:**
   Argon may freely invoke `gemini-4-carbon-medium` and other Antigravity sub-agents for classical text localization, Chinese-Vietnamese cross-checking, code authoring, adversarial auditing, and test execution without waiting for `b3-release-policy/3` registration.
2. **Official Editorial Release Review (`b3-release-policy/3`):**
   - **Escalation tier (`tier: "escalation"`):** Authorized by owner instruction (`OD-REV-CARBON-01`) using `gemini-4-carbon-medium` (`provider: "google"`), registered add-only as `carbon-medium-escalation`. Every escalation report MUST carry a non-placeholder `escalationReason` matching section 9.2 / OD-P2-03 criteria (ambiguous classical Chinese, conflicting schools, important missing condition, severe mistranslation, unresolved polarity, high-impact fidelity dispute, or inconclusive ordinary review).
   - **Default tier (`tier: "default"`):** Under `OD-P2-03` and `RELEASE_GOVERNANCE_V2.md`, ordinary first-pass editorial verification (e.g., `thien_luong.r3`, `P2:hoa_tinh:phuc_duc:1`, `P2:dia_kiep:menh:2`, and the 21 pending Chính Tinh V3 records) requires an authorized `default`-tier reviewer model exposed in runtime. Because the owner instruction of 2026-11-18 authorized Carbon Medium (`escalation` / research / verification / advisory) to replace Claude Fable Low without designating a `default`-tier model among Antigravity's exposed runtime models, `default`-tier reviews wait cleanly on Owner Decision [OD-REV-DEFAULT-AGY-01](../planning/adoption/pending/OD-REV-DEFAULT-AGY-01.proposal.md).
3. **Never substitute `escalation` for `default`:** An `escalation`-tier reviewer (`carbon-medium-escalation`) MUST NOT be used to approve routine first-pass records merely because `default`-tier runtime quota/catalog is awaiting owner alignment.
