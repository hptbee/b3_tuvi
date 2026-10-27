# Sprint P — private temporal evidence inspector

Baseline main: `bc958263555950a328433e7674640bcaa42f3628` (#237 and #235 merged).
Backend implementation: `e1f43f7127248b8f10915f38e435e29fd0ec1f43` on
`codex/phuontun-p7-private-temporal-inspector`.
Dependent UI implementation: `c6486f167f98fd055d5cd221856679fab2788470` on `codex/phuontun-p7-temporal-inspector-ui`.
No automatic merge, registered review or publication.

## Use the existing authorized local workflow

Install locked backend/frontend dependencies. From `frontend/`:

```sh
B3_V3_EVALUATOR=1 npm run dev -- --mode internal-preview --host 127.0.0.1
```

Commit a chart, open **Tổng quan lá số**, then **Thời hạn — chỉ vị trí tính toán**.
Choose one explicit profile and enter nominal age, or a viewing date for Lưu Thái Tuế.
Press **Kiểm tra thời hạn**. No profile/date/age is silently selected. The form displays
its B3 UTC+7/Tết/caller-supplied nominal-age conventions. Missing inputs return an honest
unavailable calculation, rather than false conditions or guessed positions.

Only these existing bindings are offered:

| Source profile | Existing calculation profile | Input |
| --- | --- | --- |
| P7-C-CLASSICAL | quanshu-classical-major-v1 | Explicit nominal age; adjacent-palace start |
| P7-C-IZTRO | iztro-pinned-menh-cuc-decadal | Explicit nominal age; Mệnh start |
| P7-C-MINOR-IZTRO | iztro-pinned-age1-sex-triad | Explicit nominal age |
| P7-C-TAISUI | quanshu-ming-qing-year-branch-palace-v1 | Explicit dated view |

The single displayed temporal article retains position, natal functional palace,
period/context identity, exact source/calculation profiles, calculation/evidence
status, reasons and source limitations. Source hashes establish byte integrity,
not transcription authenticity, expert verification or rights clearance.

Ref001 acceptance uses frozen #223/#226 source-derived expectations: age13 classical
Mùi versus modern Thân; modern minor age1 Mùi; viewing2024-02-09 pointerMão versus
2024-02-10 pointerThìn. All19 major comparisons,12 minor cells and four original dated
views are also exercised through the backend adapter. These are source-comparative
fixtures, not expert goldens or event validation. A separate actual-cast1960-01-01
boundary receipt is an engineering regression for valid lunar-year1959 transport,
not a newly authenticated historical natal chart.

## Contract, authority and lifecycle

`v3-temporal-preview/1` wraps the unchanged `b3.temporal-context/1` calculation result.
Its selection binds `{kind:'temporal', chartId, requestId, period}`. Requests reuse
`provider({selection, committed, signal})`, the existing proxy/worker path, Node-only
bearer and server recast/digest/profile validation. Dispatch lives in the worker,
avoiding a circular import back into the natal caster/evaluator.

The existing canonical context builder and complete rederivation validator remain
authoritative. A source-only metadata accessor/fingerprint supports exact presentation
contracts; it supplies no calculation outputs, executable handles or approvals.
The client checks chart/profile/period identities, pinned source metadata, native and
evidence consistency, and duplicated facts. It does not calculate placements, Tết,
source predicates or publication eligibility. Unsupported profiles have no UI aliases.

`TuViChart` remains the chart-selection owner. Its reducer retains only private period
inputs/selection across palace navigation; results are not stored there. Existing
`committedRevision` scopes the form to the current chart. Each submission gets an opaque
request nonce; full period plus nonce participates in effect and synchronous snapshot
keys. Editing immediately hides/aborts the old result. Late A→B→A, cancelled, different
chart/period/provider responses cannot resurface. Reopening recalculates; no result,
birth-data, URL, browser-storage or database cache is added. The existing palace
navigation callback is reused.

The same loopback/token/Host/Origin/body/worker gates apply. No new HTTP endpoint,
authorization toggle or public route exists. Transport keeps8KiB request,256KiB shared
response,5s execution and256MiB worker limits; temporal DTOs additionally cap at32KiB.
Ordinary dev denies direct private source URLs, including raw backend temporal modules.
Both production build modes exclude the complete private graph and metadata.

## Verification

Local environment: Linux Node v24.19.0. Backend full CI tested exact P1 runtime commit
`e1f43f7`; UI tests exercised that same runtime through actual authenticated HTTP.
The UI branch changes one backend static test to allow the exact private mapper
consumer; this guard was rerun on the UI tree. No backend calculation code changes
occurred in P2. Full frontend results below refer to the final P-R003-fixed tree
committed as `c6486f167f98fd055d5cd221856679fab2788470`; earlier passing runs did not clear subsequently found gaps.

| Check | Actual result |
| --- | --- |
| `cd backend && TEST_JOBS=auto npm run test:ci` (P1) | 220 files PASS,784.736s; floors97.38% lines/92.13% branches |
| New temporal unit + actualHTTP + existing context/structure/hardening focused set | 34PASS22.152s; immutable test-profile setup corrected before counting HTTP tamper/auth controls |
| New real-wire/UI, existing resource-hook and chart-owner reducer focused set | 31PASS22.07s after final boundary fix |
| `cd frontend && npm run test:ci` | 65files/1,148tests PASS207.75s (wall208.466s), coverage98.46%lines/92.23%branches |
| `cd frontend && npm run lint && npm run build` | PASS |
| `node --test frontend/scripts/v3-preview-security.mjs` | 6PASS7.291s; raw sources denied and both production modes isolated |
| `node --test frontend/scripts/v3-real-transport.mjs` | 1PASS21.133s, actual provider/proxy/worker/strict mapper |
| UI-tree backend context/preview/hardening guards | 23PASS10.586s |
| Two P7 packet `validate.test.mjs` files | 96PASS1.675s |
| CI scope/gate/workflow/browser-routing contract tests | 48PASS0.323s |
| Base-anchored `validate-research.mjs` | 2,614 frozen files, zero problems |
| `freeze-research.mjs --check`; base-anchored `check-star-ledger.mjs` | zero frozen additions/changes; ledger PASS |
| Star/contextual/V3 release builders `--check` | unchanged canonical release states |
| Documentation link-checker tests/links and `git diff --check` | link-checker tests/links and whitespace PASS;1,154Markdown files |

No browser E2E was added: this change has no browser-only behavior beyond existing
controlled form/navigation patterns. Actual component, authenticated HTTP/proxy,
source-denial and production-graph tests cover the risks. Source validators and release
checks use `RESEARCH_CI_BASE=bc958263555950a328433e7674640bcaa42f3628`; no ledger/source
packet was modified. Frontend public StarQuickView and existing star/palace/whole-chart
preview regressions remain in the full component suite.

## Review and boundaries

Independent backend/engineering/security reviews found and resolved:

- P-R001: integration harness mutated a frozen profile before sending its negative
  request; mutable test-only clone now lets actual authorization controls execute.
- P-R002: contradictory evidence/native/provenance/year fields could pass the client
  mapper; canonical consistency checks and real-wire corruption controls now reject them.
- P-R003: valid supported civil1960-01-01 could have lunar year1959; the output bound
  now admits it while civil input limits and year-adjacency guards remain unchanged.

Fresh full-current engineering and security reviews found no unresolved HIGH/MEDIUM/LOW findings. They independently rechecked valid1960/1959 and corrupted status/provenance responses. These are engineering reviews, not source authentication, human expertise or publication review.

D-7 remains OPEN. Every temporal result has `interpretation:null`,
`interpretationStatus:UNAVAILABLE`, `publicRelease:WITHHELD`, `method:NONE`.
Zero temporal InterpretationUnits become executable/released. No P7-T01/T05 evaluation,
annual stars/Hóa, month fortune, scoring or synthesis is implemented. T1/classical-minor
aliases remain unsupported. Owner profile/meaning choice, reviewed clause/predicate
contracts, missing source/calculation bindings and future editorial/publication gates
remain separate work.

Original119P2 identities, five natal-relation units, P3/P4/P5 and twelve dossiers retain
their existing tests and behavior. Actual release state stays1released generalTửVi,
13main/12supporting/161contextual WITHHELD and the P6 pilotWITHHELD/AI_NO_DECISION.
The research packet, owner decisions, review reports/ledgers, P6 content digest,
publication authorization and CI workflow remain unchanged. No AI review is recorded
as human approval.

Merge/review the backend slice first, then rebase/retarget the dependent UI slice onto
main (especially after squash). Inspect actual hosted checks before merging. Local
passes do not certify hosted Node22/Windows. No automatic merge or publication.
