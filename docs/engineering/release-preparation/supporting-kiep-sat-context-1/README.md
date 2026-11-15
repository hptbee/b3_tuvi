# Two source-bound supporting Kiếp Sát canonical candidates (non-shared prep)

Wave P1-1 preparation for `P2:kiep_sat:menh:1` and `P2:kiep_sat:tat_ach:1` from Tân Biên §3.53.
Neither source consistency nor engineering verification grants editorial approval,
source authentication, rights clearance or publication.

## Exact source scope

- Source: Tân Biên §3.53, PDF page 46 of 277 (`pdfSha256`: `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`), lines 3–4 (`- Tọa thủ cung Mệnh hay cung Tật Ách, có đặc tính như Địa Kiếp, thường\ngọi là Địa Kiếp thứ hai.`), with full §3.53 (lines 1–4) retained as context.
- **P0 PDF replay (`capture-source.py`): `NOT_RUN`.** The pinned local Tân Biên PDF binary is absent from disk and local `pypdf` is `6.20.0` vs pinned `6.10.0`. The already-pinned frozen legacy artifact `docs/engineering/release-preparation/supporting-y-kiep-1/evidence/kiep-sat.txt` (bound by `acquisition.json`, 249 bytes, SHA-256 `024db155662a7dc099e0ee4f4b90c91628c43bfa0690243f43db42f4c92daa40`) was preserved untouched and copied verbatim into `docs/knowledge/research/v3-p2-supporting-kiep-sat/evidence/t1-section-3.53.txt`.
- **"Địa Kiếp thứ hai" is comparison-only:** never aliases `kiep_sat` to `dia_kiep`, never imports `dia_kiep` readings or brightness, and keeps line 2 general meaning in the general star knowledge unit.
- Editorial objects are copied verbatim from `contextual-wave-2/candidates.authored.json` (`ce6d8c98...` for Mệnh, `8899cd7d...` for Tật Ách).

## Shared-file boundary

Per the Wave P1-1 isolation plan, shared V3 release files (`v3Content.js`, `v3Inputs.js`, `v3Policy.js`, `v3Execution.js`, `v3-release.v1.json`, `ai-release-ledger.json`, `v3CommittedRelease.mjs`) are **not** modified on this branch. `verify.mjs` validates all 168 baseline records from `1ad9754b`, derives both Kiếp Sát candidate records locally in memory, verifies `WITHHELD / AI_NO_DECISION`, and binds `handoff.json`. `@coordinator` will wire the shared V3 release files sequentially after P0-C lands.

## Verification

```sh
node docs/engineering/release-preparation/supporting-kiep-sat-context-1/verify.mjs --write
node docs/engineering/release-preparation/supporting-kiep-sat-context-1/verify.mjs
```
