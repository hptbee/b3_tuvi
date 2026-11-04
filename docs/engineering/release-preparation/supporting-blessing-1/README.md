# Supporting blessing cohort: one canonical Quốc Ấn record

Base main `6cbc5404cce16790d04871e99fcc88aff20505f3`, after #373–#377.
This cohort exclusively covers Thiên Quan, Thiên Phúc, Tam Thai, Bát Tọa,
Quốc Ấn and Giải Thần. No Agent 2 six-star content, five-star #377 proposals,
Khôi–Việt draft or Mệnh interpretation is changed.

## Source audit and bounded selection

All six placements already have independent source-comparative controls in
[#282's handoff](../../quality/SUPPORTING_PLACEMENT_VERIFICATION.md) and
`supportingPlacementOracle.test.mjs`: all ten stems for Quan/Phúc/Ấn, all twelve
branches for Giải Thần, month/day/hour and leap controls for Thai/Tọa. These are
existing PLACEMENT_VERIFIED results, not six newly verified placements. No formula
or school default is changed and no redundant placement oracle is added.

Freshly retrieved Tân Biên PDF bytes match the existing registered source
`thai-thu-lang-tan-bien`, edition `tan-bien-retypeset-277-cover-1956`, SHA-256
`941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`.
This is one modern Vietnamese witness. Edition authentication and rights remain
UNRESOLVED; fresh retrieval is not proof of permission or original-print accuracy.
[source-audit.json](source-audit.json) pins four independently inspected section
spans using pypdf 6.10.0, without replacing historical extractor hashes. Only the
40-word selected entry is retained, not the book or the other complete entries.

| Star | Located evidence and disposition |
| --- | --- |
| Quốc Ấn | p44 §3.39: standalone entry, explicit Thổ, favourable exams/career/office retention and adverse Tuần/Triệt obstruction/failure/removal. Selected alone. |
| Thiên Quan / Thiên Phúc | p45 §3.46: joint attribution; individual general-meaning scope remains SOURCE_LIMITED. No independent meanings or adverse clauses invented. |
| Tam Thai / Bát Tọa | p43 §3.34: joint entry with defective/truncated extracted phrase; do not complete or silently reinterpret it. Positional 三臺 in major-star passages is not automatically the placed star. |
| Giải Thần | p45 §3.47: common core shared with Thiên Giải/Địa Giải; adverse Điền/Tài wealth-loss reading singles Giải Thần. Needs scope and year-versus-month identity reconciliation; remains SOURCE_LIMITED. |

Quốc Ấn's original Chinese spelling is **not attested in the selected Vietnamese
entry**. `nameHan` stays null; 國印 is a research correspondence, not newly verified
original text. No global alias “Ấn” is added: classical 印 can denote Thiên Tướng.
Classification stays `unclassified`, with no invented group, dipper or hóa khí.
The source comma in “Tuần, Triệt án ngữ” remains prose, with no new AND/OR
predicate or chart verdict. Adverse meanings are retained with attribution.

## Compatible canonical registration

The frozen 12-record packet and its historical ID export remain unchanged.
`CANONICAL_SUPPORTING_STAR_IDS` appends only `quoc_an`. A small shared composition
function reads one explicitly pinned registration and source path, preserves every
original record/source definition, derives the new content/source digests and
feeds the existing builder, review tools and trusted-base ledger checker before
existing revisions. This is an addition, not an existing-record revision.

One empty-decision AI ledger entry is appended by the existing synchronizer.
All existing entries, status records, reports, reviewer registrations and release
states are preserved. The public runtime still loads only its release artifact.
The frontend accepts the one new identity through the existing adapter; WITHHELD
content stays unavailable. No policy, public schema/version or review eligibility
change is needed.

| State | Before | Proposed branch |
| --- | ---: | ---: |
| Canonical supporting records | 12 | 13 |
| WITHHELD | 12 | 13 |
| EDITORIALLY_APPROVED | 0 | 0 |
| RELEASED | 0 | 0 |
| V3 public cells | 12/168 | 12/168 |

Only Quốc Ấn is newly AUTHORED and CANONICALLY_REGISTERED on this branch. Technical
hash/bundle/API verification grants no source authentication or interpretation
approval. The other five are SOURCE_LOCATED but BLOCKED/SOURCE_LIMITED, with no new
authored or canonical individual record.

## Exact-current editorial handoff

[handoff.json](handoff.json) binds the actual canonical record, content digest,
source revision, editorial version and full canonical-bundle hash. Regenerate:

```sh
node scripts/release/prepare-ai-review.mjs --library supporting --star quoc_an
python3 scripts/research/verify-supporting-blessing-source.py /path/to/downloaded.pdf
node docs/knowledge/research/supporting-stars-v1/assemble-supporting-stars.mjs --check
```

The full review bundle is ignored/private at
`.b3/ai-review/supporting/quoc_an.json`. Match its hash to the handoff before a
genuine separate eligible registered Claude review. The normal report recorder,
digest binding and release builder remain required. No review report, request ID,
approval, rejection, source authorization or owner instruction is fabricated.
Independent engineering/domain reviews are not eligible editorial approvals.

## Validation and reviews

The independent engineering review caught and corrected a checker hashbang error
and unregistered source/edition IDs; current lineage reuses the existing registry.
Independent domain review compared the retained section with the pinned PDF and
found no HIGH/MEDIUM fidelity issues; its LOW scope clarification is incorporated.
Both reviews leave source authentication, rights and eligible editorial approval
unresolved. Local focused results and any failures are recorded in the PR.

New controls cover exact old-record preservation, source/digest pins, cross-record
and unsafe-path mutations, canonical bundle identity and actual HTTP after private
bundle generation. Existing placement, release, AI-policy and frontend adapter
regressions are reused. No browser-only change requires E2E. Docker, deployment,
hosted CI, M0 and M1 remain deferred; no hosted/full-suite PASS is claimed.

Local evidence: corrected focused backend run **52/52 PASS**, separate integration
run **26/26 PASS**, frontend adapter/transport/contracts **119/119 PASS**. The final
new suite after adding the symlink case is **5/5 PASS**; do not sum overlapping
runs as unique coverage. The initial older four-suite run was **42/49**, with seven
fixture/count assumptions corrected for additive registration; it is not reported
as PASS. Frozen assembler and validator, PDF reconstruction, builder `--check`,
trusted-base ledger, research integrity (3,081 frozen files, zero problems) and
freeze check (zero changes) pass. The fixture-catalog check still **FAILS** on the
pre-existing unclassified `menh05aDecisionReadiness.test.mjs`; the new test is
classified once, without weakening that requirement or changing Mệnh work.

Independent engineering rereview confirmed the original 12 ledger entries are
identical to main and found no remaining HIGH/MEDIUM. Its direct run passed four
non-HTTP cases; its HTTP case was blocked by `listen EPERM` in that reviewer
environment. The parent's network-enabled five-case run above supplies the actual
HTTP result. No independent full-suite, eligible editorial or Windows ACL PASS is
claimed.

The complete ledger-checker regression file also passed **52/52** on the final
stable source pins, including same-change rejection/revision, concurrent revisions,
wrong-record substitution, immutable history and CRLF controls. The earlier
checker attempt overlapped an update to this new, uncommitted extraction's
whitespace normalization and was invalidated by its pin mismatch; it is not a
PASS. No historical source bytes or hashes were rewritten. The retained new
excerpt's normalization is explicit in the acquisition metadata and PDF verifier.
