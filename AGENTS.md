# AGENTS.md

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

Release follows [Release governance V2](docs/tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`). Publication is automatic once a record passes AI editorial verification (registered AI reviewer: default Claude Opus, Fable on escalation; digest-bound) and regression validation. A delegated reviewer registration never names a human as its author. Never fabricate a human reviewer, approval or authorization record. Never claim that a source is authenticated or that rights are cleared.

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

**Product DoD:** a matching real chart opens the right star/function-palace, and only an actually released digest-bound contextual reading appears; nonmatching and uncertain cases are handled correctly. The public V3 count is measured from the current canonical release artifact (35/43 at the 2026-11-06 `3ce47e80` baseline; 16/19 at the 2026-11-02 `9ed2a761` baseline); private preview, candidate review, simulation, or passed tests alone do not meet DoD. Do not create another governance/architecture/documentation-only sprint while this vertical slice remains blocked, unless it resolves a proven release defect.

## Active priority — Docker and deployment DEFERRED (Owner directive 2026-11-02)

**Docker, container-image packaging, staging/deployment and related DevOps are DEFERRED until the Owner explicitly reactivates them.** They are not prerequisites to V3 research, editorial review, source-grounded release-artifact work, backend API development, local UI integration or PR merge. Do not proactively change `deploy/*.Dockerfile`, `.dockerignore`, image `COPY` lists, CI image-scope logic, deployment scripts, infrastructure or add Docker/image-build tests. Do not run Docker builds, deploy/staging verification or packaging-only QA in current V3 sprints.

**Preserve existing files and checks.** Do not delete, weaken or disable an existing security/privacy test, publication gate or Docker packaging test merely to get a green suite. For a packaging-only check that is blocked by the deferred environment, explicitly report `NOT_RUN — Docker DEFERRED` and continue with relevant local unit/HTTP/integration/component checks. If an existing test runs and fails, report the real failure; do not claim PASS. Keep local V3 runtime loading, source/digest integrity, public/private isolation, backend/frontend tests and release validators active.

**No false deployment claim:** a local `RELEASED` artifact and HTTP/React PASS prove local product behavior, **not** that an image or production deployment contains the new release. If deployment packaging might omit required files, record this as a future deployment blocker, not an instruction to restart Docker work. Only revisit Docker on explicit Owner request.

**Delivery order:** Codex handles merged-main QA/security and actual P3/P4 product integration; Claude handles source/editorial P1/P2 releases, targeted domain blockers and user-visible coverage. Do not open governance, infrastructure or documentation-only programs. Always fetch latest `main`; as of the recorded 2026-11-06 baseline `3ce47e80`, public V3 is 35/43 candidates (20/168 star-palace cells, 11/14 major stars at Mệnh). Treat these as dated numbers, never permanent assertions.

## Active data-first interpretation sequence (Owner directive 2026-11-04)

**This is the latest scheduling directive** and supersedes older instructions above assigning Codex an immediate P3/P4 integration sprint. It does not relax any source/AI editorial/release, chart, privacy, calendar, domain-decision or immutable-evidence gate.

1. **Claude:** Continue 14 major stars at Mệnh, genuine review/history reconciliation for the six existing withheld V3 candidates, and exact source/domain decisions needed for releases.
2. **Codex:** In nonoverlapping worktrees, extend major-star P2 across the other 11 functional palaces, beginning with prepared Thái Âm × Phụ Mẫu :5 and Cự Môn × Điền Trạch :3. Treat vô chính diệu, individual main stars, and valid two-main-star same-palace patterns as distinct source/condition cases. A same-entry source-stated cohost clause is P2; an invented combined verdict is not.
3. **Codex (separate supporting-star stream):** Verify placement and identity, complete/review the 12 existing general supporting-star records (currently 0/12 released), then expand source-supported general knowledge and only genuinely sourced palace-specific conditions. Do not generate a 79 × 12 matrix or equate the number of placement rules with verified meanings.
4. **Foundational blockers:** Resolve D-1/D-6 brightness, D-3 Tứ Hóa and selected school/identity/source ambiguities only when directly needed; no global profile adoption from an AI proposal or engineering merge.
5. **LATER ONLY:** Cross-palace tam phương tứ chính / hội / giáp / xung interpretation, full supporting/main-star interactions, 63 formation definitions as public meanings, M5/P3, M6 synthesis and temporal prose. Keep existing private computation and tests intact. Later P3 pilots must have reliable selected members and source/review authority; all 168 cells need not be RELEASED to begin one narrow supported pilot.

Track independent counts: major-star × functional-palace released cells (20/168 at the 2026-11-06 baseline; 12/168 at 2026-11-04), main-star host-pattern coverage, supporting-star placement, general supporting-star knowledge (0/12 release), supporting-star conditional-palace cases, genuine verified/released units, and eligible-chart delivery. The current V3 artifact has 35/43 released (2026-11-06). Do not infer a project-wide completion percentage.

Read [MASTER_ROADMAP.md](docs/planning/MASTER_ROADMAP.md) for executable phase order and [CURRENT_STATUS.md](docs/planning/CURRENT_STATUS.md) for dated evidence. M0/M1, Docker/deployment and hosted CI remain deferred. This directive does not authorize changing an already reviewed content digest, frozen file, release ledger, reviewer record or owner decision outside its legitimate workflow.

## Current work allocation — TWO parallel supporting-star Codex agents (Owner instruction 2026-11-04; PRs #373–#377 merged)

**This is the latest work-allocation note**, replacing older immediate Codex P2 assignments but not cancelling the non-Mệnh P2 backlog. Preserve all release, source, school-profile and immutable-evidence constraints.

- **Codex 1 — five-star cohort:** Thiên Hình, Thiên Diêu/Riêu, Đào Hoa, Hồng Loan and Thiên Hỷ. PR **#374 merged** source-identity/placement tests (no formula changes); PR **#377 merged five PRIVATE authored source-scoped drafts**. Hình, Diêu and Hỷ have bounded original-text meaning cores; Đào/Hồng remain **SOURCE_LIMITED** (shared heading/uncertain independent attribution). No canonical supporting registration, registered editorial approval or public meaning resulted. **Next:** obtain/verify missing source and identity scope, then prepare the smallest legitimate additive registration/review pathway; do not redo #374/#377, automatically register all five, or invent missing meanings.
- **Codex 2 — disjoint supporting cohort:** Keep star IDs/source ownership separate from Codex 1. PR #371 preserves unresolved missing-star/Khôi–Việt/Thiên Quý/Không variants; PR #372 prepared one **private Khôi–Việt PAIR proposal** (`BLOCKED_PAIR_CONTRACT`, not two canonical stars). PR **#376 merged** actual **registered Văn Xương/Văn Khúc** canonical editorial intake and current-digest checks: 12 existing supporting records, zero released, no eligible review yet. **Next:** advance source-ready supporting-star registered editorial handoffs and/or resolve one bounded pair-source/identity issue without fabricated approvals or profile adoption.
- **Claude:** 14 main stars at Mệnh and six existing V3 WITHHELD successors. No automatic release or impersonated eligible editorial review.
- **Non-Mệnh P2 still queued:** PR **#373 has canonically REGISTERED `P2:that_sat:thien_di:5` WITHHELD**, with exact-digest Claude review handoff. The other prepared `that_sat:thien_di:2`, `thai_am:phu_mau:5`, `cu_mon:dien_trach:3` remain **unregistered proposals**. Do not call all four unregistered or treat #373 as released. Delegate their subsequent editorial/registration only when agent ownership is free.
- **Concurrency:** isolated branches/worktrees; reconcile `backend/scripts/runTests.mjs`, V3/star registries, releases, source indexes and AI/reviewer ledgers serially. No edits to frozen evidence/hash-pinned phase plan. P3/M5/M6 new prose, temporal interpretations, M0/M1, hosted CI and Docker/deployment remain deferred.

**Observed on `main` `3ce47e80` (2026-11-06):** V3 **35 RELEASED / 43 candidates**, **eight WITHHELD**; 20/168 distinct public major-star×palace cells; Mệnh 11/14 stars; general major stars 1/14 RELEASED; supporting-star registry 39 WITHHELD, 0 released. D-8a is adopted (#391). The work-allocation bullets above predate #381–#406: their "next" items have since been delivered or superseded, see [CURRENT_STATUS](docs/planning/CURRENT_STATUS.md).

**Earlier observation, `main` `f961e5fd` (2026-11-04):** V3 **23 RELEASED / 30 candidates**, **seven WITHHELD**; 12/168 distinct public major-star×palace cells; Mệnh 6/14 stars; general major stars 1/14 RELEASED; supporting stars 0/12 RELEASED. Five private new-star proposals and the private Khôi–Việt pair proposal are **not** added to the canonical 12 supporting-star records. Recompute metrics from current artifacts after future merges.
