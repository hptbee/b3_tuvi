# Research integration — final assessment

## Maturity after this packet

| Measure | Value | Change |
| --- | --- | --- |
| Persisted records | 185 | unchanged (no record cloned) |
| Contextual star–palace cells | **165/168** | unchanged |
| Locator-only cells | 3 (Sát/Tài, Sát/Điền, Tham/Tật) | unchanged |
| Dispositions | **20 open / 0 resolved** | 6 gain observations (5 narrowing, 1 dependent-witness) |
| Approved internal claims | 14, all withheld, `expertVerified: false` | unchanged; 6 research-only variant notes; 1 low-priority re-review note |
| Eligible Source Review candidates | **0** | unchanged |
| Independently authored comparisons | unchanged | 0 new |
| Physical witnesses of the Quanshu held | W1 copy (1 copy reached by two digital routes) + W2 digital recension | identity reconciled; 0 new copies |

## Evidence actually gained

- **Verified this run:**
  - custody of 内閣文庫 子060-0001 (catalogue read directly);
  - 33/33 NAJ regions re-acquired with identical hashes, plus 1 new region (R34);
  - Batch 6 leaf hashes reproduced (5 leaves);
  - V1/T1 file identity;
  - the V2 ⊂ V1 sampled dependency;
  - structural placement constraints proven for the standard rule.
- **Observed (AI):**
  - the archive.org route is the same digitization;
  - a second blind reading with folio continuity;
  - new AI transcriptions of passages not read by Batch 6;
  - the 退官 tail (R34).
- **Not gained:** human glyph authentication; an independent authored commentary; a printed Hàm Số; any readable Thiên Lương text; a resolved disposition.

## Remaining source-authentication limitations

- Every W1 glyph reading is AI-only. 太/大, 胥, 使/便, 酉/巳 (crop), 〻/〻〻, 星魁/嘉, 官/宮 and 繈/襁 need a human paleographic reading.
- W1 is one copy of one recension. Its relation to the 金陵益軒唐謙 and 文光堂 lines is unknown.
- The Chinese base of V1 (a Taiwan 竹林 printing) has not been read. V1's year is unknown.

## CI

The new `research` job enforces current-state integrity on every change (see [scripts/research/README.md](../../../../scripts/research/README.md)). Historical validators remain checkpoint-bound and can be replayed at their own commit.

## Next justified activity

1. **Human paleographic re-read** of the W1 regions listed in [WITNESS_DEPENDENCY_MATRIX.md](WITNESS_DEPENDENCY_MATRIX.md). This is the only step that could turn the AI readings into verified variants.
2. **Acquire** a printed Hàm Số (for B5D13/B4D10), the Taiwan 竹林 Chinese text behind V1, and any readable Thiên Lương volume.
3. **Separately authorized:** register the W1 and V1 editions in `sources.json` (runtime-visible) after (1).

No automatic Source Review, engineering pilot, AutoDev or public release follows from this packet.
