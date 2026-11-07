# Chinh tinh campaign tracker

Hand-maintained status board for the 14 chinh tinh x 12 palace campaign. Cell facts live in the generated [COVERAGE_MATRIX](COVERAGE_MATRIX.md); this file holds ownership and workflow state only. It adopts, releases and decides nothing. Rules: `D:\tb\CAMPAIGN_BRIEF.md` (integration branch `feature/chinhtinh`; PR base is always `feature/chinhtinh`; the Lead merges).

Regenerate the matrix: `node scripts/planning/build-chinhtinh-coverage.mjs` (`--check` fails when stale). Update this tracker whenever a PR opens, merges or a wave changes state.

## Integration

| Item | Value |
|---|---|
| Integration branch | `feature/chinhtinh` |
| Integration SHA at tracker seed | `1fe65288c1f053e16f7d72cdc18b8aaa13e65c6b` (created from main `1fe65288`) |
| Matrix built from | artifact `v3-release.v1.json` at the seed SHA; ledger snapshot `v3-p2-cell-coverage-ledger-v15` |
| Open PRs on `feature/chinhtinh` at seed | none yet except the one carrying this tracker |

## Agents, branches and waves

| Wave | Scope | Agent / owner | Branch | PR | Status | Integration SHA when merged | Blockers |
|---|---|---|---|---|---|---|---|
| 0 | Runtime authority (accepted-base pin, D-8 witnesses so the 45th released unit, `M3:menh:thien_co:03a`, can serve) | Wave 0 agent | `chinhtinh/domain-prerequisites` | UNKNOWN (not yet opened when seeded) | in progress | n/a | Pin move needs reviewed witnesses; do not adopt decisions |
| 1 | Menh palace (14 stars; per the matrix 11 have a released reading, Thai Duong has none, Thien Dong and That Sat are withheld only, Thien Co is released but not yet served) | Menh agent | `chinhtinh/menh` | UNKNOWN | in progress | n/a | Unadopted owner decisions (D-1/D-6, D-3, D-5 S3, CO-1, EX-1) keep gated units UNRESOLVED/WITHHELD; `M3:menh:thien_dong:04a` rights-wording gate; Pha Quan Menh withheld units |
| 1 | Tai Bach palace | Tai Bach agent | `chinhtinh/tai-bach` | UNKNOWN | in progress | n/a | `tai_bach:that_sat` SOURCE_LIMITED (no unit beyond located source); reuse `D:\tb\out2` (H, J, G) and `v3-p2-tai-bach-decisions` |
| 1 | Other 10 palaces: phu_mau, phuc_duc, dien_trach, quan_loc, no_boc, thien_di, tat_ach, tu_tuc, phu_the, huynh_de (research) | Palace research agents | UNKNOWN (branch names not recorded at seed) | UNKNOWN | in progress | n/a | Quan Loc batch-1 units (7) withheld `AI_NO_DECISION`, see matrix |
| 2 | Coverage and tracker | Tracker agent | `chinhtinh/coverage-tracker` | this PR | open for review | n/a | none |

`UNKNOWN` means not recorded at seed, not "none". Fill from `gh pr list --base feature/chinhtinh --state all` and the agent hand-offs.

## Open blockers (documented)

| Blocker | Affects | Where documented |
|---|---|---|
| `V3_DOMAIN_AUTHORITY_BASE` (`b2fe16ff`) predates D-8 S1/S2 (#430); the D-8 declared unit is released but not served | `menh:thien_co` 03a | `docs/planning/CURRENT_STATUS.md` |
| D-1/D-6 brightness, D-3 Tu Hoa, D-5 S3 VCD borrowing, empty-palace (空亡), CO-1, EX-1, source variants not adopted | gated units stay UNRESOLVED/WITHHELD | `CAMPAIGN_BRIEF.md`, `docs/planning/M3_DECISION_CONTRACTS_INDEX.md` |
| Rights-wording gate on public `sourceDisclosureVi` | `M3:menh:thien_dong:04a` and matrix-listed withheld units | `docs/planning/CURRENT_STATUS.md` |
| Only one cell has no located source | `tai_bach:that_sat` | matrix; frozen research states 167/168 |

## Checks run for this tracker

Recorded in the PR description; this file does not claim hosted CI, Docker, deployment or browser E2E.
