# Independent AI reviewer governance readiness

Sprint V research snapshot at `7f72285e62a7324d5ead0dbb9c872a0ed0ee1d20`. **Research proposal only: no owner authorization, reviewer registration, AI approval or publication decision.** Canonical allowlists, reports, source/editorial packets and all four V3 records remain unchanged.

Current policy is `b3-release-policy/3`: Anthropic Claude Opus registered default, Fable registered escalation; Sonnet allowed but unregistered. GPT research review is ineligible for release today. The proposed identity `openai` / `gpt-6.1-sol` / `medium` is a host-configured identifier pending independent durable provenance evidence and explicit owner authorization. The proposal cannot broaden existing Claude delegation.

Start with [owner decision brief](OWNER_DECISION_BRIEF.md), then [current policy audit](CURRENT_POLICY_AUDIT.md), [options A/B/C](REVIEWER_OPTIONS.md), [versioned GPT contract](GPT_REVIEWER_POLICY_PROPOSAL.md), and [implementation handoff](IMPLEMENTATION_HANDOFF.md). Supporting independent work covers [independence/provenance](INDEPENDENCE_AND_PROVENANCE.md), [security threats](SECURITY_THREAT_MODEL.md), [rubric acceptance](EDITORIAL_RUBRIC_ACCEPTANCE.md) and [research review](REVIEW.md). Research review does not constitute registered publication approval.

All four V3 cases—Tham Lang / Phúc Đức, Vũ Khúc / Thiên Di, Thiên Lương / Nô Bộc, Thiên Tướng / Quan Lộc—are **WITHHELD / AI_NO_DECISION**, with empty editorial decision lists and unresolved source/rights statuses. Their full digests and ledger locators are in the audit. Historical main-library Tử Vi is a separate released record with an existing registered report; do not confuse its release with V3 eligibility.

Recommended path: owner authorizes an evidenced exact GPT default tuple, independently reviewed governance implementation preserves old delegation, separate registration regenerates all artifacts while V3 remains withheld, then a distinct nonauthor reviewer performs a genuine current-digest review. Record only its real result through existing immutable report/ledger tooling. If adequate identity evidence or an eligible reviewer is unavailable, remain blocked/withheld.

Read-only baseline verification commands:

```sh
node docs/knowledge/research/v3-reviewer-governance-readiness/build.mjs
node docs/knowledge/research/v3-reviewer-governance-readiness/validate.mjs
node backend/scripts/buildStarRelease.mjs --check
node backend/scripts/buildContextualRelease.mjs --check
node backend/scripts/buildV3Release.mjs --check
node scripts/release/check-star-ledger.mjs
node scripts/check-doc-links.mjs
```

These commands check repository state; they do not prove external model identity, source authenticity, rights clearance or independent authorship. Packet-specific policy/adversarial fixtures and their actual execution results are documented in the research review. Future artifact mutation and real report commands are deliberately confined to the implementation handoff and require the separate authorization/registration sequence.
