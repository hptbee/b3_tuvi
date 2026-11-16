# Tử Tức Cự Môn + Thiên Cơ: new unit `P2:cu_mon:tu_tuc:2` (research packet)

**Scope.** Research only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`), author side.
- It records no human, expert or owner decision, and no review.
- Nothing here is registered, withheld, withdrawn or released.
- The released `P2:cu_mon:tu_tuc:1` and its packet [`../v3-p2-tu-tuc-units`](../v3-p2-tu-tuc-units/README.md) are not edited.

**Baseline.** `origin/main` `1120e1f4`.

## Why a new unit

`P2:cu_mon:tu_tuc:1` renders J2:617 天機同一人. It omits the limb that follows, 有吉星同二人加空劫全無, and it was encoded READY with `blockers: []`:
- `../v3-p2-tu-tuc-units/tu-tuc-units.json` around line 3478;
- `units.src.mjs:61-62`.

On a chart with a 吉星 member in Tử Tức it therefore serves 一人 where the same entry gives 二人. The witness `ji_core_without_ta_phu` shows this: the `:1` tree gives APPLIES there (`validate-tu-tuc-cm2.mjs --casts`).

吉星 is now defined by MDC-P2SETS/1#P2-JI (`backend/src/knowledge/semantics/domainContracts/P2_DECISION_CONTRACT_SETS.md`, row S1, JI-B′). No same-ID source successor is allowed for a released record (`palaceSourceSuccessorProblem`), so the fix is a new id.

## Encoding (J2:617 巨門入廟二入，先難後易，太陽同居一二子易養，加羊陀火鈴子少，天機同一人，有吉星同二人加空劫全無。)

| Part | Encoding | Result |
| --- | --- | --- |
| Pair, no core 吉星 and no wider-arm star in Tử Tức | condition `and(star_present cu_mon, same_palace [cu_mon, thien_co])` (Mão/Dậu) | 一人, APPLIES |
| Core member 左輔, 右弼, 文昌, 文曲, 天魁, 天鉞 or 天馬 in Tử Tức | exclusion `$.items[2]` (EX-1) | the 二人 limb governs: EXCLUDED. The ENTRY_LEVEL alternative is UNRESOLVED |
| Wider arm: 祿存 | exclusion `$.items[3]` (P2-JI wider arm and CO-1, J2:627) | UNRESOLVED |
| Wider arm: 紫微 / 天府 (J2:623 諸吉星) | none | Cannot occur: no third main star beside Cự Môn + Thiên Cơ (disclosed) |
| 加羊陀火鈴子少 / 加空劫全無 (P2-KONG: 空 = 地空; 空劫 disjunctive) | exclusion `$.items[0]` (EX-1, entry-level) | EXCLUDED; the adverse tail is shown at full strength |
| Any of the six only in the opposite palace | exclusion `$.items[1]` (P2-KIAN / B3-ADJ-v1-016) | UNRESOLVED |

- **Status.** `encodeStatus: READY_PENDING_DECISION`.
- **Blockers.** `MDC-P2SETS/1#P2-J2-604`, `#P2-JI`, `#P2-KIAN`, `#P2-KONG`. P2-J2-604 is added to the three keys in the brief because S8 governs the notice on every Tử Tức reading; see `PROPOSED_PATCHES.md`.
- **Not encoded.** No brightness, Hóa or 耗 leaf.
- **Disclosed, not evaluated:**
  - the grade-keyed opening 巨門入廟二入，先難後易;
  - Hóa Lộc / Quyền / Khoa, which stay under D-3;
  - the two tam hợp palaces.
- **Scope ambiguity.** 有吉星同二人 may belong to the 天機同 pair (encoded) or to the whole Cự Môn entry (the ENTRY_LEVEL alternative, a competing count, never netted). The text discloses both readings.

**Not authored.** The 二人 limb is not a served unit of its own: its scope is ambiguous, and the CO-1 count clauses J2:623-626 compete with it. It is the exclusion of the 一人 reading, attributed in the text.

## Line labels (fixed)

The batch-1 packet cites J2:621/625 for 左輔/祿存, an off-by-two error. Checked against `../juan2-palace/foundational-family-packet/derived-juan2.txt` (LF sha256 `b824c61e…`):

