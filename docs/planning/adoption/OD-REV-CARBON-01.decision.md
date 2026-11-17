# OD-REV-CARBON-01: Gemini 4 Carbon (Medium) as escalation reviewer & Antigravity workflow replacement for Claude Fable Low (owner decision)

## How this decision was given and recorded

- The repository owner gave this instruction in an Antigravity session with Main Orchestrator **Argon** on `2026-11-18` Asia/Saigon (recorded in code as effective from `2026-11-17T17:15:00Z`, when implementation began).
- An Antigravity AI agent (Argon orchestrator, self-reported runtime model `gemini-pro-orchestrator-argon`) wrote this decision record from the owner's instruction. The agent did not originate the decision.
- As permitted under the project's simplified owner-decision workflow (effective `2026-11-01`), there is no owner cryptographic signature or request ID; none is claimed. A GitHub merge or account name is an audit trail, not proof of human authentication.

## Owner instruction (verbatim excerpts)

> The project owner has moved all B3 Tử Vi development, research, source verification, coding, testing and agent coordination to **Antigravity**.
>
> The owner also requested that **Carbon Medium replace Claude Fable Low** in the project's future agent workflow.
>
> Implement this migration throughout the active repository configuration, documentation and reviewer-governance workflow.
>
> Target workflow:
> - Main Orchestrator: Argon.
> - Research and source verification: Carbon Medium or another suitable Antigravity sub-agent.
> - Coding and integration: orchestrator-selected Antigravity sub-agents.
> - Independent code review and QA: separate Antigravity sub-agents.
> - Escalation/advisory review: Carbon Medium replacing the previous Claude Fable Low preference.
> - Official editorial release review: only models legitimately registered under the updated reviewer policy.
>
> Carbon Medium replaces Claude Fable Low (`claude-fable-5-2`) for:
> - future escalation reviews
> - research verification
> - source-ambiguity / contradiction checks
> - advisory review

## Decision as implemented

1. **Multi-provider policy (`REVIEWER_MODEL_POLICY`):** `backend/src/knowledge/stars/aiReleasePolicy.js` widens `REVIEWER_MODEL_POLICY` from Anthropic-only to multi-provider (`anthropic` and `google`), with explicit per-model provider binding (`modelProviders`) so cross-provider spoofing stays rejected:
   - `anthropic`: `default` (`claude-opus-5-5`, `claude-sonnet-5-5`), `escalation` (`claude-fable-5-1`, `claude-fable-5-2`, retained for historical verification).
   - `google`: `escalation` (`gemini-4-carbon-medium`, exact runtime model ID for `"Gemini 4 Carbon (Medium)"` in Antigravity `swarm(action="models", all=true)`).
2. **No retroactive widening:** `OD_P2_02_MODEL_POLICY` (`2026-10-24`) and `OD_REV_FABLE52_01_MODEL_POLICY` (`2026-11-14`) remain frozen with their exact original scope (`provider: 'anthropic'`).
3. **New recorded delegation (`OD-REV-CARBON-01`):** `RECORDED_DELEGATIONS['OD-REV-CARBON-01']` is effective from `2026-11-17T17:15:00Z` and authorizes **one** reviewer pairing only (`OD_REV_CARBON_01_MODEL_POLICY`): `provider: 'google'`, `model: 'gemini-4-carbon-medium'`, `tier: 'escalation'`.
   - `tier: 'default'` in `OD_REV_CARBON_01_MODEL_POLICY` is empty (`[]`), so `gemini-4-carbon-medium` can **never** be registered or invoked as a `default`-tier reviewer to skip `escalationReason`.
   - Authorized registering-agent models under `OD-REV-CARBON-01`: `['gemini-pro-orchestrator-argon', 'gemini-4-argon-high', 'claude-opus-5-5']`, recorded with `registeredBy.kind: 'ai-agent'` and no `addedBy`.
4. **Tier and review criteria unchanged:** `b3-release-policy/3`, the 7-dimension editorial rubric, single-review-per-digest binding, report SHA-256 verification, timestamp checks, base-anchored `check-star-ledger.mjs` separation (profile registration and review approval must occur in separate changes), and `OD-P2-03` escalation criteria (`escalationReason` required and non-placeholder) remain strictly enforced.
5. **Default-tier replacement left to owner:** Replacing the missing legacy `default`-tier models (`claude-opus-5-5` / `claude-sonnet-5-5`) with an Antigravity-exposed runtime model (`claude-opus-4-6-thinking` / `claude-sonnet-4-6`) is NOT decided here and is staged separately as `docs/planning/adoption/pending/OD-REV-DEFAULT-AGY-01.proposal.md`.

## What it does not decide

- It registers no profile in `docs/knowledge/releases/ai-reviewers.json` by itself. Profile `carbon-medium-escalation` is added in a separate follow-up PR (`PR B`), with derived release artifacts regenerated in that same PR and zero review decisions appended.
- It does not authorize any `default`-tier model (`claude-opus-4-6-thinking`, `claude-sonnet-4-6`, or any Argon/Hydrogen/Carbon-High/GPT-OSS model) for official `b3-release-policy/3` publication.
- It does not authorize bypassing `OD-P2-03` by running ordinary first-pass pending reviews on `carbon-medium-escalation`.
- It authenticates no source, clears no rights, and changes zero `RELEASED` or `SOURCE_RESEARCHED` counts.

## Adoption pin

Not pinned as a `V3_DOMAIN_AUTHORITY` runtime contract pin. Editorial reviewer delegations operate through `RECORDED_DELEGATIONS` in `backend/src/knowledge/stars/aiReleasePolicy.js` under CODEOWNERS review, alongside [Release governance V2](../../tuvi/RELEASE_GOVERNANCE_V2.md).
