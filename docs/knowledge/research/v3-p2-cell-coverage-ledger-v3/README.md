# 168-cell P2 coverage ledger, version 3

Research only, at baseline `77d17770` plus the wave 2e registration. This is a **new versioned packet** with the version 2 builder unchanged except for its packet path. [Version 2](../v3-p2-cell-coverage-ledger-v2/README.md) is left as committed: research CI treats a packet on `main` as immutable, so it is not regenerated in place. Its own input pins are stale (the Mệnh observation was regenerated for wave 2e, and the release artifact changed with the first V3 release). The [version 1 ledger](../v3-p2-cell-coverage-ledger/README.md) stays the frozen source of `SOURCE_LOCATED` and `DISPUTED`.

- `method: NONE`, `releaseAuthority: NONE`, `scope: RESEARCH_ONLY`, `meaningAuthored: false`.
- No meaning is written or inferred. No runtime, release artifact, reviewer registry, owner decision or frozen packet is changed.
- **168 tracked cells is not 168 readings.**

## Files

| File | Role |
| --- | --- |
| [method.authored.json](method.authored.json) | State vocabulary, counting rules and input paths |
| [build-ledger.mjs](build-ledger.mjs) | Deterministic generator. `--check` fails on a changed input or a stale generated file. It needs no `npm ci`. |
| [input-pins.generated.json](input-pins.generated.json) | LF SHA-256 of every input |
| [cell-ledger.generated.json](cell-ledger.generated.json) | One entry per cell in canonical order (palace order × catalog star order), with its counted units |
| [summary.generated.json](summary.generated.json) | Counts per state, cumulative counts, unit totals and per palace |
| [validate-ledger.mjs](validate-ledger.mjs) | Validator: pins, regeneration, identity, vocabulary, per-cell count and state consistency, observation content hash |
| [validate-ledger.test.mjs](validate-ledger.test.mjs) | node:test. Positive: independent recomputation. Negative: tampered state, count, vocabulary, release authority, input and observation. |

Reproduce from the repository root:

```sh
node docs/knowledge/research/v3-p2-cell-coverage-ledger-v3/build-ledger.mjs --check
node docs/knowledge/research/v3-p2-cell-coverage-ledger-v3/validate-ledger.mjs
node --test docs/knowledge/research/v3-p2-cell-coverage-ledger-v3/validate-ledger.test.mjs
```

## Inputs

- **Runtime observation.** [`docs/planning/MENH_14_STAR_COVERAGE_2026-11.json`](../../../planning/MENH_14_STAR_COVERAGE_2026-11.json) is produced by `backend/scripts/menhCoverageAudit.mjs`, which runs the real loaders and `verifyP2Wave1`/`verifyP2Wave2`. It needs `npm ci`, so research CI consumes the committed output under its pin and content hash.
- **Version 1 ledger.** `SOURCE_LOCATED` and `DISPUTED` are copied from it; they are not re-derived.
- **Release artifacts.** `v3-release.v1.json` and `contextual-release.v1.json`.

## States (one primary state per cell; the highest reached)

`RELEASED` > `VERIFIED` > `COMPILED` > `AUTHORED` > `SOURCE_LIMITED` > `NO_UNIT`. The exact definitions are in the method file.

- `COMPILED` means the unit has an evaluation handle and is evaluable on any prepared engine-cast chart. For Ref001 units, a `BLOCKED_*` disposition does not count as compiled. Compiled is not applicable, verified or released.
- `VERIFIED` means gate closed (production authority), an allowlisted READY unit, and a premise-clean ENGINE_CAST positive and DOES_NOT_APPLY witness. It is the definition used by `m3DomainContractMetrics.mjs`.
- **Counted units:** Ref001 P2 packet units with a major-star `starId` (86), and the M3 Mệnh wave units (313 in waves 1 to 2d; 338 with wave 2e).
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

Built 2026-11-01 after [wave 2e](../v3-m3-menh-wave2e-thien-dong-units/README.md) (Thiên Đồng × Mệnh) was registered, with the release artifact on `main` at `77d17770`. Version 2 (baseline `45f2d557`) read 0 released, 6 verified, 20 compiled, 141 NO_UNIT; 26 cells authored or better; 399 units.

| State | Cells (of 168) |
| --- | ---: |
| `RELEASED` | 1 (`thien_di:vu_khuc`: `P2:vu_khuc:thien_di:2` is released in `v3-release.v1.json`) |
| `VERIFIED` | 6 (all Mệnh: Phá Quân, Vũ Khúc, Liêm Trinh, Thái Âm, Cự Môn, Thiên Tướng) |
| `COMPILED` | 20 (now including `menh:thien_dong`; `thien_di:vu_khuc` moved to RELEASED) |
| `AUTHORED` (and not compiled) | 0 |
| `SOURCE_LIMITED` | 1 (`tai_bach:that_sat`) |
| `NO_UNIT` | 140 |

The cells reached by each threshold:
- authored or better: **27** (all 14 Mệnh cells and 13 non-Mệnh Ref001 cells);
- verified: **7** counting the released cell (6 VERIFIED);
- released: **1**.

The units:
- 424 counted (86 Ref001, 104 Wave 1, 234 Wave 2 including 25 wave 2e);
- 401 compiled;
- 17 verified;
- 1 released.

`menh:thien_dong` is `COMPILED`: 25 units, all compiled, none verified (no unit is allowlisted READY; see the wave 2e README). Its 33 legacy candidates are still reported apart.

**Correction recorded by version 2.** [CURRENT_STATUS §4](../../../planning/CURRENT_STATUS.md) derived 27 cells by assuming that the Mệnh waves covered all 14 `menh:*` cells. At baseline `45f2d557` they covered 13, so the count was 26. With wave 2e, `menh:thien_dong` has authored units and the count is 27.

## Limitations

- **Checkpoint-bound.** Frozen with this change; a later ledger is a new packet. Version 2's files are frozen at their `main` content in the same change (they were not in the manifest on `main`).
- **Mechanical mapping.** Units map by recorded `starId` and `palace`. A cell state is an any-unit aggregation; read it with `counts`.
- **No Ref001 verification.** Ref001 units have no engine-cast positive+negative oracle in the observation, so they never reach `VERIFIED` here. Ref001 self-consistency is not verification.
- **No simulation.** Simulated decision results appear only in the Mệnh audit and never set a state.
- **Copied, not adjudicated.** `SOURCE_LOCATED` and `DISPUTED` are copied from version 1.
