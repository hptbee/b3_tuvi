# Sprint F3 — Vietnamese released-unit presentation

Depends on [F1 governance](INTERPRETATION_F_V3_GOVERNANCE.md) and the
[F2 public gateway](INTERPRETATION_F_PUBLIC_GATEWAY.md). Implements the P6
star-in-function-palace presentation, not public P4/P5 evidence or temporal runtime.

The existing chart reducer still owns selection. `TuViChart` passes its committed
chart/input to `StarQuickView`; the new resource sends calculation inputs without
names and the exact canonical selected star/function palace to the released-only
endpoint. No client-rendered placements or client publication flag are sent.

The bounded client accepts only the versioned public DTO, current selection,
supported status and complete paragraph/condition/exclusion/caution/source fields.
Extra private fields, malformed provenance, unknown identities, unsupported
CONTESTED presentation and oversized responses become unavailable. Data is copied
without reading accessors. Cancellation, an eight-second deadline and chart/input/
selection identity guards prevent late or cross-chart results. No persistent birth
or result cache is added. The existing contextual client keeps its original cap;
only its bounded JSON reader is reused with the new 64 KiB limit.

A released reading shows source polarity, full concise paragraphs, cohost, complete
conditions, exclusions and caution together. Attribution, source disclosure and the
scoped relationship notice are visible; **Chi tiết và nguồn** provides the longer
source explanation separately. No raw private payload, technical unit identity,
reviewer/rights metadata or unpublished peer is rendered. General star knowledge
remains a separate collapsed reference. A star reading is explicitly distinguished
from palace and whole-chart evidence. Private P4/P5 views remain local-only.

WITHHELD/empty results preserve the neutral availability state. Loading and errors
remain distinct. A valid released V3 reading removes only the misleading empty
placement message; legacy released contextual readings continue alongside it.
There is no fallback to general knowledge or a research packet.

## Validation

New mapper/client/hook tests exercise strict field/identity/status checks, getters,
size limits, abort/deadline, empty/error handling, names omitted from the request
and stale chart/selection results. Existing StarQuickView and contextual client
regressions are reused.

`RealV3PublicPresentation.integration.test.jsx` starts an ephemeral loopback public
app with **synthetic in-memory registered-review fixtures only**. It obtains a
real chart through the existing public chart-generation API, selects Tham Lang in
the existing chart UI, fetches an actual public DTO and verifies adverse wording,
complete visible qualifiers, source details and selection cleanup. It also verifies
that the real canonical released count remains zero. No live reviewer, canonical
report, ledger decision or publication is created.

Production graph checks require the public presentation module while excluding
backend/research/test/private-preview modules and the withheld pilot/fixture text.
Browser E2E is unnecessary for these HTTP/component/native-details interactions.
Exact complete regression results and owner release steps are recorded separately
in the [final Sprint F verification handoff](INTERPRETATION_F_VERIFICATION.md). Source authenticity and rights remain
unresolved; registered publication review has not been executed.
