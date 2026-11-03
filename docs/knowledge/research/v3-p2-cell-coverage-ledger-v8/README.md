# 168-cell P2 coverage ledger, version 8

Research only, at baseline `e55e0d5b` plus the Vũ Khúc, Cự Môn, Thiên Tướng, Liêm Trinh, Thái Âm, Tử Vi and Thiên Phủ × Mệnh releases. This is a **new versioned packet** with the version 7 builder and test, changed only by the packet path, the fifth pinned input (the wave 2f units) and the tests that name the two new released cells. [Version 7](../v3-p2-cell-coverage-ledger-v7/README.md), [version 6](../v3-p2-cell-coverage-ledger-v6/README.md), [version 5](../v3-p2-cell-coverage-ledger-v5/README.md), [version 4](../v3-p2-cell-coverage-ledger-v4/README.md), [version 3](../v3-p2-cell-coverage-ledger-v3/README.md) and [version 2](../v3-p2-cell-coverage-ledger-v2/README.md) are left as committed: research CI treats a packet on `main` as immutable, so they are not regenerated in place. The live-hash release-artifact pins of versions 2 and 3 are stale (the artifact changed with each V3 release); versions 4 and 5 pin their inputs by Git blob and remain valid as snapshots. The [version 1 ledger](../v3-p2-cell-coverage-ledger/README.md) stays the frozen source of `SOURCE_LOCATED` and `DISPUTED`.

- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`, `meaningAuthored: false`.
- No meaning is written or inferred. No runtime, release artifact, reviewer registry, owner decision or frozen packet is changed.
- **168 tracked cells is not 168 readings.**

## Files

| File | Role |
| --- | --- |
| [method.authored.json](method.authored.json) | State vocabulary, counting rules and input paths |
| [build-ledger.mjs](build-ledger.mjs) | Deterministic generator. `--check` rebuilds from the pinned Git blobs and fails on a missing or altered pinned input, one not committed together with the pins, or a stale generated file. It needs no `npm ci` (it needs `git` and full history). |
| [input-pins.generated.json](input-pins.generated.json) | Git blob id and LF SHA-256 of every input |
| [cell-ledger.generated.json](cell-ledger.generated.json) | One entry per cell in canonical order (palace order × catalog star order), with its counted units |
| [summary.generated.json](summary.generated.json) | Counts per state, cumulative counts, unit totals and per palace |
| [validate-ledger.mjs](validate-ledger.mjs) | Validator: pins, regeneration, identity, vocabulary, per-cell count and state consistency, observation content hash |
| [validate-ledger.test.mjs](validate-ledger.test.mjs) | node:test. Positive: independent recomputation. Negative: tampered state, count, vocabulary, release authority, input and observation. |

Reproduce from the repository root:

```sh
node docs/knowledge/research/v3-p2-cell-coverage-ledger-v8/build-ledger.mjs --check
node docs/knowledge/research/v3-p2-cell-coverage-ledger-v8/validate-ledger.mjs
node --test docs/knowledge/research/v3-p2-cell-coverage-ledger-v8/validate-ledger.test.mjs
```

## Inputs

- **Runtime observation.** [`docs/planning/MENH_14_STAR_COVERAGE_2026-11.json`](../../../planning/MENH_14_STAR_COVERAGE_2026-11.json) is produced by `backend/scripts/menhCoverageAudit.mjs`, which runs the real loaders and `verifyP2Wave1`/`verifyP2Wave2`. It needs `npm ci`, so research CI consumes the committed output under its pin and content hash.
- **Version 1 ledger.** `SOURCE_LOCATED` and `DISPUTED` are copied from it; they are not re-derived.
- **Release artifacts.** `v3-release.v1.json` and `contextual-release.v1.json`.
- **Wave 2f packet.** `wave2f-units.json`, for the five Tử Vi / Thiên Phủ × Mệnh successor units.

**Point-in-time pins.** Each input pin records the Git blob id of the input as committed with this packet, as well as its LF SHA-256. The validator and tests read the inputs from those Git objects, never from the live files. They require that each blob hashes to its pin, and that the commit reachable from `HEAD` that wrote these pins (it stores them and none of its parents does) stores that exact blob at the recorded path. A merge that only brings the pins next to a later input does not count. A later release that changes the live `v3-release.v1.json` therefore leaves this snapshot valid. A pin cannot name an older, later, reverted or never-committed version of an input. Commit the inputs with (or before) the pins; `--check` fails until both are committed. The check needs the full Git history (CI checks out with `fetch-depth: 0`); in a shallow or partial clone it fails closed. The star catalog and palace order are still read from the live backend modules, so a change to either would make this packet report a stale file. Versions 2 and 3 pin only the live file's hash, so their own `--check` reports a changed input once a later release changes the artifact; research CI does not re-run them because they are unchanged on `main`. They are frozen and are not changed. Versions 4 and 5 use the same Git blob pins.

## States (one primary state per cell; the highest reached)

`RELEASED` > `VERIFIED` > `COMPILED` > `AUTHORED` > `SOURCE_LIMITED` > `NO_UNIT`. The exact definitions are in the method file.

- `COMPILED` means the unit has an evaluation handle and is evaluable on any prepared engine-cast chart. For Ref001 units, a `BLOCKED_*` disposition does not count as compiled. Compiled is not applicable, verified or released.
- `VERIFIED` means gate closed (production authority), an allowlisted READY unit, and a premise-clean ENGINE_CAST positive and DOES_NOT_APPLY witness. It is the definition used by `m3DomainContractMetrics.mjs`.
- **Counted units:** Ref001 P2 packet units with a major-star `starId` (86), the M3 Mệnh wave units (313 in waves 1 to 2d; 338 with wave 2e) and the five wave 2f Tử Vi / Thiên Phủ × Mệnh units (from their own pinned packet).
- **Not counted:** legacy migrated contextual candidates (`CSI-*` evaluation context, 203 major-star rows in 24 cells). They are listed per cell as `legacyMigratedCandidates` and never change a state.

**Mapping to the MASTER_ROADMAP M3 vocabulary.** The roadmap names seven states: `SOURCE_LOCATED / UNIT_AUTHORED / EXECUTABLE / VERIFIED / RELEASED / DISPUTED / UNRESOLVED`.

| Roadmap state | Where it appears in this ledger |
| --- | --- |
| `SOURCE_LOCATED` | the `sourceLocated` field. `SOURCE_LIMITED` is the no-unit, not-located case. |
| `UNIT_AUTHORED` | `AUTHORED` or better |
| `EXECUTABLE` | `COMPILED`: a handle, and for Ref001 an `EXECUTABLE*` disposition. Units with unresolved operands count. |
| `VERIFIED` | `VERIFIED` |
| `RELEASED` | `RELEASED` |
| `DISPUTED` | the `disputed` field, copied from version 1 |
| `UNRESOLVED` | not a separate axis here. Per-unit open items are the unit `disposition` (encodeStatus or corpus disposition); blocker groups per unit are in the Mệnh observation. |

**Checkpoint binding of the observation.** `--check` pins the committed observation JSON, not the backend runtime. A later runtime change can make the observation stale without failing this packet. Regenerate the observation with `backend/scripts/menhCoverageAudit.mjs`, and the ledger as a new packet (as this one), whenever P2 runtime or wave registrations change.

## Results at this checkpoint

Built 2026-11-02 on the Tử Vi / Thiên Phủ × Mệnh release branch (stacked on PR #361). The release artifact pinned here has 28 released records: the 23 of version 7 plus `M3:menh:tu_vi:09`, `M3:menh:tu_vi:19b`, `M3:menh:thien_phu:05`, `M3:menh:thien_phu:06a` and `M3:menh:thien_phu:06b`. Version 7 read 12 released cells and 23 released units. Inputs and generated files are committed with the pins; `--check` fails until then.

**What changed against version 7.** One new pinned input, `wave2fUnits` ([wave2f-units.json](../v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json)). The five wave 2f successor units are not in the Mệnh runtime observation, so the builder counts them from their own packet, as layer `M3_W2F`: `compiled` = `encodeStatus` READY; `verified` = READY with an ENGINE_CAST POSITIVE and an ENGINE_CAST NEGATIVE witness in the packet (the packet's own witness verification reports 51 witnesses, 0 failures). `menh:tu_vi` is then 6 authored, 2 released; `menh:thien_phu` is 24 authored, 3 released. Both cells are `RELEASED`.

| State | Cells (of 168) |
| --- | ---: |
| `RELEASED` | 14: Mệnh (Tử Vi, Thiên Phủ, Vũ Khúc, Liêm Trinh, Thái Âm, Cự Môn, Thiên Tướng, Phá Quân) and six non-Mệnh cells (`phuc_duc:liem_trinh`, `phuc_duc:tham_lang`, `quan_loc:thien_tuong`, `no_boc:thien_luong`, `thien_di:vu_khuc`, `phu_the:pha_quan`) |
| `VERIFIED` | 0 |
| `COMPILED` | 13 |
| `AUTHORED` (and not compiled) | 0 |
| `SOURCE_LIMITED` | 1 (`tai_bach:that_sat`) |
| `NO_UNIT` | 140 |

The cells reached by each threshold:
- authored or better: **27** (all 14 Mệnh cells and 13 non-Mệnh Ref001 cells);
- verified or better: **14** (all 14 released);
- released: **14**.

The units:
- 429 counted (86 Ref001, 104 Wave 1, 234 Wave 2 including 25 wave 2e, 5 wave 2f);
- 406 compiled;
- 22 verified (17 in the Mệnh observation, 5 wave 2f);
- 28 released.

`menh:thien_dong` is `COMPILED`: 25 units, all compiled, none verified (no unit is allowlisted READY; see the wave 2e README). Its 33 legacy candidates are still reported apart.

**Correction recorded by version 2.** [CURRENT_STATUS §4](../../../planning/CURRENT_STATUS.md) derived 27 cells by assuming that the Mệnh waves covered all 14 `menh:*` cells. At baseline `45f2d557` they covered 13, so the count was 26. With wave 2e, `menh:thien_dong` has authored units and the count is 27.

## Limitations

- **Checkpoint-bound.** Frozen with this change; a later ledger is a new packet. Version 2's files are frozen at their `main` content in the same change (they were not in the manifest on `main`).
- **Mechanical mapping.** Units map by recorded `starId` and `palace`. A cell state is an any-unit aggregation; read it with `counts`.
- **No Ref001 verification.** Ref001 units have no engine-cast positive+negative oracle in the observation, so they never reach `VERIFIED` here. Ref001 self-consistency is not verification.
- **No simulation.** Simulated decision results appear only in the Mệnh audit and never set a state.
- **Copied, not adjudicated.** `SOURCE_LOCATED` and `DISPUTED` are copied from version 1.
