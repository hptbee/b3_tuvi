# 168-cell P2 coverage ledger, version 15

Version 15 is version 14 plus one pinned input, the Tài Bạch batch-3 packet (Phá Quân entry and its Tử Vi pair) (`docs/knowledge/research/v3-p2-tai-bach-units-3/tai-bach-units-3.json`, layer `P2_TAI_BACH`). Result: RELEASED 24, VERIFIED 0, COMPILED 9, AUTHORED 0, SOURCE_LIMITED 1, NO_UNIT 134. Version 14 is unchanged.

## Version 14 notes (inherited)

Snapshot after Tài Bạch batch 2: the four solo openings `P2:tu_vi:tai_bach:2`, `P2:thien_co:tai_bach:1`, `P2:thien_dong:tai_bach:1` and `P2:cu_mon:tai_bach:1` are RELEASED ([release record](../../../engineering/release-preparation/tai-bach-batch2-cohort/RELEASE_RECORD.md)). Version 14 is version 13 plus one pinned input, the batch-2 packet (`docs/knowledge/research/v3-p2-tai-bach-units-2/tai-bach-units-2.json`, layer `P2_TAI_BACH`). Result: RELEASED 23, VERIFIED 0, COMPILED 9, SOURCE_LIMITED 1, NO_UNIT 135. `menh:thien_dong` is COMPILED because the pinned artifact withholds 04a (rights-wording gate). Version 13 is unchanged.

## Version 13 notes (inherited)

Snapshot after `P2:thien_phu:tai_bach:1` (Thiên Phủ × Tài Bạch with Tử Vi, J2:643) was revised in `REVISIONS-9.json` (answering its recorded rejection) and approved by a fresh independent `claude-opus-editorial` review of the new digest ([release record](../../../engineering/release-preparation/tai-bach-wave1-thien-phu-revision/RELEASE_RECORD.md)). Same builder and inputs as version 12; only the pinned blobs differ. Version 12 is unchanged.

## Version 12 notes (inherited)

Snapshot after the first Tài Bạch batch: `P2:tu_vi:tai_bach:1` (Tử Vi × Tài Bạch with Thiên Phủ, J2:635) is RELEASED; `P2:thien_phu:tai_bach:1` (J2:643) was rejected by its editorial review and stays WITHHELD. Version 12 is version 11 plus one pinned input, the Tài Bạch batch-1 packet (`docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json`, layer `P2_TAI_BACH`). Result: RELEASED 17, VERIFIED 1 (`tai_bach:thien_phu`), COMPILED 11, SOURCE_LIMITED 1, NO_UNIT 138. Version 11 is unchanged; the text below describes the inherited method.

## Version 11 notes (inherited)

Snapshot after the release of `M3:menh:thien_dong:04a` (Thiên Đồng × Mệnh) and `P2:that_sat:thien_di:5` (Thất Sát × Thiên Di with Tử Vi). Both were rejected once on served-text defects, revised in `REVISIONS-7.json` and approved by fresh independent `claude-opus-editorial` sessions ([release record](../../../engineering/release-preparation/menh-p0-withheld/RELEASE_RECORD.md)). Version 10 is unchanged.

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
node docs/knowledge/research/v3-p2-cell-coverage-ledger-v13/build-ledger.mjs --check
node docs/knowledge/research/v3-p2-cell-coverage-ledger-v13/validate-ledger.mjs
node --test docs/knowledge/research/v3-p2-cell-coverage-ledger-v13/validate-ledger.test.mjs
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

Built 2026-11-05 on `main` `674313a2` plus the two recorded approvals. The release artifact pinned here has 30 released records and none withheld. Merging the change that carries this packet publishes the two units.

| State | Cells |
| --- | ---: |
| RELEASED | 16 (adds Thiên Đồng at Mệnh and Thất Sát at Thiên Di) |
| VERIFIED | 0 |
| COMPILED | 11 |
| AUTHORED only | 0 |
| SOURCE_LIMITED | 1 |
| NO_UNIT | 140 |

429 units are counted, 406 compiled, 22 mechanically verified and 30 released. Mệnh is 9/14 stars released. All counting semantics reuse the unchanged version 10 builder.

**Known lag of the per-unit fields (disclosed, not corrected here).** A cell's RELEASED state comes only from the pinned release artifact. The per-unit `verified` and `disposition` fields come from the pinned Mệnh observation and frozen packets, which predate the effective successor of `thien_dong:04a` (`wave2-unit-successors.v1.json`, READY and witness-verified). So `04a` shows as released with `verified: false` and `ENCODABLE_PENDING_RESEARCH`, and `that_sat:thien_di:5` as released with `verified: false` (Ref001 units are never VERIFIED here). Regenerating the Mệnh observation is a separate research step.

Source authentication and rights remain UNRESOLVED.

**Correction recorded by version 2.** [CURRENT_STATUS §4](../../../planning/CURRENT_STATUS.md) derived 27 cells by assuming that the Mệnh waves covered all 14 `menh:*` cells. At baseline `45f2d557` they covered 13, so the count was 26. With wave 2e, `menh:thien_dong` has authored units and the count is 27.

## Limitations

- **Checkpoint-bound.** Frozen with this change; a later ledger is a new packet. Version 2's files are frozen at their `main` content in the same change (they were not in the manifest on `main`).
- **Mechanical mapping.** Units map by recorded `starId` and `palace`. A cell state is an any-unit aggregation; read it with `counts`.
- **No Ref001 verification.** Ref001 units have no engine-cast positive+negative oracle in the observation, so they never reach `VERIFIED` here. Ref001 self-consistency is not verification.
- **No simulation.** Simulated decision results appear only in the Mệnh audit and never set a state.
- **Copied, not adjudicated.** `SOURCE_LOCATED` and `DISPUTED` are copied from version 1.
