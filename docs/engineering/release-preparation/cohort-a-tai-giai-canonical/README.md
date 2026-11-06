# Cohort A: bounded Thiên Tài / Giải Thần canonical registration

Baseline: `39fe3770fb117166a75a39c0717f6d70a39b6f7d`, fetched 2026-11-06,
after merged #387–#408. The only open PR observed was Claude's #409
(Tài Bạch editorial revision); none of its unmerged content is used here.
This successor does not change any frozen source, formula, historical record,
review decision, reviewer registration or publication policy.

## Canonical changes and review handoff

The existing explicit additive loader appends two records after the unchanged
37-record main library. Supporting general knowledge is **37 → 39 canonical,
0 → 0 RELEASED**, with all 39 WITHHELD. The AI ledger receives only two new
identities with empty decisions and unresolved source authentication/rights.
[baseline.json](baseline.json) fingerprints the 37 complete prior records,
source definitions, ledger entries and artifact entries; regression tests check
all four fingerprints. Quốc Ấn, Thiên Trù and Thiên Thọ are existing registrations,
not additions credited to this PR.

- **Thiên Tài:** exact #386 editorial body/digest retained:
  `ae121c5baee2205b091b5994f594dc65fec112b2ae7ab2f4819fb18b608d72a8`.
  Five clauses retain both polarities, the Sun **or** Moon distinctions and the
  explicit three-star Sửu/Mùi exception. Brightness/cohost prose remains prose;
  no executable predicate, precedence, brightness table or school adoption is added.
- **Giải Thần:** digest
  `9fead024dad95a1ba79bcd288982960c08abc9a22a11cc1499c693744e0ca69d`.
  Only the individually named adverse clause (tọa thủ Điền Trạch or Tài Bạch)
  becomes an individual theme. Both favourable paragraphs remain visible as
  joint Thiên Giải/Địa Giải/Giải Thần context with unresolved individual attribution,
  never exclusions or individual positive rules. Source-header Mộc is retained;
  classification is unclassified, canonical Han is null and aliases remain empty.
  The natal-year placement comparison with Phượng Các does not merge identities
  or adopt a monthly/annual convention.

[handoff.json](handoff.json) pins the two new canonical review bundles.
[existing-intake.json](existing-intake.json) refreshes exact-current Quốc Ấn,
Thiên Trù and Thiên Thọ bundles without reauthoring/re-registering them. All five
evaluate integrity/regression true, AI verification false, `AI_NO_DECISION`.
No callable registered Claude/Fable reviewer or reviewer CLI was accessible;
**REVIEW_NOT_PERFORMED** applies to these five current digests. Independent GPT
engineering/source review is not a registered editorial approval.

```sh
node scripts/release/prepare-cohort-a-review.mjs --write
node scripts/release/prepare-cohort-a-review.mjs --check
```

The first command regenerates the five ignored `.b3/ai-review/supporting/`
bundles using the existing canonical builder; the second checks tracked hashes.
The recipient must independently invoke an eligible registered reviewer, review
the exact bundle and full original source contexts, and use the existing report
recorder and release validator. No report, approval or publication is created here.

## Exact source capture and limitations

[registration.json](registration.json) binds the registered Tân Biên edition,
original PDF URL/hash, exact one-based PDF pages 45–46 (§3.47 / §3.56), complete
section/clause hashes and bounded UTF-8 anchor coordinates. Original PDF SHA-256:
`941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`.
The two small capture files contain **minimal literal anchors, not complete
source clauses or a complete source transcription**. Metadata is not source text.
A reviewer must obtain this exact PDF and read both full sections; **anchors alone
are insufficient for source-fidelity approval**. The source collector carries
all five Thiên Tài conditions, the Giải Thần individual clause, both shared
paragraphs and the natal placement evidence into the actual private bundles.

```sh
python3 scripts/research/verify-cohort-a-captures.py /path/to/Tu-vi-dau-so.pdf
B3_COHORT_A_PDF=/path/to/Tu-vi-dau-so.pdf python3 scripts/research/verify-cohort-a-captures.test.py
```

Requires `pypdf==6.10.0`. Verification compares complete PDF section/eight clause
hashes, ten literal anchors and every canonical locator. Six adversarial tests
reject invalid offsets/ranges, empty anchors despite consistent rehashing,
borrowed/missing clauses and removal of full-context requirements. No original
edition authentication or rights clearance is claimed. Multiple anchors from
one PDF remain **one meaning source family**.
[identity-corroboration.json](identity-corroboration.json) pins held Ming/Qing
transcriptions only for natal-year identity/placement comparison; these are not
independent meaning authority or global alias adoption.

