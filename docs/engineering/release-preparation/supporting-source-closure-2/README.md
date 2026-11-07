# Two source-scoped individual closures

[Batch1](../supporting-source-closure-1/README.md), PR #427, merged while
this batch was being prepared. The previously proposed stack base was deleted;
this batch was reapplied to actual main
`015c240be269be06eea9028a0c9ebf929873b0b7` after inspecting concurrent merges.
Main now has **49/79 canonical, 37 RELEASED, 12 WITHHELD** through other work
including #428. This branch has **51/79 canonical, the same37 RELEASED and14
WITHHELD**. Only the two new records are added; neither has an approval.
All49 main full records, source definitions, ledger entries and artifact entries,
including all37 releases, match [actual-main baseline hashes](baseline.json).
No prior release decision/report/revision is overwritten.

## Exact bounded evidence

| Record | Individual meaning evidence | Identity / limits |
| --- | --- | --- |
| Thiên Không | [Complete T1 §3.22](evidence/t1-khong.txt), PDF parser1193–1196, page index39 | [Own Quanjiv3 natal section](evidence/quanji-khong.txt), parser355–357, plus retained T1 §8.36 natal-year rule. Not hour-based Địa Không. |
| Đào Hoa | [Complete Quanjiv3 own section](evidence/quanji-dao.txt), parser377–379 | All four natal birth-year groups match retained T1 §8.26. Only Thân/Tý/Thìn→Dậu and Hợi/Mão/Mùi→Tý have adverse predicates here. |

T1 digital source: <https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf>.
Quanjiv3 working transcription: <https://destiny.to/ubbthreads/topic/122653>,
post1135494, account ILOVELIYU, displayed date2009-01-20. It identifies itself
as Toàn Tập quyển ba; print edition and historical authentication are unresolved.
This is one transcription, not independent corroboration from copied websites.
Neither source has authenticated images or cleared rights in this change.
All file/line SHA-256 pins are in [registration](registration.json); hashes
establish retained text integrity, not authenticity or permission to reuse.

Thiên Không preserves the full adverse core, including unsuccessful outcome,
and both separate Mệnh/cohost tails: Không–Đào's deceit and resourcefulness;
Không–Hồng's retreat/religious inclination. Original `qủy` and `tọa chủ` remain
unchanged in the capture. Its scoped year-based identity does not change the
legacy Địa Không record, source aliases, formulas or frozen identity findings.
The Quanjiv3 `二主祿存` compound remains explicitly uninterpreted.

Đào Hoa retains broad traditional moral-disorder wording for the first named
group and only terse adverse `忌` for the second. No specific offence, personal
event, favourable inference or meaning for the other six year branches is added.
No shared Đào–Hồng predicate is allocated. Conditions are **SOURCE_PROSE_ONLY /
NOT_EXECUTABLE**; these L1 records create no P2/P3/annual rules.

## Review handoff and remaining gaps

[Exact-current handoff](handoff.json) binds each canonical identity, source
revision, editorial version, content digest and actual private bundle hash.
Bundles include complete source sections, not anchor-only excerpts:

```sh
node scripts/release/prepare-ai-review.mjs --library supporting --star thien_khong
node scripts/release/prepare-ai-review.mjs --library supporting --star dao_hoa
```

Both have integrity/regression checks satisfied and **AI_NO_DECISION**. Actual
registered editorial review is NOT_PERFORMED. Genuine eligible Claude review,
provenance and policy eligibility remain required; engineering/source review
is not editorial approval. No review result or publication decision is added.
Private bundles remain ignored; public HTTP and React disclose WITHHELD only
for the two additions, preserving the37 existing released records.

The [live79-row matrix](../supporting-individual-successors/catalog-completion.json)
now has **26 SOURCE_LIMITED, one BLOCKED_IDENTITY (Quan Phủ), one BLOCKED_DOMAIN
(Lưu Hà)**. The [initial31 ranking](../supporting-source-closure-1/SOURCE_PRIORITY.json)
remains the auditable starting order. Six registrations across these two batches (four already on main)
close five initial source gaps and one narrowly scoped identity gap; no global
identity/school authority is inferred.

