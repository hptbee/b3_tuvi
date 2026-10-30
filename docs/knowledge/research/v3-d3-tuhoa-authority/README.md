# V3 D-3: Tứ Hóa authority packet

**Status: research evidence and recommendations. Nothing is adopted. No runtime change.** It was prepared by an AI domain lead (Claude, model `claude-opus-5-5`). The delegation to that agent is not an authenticated owner decision. The owner-facing record is [OD_D3_TUHOA_DECISION](../../../planning/OD_D3_TUHOA_DECISION.md). The coding spec is [D3_IMPLEMENTATION_SPEC](../../../engineering/D3_IMPLEMENTATION_SPEC.md).

## What this packet does

- Re-parses the natal year-stem Tứ Hóa table from the committed witness bytes and builds a 10 stems × 4 transformations = 40-cell matrix ([MATRIX.md](MATRIX.md), data in [tuhoa-authority.json](tuhoa-authority.json)). Each source cell names its file, line and a sha256 of that line.
- Re-derives the earlier discrepancy counts instead of trusting them, and checks that the frozen wave-3 matrix and the backend research tables (`tu-hoa-school-tables.v1.json`) still equal the bytes.
- Records how independent the witnesses are, what each one cannot prove, and what evidence is missing.
- Measures the consequences of a default change:
  - on charts: an engine observation over a uniform month × day × hour grid;
  - on the 14 M3 Wave 1 units that carry a D-3 blocker;
  - on the formulaV1 rows that read a Hóa marker.
- Defines five complete, single-source profiles (four research profiles plus `RUNTIME_ENGINE`) with content hashes, for the infrastructure in the spec.

## Witnesses

| Witness | File | Family | Class |
| --- | --- | --- | --- |
| MING_W1_AI | `knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt:52-57` | 全書 | AI transcription of the Ming print, not human-verified |
| QING_WS2 | `source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt:22-27` (WS2 lines 78/80/82) | 全書 | unauthenticated online transcription |
| T1_TANBIEN | `v3-f01-independent-placement-audit/evidence/t1-calculation-spans.txt:18-27` (§8.23 p14) | Vietnamese T1 | re-typeset working PDF, original not authenticated |
| IZTRO_DOC | `fortune/modern-minor/review-context.txt:2529-2535` | modern iztro | software documentation, self-labelled 南派 |
| IZTRO_CODE | `fortune/modern-decadal-mutagen/raw/src/data/heavenlyStems.ts` | modern iztro | the same profile as IZTRO_DOC |

Indirect Ming evidence on 庚: the 卷五 戌 化凶 list (`w1_juan5b_J.txt:177-181`, AI) and its Qing counterpart (`juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt:236-237`).

## Result

- **36 of the 40 cells agree in every witness.** The other 4 disagree:
  - **庚科 and 庚忌**: only the Ming verse (AI read) differs. The Ming print contradicts itself here (see its 卷五 list).
  - **辛權**: only T1 differs. Its page prints Thiên Lương.
  - **壬科**: both 全書 witnesses read 天府; T1 and iztro read 左輔.
- **The runtime equals iztro in all 40 cells.** Against the runtime, Ming differs in 3 cells, Qing in 1 and T1 in 1.
- **Seven stems agree in all four slots in every witness:** Giáp, Ất, Bính, Đinh, Mậu, Kỷ and Quý.
- **M3:** the table choice is decisive for 7 of the 14 D-3 units, and only on Canh, Tân and Nhâm charts.

## Commands

```
node docs/knowledge/research/v3-d3-tuhoa-authority/build.mjs            # print counts
node docs/knowledge/research/v3-d3-tuhoa-authority/build.mjs --write    # regenerate the JSON and MATRIX.md
node docs/knowledge/research/v3-d3-tuhoa-authority/validate.mjs         # read-only; exit 1 on drift
node --test docs/knowledge/research/v3-d3-tuhoa-authority/validate.test.mjs
```

`validate.mjs` writes nothing. It checks the following:

- Each input file hash and each locator span hash.
- Each cell's per-line hash.
- That each cell's raw token is on its line.
- Literal anchors for the four disputed cells, typed independently of the parsers.
- That no profile carries a cell from another witness.
- That the M3 unit set equals every Wave 1 unit blocked on D-3.
- That nothing is promoted to adoption.

Hash convention (shared with `v3-f01-independent-placement-audit/common.mjs`): sha256 of the LF-normalised lines `start..end`, joined by `\n`, plus a trailing `\n`.

The chart-impact rows call `calculateTuVi` read-only. If engine star placement changes, the packet goes stale on purpose.

## Not done here

- No source was fetched.
- No human has read the Ming images.
- The T07 aggregate of all twelve 卷五 lists (39/95 vs 35/95) was not re-derived; only the clean 戌 list was re-checked.
- The packet is not registered in `scripts/research/frozen-research-manifest.json` or in the docs inventory. The orchestrator owns both.
