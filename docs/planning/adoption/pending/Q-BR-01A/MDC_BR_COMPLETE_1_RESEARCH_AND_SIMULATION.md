# MDC-BR-COMPLETE-1 — Research & Read-Only `["M","V"]` Simulation

- **Status:** `INERT` | **Publication:** `WITHHELD` | **Editorial Release:** `WITHHELD`
- **Source Authentication:** `UNRESOLVED` | **Rights:** `UNRESOLVED` | **Expert Verified:** `false`
- **Claimed Released Delta:** `0` | **Scoring:** `NONE` | **Netting:** `false` | **Winner:** `null`

> **Stale-memo notice:** `OD-QBR01A-01` narrowed Kleene masking (`isMaskedExclusionQbr01a` / `p2PendingLeafReasons`) is **ALREADY LIVE** in [`domainContractBatch.js:88-96`](../../../../../backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js#L88-L96). Existing `DECISION_MEMO.md` is stale and was intentionally left untouched.

## Scope & Open Brightness Sub-Issues

1. **`["M","V"]` Decoding Gap:** `sourceBrightness.js:291-304` only decodes length-1 letters or length-4 `["V","Đ","B","H"]`. `d1Brightness.js:166` invokes `decodeWave1Letters` directly for non-P2/non-Thai-Duong leaves, blocking **5 live M3 units** (`that_sat:03a/03b`, `thai_duong:06a`, `tham_lang:15a/15b`) + **1 research-only unit** (`thien_dong:13b`).
2. **`閑` Overlay Seats:** **15** total (**12** `DOCUMENTED` + **3** `UNRESOLVED`). Note `that_sat@Thìn(5)` and `tham_lang@Thìn(5)` stay `OVERLAY_PENDING_QBR01A`.
3. **Q3 Day/Night Hours:** **2/12** decided (`Tý`, `Ngọ`), **10/12** open.
4. **`LI_LIYI` (`利` + `利益`):** **13** cells across `w2-iztro-juan2.v1.json`.
5. **`BR-CONTEST`:** **8** cells (`thien_luong@9`, `thai_am@10..12`, `tham_lang@2,5,8,11`).

## Simulation Summary (48 Star×Branch Cells & 2160 Real `ENGINE_CAST` Charts)

- **Baseline `decodeWave1Letters(["M","V"])`:** **48/48** `UNRESOLVED` (`UNSUPPORTED_LEAF_ENCODING`).
- **Hypothetical `["M","V"]` (preserving disputed/overlay cells):** `MATCH=23`, `NO_MATCH=21`, `OVERLAY_PENDING_QBR01A=4`, `CONTESTED=0`, `UNKNOWN=0`.

| Star | Cohort Present | Hypo MATCH | Hypo NO_MATCH | OVERLAY_PENDING | CONTESTED | UNKNOWN |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `that_sat` | 177 | 121 | 24 | 32 | 0 | 0 |
| `thai_duong` | 175 | 74 | 101 | 0 | 0 | 0 |
| `tham_lang` | 159 | 61 | 68 | 30 | 0 | 0 |
| `thien_dong` | 165 | 54 | 111 | 0 | 0 | 0 |

Full JSON simulation data: [`mdc-br-complete-1-simulation.v1.json`](./mdc-br-complete-1-simulation.v1.json).
