# AGENTS.md

## Permanent domain delegation from Phase 13 (2026-12-31)

The owner permits ChatGPT Astra or Gemini Carbon High independently for AI_DELEGATED_DOMAIN_DECISION across existing and future scopes, including Scope-009 follow-up and Scope-010 onward. Choose by availability and suitability. Use verified Astra immediately if Carbon is unavailable. No cross-provider approval is required. This rule supersedes earlier provider restrictions only for delegated domain decisions. Retain two independent agents, primary and adversarial evidence, source authentication, rights, human-only checks, separate adoption and base movement, and all editorial publication gates.

Consult the [delegated domain contract](docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md#permanent-extension-from-phase-13) for exact runtime requirements. Astra may use completed ChatGPT Dot task and turn receipts with an admitted model and null provider when unexposed. Independently verify private originals and register only commitments on trusted main before adoption. A catalog or requested model alone cannot identify a reviewer.


> **Active Antigravity workflow & reviewer governance migration — 2026-11-18 Asia/Saigon (Owner directive).** All active B3 Tử Vi development, classical research, source verification, coding, independent code review, QA, and agent coordination run natively on **Antigravity** (see [Antigravity Agent Workflow](docs/engineering/ANTIGRAVITY_AGENT_WORKFLOW.md)):
> - **Main Orchestrator:** **Argon** (`gemini-pro-orchestrator-argon` / `gemini-4-argon-*`).
> - **Research, source verification, advisory & escalation review:** **Carbon Medium** (`gemini-4-carbon-medium`, provider `google`), replacing Claude Fable Low (`claude-fable-5-2`) for future work ([OD-REV-CARBON-01](docs/planning/adoption/OD-REV-CARBON-01.decision.md)).
> - **Coding, integration, review & QA:** orchestrator-selected Antigravity sub-agents. Do **not** assign new tasks to external Codex or Claude Code sessions; historical Codex/Claude records stay immutable.
> - **Official editorial release review (`b3-release-policy/3`):** multi-provider `REVIEWER_MODEL_POLICY` authorizes Google Gemini across both tiers on Antigravity — `gemini-4-carbon-high` (primary, replacing Opus) and `gemini-4-hydrogen-high` (secondary, replacing Sonnet) on `tier: "default"` ([OD-REV-DEFAULT-AGY-01](docs/planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)), and `gemini-4-carbon-medium` (replacing Fable Low) on `tier: "escalation"` ([OD-REV-CARBON-01](docs/planning/adoption/OD-REV-CARBON-01.decision.md)); historical Anthropic records stay immutable.
> - **Three-Anti orchestration & shared operating rules:** see [THREE_ANTI_KNOWLEDGE_ACTIVATION](docs/planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md) (Anti 1 Release Commander, Anti 2 Knowledge Production, Anti 3 Advanced Interpretation Engineering; isolated worktrees, single integration writer, `[Anti1]`/`[Anti2]`/`[Anti3]` PR prefixes, 5-point handoffs) and [Four-Layer Architecture Contract](docs/tuvi/FOUR_LAYER_ARCHITECTURE_CONTRACT.md).
> - **Live counts & active execution order:** always read [`CURRENT_STATUS.md`](docs/planning/CURRENT_STATUS.md) and [`MASTER_ROADMAP.md`](docs/planning/MASTER_ROADMAP.md) (legacy 2026-11-07..10 checkpoint banners removed; historical checkpoints remain in Git history and [`CURRENT_STATUS.md`](docs/planning/CURRENT_STATUS.md)).

## Project interpretation policy

Any work that researches, encodes, rewrites or reviews Tử Vi interpretations follows [Tử Vi interpretation and editorial policy](docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (owner decision OD-INTERP-01):

- Preserve classical meaning and polarity, both favourable and unfavourable.
- Do not exclude a statement because of its topic (character, morality, wealth, status, longevity, family or fate).
- Encode only the conditions the source supports; anything else evaluates as UNRESOLVED.
- Attribute statements to their source or school.
- Never make a certain medical, mortality or fertility prediction.
- Never hide, weaken or euphemise kin, family, health, longevity, fertility, morality, wealth or fate readings (OD-INTERP-02).
- Research, rule eligibility, editorial verification and publication are separate gates.
- Selecting a star in a chart shows only released readings for that star in that **function** palace, matched by identity, never by parsing prose (OD-UX-01, policy §7).
  - When none is released, show a neutral unavailable message; never substitute general star knowledge.
  - General star knowledge stays an optional, collapsed "Kiến thức chung về sao" section.

Interpretation work is sequenced by the [interpretation-first roadmap V3](docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md) (historical owner decision `OD-IR-01` recorded Claude domain / Codex engineering roles; live orchestration now follows [Three-Anti on Antigravity](docs/planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md)) and structured by the [interpretation domain contract](docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md):
- Individual star interpretation is mandatory.
- "Governs" is never "occupies".
- Syntheses cite units and never net polarity or score numerically.
- School disagreements stay visible until the owner decides.

Release follows [Release governance V2](docs/tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`). Publication is automatic once a record passes AI editorial verification (registered AI reviewer: authorized `default`-tier Gemini reviewer `gemini-4-carbon-high` / `gemini-4-hydrogen-high` under [OD-REV-DEFAULT-AGY-01](docs/planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md) replacing legacy Opus/Sonnet, or `escalation`-tier Carbon Medium `gemini-4-carbon-medium` under [OD-REV-CARBON-01](docs/planning/adoption/OD-REV-CARBON-01.decision.md) replacing legacy Fable escalation; digest-bound) and regression validation. A delegated reviewer registration never names a human as its author. Never fabricate a human reviewer, approval or authorization record. Never claim that a source is authenticated or that rights are cleared.

This is product policy.

## Project testing policy

Follow [B3 Tử Vi testing policy](docs/engineering/quality/TEST_STRATEGY.md) when selecting tests: backend unit tests first, targeted integration next; browser E2E requires a specific browser-only risk. This project policy governs test selection alongside repository review and source gates.

## Owner decisions — simplified workflow (effective 2026-11-01)

**Current owner instruction supersedes the OA-0/OA-1 signing requirements in older governance proposals, runbooks and QA checklists.** Do **not** require an Owner SSH/GPG signing key, signed commits, key fingerprints, `allowed-signers`, out-of-band public keys, or `verify-owner-range.mjs` to conduct owner-decision, domain-adoption or release-preparation work. Credential separation is recommended account hygiene, not a mandatory completion gate. Do not ask the owner to supply or generate cryptographic keys for B3 Tử Vi.

**Lightweight decision procedure:** identify an exact decision/contract, evidence and digest; record an explicit owner instruction in a GitHub issue/PR (or an owner-supplied written decision); require a reviewable PR containing the decision record, affected pins and validation; independently check its base-branch ancestry, immutable history, exact bytes/hashes and tests. A GitHub account name or merge is an audit trail, **not proof** that a particular human acted when credentials are shared. Do not invent owner statements, review results or approvals. The existing release/editorial/source/rights gates remain in effect.

**Domain runtime:** `scripts/trust/oa1-adapter.mjs` retains its legacy filename but uses no signing. Pass a maintainer-selected accepted main base to the existing authority loader; verify exact record/contract/spec pins, reviewed bytes, ancestry and immutable record/append-only pin history. Default loading stays closed and no domain decision is adopted automatically. Follow [M3 domain runtime](docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md#future-d-8--d-8a-adoption-no-signing).

## Active roadmap priority — M0/M1 skipped (Owner directive 2026-11-01)

**M0 (hosted CI/infrastructure governance) and M1 (attestation/provenance governance) are DEFERRED and OUT OF THE ACTIVE EXECUTION PATH.** Do not put them in a plan, escalate them as release/development prerequisites, or ask the Owner to complete OA-0/OA-1, sign commits, provide keys, enable GitHub Actions, buy Actions minutes, or approve M1 policy revision 3.1. The archived M0/M1 tasks and earlier gate reports remain truthful historical evidence, **not DONE**. This directive supersedes older dependency graphs and recommendations in `MASTER_ROADMAP.md`, M1 decision proposals and older QA reports.

**Active priority (product-first, 2026-11-01):** First deliver one legitimately RELEASED, source-grounded V3 contextual reading visible on the UI for a matching real server-cast chart (M2, Vũ Khúc / Thiên Di). Then complete 14 Mệnh major stars using existing M3 waves and only the domain rulings needed for the selected readings; next expand the 11 remaining palaces, followed by M5/M6/M7 synthesis and temporal. #341 no-signature domain runtime migration is DONE; do not repeat it. M0/M1 stay deferred. This supersedes the previous M3-first implementation ordering, **not** source/editorial/release requirements.

**Lean quality gate:** focused unit and integration tests plus independent code/security review for the affected code; run full backend/release suites at final integration and before public release. Record exact SHA, failures and unrun checks. A local PASS is not a hosted PASS; a hosted PASS is **not required** under this directive. Do not weaken source integrity, leak private interpretations, invent reviews/owner decisions, auto-adopt a proposal, or automatically publish a WITHHELD record.

**Implementation boundary:** domain authority uses the no-signature decision-record workflow above. Historical signature tools are retained for historical evidence only. Do not treat GitHub attribution as independent human authentication, accept a client-selected base, or claim M2/M3 released merely because a domain record is accepted.

**Product DoD:** a matching real chart opens the right star/function-palace, and only an actually released digest-bound contextual reading appears; nonmatching and uncertain cases are handled correctly. The public V3 count is measured from the current canonical release artifact (35/43 at the 2026-11-06 `7a96bc40` baseline; 16/19 at the 2026-11-02 `9ed2a761` baseline); private preview, candidate review, simulation, or passed tests alone do not meet DoD. Do not create another governance/architecture/documentation-only sprint while this vertical slice remains blocked, unless it resolves a proven release defect.

## Active priority — Docker and deployment DEFERRED (Owner directive 2026-11-02)

**Docker, container-image packaging, staging/deployment and related DevOps are DEFERRED until the Owner explicitly reactivates them.** They are not prerequisites to V3 research, editorial review, source-grounded release-artifact work, backend API development, local UI integration or PR merge. Do not proactively change `deploy/*.Dockerfile`, `.dockerignore`, image `COPY` lists, CI image-scope logic, deployment scripts, infrastructure or add Docker/image-build tests. Do not run Docker builds, deploy/staging verification or packaging-only QA in current V3 sprints.

**Preserve existing files and checks.** Do not delete, weaken or disable an existing security/privacy test, publication gate or Docker packaging test merely to get a green suite. For a packaging-only check that is blocked by the deferred environment, explicitly report `NOT_RUN — Docker DEFERRED` and continue with relevant local unit/HTTP/integration/component checks. If an existing test runs and fails, report the real failure; do not claim PASS. Keep local V3 runtime loading, source/digest integrity, public/private isolation, backend/frontend tests and release validators active.

**No false deployment claim:** a local `RELEASED` artifact and HTTP/React PASS prove local product behavior, **not** that an image or production deployment contains the new release. If deployment packaging might omit required files, record this as a future deployment blocker, not an instruction to restart Docker work. Only revisit Docker on explicit Owner request.

**Delivery order:** Since the 2026-11-18 Antigravity migration, **Argon** orchestrates all Antigravity sub-agents across engineering, QA/security, classical research, and verification (`Carbon Medium` replacing Claude Fable Low; do not assign new tasks to external Codex or Claude Code sessions — the historical 2026-11-06 Codex/Claude division remains provenance only). Do not open governance, infrastructure or documentation-only programs. Always fetch latest `main`; as of the recorded 2026-11-06 baseline `7a96bc40`, public V3 is 35/43 candidates (20/168 star-palace cells, 11/14 major stars at Mệnh). Treat these as dated numbers, never permanent assertions.

## Active data-first interpretation sequence (Owner directive 2026-11-04)

The data-first Owner scheduling policy supersedes earlier immediate P3/P4 agent tasks. **Order:** source-grounded Mệnh and basic star×palace/actual-host P2 content, parallel individually sourced supporting-star meanings/placements, then only narrow source-authorized P3 formations/interactions, M6 synthesis and temporal prose. Do not concatenate single-star readings into unsourced double-host meaning or interpret a private structural matcher as released prose.

**Use [CURRENT_STATUS](docs/planning/CURRENT_STATUS.md) for live released/withheld counts and [MASTER_ROADMAP](docs/planning/MASTER_ROADMAP.md) for current execution order.** The hash-pinned [interpretation phase contract V3](docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md) remains an acceptance/specification source, not the live release dashboard. Follow [Three-Anti orchestration](docs/planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md) for active PR coordination, single-writer rules, and handoffs.
