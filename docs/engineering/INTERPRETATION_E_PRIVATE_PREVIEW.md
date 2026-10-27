# Sprint E3 — authenticated whole-chart preview

Depends on [Sprint E1/E2](INTERPRETATION_E_WHOLE_CHART.md). The internal entry
**Tổng quan lá số** uses the existing chart-selection reducer and inspector.
Navigation supports whole chart → palace → individual star → palace → overview.
The committed revision, AbortSignal and selection identity govern all three views;
there is no second chart manager or result cache.

## Real execution and wire contract

`provider({selection, committed, signal})` sends `{kind: 'chart', chartId}` through
the existing authenticated loopback transport. The server verifies the committed
input digest/profile and recasts the chart. Client boxes are never operands.
The same prepared chart and existing P4 runtime feed one P5 build.

`v3-chart-preview/1` pools source/status/relationship metadata and losslessly
interns original condition/exclusion trees. All 119 statements, including notes,
and their original predicates remain available. Primary spans and original node
provenance are checked against the pinned identity registry. The registry contains
identities, citation metadata and fingerprints, not unpublished source clauses or
stored expected applicability. It is excluded from production assets.

The client verifies exact identities, source fingerprints, section accounting,
current chart provenance, supported statuses and bounded plain-data shapes.
Fingerprint checks validate source fidelity, not source authenticity or rights.
Detailed counterfactual traces and packet annotations remain in the existing
palace/star evidence views; the whole-chart response explicitly discloses its
inspection scope. No response is truncated to fit a budget.

Transport limits remain 8 KiB request, 256 KiB response, 256 MiB worker heap,
30-second startup and 5-second evaluation. Decoding bounds predicate depth/nodes,
per-tree logical bytes and total expanded predicate bytes before hashing, including
shared-DAG amplification. Strict failure yields invalid/unavailable evidence,
never a substituted general-star reading or fabricated result.

## Inspection behavior

Calculated facts and their CALCULATED/SCHOOL_SPECIFIC/UNSOURCED status are separate
from interpretation clauses. All seven chartRef fields and each fact's calculation
revision remain visible. Source polarity is preserved, including adverse meanings.
The panel shows contested peers, unresolved/blocked operands, source-defined
cross-palace references, formation geometry separately from applicability, four
NO_UNIT meaning groups and six non-executable research candidates.

All twelve palaces are navigable. Tài Bạch and Huynh Đệ explicitly show VCD and
UNRESOLVED_D5 borrowing; Huynh Đệ also shows its absence of local P2 evidence.
The Mệnh–Tài–Quan–Di–Phúc shortcuts are navigation context only.

## Security and release

Only the existing explicit local workflow enables this graph. Production and
ordinary development deny private modules/routes; no public query flag or client
authorization toggle enables it. Existing loopback, Host/Origin, bearer, size,
time and memory checks remain in place. No birth data is logged. Source packets,
release artifacts, authorizations and editorial decisions remain unchanged.

See [Sprint E verification](quality/SPRINT_E_VERIFICATION.md) for commands, actual
results, reviewed revisions and limitations. Local tests are not hosted CI results.
