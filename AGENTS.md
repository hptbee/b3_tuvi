# AGENTS.md

> **Active Antigravity workflow & reviewer governance migration — 2026-11-18 Asia/Saigon (Owner directive).** All active B3 Tử Vi development, classical research, source verification, coding, independent code review, QA, and agent coordination run natively on **Antigravity** (see [Antigravity Agent Workflow](docs/engineering/ANTIGRAVITY_AGENT_WORKFLOW.md)):
> - **Main Orchestrator:** **Argon** (`gemini-pro-orchestrator-argon` / `gemini-4-argon-*`).
> - **Research, source verification, advisory & escalation review:** **Carbon Medium** (`gemini-4-carbon-medium`, provider `google`), replacing Claude Fable Low (`claude-fable-5-2`) for future work ([OD-REV-CARBON-01](docs/planning/adoption/OD-REV-CARBON-01.decision.md)).
> - **Coding, integration, review & QA:** orchestrator-selected Antigravity sub-agents. Do **not** assign new tasks to external Codex or Claude Code sessions; historical Codex/Claude records stay immutable.
> - **Official editorial release review (`b3-release-policy/3`):** multi-provider `REVIEWER_MODEL_POLICY` authorizes Google Gemini across both tiers on Antigravity — `gemini-4-carbon-high` (primary, replacing Opus) and `gemini-4-hydrogen-high` (secondary, replacing Sonnet) on `tier: "default"` ([OD-REV-DEFAULT-AGY-01](docs/planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md)), and `gemini-4-carbon-medium` (replacing Fable Low) on `tier: "escalation"` ([OD-REV-CARBON-01](docs/planning/adoption/OD-REV-CARBON-01.decision.md)); historical Anthropic records stay immutable.
>
> Dated 2026-11-08 and 2026-11-10 notices below are preserved as historical checkpoints.