Additional bounded source search found no further general-meaning cohort ready:

- Khôi/Việt: Quanjiv3 `七 遷移`, parser1880/1881, has separate individual clauses,
  but they are **Thiên Di** clauses, not unconditional L1. Own placement311–313
  differs from retained T1 for Canh/Tân. Preserve this contextual lead and
  profile dispute; do not invent an eight-stem meaning restriction.
- Hồng Loan: the inspected separate placement verse's meaning is shared with
  Thiên Hỷ and explicitly invokes vận/hạn. Annual or eighteen-flying-star
  material cannot establish an individual natal core.
- Cô/Quả, Khốc/Hư, Tang/Bạch: shared natal subjects or separately named annual
  clauses do not authorize individual natal general allocation; preserve
  favourable exceptions in the existing complete passages.
- Remaining pair/group sections and La/Võng retain exact unresolved allocation
  in the matrix. Tiểu Hao's `小耗錢財` remains a terse unresolved predicate;
  a fresh digital original-text observation at
  <https://www.shidianguji.com/zh/mid-page/7356346222862499850> confirms that
  wording, not financial-loss or favourable meaning. `官府主官符` also remains
  identity-sensitive and opaque. Lưu Hà's source-profile decision stays OPEN.

## Verification

Local commands/results are recorded in the PR. Focused tests cover prior-record
immutability, full current review inputs, natal/hour identity separation, exact
conditional clauses, missing/changed sources, widened conditions, duplicates,
HTTP metadata-only responses and private-path denial. Current count assertions
follow51; historical prefix hashes and blocked source packets remain unchanged.
The earlier batch1 prefix test was corrected to remove the two new source
namespaces when reconstructing its historical prefix; independent recheck passed.
No open HIGH/MEDIUM/LOW engineering/security or source-fidelity findings remain.
No Docker, hosted CI, browser E2E, new governance, approval or public release.

Fresh current-main validation is recorded in the PR against the exact tested
commit; the earlier branch's209/158 results do not certify this main integration.
The new main enforces a Han-free public DTO: only the two new editorial dispute
summaries were converted to faithful Vietnamese; original private Han evidence
remains exact. New content digests and actual handoffs were regenerated. No
previous review was reused for those digests.

The relevant current-main backend suite checks the actual37 releases against
current canonical evaluation and separately checks unchanged historical
registration/review fixtures. No released-count constant or publication
permission is changed. Source/ledger/freeze/research checks use actual main
`015c240be269be06eea9028a0c9ebf929873b0b7` as the trusted baseline.

Executed against the fresh current-main cumulative tree:

- All34 affected backend files pass,212 reported tests including the standalone
  projection file separately rerun with `node --test`1/1. Canonical `runPool`
  used four workers; successful files were reused and changed/unfinished files
  rerun. New source/canonical/HTTP suite6/6. This is not the full backend suite.
- Strict client and actual HTTP→React:158/158 with `--fileParallelism=false`.
  Initial concurrent execution alongside the backend pool hit the existing10s
  host hook deadline; no timeout/assertion was relaxed or test skipped.
- Production/private isolation7/7; all three release builders, ledger,
  freeze, research, live matrix, documentation, frontend lint and diff check
  exit0. Ledger/research use the full actual-main baseline SHA above.
- An independent unmodified-main audit test passed3/3. Adding two ready records
  exposes its stale fixed-five partition expectation: the unchanged builder
  balances six as3+3. Only that test oracle was corrected to require ordered
  complete coverage, bounded nonempty sizes, balanced batches and explicit3+3.
  No release/source/editorial assertion or production batching changed.
- Fresh source/domain review covers the final pinned registration and Vietnamese
  dispute summaries. Engineering/security review confirms all49 existing
  records/decisions/artifact entries and all37 releases preserved. Its LOW
  baseline-documentation residue was fixed and independently rechecked.
  No open HIGH/MEDIUM/LOW findings remain.
