# Antigravity Agent Workflow & Runtime Model Governance

## Permanent domain delegation from Phase 13 (2026-12-31)

The owner permits ChatGPT Astra or Gemini Carbon High independently for AI_DELEGATED_DOMAIN_DECISION across existing and future scopes, including Scope-009 follow-up and Scope-010 onward. Choose by availability and suitability. Use verified Astra immediately if Carbon is unavailable. No cross-provider approval is required. This rule supersedes earlier provider restrictions only for delegated domain decisions. Retain two independent agents, primary and adversarial evidence, source authentication, rights, human-only checks, separate adoption and base movement, and all editorial publication gates.

Consult the [delegated domain contract](M3_DOMAIN_CONTRACT_RUNTIME.md#permanent-extension-from-phase-13) for exact runtime requirements. Astra may use completed ChatGPT Dot task and turn receipts with an admitted model and null provider when unexposed. Independently verify private originals and register only commitments on trusted main before adoption. A catalog or requested model alone cannot identify a reviewer.


## Three-Anti orchestration & shared operating rules

Multi-orchestrator roles (Anti 1 Release Commander, Anti 2 Knowledge Production, Anti 3 Advanced Interpretation Engineering), single-writer serialization, isolated worktrees/branches (`anti1/`, `anti2/`, `anti3/`), PR naming (`[Anti1]`, `[Anti2]`, `[Anti3]`), and 5-point handoff contracts are maintained canonically in [**`THREE_ANTI_KNOWLEDGE_ACTIVATION.md`**](../planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md). This document owns the **Antigravity Gemini runtime model catalog and official `b3-release-policy/3` editorial reviewer governance**.

**Status:** canonical active agent workflow (effective 2026-11-18, `Asia/Saigon` / `2026-11-17T17:15:00Z`).
**Supersedes:** previous active operating assumptions assigning live work to external Codex CLI or Claude Code sessions, and the previous preference for `claude-fable-5-2` (`Claude Fable Low`) in research, verification, advisory, and new escalation editorial review.
**Preserves:** all historical commits, pull requests, `.decision.md` files, research provenance, AI review reports, ledgers, and recorded delegations (`OD-P2-02`, `OD-REV-FABLE52-01`) as immutable history.

---

## 1. Active Antigravity Agent Architecture

All live B3 Tử Vi development, classical source research, verification, engineering, independent review, and QA run natively on **Antigravity**:

| Workflow Function | Canonical Role / Model | Governance / Boundary |
| --- | --- | --- |
| **Main Orchestrator** | **Argon** (`gemini-pro-orchestrator-argon` / `gemini-4-argon-*`) | Owns planning, task decomposition, sub-agent delegation, integration, merge serialization, and final state classification (`PASS`, `FAIL`, `UNKNOWN / INCOMPLETE`). Never fabricates owner decisions or test passes. |
| **Default-Tier Editorial Reviewer** | **Carbon High** (`gemini-4-carbon-high`, primary, replacing Opus) / **Hydrogen High** (`gemini-4-hydrogen-high`, secondary, replacing Sonnet) | Strictly separated from escalation (`OD-REV-DEFAULT-AGY-01`); authorized on `tier: "default"` in `REVIEWER_MODEL_POLICY`. Primary profile `carbon-high-editorial`. |
| **Research, Source Verification, Advisory & Escalation** | **Carbon Medium** (`gemini-4-carbon-medium`, provider `"google"`) | Replaces the former Claude Fable Low preference for source authentication triage, cross-edition textual verification, advisory adjudication, and new `escalation`-tier editorial reviews (`OD-REV-CARBON-01`, profile `carbon-medium-escalation`). |
| **Coding & Integration** | Orchestrator-selected Antigravity sub-agents (`invoke_subagent` / `swarm`) | Execute isolated implementation, fixture authoring, release-builder verification, and frontend/backend changes in bounded worktrees/scopes. |
| **Independent Code Review & QA** | Separate Antigravity sub-agents (`invoke_subagent` / `swarm`) | Run adversarial source audits, regression checks, security/privacy checks, and independent review separate from the author sub-agent. |
| **Official Editorial Release Review (`b3-release-policy/3`)** | Strictly registered, policy-authorized `ai` profiles in `docs/knowledge/releases/ai-reviewers.json` | Requires an exact `default`-tier or `escalation`-tier authorization in `REVIEWER_MODEL_POLICY` and `RECORDED_DELEGATIONS`. Escalation profiles never replace first-pass `default`-tier review without an explicit owner ruling. |

**External session rule:** Do not assign new tasks to external Codex CLI or Claude Code sessions. Historical attribution to Codex (`openai`), Claude Code (`anthropic`), `claude-opus-5-5`, `claude-fable-5-1`, and `claude-fable-5-2` remains untouched in Git history, review reports, and historical checkpoints.

---

## 2. Discovered Antigravity Runtime Model Identity Catalog

Inspected live via Antigravity `swarm(action="models", all=true)` on 2026-11-17 UTC (`2026-11-18 Asia/Saigon`). All **18** runtime models exposed to this workspace are recorded below across all six required identity dimensions:

| Display Name | Runtime Model ID | Actual Provider | Reviewer Registration Identity (`ai-reviewers.json`) | Orchestration Role | Authorized Editorial-Review Role (`b3-release-policy/3`) |
| --- | --- | --- | --- | --- | --- |
| Orchestrator (Argon) | `gemini-pro-orchestrator-argon` | `google` | `NONE` (registering agent model only under `OD-REV-CARBON-01` / `OD-REV-DEFAULT-AGY-01`) | Main Orchestrator (Argon) | `NONE` (forbidden as reviewer model; registerer-only) |
| Gemini 4 Argon (High) | `gemini-4-argon-high` | `google` | `NONE` (registering agent model only under `OD-REV-CARBON-01` / `OD-REV-DEFAULT-AGY-01`) | Orchestrator / complex reasoning sub-agent | `NONE` (not authorized as editorial reviewer model) |
| Gemini 4 Argon (Medium) | `gemini-4-argon-medium` | `google` | `NONE` | Orchestration / coding sub-agent | `NONE` |
| Gemini 4 Argon (Low) | `gemini-4-argon-low` | `google` | `NONE` | Lightweight orchestration / sub-agent | `NONE` |
| **Gemini 4 Carbon (High)** | **`gemini-4-carbon-high`** | **`google`** | **`carbon-high-editorial`** (PR 2 registration under `OD-REV-DEFAULT-AGY-01`) | **High-capacity coding / deep research sub-agent & primary `default` editorial replacement for Claude Opus** | **Default reviewer (`tier: "default"`, replacing Claude Opus under `OD-REV-DEFAULT-AGY-01`)** |
| **Gemini 4 Carbon (Medium)** | **`gemini-4-carbon-medium`** | **`google`** | **`carbon-medium-escalation`** (registered via `#715` under `OD-REV-CARBON-01`) | **Research, source verification, advisory & escalation replacement for Claude Fable Low** | **Escalation reviewer (`tier: "escalation"`, replacing `claude-fable-5-2` for new escalations under `OD-REV-CARBON-01`)** |
| Gemini 4 Carbon (Low) | `gemini-4-carbon-low` | `google` | `NONE` | Lightweight research / support sub-agent | `NONE` |
| Gemini Pro Orchestrator | `gemini-pro-orchestrator` | `google` | `NONE` | Generic Antigravity orchestrator alias | `NONE` |
| Gemini 4 Hydrogen (XHigh) | `gemini-4-hydrogen-xhigh` | `google` | `NONE` | Heavy coding / synthesis sub-agent | `NONE` |
| **Gemini 4 Hydrogen (High)** | **`gemini-4-hydrogen-high`** | **`google`** | **Allowed by `OD-REV-DEFAULT-AGY-01` (unregistered by default)** | **General coding / verification sub-agent & secondary `default` replacement for Claude Sonnet** | **Default reviewer (`tier: "default"`, replacing Claude Sonnet under `OD-REV-DEFAULT-AGY-01`)** |
| Gemini 4 Hydrogen (Medium) | `gemini-4-hydrogen-medium` | `google` | `NONE` | General coding / sub-agent | `NONE` |
| Gemini 4 Hydrogen (Low) | `gemini-4-hydrogen-low` | `google` | `NONE` | Fast sub-agent | `NONE` |
| Gemini 3.8 Flash (High) | `gemini-3.8-flash-high` | `google` | `NONE` | Fast parallel sub-agent | `NONE` |
| Gemini 3.8 Flash (Medium) | `gemini-3.8-flash-medium` | `google` | `NONE` | Fast parallel sub-agent | `NONE` |
| Gemini 3.8 Flash (Low) | `gemini-3.8-flash-low` | `google` | `NONE` | Trivial / high-volume sub-agent | `NONE` |
| Claude Opus 4.6 (Thinking) | `claude-opus-4-6-thinking` | `anthropic` | `NONE` | Exposed non-default fallback (not used for Gemini workflow) | `NONE` (excluded by Owner directive replacing Opus/Sonnet with Gemini under [OD-REV-DEFAULT-AGY-01](../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)) |
| Claude Sonnet 4.6 (Thinking) | `claude-sonnet-4-6` | `anthropic` | `NONE` | Exposed non-default fallback (not used for Gemini workflow) | `NONE` (excluded by Owner directive replacing Opus/Sonnet with Gemini under [OD-REV-DEFAULT-AGY-01](../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)) |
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
   - **Default tier (`tier: "default"`):** Authorized by explicit Owner decision ([OD-REV-DEFAULT-AGY-01](../planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)) using **Gemini 4 Carbon High** (`gemini-4-carbon-high`, primary, profile `carbon-high-editorial` in registration PR) replacing Claude Opus and **Gemini 4 Hydrogen High** (`gemini-4-hydrogen-high`, secondary) replacing Claude Sonnet. Once `carbon-high-editorial` is registered in `ai-reviewers.json` (follow-up PR 2), ordinary first-pass editorial reviews (`thien_luong.r3`, `P2:hoa_tinh:phuc_duc:1`, `P2:dia_kiep:menh:2`, and the 21 pending Chính Tinh V3 records) can run natively on `gemini-4-carbon-high`.
3. **Never substitute `escalation` for `default`:** An `escalation`-tier reviewer (`carbon-medium-escalation`) MUST NOT be used to approve routine first-pass records even after `default`-tier migration.