> **Current supporting reconciliation — 2026-11-10 Asia/Saigon, IN_PROGRESS.** Local `phutinh/main-reconciliation` combines supporting `55cd7078` with latest verified main `5bd73fd9` (merged #438). General supporting knowledge is **52 canonical /37 RELEASED /15 WITHHELD /27 unregistered**; supporting contextual units are **8 canonical, all WITHHELD /0 RELEASED**. The combined V3 artifact is **106/135 RELEASED**, preserving all127 incoming-main records and authority base `57eee207`; no unmerged #506 decisions are adopted. [Reconciliation evidence](docs/engineering/supporting-campaign/MAIN_RECONCILIATION_2026-11-10.md) records focused tests and two independently found/fixed merge/UI defects. Final [PR #464](https://github.com/hptbee/b3_tuvi/pull/464) remains DRAFT; current full-suite acceptance and integration delivery are pending. Earlier “running” claims and counts below are dated checkpoints, not current PASS evidence. No new editorial approval or release is claimed.


> **Latest supporting integration checkpoint — 2026-11-08 Asia/Saigon, IN_PROGRESS.** On `feature/phutinh` at `e76bddfb25c9bfc462bc167019f1c366164b0497`, general knowledge is **52 canonical /37 RELEASED /15 WITHHELD /27 unregistered** across79 identities. Supporting contextual records are **2 canonical /0 RELEASED**, both Giải Thần and WITHHELD. This supersedes earlier supporting-branch checkpoints below, not historical main facts. Main remains `c52fb6cddd13001a6154a490a71c4c6a2421f6ce`; final [PR #464](https://github.com/hptbee/b3_tuvi/pull/464) exists and remains DRAFT. Full backend acceptance is running on isolated `e76bddfb`; frontend full acceptance and reconciliation with major [#438](https://github.com/hptbee/b3_tuvi/pull/438) remain pending. No new editorial approval, release or deployment is claimed.

This product repository is attached to B3. Do not copy B3 skills into this repo. Load the smallest relevant slice.

## Locate B3

Resolve `B3_HOME` in this order. Stop at the first match that contains `workflows/autonomous-development.md`:

1. Environment variable `B3_HOME`
2. Product git root file `.b3/cloud-home` (ignored Linux/cloud installation pointer)
3. Product git root file `.b3/home` (one line, absolute path; may be Windows-specific)

If none match on Linux/cloud, run `bash scripts/setup-b3-cloud.sh` once to install the canonical B3 dependency and skill links, then resolve again. Do not invent an autonomous procedure or copy skill bodies. If installation fails, report the exact blocker.

In cloud sessions use the resolved absolute path as `B3_HOME` when following a canonical skill. For shell commands: `export B3_HOME="$(cat .b3/cloud-home)"`. Never rewrite tracked `.b3/home` merely to adapt a Windows checkout to Linux.

## What to load

| Need | Location |
| --- | --- |
| Skills | This repo `.agents/skills/<name>/SKILL.md` (local junctions). Canonical source is B3; do not edit through the link. |
| Commands (Cursor slash) | This repo `.cursor/commands/` |
| Rules | `{B3_HOME}/rules/*.md` |
| Workflows | `{B3_HOME}/workflows/` |
| Review loop | `{B3_HOME}/review-loop/` |
| Isolated roles | `{B3_HOME}/.cursor/agents/` |

Product files and Git commits stay in this repository. Checkpoints go under `.b3/autodev/` (gitignored).

## Codex cloud invocation: plain-text routing

Codex cloud's supplied skill catalog is separate from repository files. Readable
`.agents/skills` links do not register B3 in that catalog. Do not require `$skill`,
`/skills`, or a Cursor slash command before carrying out a B3 request. Do not
suggest restarting/publishing as proof that native discovery will work.

When the user sends a plain-text request such as `B3: autodev <requirement>`,
`B3: autodev status`, or `B3: plan <requirement>`:

1. Resolve B3 using the map above; bootstrap if absent.
2. Run `bash scripts/b3-paths.sh <action>` to locate canonical instructions.
3. Read the emitted `SKILL` and `COMMAND` files. For autodev also read the emitted
   `WORKFLOW`; for review-loop read its strategy/spec. Treat the resolved absolute
   root as `B3_HOME` in these instructions even if the committed pointer is Windows-specific.
4. Follow the canonical procedure with the user's argument in this product
   checkout. **Reading instructions is not completing the requested action.**
   Continue execution to the procedure's outcome; for `status`, inspect checkpoint
   and Git only, without starting or resuming implementation.
5. Report the outcome and evidence. Do not describe this as native skill activation.

| Plain-text request | Canonical action |
| --- | --- |
| `B3: autodev <requirement or plan path>` | Full autonomous lifecycle; do not stop at the plan |
| `B3: autodev resume` | Reconcile checkpoint and Git, then continue |
| `B3: autodev status` | Read-only checkpoint/Git report |
| `B3: plan <requirement>` | Plan only |
| `B3: implement <plan or change>` | Execute the specified change |
| `B3: debug <failure>` | Diagnose before fixing |
| `B3: review <target>` | One evidence-based review |
| `B3: verify <claim>` | Verification with actual evidence |
| `B3: review-loop <target>` | Independent iterative review/fix procedure |

Equivalent plain-language requests naming the B3 action route the same way.
If a host actually exposes `$autodev` or another B3 skill, its body is the same
canonical source. Installation/troubleshooting mentions are not requests to
launch unrelated autodev backlog work.

For review-loop delegation, read canonical role files at
`{B3_HOME}/.cursor/agents/` before sending isolated tasks. The parent owns
`PASS`, `FAIL`, and `UNKNOWN / INCOMPLETE`.

## Operating constraints

1. Apply `{B3_HOME}/rules/` with the precedence stack; preferences do not silently win.
2. Load the smallest relevant skill. Do not load every skill.
3. Failed tool, missing evidence, empty named review target, or iteration limit → `UNKNOWN / INCOMPLETE`, not `PASS`.
4. Do not copy `{B3_HOME}/.cursor/skills` into this product.
5. `.agents/skills` is a local installation index (one folder per skill), not a second editable skill tree.

Cursor also discovers `.agents/skills`. If this checkout is opened in Cursor, skills may appear twice unless other discovery roots for the same tree are removed.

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

Interpretation work is sequenced by the [interpretation-first roadmap V3](docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md) (owner decision OD-IR-01; Claude domain owner, Codex engineering owner) and structured by the [interpretation domain contract](docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md):
- Individual star interpretation is mandatory.
- "Governs" is never "occupies".
- Syntheses cite units and never net polarity or score numerically.
- School disagreements stay visible until the owner decides.

Release follows [Release governance V2](docs/tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`). Publication is automatic once a record passes AI editorial verification (registered AI reviewer: authorized `default`-tier Gemini reviewer `gemini-4-carbon-high` / `gemini-4-hydrogen-high` under [OD-REV-DEFAULT-AGY-01](docs/planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md) replacing legacy Opus/Sonnet, or `escalation`-tier Carbon Medium `gemini-4-carbon-medium` under [OD-REV-CARBON-01](docs/planning/adoption/OD-REV-CARBON-01.decision.md) replacing legacy Fable escalation; digest-bound) and regression validation. A delegated reviewer registration never names a human as its author. Never fabricate a human reviewer, approval or authorization record. Never claim that a source is authenticated or that rights are cleared.

This is product policy; it does not change the portable `{B3_HOME}/rules/`.

## Project testing policy

Follow [B3 Tử Vi testing policy](docs/engineering/quality/TEST_STRATEGY.md) when selecting tests: backend unit tests first, targeted integration next; browser E2E requires a specific browser-only risk. This project policy governs test selection alongside canonical B3 review/source gates.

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

**Use [CURRENT_STATUS](docs/planning/CURRENT_STATUS.md) for live released/withheld counts and [MASTER_ROADMAP](docs/planning/MASTER_ROADMAP.md) for current execution order.** The hash-pinned [interpretation phase contract V3](docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md) remains an acceptance/specification source, not the live release dashboard.

## Current feature branch handoff (2026-11-09, `feature/chinhtinh`)

For the active major-star campaign, read [CURRENT_STATUS](docs/planning/CURRENT_STATUS.md), [campaign tracker](docs/planning/chinhtinh-campaign/TRACKER.md) and generated [COVERAGE_MATRIX](docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md) before using the historical merged-main snapshot below. Evidence checkpoint `ec154f33`: 104/116 released V3 readings, 77/168 cells; PR #438 Draft. #489/#490 reconciled main and test drift. #493 D1-B and #494 domain packets are **research-only, not adopted**; **open #492 challenges the generated 63 SOURCE_READY classification**. Never treat projected 85–90% goals as permission to invent or release unverified clauses. No latest-head full-suite/deployment PASS is claimed. The concurrent supporting-star campaign uses `feature/phutinh` and PR #464.

## Current merged-main handoff (2026-11-07, `0c562209`, after merged #430–#433)

Use [CURRENT_STATUS](docs/planning/CURRENT_STATUS.md) for real artifact/runtime counts and [MASTER_ROADMAP](docs/planning/MASTER_ROADMAP.md) for current execution order. This supersedes the preceding dated handoff; preserve hash-pinned research and review bytes.

- **V3 artifact:** **45/59 RELEASED**, 14 WITHHELD; **23/168** major-star×functional-palace cells, **11/14** Mệnh stars; Mệnh 27 units, non-Mệnh 18. General major-star knowledge **1/14** released; general supporting **37/51** released, **14 WITHHELD / 51 of 79 registered, 28 unregistered**. #432 added Thiên Không and Đào Hoa WITHHELD, not approved public meanings.
- **Runtime:** #430 D-8 S1/S2 has an adopted record on main, but `V3_DOMAIN_AUTHORITY_BASE=b2fe16ff473ddc32d0e680a6d1e5101077cd2efb` still predates it. #431 Thiên Cơ × Mệnh 03a is RELEASED in JSON and **not currently authorized**: trusted runtime **44 units / 22 cells / 10 Mệnh stars**. **Next P0:** a separate reviewed accepted-base/pin/witness update plus real matching/nonmatching/uncertain chart→HTTP→React tests. Keep Git-less image authority fail-closed, do not adopt D-8 S3 or forge a release.
- **Mệnh:** artifact still lacks Thái Dương, Thiên Đồng and Thất Sát at Mệnh; six OD-PP-1 withdrawals (#419/#429) and Thiên Đồng 04a rights-wording remain held. D-1/D-6, D-3, D-5 S3 not adopted. No merge automatically authorizes fresh reviews or rereleases.
- **Remaining palaces:** 18 released V3 units in 12 non-Mệnh cells, Tài Bạch 10/five; seven Quan Lộc held, five functional palaces have no released cell. Follow actual source/host conditions; never infer a complete palace reading.
- **Supporting:** preserve the 37 released records, review 14 held and source-triage 28 unregistered individually. Thiên Không is not hour-based Địa Không; do not invent individual Đào Hoa meaning outside scoped evidence.
- **QA:** latest current-main Actions run was still in progress; recent failures/cancellations exist. #433 verified Docker image cohort fix/smoke on its own SHA, no deployment; full merged-main suite not verified. M0/M1, mandatory hosted CI, routine Docker/deployment and new P3/M5/M6/temporal prose remain owner-deferred **as scheduling requirements**, not assertions that no CI/image tests exist.
- **Coordination:** re-read actual main, active PRs, JSON artifacts and runtime pin before reporting; serialize release/ledger edits across agents, use isolated scopes, preserve integrity, privacy, exact digest and genuine independent editorial decisions.

## Supporting campaign branch checkpoint (2026-11-08)

The autonomous supporting-star campaign is **IN_PROGRESS** and isolated on `feature/phutinh`. This checkpoint does not rewrite the preceding merged-main history or adopt a domain/publication decision. Read the [campaign tracker](docs/engineering/supporting-campaign/README.md), [CURRENT_STATUS](docs/planning/CURRENT_STATUS.md) and actual artifacts before continuing.

- Inspected main baseline `c52fb6cd`: 51 canonical supporting records, 37 RELEASED, 14 WITHHELD, 28 unregistered. Supporting integration `36ec85a5`: 52 canonical, 37 RELEASED, 15 WITHHELD, 27 unregistered; Lưu Hà #448 is WITHHELD. Merged internal PRs #443–#448 target the supporting integration branch, not main.
- Supporting topic PRs target `feature/phutinh`. Serialize shared registries, generated release artifacts, review/identity ledgers and runners through the integration owner. Preserve `feature/chinhtinh` and its open #438; do not transfer an unmerged major-star change or assertion into supporting acceptance.
- The 79-identity / 948-cell inventory measures potential cells. The committed scan has nine structured source cells, plus two captured private Khốc/Hư source cells awaiting the combined report update. No supporting contextual unit is canonically registered or RELEASED at this checkpoint. Source location, technical compilation, editorial approval, runtime authorization and actual serving stay separate.
- Pending Thiên Tài/Giải Thần revisions use genuine existing rejections; changed digests require fresh eligible review. Thirteen private canonical bundles were prepared, but no eligible registered Claude/Fable reviewer is accessible in this session: `REVIEW_NOT_PERFORMED`. Do not impersonate one or change registrations. Thiếu Âm/Tướng Quân original-context reproduction and Tướng Quân public-Han/motivating-report blockers remain explicit.
- Finish current-head checks and source/engineering reviews before the single final `feature/phutinh → main` PR. Keep that PR open when major-campaign reconciliation or actual gates are incomplete. No automatic main merge, source authentication, rights clearance or deployment is inferred. Existing M0/M1/signing/Docker/deployment deferrals remain in force.