| Line | Entry |
| --- | --- |
| J2:621 | 七殺 |
| J2:622 | 破軍 |
| J2:623 | 左輔 |
| J2:624 | 右弼 |
| J2:625 | 文昌 |
| J2:626 | 文曲 |
| J2:627 | 祿存 |
| J2:628 | 羊陀 |
| J2:629 | 火星 |
| J2:630 | 鈴星 |
| J2:631 | 魁鉞 |
| J2:632 | 鬥君 |

`build-units.mjs` re-checks every cited line against `LINE_CHECKS` and fails on a mismatch.

## Editorial draft

[`../../../engineering/release-preparation/tu-tuc-cm2-cohort/candidates.authored.json`](../../../engineering/release-preparation/tu-tuc-cm2-cohort/candidates.authored.json) (builder `build-candidates.mjs` beside it), cohort /2:
- **servedUnder.** It cites the four keys and the AUTHORITY_V2 record `P2-SETS.ai-delegated.v2.json`.
- **Sources.** Every claim maps to the J2 lines it rests on: 601, 604, 607, 617, 623-630, plus the decision record and the convention registries. Each field cites only its own sources.
- **Notices.** The J2:601 notice (OD-H5-SCOPE-01) and the J2:604 notice (S8, generic form, no luminary arm) are copied verbatim from `sectionScopeNotices.js`.
  - J2-604 is a source line of this new definition, so the OD-REL-HD-01 `addedSourceRefs` path is not needed.
- **House rules.**
  - The 二人 limb and the 全無 tail are rendered with their attribution and scope disclosure.
  - The caution says it is not a certain prediction about children or the ability to have children.
  - The text has no Han characters, and no rights or status wording.
  - It quotes no unreleased peer clause: the Thiên Cơ entry is referred to without quoting it.

## Shape check (in memory; no shared file edited)

`tools/dry-run.mjs` applies the proposed registration (`PROPOSED_PATCHES.md` patches 1-2) to module source text in memory through ESM load hooks. It then runs the real code, with this result:

| Step | Result |
| --- | --- |
| `compileP2Placement` | valid; pendingDecisions are the four keys |
| `derivePreparedPalaceCohort(readRaw, 'tu-tuc-cm2-cohort')` | one record; anchors `ALL_OF [thien_co]`; servedUnder accepted; contentDigest `216eaa74…` |
| `loadP2Palaces` / `loadPublishedP2Palaces` | 105 units, including `:2`; the published dispute closure passes |

## Witnesses

`tools/search-witnesses.mjs --write` produced 9 engine casts (`castLocalChart`, COMPUTED calendars).

| Role | Result |
| --- | --- |
| positive | APPLIES |
| tail_excluded | EXCLUDED |
| kong_kiep_excluded | EXCLUDED |
| ji_core_two_children | EXCLUDED |
| ji_core_without_ta_phu | EXCLUDED (the `:1` tree APPLIES here) |
| opposite_only | UNRESOLVED |
| ji_wider_loc_ton | UNRESOLVED |
| wrong_host | DOES_NOT_APPLY |
| other_seat | DOES_NOT_APPLY |

`registeredToday` is UNRESOLVED for every role, because the unit is pending a decision.

## Release precondition

Release requires an **owner-authorized withdrawal of `P2:cu_mon:tu_tuc:1`**. Governance has no withdraw or re-register path, so this needs an explicit owner instruction and a reviewed change. It also requires a fresh independent editorial review of the new digest. Neither is done or implied here. See `PROPOSED_PATCHES.md`.

## Files

| File | What it does |
| --- | --- |
| `units.src.mjs` | The unit and its witness roles. |
| `build-units.mjs` | Builds the packet. `--check` verifies; `--write` refuses to rewrite a frozen packet. |
| `tu-tuc-units-cm2.json` | The packet. |
| `witness-inputs.json` | The witness casts. |
| `tools/search-witnesses.mjs` | Searches for the witness casts. |
| `tools/dry-run.mjs`, `tools/in-memory-registration-hooks.mjs`, `tools/registration-patch.mjs` | The in-memory shape check. |
| `tools/freeze.mjs`, `FROZEN.sha256.json` | The add-only freeze. |
| `validate-tu-tuc-cm2.mjs` (+ `.test.mjs`) | The validator and its test file. The tests were not run here. |
| `PROPOSED_PATCHES.md` | The proposed coordinator patches. |
