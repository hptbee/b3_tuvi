# OD-REV-DEFAULT-AGY-01 — Default-Tier Antigravity Editorial Reviewer Selection (PROPOSAL — INERT)

> **STATUS: PROPOSED — NOT ADOPTED (`INERT`).** This document grants nothing, modifies no policy code or `ai-reviewers.json`, and cannot authorize any `RELEASED` transition until explicitly approved and committed by the Owner as an active `.decision.md` plus corresponding CODEOWNERS-reviewed policy update.

## Why this proposal is needed

During migration from external Codex/Claude Code sessions to **Antigravity**:

- The Owner explicitly instructed that **Carbon Medium** (`gemini-4-carbon-medium`, `provider: "google"`) replace **Claude Fable Low** (`claude-fable-5-2`) for research, source verification, advisory, and **escalation** editorial reviews (`OD-REV-CARBON-01`).
- However, Antigravity's live runtime catalog (`swarm(action="models", all=true)`) exposes **18** models and does **not** expose the historical `default`-tier models (`claude-opus-5-5` or `claude-sonnet-5-5`). Instead, the exposed Anthropic models are:
  - `claude-opus-4-6-thinking` (`"Claude Opus 4.6 (Thinking)"`, provider `"anthropic"`)
  - `claude-sonnet-4-6` (`"Claude Sonnet 4.6 (Thinking)"`, provider `"anthropic"`)
- Currently blocked first-pass `default`-tier editorial work awaiting an authorized runtime model:
  - **1** General Chính Tinh record: `thien_luong.r3` (`REVISIONS-6.json`, `39e597895d6b`, would advance `13/14` → `14/14` if approved)
  - **21** prepared Major-Star V3 units
  - **3** eligible prepared Supporting-Star V3 units (`P2:da_la:tat_ach:1`, `P2:hoa_tinh:phuc_duc:1`, `P2:dia_kiep:menh:2`)

Under `b3-release-policy/3` and `OD-P2-03`:
1. Ordinary first-pass editorial reviews require an authorized **`tier: "default"`** reviewer profile.
2. **`escalation`** reviewers (`carbon-medium-escalation`, `claude-fable52-escalation`, `claude-fable-escalation`) are restricted to documented escalation cases with `escalationReason` and **must not** be substituted for ordinary `default`-tier review without explicit owner authorization.
3. No AI agent may spoof `claude-opus-4-6-thinking` as `claude-opus-5-5`.

## Candidate Options for Owner Decision

| Option | Provider | Runtime Model ID(s) (`tier: "default"`) | Proposed Profile ID | Trade-off |
| --- | --- | --- | --- | --- |
| **Option A (Recommended)** | `anthropic` | `claude-opus-4-6-thinking` (primary) and optionally `claude-sonnet-4-6` | `claude-opus-4-6-editorial` | Closest continuity to historical Opus `default` editorial standard; keeps Anthropic/Google separation between first-pass reviewer (`anthropic`) and escalation/research adjudicator (`google` / `gemini-4-carbon-medium`). |
| **Option B** | `anthropic` | `claude-sonnet-4-6` only | `claude-sonnet-4-6-editorial` | Lower quota cost; still preserves cross-provider independence from Google Carbon Medium escalation. |
| **Option C** | `google` | Owner-designated Google model (e.g. `gemini-4-argon-high` or `gemini-4-carbon-high`) | `<chosen>-editorial` | Single-provider execution if Anthropic quota is unavailable; weaker cross-vendor independence vs. Carbon Medium. |

## Required Execution Sequence Once Owner Chooses

1. Owner approves an option in writing (recording `OD-REV-DEFAULT-AGY-01.decision.md`).
2. **Policy PR:** Add `OD_REV_DEFAULT_AGY_01_MODEL_POLICY` and `RECORDED_DELEGATIONS['OD-REV-DEFAULT-AGY-01']` to `backend/src/knowledge/stars/aiReleasePolicy.js` (keeping `OD_P2_02_MODEL_POLICY`, `OD_REV_FABLE52_01_MODEL_POLICY`, and `OD_REV_CARBON_01_MODEL_POLICY` frozen).
3. **Registration PR:** Append the chosen `default`-tier profile to `docs/knowledge/releases/ai-reviewers.json`, update `COMMITTED_PROFILES` in `backend/test/fixtures/aiReleaseFixtures.mjs`, and run `buildStarRelease.mjs --write`, `buildContextualRelease.mjs --write`, and `buildV3Release.mjs --write` (with zero decisions appended).
4. **Review PRs:** Execute genuine digest-bound reviews for `thien_luong.r3` and the 24 prepared V3 units, invoking `carbon-medium-escalation` only when an `OD-P2-03` escalation criterion genuinely triggers.
