# 168-cell P2 coverage ledger, version 2 (M3 Stage 3 groundwork)

Research only, at baseline `45f2d557`. This is a **new versioned packet**. The [version 1 ledger](../v3-p2-cell-coverage-ledger/README.md) is hash-pinned in `scripts/research/frozen-research-manifest.json` and is not edited. Its `--check` now fails on its own runtime pins (`p2Corpus.js`, `p2Encoding.js` and `palaceDossiers.js` changed after `3f9f01a4`), and it predates the Mệnh waves.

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
node docs/knowledge/research/v3-p2-cell-coverage-ledger-v2/build-ledger.mjs --check
node docs/knowledge/research/v3-p2-cell-coverage-ledger-v2/validate-ledger.mjs
node --test docs/knowledge/research/v3-p2-cell-coverage-ledger-v2/validate-ledger.test.mjs
```

## Inputs

- **Runtime observation.** [`docs/planning/MENH_14_STAR_COVERAGE_2026-11.json`](../../../planning/MENH_14_STAR_COVERAGE_2026-11.json) is produced by `backend/scripts/menhCoverageAudit.mjs`, which runs the real loaders and `verifyP2Wave1`/`verifyP2Wave2`. It needs `npm ci`, so research CI consumes the committed output under its pin and content hash.
- **Version 1 ledger.** `SOURCE_LOCATED` and `DISPUTED` are copied from it; they are not re-derived.
- **Release artifacts.** `v3-release.v1.json` and `contextual-release.v1.json`.

## States (one primary state per cell; the highest reached)

`RELEASED` > `VERIFIED` > `COMPILED` > `AUTHORED` > `SOURCE_LIMITED` > `NO_UNIT`. The exact definitions are in the method file.

- `COMPILED` means the unit has an evaluation handle and is evaluable on any prepared engine-cast chart. For Ref001 units, a `BLOCKED_*` disposition does not count as compiled. Compiled is not applicable, verified or released.
- `VERIFIED` means gate closed (production authority), an allowlisted READY unit, and a premise-clean ENGINE_CAST positive and DOES_NOT_APPLY witness. It is the definition used by `m3DomainContractMetrics.mjs`.
- **Counted units:** Ref001 P2 packet units with a major-star `starId` (86), and the 313 M3 Mệnh wave units.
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

**Checkpoint binding of the observation.** `--check` pins the committed observation JSON, not the backend runtime. A later runtime change can make the observation stale without failing this packet. Regenerate the observation with `backend/scripts/menhCoverageAudit.mjs`, and the ledger as a new packet, whenever P2 runtime or wave registrations change.

## Results at this checkpoint

| State | Cells (of 168) |
| --- | ---: |
| `RELEASED` | 0 |
| `VERIFIED` | 6 (all Mệnh: Phá Quân, Vũ Khúc, Liêm Trinh, Thái Âm, Cự Môn, Thiên Tướng) |
| `COMPILED` | 20 |
| `AUTHORED` (and not compiled) | 0 |
| `SOURCE_LIMITED` | 1 (`tai_bach:that_sat`) |
| `NO_UNIT` | 141 |

The cells reached by each threshold:
- authored or better: **26**;
- verified: **6**;
- released: **0**.

The units:
- 399 counted (86 Ref001, 104 Wave 1, 209 Wave 2);
- 376 compiled;
- 17 verified;
- 0 released.

**Correction to the earlier 27/168 figure.** [CURRENT_STATUS §4](../../../planning/CURRENT_STATUS.md) derived 27 cells by assuming that the Mệnh waves covered all 14 `menh:*` cells. They cover 13. `menh:thien_dong` has **no** Ref001 or M3 unit; it has only 33 legacy migrated candidates. The correct count of cells with authored V3 units is **26**: 13 Mệnh cells and 13 non-Mệnh Ref001 cells.

## Limitations

- **Checkpoint-bound.** After merge this packet is frozen like the others. A later ledger is a new packet.
- **Mechanical mapping.** Units map by recorded `starId` and `palace`. A cell state is an any-unit aggregation; read it with `counts`.
- **No Ref001 verification.** Ref001 units have no engine-cast positive+negative oracle in the observation, so they never reach `VERIFIED` here. Ref001 self-consistency is not verification.
- **No simulation.** Simulated decision results appear only in the Mệnh audit and never set a state.
- **Copied, not adjudicated.** `SOURCE_LOCATED` and `DISPUTED` are copied from version 1.