## Ten-star disposition

Placement credits below reuse prior source-oracle work (#282 and successors);
rerunning its engine/source regressions is not new placement research.
All rows have located source material; located does not imply individually usable.

| Star | Placement / identity | Authored / technically verified | Canonical | Editorial / release / blocker |
| --- | --- | --- | --- | --- |
| Thiên Trù | Previously PLACEMENT_VERIFIED; identity retained | Existing AUTHORED / TECHNICALLY_VERIFIED | Existing CANONICALLY_REGISTERED | WITHHELD; REVIEW_NOT_PERFORMED |
| Thiên Thọ | Previously PLACEMENT_VERIFIED; identity retained | Existing AUTHORED / TECHNICALLY_VERIFIED | Existing CANONICALLY_REGISTERED | WITHHELD; REVIEW_NOT_PERFORMED |
| Thiên Quan | Previously PLACEMENT_VERIFIED | SOURCE_LIMITED | Not registered | BLOCKED: shared Quan/Phúc attribution |
| Thiên Phúc | Previously PLACEMENT_VERIFIED | SOURCE_LIMITED | Not registered | BLOCKED: shared Quan/Phúc attribution |
| Tam Thai | Previously PLACEMENT_VERIFIED | SOURCE_LIMITED | Not registered | BLOCKED: shared Thai/Tọa text and unfinished phrase |
| Bát Tọa | Previously PLACEMENT_VERIFIED | SOURCE_LIMITED | Not registered | BLOCKED: shared Thai/Tọa text and unfinished phrase |
| Giải Thần | Previously PLACEMENT_VERIFIED; natal scope retained | New bounded AUTHORED / TECHNICALLY_VERIFIED | New CANONICALLY_REGISTERED | WITHHELD; shared favourable attribution still unresolved |
| Thiên Tài | Previously PLACEMENT_VERIFIED | Existing #386 AUTHORED / now canonical TECHNICALLY_VERIFIED | New CANONICALLY_REGISTERED | WITHHELD; REVIEW_NOT_PERFORMED |
| Ân Quang | Previously PLACEMENT_VERIFIED | SOURCE_LIMITED | Not registered | BLOCKED: complete cross-page shared scope does not establish individual attribution |
| Thiên Quý | SOURCE_AMBIGUOUS_NOT_VERIFIED | SOURCE_LIMITED | Not registered | BLOCKED: placement convention and shared attribution |

Ten-star totals on this branch: **AUTHORED 4; CANONICAL 4;
EDITORIALLY_APPROVED 0; RELEASED 0; six source/placement BLOCKED**.
The four canonical stars also await genuine review; that review blocker overlaps
their canonical status and is not a separate star count. Quốc Ấn is an ancillary
existing canonical review handoff, excluded from these ten-star totals.
Remaining gaps reuse the [#386 source audit](../supporting-ten-star-scope/source-audit.json);
no individual meaning is fabricated from pair/group material.

## Validation and independent review

Source verification and all six adversarial PDF tests passed against the exact
local original PDF. Focused HTTP/client/React tests check both additions and all
three existing handoffs; only neutral WITHHELD metadata reaches public responses
or the selected-star general-knowledge UI. Private source/reviewer/draft paths
stay unavailable, including query-toggle attempts.

Independent read-only source review reopened the complete PDF sections and checked
Tai's unchanged body, Giải's individual/group polarity and all identity hashes.
Independent engineering/security review checked explicit loader reuse, source-path
and digest pins and append-only history. One MEDIUM stale 17→19 handoff count was
fixed to 37→39; a LOW ignored rate-limit test option was corrected. Earlier source
validator findings (negative indexes and consistently rehashed empty anchors) were
fixed with adversarial regressions. No remaining confirmed HIGH/MEDIUM was reported.
These reviews do not grant expert approval, editorial eligibility, source
authentication or rights clearance. Final focused backend run: **119/119 PASS** across 18 files (zero skipped).
Frontend adapter and real HTTP/client/React: **147/147 PASS** across three files.
Original-PDF adversarial controls: **6/6 PASS**. Release builder, trusted-main
ledger validator, freeze check, research validation, exact-bundle check and
documentation links pass. The first backend run had four integration-expectation
failures (newly registered identity, current citation/count totals and a
historical-stage reconstruction); all were corrected and the complete focused
set rerun. A temporary missing test import was also fixed before that final run.

Hosted CI, Docker/deployment and browser E2E were not run. No full-suite PASS is
claimed. Public release count remains zero for supporting general meanings.
