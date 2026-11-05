# 168-cell P2 coverage ledger, version 10

Snapshot after the reconciled release of the five Wave 2f Tử Vi / Thiên Phủ × Mệnh units ([release record](../../../engineering/M3_MENH_TU_VI_THIEN_PHU_RELEASE.md)). Their five second-round AI editorial approvals are recorded in the canonical ledger after the first-round history was reconciled from the host transcripts. This additive successor leaves [v9](../v3-p2-cell-coverage-ledger-v9/README.md) (five units VERIFIED, withheld) and [v8](../v3-p2-cell-coverage-ledger-v8/README.md) (unmerged WIP snapshot) unchanged. Counts: 14 RELEASED cells (Mệnh 8/14 stars), 0 VERIFIED-only, 13 COMPILED-only, 1 SOURCE_LIMITED, 140 NO_UNIT; 28 released records of 429 counted units.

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
node docs/knowledge/research/v3-p2-cell-coverage-ledger-v10/build-ledger.mjs --check
node docs/knowledge/research/v3-p2-cell-coverage-ledger-v10/validate-ledger.mjs
node --test docs/knowledge/research/v3-p2-cell-coverage-ledger-v10/validate-ledger.test.mjs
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

Built 2026-11-05 on `main` `6cbc5404` plus the five recorded approvals. The release artifact pinned here has 28 released records (23 earlier plus the five Wave 2f units) and 2 withheld. Merging the change that carries this packet publishes the five units.

| State | Cells |
| --- | ---: |
| RELEASED | 14 (adds Tử Vi and Thiên Phủ at Mệnh) |
| VERIFIED | 0 |
| COMPILED | 13 |
| AUTHORED only | 0 |
| SOURCE_LIMITED | 1 |
| NO_UNIT | 140 |

429 units are counted, 406 compiled, 22 mechanically verified and 28 released. The five Wave 2f units are counted from their own pinned packet as M3_W2F; their RELEASED state comes only from the pinned release artifact, and their engine witnesses do not constitute independent natal-placement certification. All other counting semantics reuse the unchanged version 9 builder. Source authentication and rights remain unresolved. No simulated approval sets a state here.

`menh:thien_dong` is `COMPILED`: 25 units, all compiled, none verified (no unit is allowlisted READY; see the wave 2e README). Its 33 legacy candidates are still reported apart.

**Correction recorded by version 2.** [CURRENT_STATUS §4](../../../planning/CURRENT_STATUS.md) derived 27 cells by assuming that the Mệnh waves covered all 14 `menh:*` cells. At baseline `45f2d557` they covered 13, so the count was 26. With wave 2e, `menh:thien_dong` has authored units and the count is 27.

## Limitations

- **Checkpoint-bound.** Frozen with this change; a later ledger is a new packet. Version 2's files are frozen at their `main` content in the same change (they were not in the manifest on `main`).
- **Mechanical mapping.** Units map by recorded `starId` and `palace`. A cell state is an any-unit aggregation; read it with `counts`.
- **No Ref001 verification.** Ref001 units have no engine-cast positive+negative oracle in the observation, so they never reach `VERIFIED` here. Ref001 self-consistency is not verification.
- **No simulation.** Simulated decision results appear only in the Mệnh audit and never set a state.
- **Copied, not adjudicated.** `SOURCE_LOCATED` and `DISPUTED` are copied from version 1.
