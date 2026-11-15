# Private Kiếp Sát Mệnh & Tật Ách source units

Two separately anchored Tân Biên §3.53 clauses use the existing `/3` compiler,
preparation, Rule E and cross-wave evaluator. This packet creates no canonical
V3 candidate, public reading, review, source authentication or owner decision.
Both units remain `PRIVATE / WITHHELD` and source fidelity `NOT_REVIEWED`.

| Unit | Exact condition | Source |
|---|---|---|
| `P2:kiep_sat:menh:1` | `kiep_sat` occupies functional `menh` | §3.53 lines 3–4 ("Tọa thủ cung Mệnh hay cung Tật Ách…") |
| `P2:kiep_sat:tat_ach:1` | `kiep_sat` occupies functional `tat_ach` | §3.53 lines 3–4 ("Tọa thủ cung Mệnh hay cung Tật Ách…") |

## Boundary and non-alias rules

- **"Địa Kiếp thứ hai" is comparison-only.** `kiep_sat` is never aliased to
  `dia_kiep`, never borrows `dia_kiep` readings or brightness, and never fires
  when only `dia_kiep` occupies `menh` or `tat_ach`.
- **Line 2 general meaning stays in general star knowledge.** General
  Kiếp Sát properties are not merged into these contextual units.
- **No unstated exclusion or medical diagnosis.** `exclusion: null`, empty
  conventions, and empty alternatives are preserved; `P2:kiep_sat:tat_ach:1`
  makes no certain medical or mortality claim.

## Evidence and P0 PDF replay disclosure

`docs/knowledge/research/v3-p2-supporting-kiep-sat/evidence/t1-section-3.53.txt`
is an exact 249-byte (LF SHA-256 `024db155662a7dc099e0ee4f4b90c91628c43bfa0690243f43db42f4c92daa40`)
copy of the already-committed frozen artifact
`docs/engineering/release-preparation/supporting-y-kiep-1/evidence/kiep-sat.txt`
(pinned by `docs/engineering/release-preparation/supporting-y-kiep-1/acquisition.json`,
PDF SHA-256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`,
page 46 of 277, parser lines 1404–1407, `fullPdfBytesRehashed: false`).

**P0 local PDF replay (`capture-source.py`): `NOT_RUN`.** The pinned Tân Biên
PDF binary (`Tu-vi-dau-so.pdf`, `941b1045...`) is absent from local disk and
installed `pypdf` is `6.20.0` vs pinned `6.10.0`. The legacy capture file was
not modified; its exact committed bytes were copied into `evidence/t1-section-3.53.txt`
and bound here. Source authentication and rights remain `UNRESOLVED`.

## Verification

```sh
node docs/knowledge/research/v3-p2-supporting-kiep-sat/build-pins.mjs --check
node docs/knowledge/research/v3-p2-supporting-kiep-sat/validate.mjs
node --test docs/knowledge/research/v3-p2-supporting-kiep-sat/validate.test.mjs
```
