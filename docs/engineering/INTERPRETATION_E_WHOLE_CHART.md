# Sprint E — private whole-chart evidence

Baseline: `530994c35e74dcaec4709ac518e539fcd2c4f384` (includes #216–#222).
Initial engineering baseline: `d8fda03b855be82c8c3a26a8f04d895550905121`.
The intervening #221/#222 P6 research is preserved, not activated by this sprint.

## H-P5-1: existing evidence, one evaluation

`loadWholeChartRuntime` verifies the committed P5 artifact, all 26 LF-normalized
input hashes and every source pointer digest. `buildWholeChartDossier` invokes
the existing P4 builder once, retaining its P2 applicability, Rule E and P3
outputs. All sections reference one dictionary of 119 original identities.
There is no synthesis-specific applicability evaluator or result cache.

Reference Chart 001 dispositions: 41 EXECUTABLE, 52
EXECUTABLE_WITH_UNRESOLVED_OPERANDS, 11 BLOCKED_MIGRATION, 2 BLOCKED_SOURCE,
13 BLOCKED_DOMAIN. The latter 26 remain NOT_EVALUABLE.

Actual applicability: 8 APPLIES, 6 APPLIES_UNDER_CONVENTION, 2 CONTESTED,
19 UNRESOLVED, 26 NOT_EVALUABLE, 54 DOES_NOT_APPLY and 4 EXCLUDED.
These are evidence counts, not a favourable/adverse balance or chart verdict.

| Palace | Units | A | Convention | Contested | Unresolved | Not evaluable | Does not apply | Excluded |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mệnh | 20 | 0 | 2 | 0 | 0 | 4 | 14 | 0 |
| Phụ Mẫu | 11 | 0 | 0 | 0 | 1 | 4 | 6 | 0 |
| Phúc Đức | 12 | 1 | 0 | 0 | 4 | 0 | 7 | 0 |
| Điền Trạch | 7 | 1 | 0 | 0 | 3 | 0 | 3 | 0 |
| Quan Lộc | 10 | 0 | 1 | 0 | 4 | 0 | 4 | 1 |
| Nô Bộc | 12 | 2 | 1 | 0 | 0 | 4 | 5 | 0 |
| Thiên Di | 9 | 1 | 1 | 0 | 2 | 0 | 5 | 0 |
| Tật Ách | 7 | 2 | 0 | 0 | 3 | 0 | 1 | 1 |
| Tài Bạch | 4 | 1 | 1 | 0 | 0 | 0 | 0 | 2 |
| Tử Tức | 15 | 0 | 0 | 0 | 1 | 11 | 3 | 0 |
| Phu Thê | 12 | 0 | 0 | 2 | 1 | 3 | 6 | 0 |
| Huynh Đệ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Both declared Phu Thê sides remain CONTESTED; Thiên Di retains both favourable
and unfavourable source clauses. The existing eight P3 formation records retain
separate geometry, definition and applicability: Phủ Tướng and Thiên Ất remain
UNRESOLVED, and source-scoped negative variants retain DOES_NOT_APPLY. No new
positive formation interpretation is granted.

The four P5 meaning groups remain NO_UNIT: Thân, Mệnh–Cục, Âm/Dương–sex and
Chủ Mệnh/Chủ Thân. Six research candidates remain non-executable context.
Tài Bạch and Huynh Đệ remain VCD, with unresolved borrowing and no relocated
stars or units. Huynh Đệ has no local P2 unit. Five named palace references are
navigation context only, not an inferred causal relationship.

## H-P5-2: current chart facts

Every dossier carries the seven actual calculation-profile fields: engineVersion,
schoolId, calendarConvention, brightnessProfile, tuHoaTable, chuMenhBy and
hourBranch. Fourteen facts retain independent factStatus (CALCULATED,
SCHOOL_SPECIFIC or UNSOURCED), availability, operand eligibility and current
calculation provenance. Missing calculation data is NOT_EVALUABLE; an available
fact does not resolve a missing traditional meaning.

The #217 F02-F03-PT fixture verifies non-colocated Mệnh/Thân and the independently
specified yearChi/menhChi lord difference. The alternative engine profile is
checked for comparison only; V3 still rejects that unsupported school binding.
The #218 carrier/branch subset is reused without claiming complete F-01 or source
authentication. Engine thuận lý is not substituted for the source hour/Mệnh parity
candidate. Runtime Tứ Hóa carrier associations and display brightness do not
become source-bound structural operands; C001 remains enforced.

The legacy `backend/src/interpretation/wholeChart.js` retains `score: null`:
its existing compatibility tests and frozen P5 calculation-audit pin depend on
that representation. The new V3 evidence and preview contracts contain no score.

## Boundaries and owner handoff

`method: NONE`; no score, ranking, overall verdict, generated prediction or
implicit source hierarchy. No source packet, editorial decision, release ledger,
reviewer authorization or publication artifact is modified. Internal contextual
evidence stays WITHHELD. Source authenticity and rights remain unresolved.

The domain owner must resolve source-scoped formation definitions, structural
Tứ Hóa bindings, incomplete predicates, the four NO_UNIT meaning groups and any
future D-4/D-5 synthesis or borrowing decision through the existing process.
P6 research and temporal P7 runtime are outside this implementation.

## Reproduction

From the repository root, run:

```sh
node --test backend/test/interpretationV3WholeChart.test.mjs
```

The seven focused tests exercise real server-cast input, source-comparative
accounting, independently authored natal subsets and isolated integrity mutations.
They do not establish complete independent astrological correctness or authorize
publication. See the private-preview handoff added by the dependent E3 change for
transport, UI, security and complete regression evidence.
