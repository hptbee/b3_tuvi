# OD-REV-DEFAULT-AGY-01: Google Gemini 4 Carbon High & Gemini 4 Hydrogen High replacing Claude Opus and Sonnet as `default`-tier editorial reviewers (owner decision)

## How this decision was given and recorded

- Following PR #714 and PR #715 (`OD-REV-CARBON-01`), the repository owner directly instructed Antigravity orchestrator **Argon** on `2026-11-18 Asia/Saigon` (recorded in code as effective from `2026-11-17T18:03:00Z`) to replace all remaining **Sonnet** and **Opus** roles with **Google Gemini**, and explicitly selected:
  - **`gemini-4-carbon-high`** (`"Gemini 4 Carbon (High)"`, provider `"google"`) replacing Claude Opus as primary `default`-tier editorial reviewer (`carbon-high-editorial`);
  - **`gemini-4-hydrogen-high`** (`"Gemini 4 Hydrogen (High)"`, provider `"google"`) replacing Claude Sonnet as secondary `default`-tier editorial reviewer in `REVIEWER_MODEL_POLICY`;
  while keeping **Argon** (`gemini-pro-orchestrator-argon` / `gemini-4-argon-*`) as Main Orchestrator and **Carbon Medium** (`gemini-4-carbon-medium`, `carbon-medium-escalation`, `OD-REV-CARBON-01`) as Escalation / Research / Verification reviewer.
- An Antigravity AI agent (Argon orchestrator, self-reported runtime model `gemini-pro-orchestrator-argon`) wrote this decision record from the owner's explicit instruction and `ask_question` selection. The agent did not originate the decision.
- Under the simplified owner-decision workflow (effective `2026-11-01`), no owner cryptographic signature is required or claimed.

## Owner instruction (verbatim excerpts)

> thay hết các Sonnet Opus thành Gemini luôn đi
>
> Selection (question prompt on `default`-tier replacement):
> `(Recommended) Gemini 4 Carbon High (gemini-4-carbon-high) thay Opus làm primary default reviewer + Gemini 4 Hydrogen High (gemini-4-hydrogen-high) thay Sonnet (giữ Argon cho Orchestrator và Carbon Medium cho Escalation)`

## Decision as implemented

1. **`default`-tier Gemini allowlist (`OD-REV-DEFAULT-AGY-01`):** `backend/src/knowledge/stars/aiReleasePolicy.js` adds `OD_REV_DEFAULT_AGY_01_MODEL_POLICY` and widens `REVIEWER_MODEL_POLICY`:
   - `provider: 'google'` models added to `tiers.default`: **`gemini-4-carbon-high`** (primary `default` reviewer, replacing Claude Opus) and **`gemini-4-hydrogen-high`** (secondary `default` reviewer, replacing Claude Sonnet).
   - `modelProviders` strictly pins both `'gemini-4-carbon-high': 'google'` and `'gemini-4-hydrogen-high': 'google'`.
   - `OD_REV_DEFAULT_AGY_01_MODEL_POLICY` sets `tiers.escalation: []`, so `gemini-4-carbon-high` and `gemini-4-hydrogen-high` stay separated from `escalation` (`gemini-4-carbon-medium`), and `gemini-4-carbon-medium` stays prohibited on `tier: 'default'`.
2. **Preserve history without retroactive widening:** Historical Anthropic profiles (`claude-opus-editorial` `claude-opus-5-5`, `claude-fable-escalation` `claude-fable-5-1`, `claude-fable52-escalation` `claude-fable-5-2`) and historical delegations (`OD_P2_02_MODEL_POLICY`, `OD_REV_FABLE52_01_MODEL_POLICY`, `OD_REV_CARBON_01_MODEL_POLICY`) stay frozen with their original scope. Runtime Anthropic models `claude-opus-4-6-thinking` and `claude-sonnet-4-6` remain **not** allowlisted on `REVIEWER_MODEL_POLICY` since the Owner replaced Opus/Sonnet with Gemini across the board.
3. **New recorded delegation (`OD-REV-DEFAULT-AGY-01`):** `RECORDED_DELEGATIONS['OD-REV-DEFAULT-AGY-01']` is effective from `2026-11-17T18:03:00Z`, authorizes registering-agent models `['gemini-pro-orchestrator-argon', 'gemini-4-argon-high']` (`registeredBy.kind: 'ai-agent'`, no `addedBy`), and supersedes the inert proposal previously staged at `docs/planning/adoption/pending/OD-REV-DEFAULT-AGY-01.proposal.md`.
4. **Invariants unchanged:** `b3-release-policy/3`, the 7-dimension editorial rubric, single-review-per-digest binding, report SHA-256 verification, timestamp checks, and base-anchored `check-star-ledger.mjs` separation (profile registration and review approval must occur in separate PRs) remain strictly enforced.

## What it does not decide

- It registers no profile by itself; profile `carbon-high-editorial` (`gemini-4-carbon-high`, `tier: "default"`) is added in the follow-up registration PR alongside derived artifact `--write` updates and zero review decisions.
- It executes zero editorial reviews and changes zero `RELEASED` or `SOURCE_RESEARCHED` counts on its own.
- It authenticates no source and clears no rights.

## Adoption pin

Not pinned as a `V3_DOMAIN_AUTHORITY` runtime contract pin. Editorial reviewer delegations operate through `RECORDED_DELEGATIONS` in `backend/src/knowledge/stars/aiReleasePolicy.js` under CODEOWNERS review alongside [Release governance V2](../../tuvi/RELEASE_GOVERNANCE_V2.md).
