# MDC-P2BR/1 adoption handoff (adopted in #606; runtime base move in a separate PR)

- **Prepared:** 2026-11-15 by Claude Code (claude-opus-5-5), Workstream C / Agent 7, on branch `domain/mdc-p2br1-activation` from `main` `e267b36a`.
- **Status (2026-11-15):** **adopted and merged (#606, merge `d539bf6e1f1c0464b448273265ad5457e93b8864`).** The owner instruction is OD-D1D6-P2-02 (Option B, one-off), https://github.com/hptbee/b3_tuvi/pull/606#issuecomment-6893396379. The separate base-move PR (`domain/authority-v2-base-p2br`) sets `V3_DOMAIN_AUTHORITY_V2_BASE` to that merge, which makes `MDC-P2BR/1#P2-BR`, `#P2-BR-DN` and `#P2-D6-LABELS` active at runtime (section 10). Nothing is released by either PR: no released unit cites P2-BR. `D6_LABELS_ACTIVE` stays `false`.
- **Draft record:** [`P2-BR.adoption.v2.proposed.json`](P2-BR.adoption.v2.proposed.json) (schema `b3.owner-adoption-proposal/1`, status `PROPOSED_NOT_ADOPTED`). It holds the templates and contains no owner statement.

## 1. Why the owner decision alone does not activate anything

[OD-D1D6-P2-01](OD-D1D6-P2-01.decision.md) and [OD-D1D6-P2-01a](OD-D1D6-P2-01a.clarification.md) decide the **rule** (Q1–Q4). Their last paragraph says the rule may be prepared and implemented. It must not be activated until a valid record and trusted-base pin exist. The record says "decided. Not activated." So it is a decision on the rule. It is **not** a recorded instruction to adopt in the form the runtime requires. For that reason this branch leaves adoption as a draft (task rule 3).

The procedure has three structural requirements. Each was checked against the code:

1. **The v1 lane cannot take a new record.** The v1 runtime base `V3_DOMAIN_AUTHORITY_BASE=57eee207` predates the retained invalid pin edge `4bff42f0`, and `4bff42f0` is an ancestor of main. Any later v1 base therefore fails the v1 history check (FORWARD_OPTIONS; `domainAuthorityHistoryRegression`). New adoptions must go through AUTHORITY_V2.
2. **AUTHORITY_V2 does not cover MDC-P2BR/1.** The genesis (`v2/AUTHORITY_V2.genesis.json`, pinned `a5509d0b…`) lists only MDC-D1-D6/1, MDC-D3/1 (L-10) and MDC-P2SETS/1. A v2 record for MDC-P2BR/1 would be refused with `V2_CONTRACT_OUT_OF_SCOPE` (`authorityV2.js`). The genesis cannot be edited: any edit, deletion or re-add of it is fatal for the whole lane (`authority-v2-adapter.mjs` `immutableHistory`). OD-AUTH-HIST-1 authorized the lane for those three contracts only.
3. **An owner record needs exact owner evidence.** A `b3.owner-adoption/1` record needs `ownerStatement` to be one of two things. The first is a GitHub PR, issue, issue comment or review URL. The second is an owner-written text of exactly `ADOPT P2-DFR-BR/1 at <commit>: <statements>.` (`authority.js` `statementOk`). The chat decision is neither.

## 2. Requirement status

| Requirement | Status | Evidence |
|---|---|---|
| Owner decision on the rule | **Satisfied** | OD-D1D6-P2-01 (sha256 `0e989d98…`), OD-D1D6-P2-01a (`46df46ec…`), both bound in the spec `p2-brightness-decisions.v1.json` |
| Contract and spec pinned and on main | **Satisfied** | `contracts.js` pins doc `8a791d88…` and spec `b4c68771…`. The bytes are the same at `8149500f` (#602 merge), the candidate `reviewedCommit` |
| Q1f: at least two independent AI reviews of the W2 table, the fold, the source cross-check and the tests | **Satisfied as research evidence, with limits** | `q1f-reviews/Q1F-review-A.json` (`c51f9454…`) and `-B.json` (`75640eda…`), both `approved` at research head `ab131e4b`. Limits: both are subagents of one parent session (`8790cfec…`); model identity is self-reported; they were checked against a text transcription, not page images; they reviewed the research package, **not** the #602 implementation (strict 閑 code), and #602's final state was not test-run |
| W2 profile approval available at runtime | **Satisfied** | The palace hook reads `d1Profiles` from the capability. The active v2 D-1 record (`M3-D1-D6.ai-delegated.v2.json`, pin `4f0383b9…`) carries `w2-iztro-juan2` v1 / `INF-W2-FOLD-01` in the combined capability (since #600). If that record closes, every P2 leaf is `PROFILE_NOT_APPROVED` |
| AUTHORITY_V2 scope covering MDC-P2BR/1 | **Missing (owner)**. Mechanism prepared here | See section 3 |
| Owner decision on the scope-extension mechanism itself (an authority-model change; FORWARD_OPTIONS requires a decision to name it) | **Missing (owner)** | Proposed in section 3; the owner chooses reusable, one-off for MDC-P2BR/1, or another solution |
| Exact owner ADOPT evidence | **Missing (owner)** | See section 4 |
| v2 record and its pin in `adoptionPins.v2.json` | **Missing**. Template ready | Coordinator-owned pin file; not edited here |
| Record and pin on the trusted base; `V3_DOMAIN_AUTHORITY_V2_BASE` moved | **Missing**. Separate reviewed change after owner merge | Not changed here (pins are never moved by this branch) |
| Tests and independent code review (lean gate) | **Not run** | Owner-directed development mode |
| Authored P2 units, AI editorial verification, release | **Not started for these cells** | No released unit exists for any of the 27 cells; one cell has a WITHHELD unit |

## 3. What this branch prepares (inactive; the mechanism is PROPOSED)

The scope-extension mechanism below is a **proposed** authority-model change, not settled policy. The owner has not decided it. [FORWARD_OPTIONS](../../engineering/major-remaining/authority-history/FORWARD_OPTIONS.md) requires a real decision to name the applicable contracts and any intended authority-model change, so the owner instruction in section 4 has to cover the mechanism explicitly.

- `authorityV2.js`: **add-only scope extensions.**
  - `V2_SCOPE_EXTENSIONS` is a code-pinned list of `{path, sha256}`. It is **empty**.
  - `parseV2ScopeExtension` checks each extension: schema `b3.domain-authority-v2-scope-extension/1`, a link to the genesis sha, an owner-instruction permalink that must end in `#issuecomment-N` or `#pullrequestreview-N` (a bare `/pull/N` fails), text fields with no `<` or `>` (so an unfilled template placeholder never parses), and contracts that are new only. An extension never widens or re-declares a scope.
  - `effectiveV2Scope` accepts an extension only when it is valid at head, on the trusted base and in history. An inactive extension adds no scope and is never a lane-wide problem, so the D-1 Mệnh lane keeps working.
  - With the list empty, the scope and the report are unchanged.
- `scripts/trust/authority-v2-adapter.mjs`: `scopeExtensionHistoryProblems`. It requires one immutable introduction after the genesis, with the pinned bytes on the base.
- `v3Inputs.js`:
  - `V3_V2_SCOPE_EXTENSIONS` (empty) mirrors the list for `servedUnder` citations.
  - A v2 **owner** record now yields its keys from `statementsAdopted`. Before this, only a delegated record's `scope.decisionKeys` was read, so a palace unit could never cite an owner v2 record. No owner v2 record exists today.
- `backend/test/domainAuthorityV2ScopeExtension.test.mjs` is registered in `runTests.mjs` and `TEST_FIXTURES.md`. **It was written, not run.**

## 4. The single owner action (recommended: Option B, one-off)

Post one comment on the draft PR of this branch. The texts below are **suggestions drafted by an agent**, not owner words. The owner may change either one, pick a different mechanism, or refuse. Each covers two things: the authority-model change and the adoption. The reusable mechanism stays **PROPOSED**. The recommended path is the narrow **Option B**, and the prepared files in section 5 implement exactly that.

**Option B (recommended): one-off for MDC-P2BR/1 only.**

> OD-D1D6-P2-02: As a one-off authority-model change to the lane set up under OD-AUTH-HIST-1, limited to this contract and not a reusable policy, I authorize the single scope extension AUTHORITY_V2.scope-001 proposed in PR #606, adding contract MDC-P2BR/1 (decisions P2-BR, P2-BR-DN, P2-D6-LABELS) to the AUTHORITY_V2 scope, and ADOPT P2-DFR-BR/1 at 8149500f627a770724f3b94cca95ebc894fce41d: S1, S2, S3. Any further scope extension needs a new decision.

Under Option B the adoption PR should also note in the runtime documentation that the extension is one-off. A later extension then needs a fresh decision on the mechanism, not only on the contract.

**Option A (alternative): reusable mechanism.**

> OD-D1D6-P2-02: I approve the add-only AUTHORITY_V2 scope-extension mechanism proposed in PR #606 (code-pinned extension files that may only add contracts, each needing its own owner instruction) as an authority-model change to the lane set up under OD-AUTH-HIST-1. Under it, I add contract MDC-P2BR/1 (decisions P2-BR, P2-BR-DN, P2-D6-LABELS) to the AUTHORITY_V2 scope, and ADOPT P2-DFR-BR/1 at 8149500f627a770724f3b94cca95ebc894fce41d: S1, S2, S3.

The staged extension's `purpose` text says "one-off". If the owner picks Option A, that text must be edited before the script runs.

S3 (D-6 labels) may be left out. S2 requires S1. The prepared record and script implement S1, S2, S3 exactly; any other choice needs the staged record edited and re-reviewed first. Adopting S3 only activates the backend key. The frontend flag `D6_LABELS_ACTIVE` is a separate, labels-only change, and it never affects interpretation eligibility.

## 5. Prepared files and the adoption PR (after the owner comment; not #606)

**Staged files.** Both are exact; only the owner fields are placeholders:
- `docs/planning/adoption/pending/P2-BR/AUTHORITY_V2.scope-001.staged.json`. This is the one-off extension. Its owner-instruction `url` and `verbatim` are `<...>` placeholders, and `parseV2ScopeExtension` refuses it as is.
- `docs/planning/adoption/pending/P2-BR/P2-BR.adoption.v2.staged.json`. This is the owner record for `P2-DFR-BR/1` at `8149500f`, S1, S2, S3. Its `ownerStatement.url` and `adoptedAt` are placeholders, and `adoptionRecordProblems` refuses it as is (`ADOPTION_MALFORMED`). `adoptedAt` must be the comment's real creation time, so it cannot be pre-filled honestly.

The staged files sit outside every path the runtime reads, so they change nothing.

**Script.** Run it only after the real comment exists. It was **not run** with any URL:

```
node scripts/trust/finish-p2br-adoption.mjs --url <comment permalink> --verbatim-file <file with the exact comment text> --adopted-at <ISO-8601 UTC> [--dry-run]
```

1. **It refuses bad input.** It refuses unless the URL is an `#issuecomment-N` or `#pullrequestreview-N` permalink on hptbee/b3_tuvi. The text must contain no `<` or `>`, must name `MDC-P2BR/1`, and must contain the exact line `ADOPT P2-DFR-BR/1 at 8149500f627a770724f3b94cca95ebc894fce41d: S1, S2, S3.` The time must not be in the future.
2. **It fills only the placeholders** and validates both files in memory with the production validators. Any remaining `<` is refused.
3. **It writes the files.** It creates `docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json` and `docs/planning/adoption/v2/P2-BR.adoption.v2.json`, and never overwrites. It appends the record's LF sha256 to `adoptionPins.v2.json`. It writes the extension's `{path, sha256}` into `V2_SCOPE_EXTENSIONS` (`authorityV2.js`) and `V3_V2_SCOPE_EXTENSIONS` (`v3Inputs.js`), and only while both lists are exactly empty.
4. **It prints the later base-move diff.** It does not edit `v3Runtime.js`.

**The adoption PR, a new PR made from the script output:**
- Inspect the real comment against the verbatim text.
- Update `p2PalaceBrightness.test.mjs` (its "nothing is adopted" assertion flips) and `domainAuthorityV2ScopeExtension.test.mjs` (the repository now has one pinned extension).
- Add positive and negative synthetic-history tests. Before acceptance, the old base must still refuse the head-only extension, record and pin.
- Run the focused authority tests, get an independent review, and have the owner merge.

## 5a. Later, separate PR: AUTHORITY_V2 trusted-base move (never part of #606 or the adoption PR)

This PR can be opened only after the adoption PR is merged into main.
- Set `V3_DOMAIN_AUTHORITY_V2_BASE` in `backend/src/knowledge/v3Release/v3Runtime.js` to the full SHA of the main merge commit that carries the extension, the record and both pins.
- Update its comment, the runtime documentation, and the wiring and records tests that pin `8bb26890`.
- Verify that the genesis and the existing v2 records are byte-identical at the new base, and that the D-1 Mệnh lane still activates.

Only after this PR does the runtime see `MDC-P2BR/1`. Even then, adoption releases **0 cells**. Each P2 unit still needs authoring (`READY_PENDING_DECISION`, `blockers: ["MDC-P2BR/1#P2-BR"]`, plus `P2-BR-DN` for the Thái Dương cells), AI editorial verification, regression and release.

## 6. Cell lists (27 BLOCKED_D1 cells; source: `docs/knowledge/research/d1-d6-brightness-decision/p2-impact.json`, sha256 `13ed8cd6…`)

Classes are under `W2_FOLD` (D1-B, J2's own table): **19 / 7 / 1**. Under the decided rule `W2_FOLD_P2` (strict 閑, with Q3 day/night) the split is **21 / 5 / 1**. Q3 moves `no_boc:thai_duong` and `tai_bach:thai_duong` to class 1, but they are decided only at 子/午 hours. Locators are lines in `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (file sha256 `b824c61e…`).

The following cases stay fail-closed under S1/S2. A `BR-CONTEST` seat whose candidate grades disagree is `CONTESTED`, including 天梁申 (no FX-1 exception). Every leaf at a 閑 seat is `UNRESOLVED`. A grade word with no seat in the star's row is `NO_REFERENT`. A W2 gap is `UNKNOWN_CELL`. A Thái Dương leaf at an hour other than 子/午 is `DN_BOUNDARY_OPEN`. A Thái Dương leaf in any other palace is `DN_GRADE_OPEN`.

### Class 1: source-level eligible under D-1 only (19)

"All seats decided" means the best clause is determinate at every real seat. Where it says no, some seats stay fail-closed (BR-CONTEST, 閑 or UNKNOWN_CELL). Those cells are still eligible, but only for the decided seats.

| # | Cell | J2 locator | Line sha256 (12) | Best clause(s) | All seats decided (W2_FOLD / W2_FOLD_P2) | Units |
|--:|---|---|---|---|---|---|
| 1 | `dien_trach:tham_lang` | `derived-juan2.txt:775` | `e676d0836423` | J2:775#2 | no / no | none |
| 2 | `dien_trach:cu_mon` | `derived-juan2.txt:776` | `9922c3cc9d19` | J2:776#1 | yes / yes | none |
| 3 | `quan_loc:thai_am` | `derived-juan2.txt:746` | `dfe1a6df1fa7` | J2:746#2 | yes / yes | P2:thai_am:quan_loc:1 (withheld) |
| 4 | `quan_loc:thien_co` | `derived-juan2.txt:739` | `a6a9db731e2c` | J2:739#1, J2:739#2 | yes / no | none |
| 5 | `no_boc:thai_am` | `derived-juan2.txt:720` | `551281568e7f` | J2:720#2 | yes / yes | none |
| 6 | `no_boc:thien_co` | `derived-juan2.txt:714` | `ec0d012a8e84` | J2:714#1 | yes / no | none |
| 7 | `no_boc:pha_quan` | `derived-juan2.txt:726` | `91b0da6da348` | J2:726#1 | no / no | none |
| 8 | `thien_di:thai_am` | `derived-juan2.txt:695` | `a25e17bc05df` | J2:695#2 | yes / yes | none |
| 9 | `thien_di:pha_quan` | `derived-juan2.txt:701` | `ee0a3453298a` | J2:701#1 | no / no | none |
| 10 | `tat_ach:thai_am` | `derived-juan2.txt:672` | `b5537eac10ee` | J2:672#2 | yes / yes | none |
| 11 | `tat_ach:thien_co` | `derived-juan2.txt:666` | `652b66d891ed` | J2:666#1 | no / no | none |
| 12 | `tai_bach:thai_am` | `derived-juan2.txt:644` | `d1d3f300a604` | J2:644#2 | yes / yes | none |
| 13 | `tai_bach:tham_lang` | `derived-juan2.txt:645` | `2e7891227a58` | J2:645#1 | no / no | none |
| 14 | `tai_bach:thien_luong` | `derived-juan2.txt:649` | `5f12d80fbee3` | J2:649#1 | no / no | none |
| 15 | `tu_tuc:tham_lang` | `derived-juan2.txt:616` | `144c60470508` | J2:616#1 | no / no | none |
| 16 | `huynh_de:tham_lang` | `derived-juan2.txt:562` | `5636d2492ed6` | J2:562#1 | no / no | none |
| 17 | `huynh_de:cu_mon` | `derived-juan2.txt:563` | `2458a3aac957` | J2:563#1 | yes / yes | none |
| 18 | `huynh_de:thien_co` | `derived-juan2.txt:555` | `dd687988d1f0` | J2:555#1 | yes / no | none |
| 19 | `huynh_de:thien_luong` | `derived-juan2.txt:565` | `505ab6429209` | J2:565#1 | no / no | none |

Under the strict 閑 rule, 7 of these 19 are decided at every seat: `dien_trach:cu_mon`, `quan_loc:thai_am`, `no_boc:thai_am`, `thien_di:thai_am`, `tat_ach:thai_am`, `tai_bach:thai_am`, `huynh_de:cu_mon`. Six of the 11 polarity reversals against Tân Biên sit on the 太陰 Dần seat. That seat is an edition split pending a Ming image read (DR-H06, HWF-05). Its kin, health and fortune readings must be disclosed as attributed and never stated as certain.

### Class 2: D-1 plus another ruling (7)

| # | Cell | J2 locator | Line sha256 (12) | Class under W2_FOLD_P2 | What is still needed |
|--:|---|---|---|--:|---|
| 1 | `dien_trach:thai_am` | `derived-juan2.txt:774` | `ecf638bb298b` | 2 | J2:774#1: a pair-scope ruling (host opening vs 同 pair clauses) plus a BR-CONTEST preference. Or J2:774#2: D-3 化忌 (加忌) plus the 羊陀火鈴空劫 rider; the 加…及… reading is not ruled |
| 2 | `quan_loc:tham_lang` | `derived-juan2.txt:747` | `3bd9d4511293` | 2 | J2:747#1: 遇火鈴 geometry plus BR-CONTEST. Or J2:747#2: pair scope plus the 閑 overlay (seats held) |
| 3 | `quan_loc:cu_mon` | `derived-juan2.txt:748` | `1dd3b0248747` | 2 | J2:748#1: the 武職/文人 occupation split is not chart-computable; pair scope |
| 4 | `no_boc:thai_duong` | `derived-juan2.txt:715` | `fc3938f75f3d` | **1** | DN-COMBINED. Q3 decides it via S2 at 子/午 only; the other hours are `DN_BOUNDARY_OPEN` |
| 5 | `no_boc:tham_lang` | `derived-juan2.txt:721` | `2af117988a7a` | 2 | J2:721#1: pair scope plus the 閑 overlay |
| 6 | `no_boc:cu_mon` | `derived-juan2.txt:722` | `21d23dcec69f` | 2 | J2:722#1: pair scope |
| 7 | `tai_bach:thai_duong` | `derived-juan2.txt:637` | `9c8e9124c604` | **1** | DN-COMBINED. Q3 decides it via S2 at 子/午 only |

### Class 3: source too ambiguous (1)

| # | Cell | J2 locator | Line sha256 (12) | What is needed |
|--:|---|---|---|---|
| 1 | `phu_mau:cu_mon` | `derived-juan2.txt:830` | `c5cc62746028` | J2:830#1 巨門陷地: `NO_REFERENT`. W2 grades no 巨門 seat 陷. The clause stays UNRESOLVED unless there is a new Q-BR-01 part B ruling. Q2 forbids the Ming verse referent. Its kin reading must stay unweakened and never be stated as certain |

## 7. What this branch does not do

It does not adopt, activate or release anything. It does not append to `adoptionPins.v2.json`, move `V3_DOMAIN_AUTHORITY_*`, edit the genesis or flip `D6_LABELS_ACTIVE`. It does not review its own content, authenticate a source or clear rights.

## 8. Compile path for P2 brightness leaves (checked 2026-11-15 against `main` `e267b36a`; no code change)

**Question.** Does `validate.js` (~line 147) reject every P2 palace unit that has a brightness leaf? It requires `node.schoolRef` with `schoolId === binding.school.schoolId` and a registered profile, else `INVALID_SCHOOL_PROFILE`. The P2 encoder (`p2Encoding.js` ~line 189) emits `binding: { school: null, schoolBindingStatus: 'UNSPECIFIED_IN_PACKET' }`.

**Finding: no. The gap is not real for P2 placement units.**

- **P2 units never reach `validate.js`.** They have schema `b3.interpretation-v3/3`. `p2Preparation.prepareV3P2Unit` validates them only with `p2Encoding.validateP2EncodedUnit`, which applies the generated /3 schema (`p2UnitValidator.generated.js`) and checks equality with an independent recompilation.
- **`validate.js` is the /2 entry only.** `validateInterpretationUnitV2` returns `SCHEMA_VIOLATION` for any `schemaVersion` other than `b3.interpretation-v3/2` before any school check (`REVIEWED_SCHEMA_VERSION`). Its only production caller is `applicability.prepareV3Unit`, which serves the reviewed /2 contextual units (`applicabilityReport.js`).
- **The /3 contract requires a null school.** It requires `binding.school` to be `{"type":"null"}` and `schoolBindingStatus` to be `UNSPECIFIED_IN_PACKET`. A /3 brightness leaf requires `target`, `star` and `grades`. `schoolRef` is allowed but optional.
- **The Mệnh D-1 precedent is the same path.** The M3 Mệnh units are /3 placements compiled by the same encoder, with `school: null` and no `schoolRef`. Examples are the wave 1a/2b/2c packets, which hold hundreds of brightness leaves, and `M3:menh:thai_am:06b`. They are decided at runtime by the `MDC-D1-D6/1#D1` leaf hook, which reads the W2 approval (`d1Profiles`) from the capability, not from the unit.
- **Existing P2 packets already compile this way.** Released P2 packets with brightness leaves include `v3-p2-phu-the-units*`, `v3-p2-phuc-duc-units*`, `v3-p2-dien-trach-units*`, `v3-p2-tai-bach-units*` and `v3-p2-quan-loc-units*`. Without an active hook those leaves evaluate through the default semantic evaluator.
- **The palace path does the same.** Once `MDC-P2BR/1#P2-BR` is active, the palace hook (`createD1Hook({palace})` in `domainContractBatch.p2Intrinsic`) answers a J2-bound unit's brightness leaves from the capability's W2 approval. A non-J2 unit gets `PROFILE_NOT_BOUND`.

**Why the suggested fix is not applied.** The suggestion was to set `binding.school` and `node.schoolRef` in the P2 encoder. That would break the /3 contract: `school` must be null, so every such unit would fail `SCHEMA_VIOLATION`. It would also give a unit a school binding that is decided only in the authority capability. Nothing is changed in `validate.js` or `p2Encoding.js`.

**Condition for candidate PRs #611, #612 and G2.** The finding holds when those units are authored as /3 `STAR_PLACEMENT` packets compiled by `compileP2Placement`. A unit authored as a reviewed /2 unit for `validate.js` would need a real registered `schoolRef`, and that is a different path. A static invariant test was added, written but not run: `backend/test/p2BrightnessCompilePath.test.mjs`.

## 9. Adoption performed on #606 and the remaining base move

**Run.** `scripts/trust/finish-p2br-adoption.mjs` ran after `origin/main` `56856968` was merged into this branch. Its inputs were the URL above, the verbatim comment text (LF, unaltered), `--adopted-at 2026-11-15T11:06:37Z` and `--decision-id OD-D1D6-P2-02`. A `--dry-run` came first, then the real run.

| Item | Value |
|---|---|
| Scope extension | `docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json`, LF sha256 `e3ad08e9b49a68fe6432a1108be774237202e77474f4f1ab28cc12c8c3589089`. One-off purpose text (Option B). Code-pinned in `V2_SCOPE_EXTENSIONS` and `V3_V2_SCOPE_EXTENSIONS` |
| Owner record | `docs/planning/adoption/v2/P2-BR.adoption.v2.json`, LF sha256 `9311d01e01c1bb05c9c1fa511863680bf9596c469feccdd1f42af7a9e8ee43da`. Appended as the 4th entry of `adoptionPins.v2.json`. `ADOPT P2-DFR-BR/1` at `8149500f`, S1, S2, S3; `ownerStatement` is `github-issue-comment` |

**Static integrity checks (no test suite run):**
- The extension's verbatim text equals the comment body byte for byte.
- Both code pin lists are equal, and the extension sha matches its bytes.
- The record pin is present.
- At the current runtime base `8bb26890`, the v2 lane has **no lane-wide problem** and the same 12 decisions as before (D-1, DN-COMBINED, L-10, the nine P2SETS keys).
- MDC-P2BR/1 is refused there: `V2_CONTRACT_OUT_OF_SCOPE`, `ADOPTION_NOT_ON_TRUSTED_BASE`, …. The extension is inactive there: `V2_SCOPE_EXTENSION_NOT_ON_TRUSTED_BASE`.
- `node backend/scripts/buildV3Release.mjs --check` exits 0 with **156 RELEASED / 12 WITHHELD of 168**. `v3-release.v1.json` is unchanged against `origin/main`.

The unrun tests that pinned "nothing adopted" were updated: `p2PalaceBrightness`, `domainAuthorityV2`, `domainAuthorityV2Records` and `domainAuthorityV2ScopeExtension`.

**Separate later PR (after the owner merges #606; never part of #606).** Let `<M>` be the full 40-hex SHA of the main merge commit of #606:

```diff
--- a/backend/src/knowledge/v3Release/v3Runtime.js
+++ b/backend/src/knowledge/v3Release/v3Runtime.js
-// origin/main commit that contains the v2 records: merge 8bb26890 (#530) is the earliest main-line owner merge carrying the genesis, the
-// v2 records and adoptionPins.v2.json, byte-identical to every file the v2 lane reads on main today. null would close the lane (v1 only).
+// origin/main commit that contains the v2 records: merge <M> (#606) carries the genesis, the v2 records, the one-off scope extension
+// AUTHORITY_V2.scope-001 (OD-D1D6-P2-02) and adoptionPins.v2.json. null would close the lane (v1 only).
 // No environment variable, flag, option or request input sets or overrides it.
-export const V3_DOMAIN_AUTHORITY_V2_BASE='8bb26890320da7fd7cf233428b1127339a704995';
+export const V3_DOMAIN_AUTHORITY_V2_BASE='<M>';
```

That PR must also:
- update `docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md` ("Runtime wiring") and the tests that pin `8bb26890`: `p2PalaceBrightness`, `domainAuthorityV2Wiring` and any other test that matches the literal;
- check at `<M>` that the genesis and the three existing v2 records are byte-identical, that the scope extension has one immutable introduction after the genesis, and that the pins are append-only;
- confirm the combined capability then carries the 12 existing decisions plus `MDC-P2BR/1#P2-BR`, `#P2-BR-DN` and `#P2-D6-LABELS`, with the W2 approval still supplied by the v2 D-1 record;
- run the focused authority tests and get an independent review.

**Even after the base move, 0 cells are released.** The P2 units for the 19/21 eligible cells still need authoring, AI editorial verification, regression and release. The frontend D-6 flag is a separate labels-only change.

## 10. Base move (separate PR `domain/authority-v2-base-p2br`)

- **The pin.** `V3_DOMAIN_AUTHORITY_V2_BASE` is set to `d539bf6e1f1c0464b448273265ad5457e93b8864`, the merge of #606. The first v2 base stays documented: `8bb26890`, #530.
- **What changes.** The unrun tests that pin the literal, or the 12-decision list, now expect the 15 v2 decisions at the new base. The tests keep two controls: the first parent of `d539bf6e` still activates only the earlier 12, and the first parent of `8bb26890` is still refused.
- **Build-time mirror is weaker.** `V3_V2_SCOPE_EXTENSIONS` in `v3Inputs.js` is used only by the release builder for `servedUnder` citations. It reads the working tree and checks the pinned bytes, schema, lane, genesis link and add-only contract ids. It does **not** check the trusted base, history, the owner-instruction URL or placeholders. A citation it accepts grants nothing: serving still requires the runtime capability, which applies the full `effectiveV2Scope` / `scopeExtensionHistoryProblems` checks at the accepted base. The two lists must stay equal, and a test asserts this.
- **Labels.** `D6_LABELS_ACTIVE` in the frontend stays `false`. Turning it on is a separate decision, even though the backend key `MDC-P2BR/1#P2-D6-LABELS` is active.
- **Cells.** 0 new cells are served or released. The P2 units for the eligible cells still need authoring with `blockers: ["MDC-P2BR/1#P2-BR"]`, AI editorial verification, regression and release.
