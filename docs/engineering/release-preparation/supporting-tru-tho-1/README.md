# Next unowned source-ready cohort: Thiên Trù and Thiên Thọ

Base `6cbc5404cce16790d04871e99fcc88aff20505f3`. Prepared after identifying the
smallest standalone entry in the six-star blessing cohort. This follow-on is
independent of its shared-registration changes: **no registry, ledger, reviewer,
runtime, test runner, existing meaning or release artifact is changed here**.

Actual engine IDs `thien_tru` and `thien_tho` were checked against the catalog and
existing source evidence. Neither belongs to Agent 2's Cô/Quả/Khốc/Hư/Thương/Sứ
cohort, the five private #377 stars, Khôi–Việt or Claude's Mệnh work. Open PRs were
checked before selection. No inference from a similar name or different roster
is used to activate an alias.

| Star | Complete bounded source | Existing placement evidence |
| --- | --- | --- |
| Thiên Trù | Tân Biên p45 §3.45: Thổ; food/wine/meat inclination and tài/lộc | #369 all ten stems and axis controls; Quý Tuất default differs from modern Hợi |
| Thiên Thọ | Tân Biên p44 §3.41: Thổ; gentle/charitable qualities and phúc/thọ | #282 Thân anchor and birth-year branch controls |

These placements are **previously verified**, not new deliveries. No formula,
school, brightness or calendar convention is changed. Both full entries are
short; neither states an adverse condition. The drafts explicitly distinguish
that bounded absence from immunity to adverse readings elsewhere. Thọ's longevity
meaning remains attributed tradition, never a personal age/death prediction.

## Evidence and authoring

[candidates.authored.json](candidates.authored.json) uses the existing supporting
record/content shape with original Vietnamese prose. Each field cites the exact
retained entry. Classification remains unclassified, no group is asserted, and
Han names/aliases stay null/empty because these Vietnamese entries do not attest
them. In particular, a different-roster 天廚 is not silently adopted.

The fresh PDF matches the existing registered source/edition
`thai-thu-lang-tan-bien` / `tan-bien-retypeset-277-cover-1956`, SHA-256
`941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`.
Source metadata records exact page, headings and section hashes. Extraction is
pypdf **6.10.0** `extract_text()`, CRLF→LF, substring from the numbered heading
through the next heading exclusive, `.strip()`. Section hashes preserve extractor
spacing; retained files remove trailing whitespace per line and end with one LF.
Independent domain review re-extracted both complete sections from that PDF and
checked their section, retained-file and locator hashes. This is a single modern
Vietnamese family; edition authentication, rights and independent corroboration
remain unresolved. The 32-word combined excerpt is not the book body.

Deterministic preparation reuses `buildSupportingPublicContent` and the current
content-digest implementation. It does not create another release evaluator:

```sh
node scripts/release/prepare-supporting-tru-tho.mjs --print
node scripts/release/prepare-supporting-tru-tho.mjs --check
node --test scripts/release/prepare-supporting-tru-tho.test.mjs
```

[handoff.generated.json](handoff.generated.json) binds the two proposal digests
and source revisions. These are **proposal IDs**, not canonical review inputs.
Do not submit them as current registered digests or transfer hypothetical reviews
to a later registration. The full clauses and absent adverse/condition scope must
survive any later canonical derivation.

## Status and serialized integration

Both records are SOURCE_LOCATED, AUTHORED and technically hash/content-shape
checked. Both are **NOT CANONICALLY_REGISTERED, NOT EDITORIALLY_APPROVED and NOT
RELEASED**. There is no public endpoint for either record. No registered review,
request ID, source authorization or release permission is created.

The one-record [Quốc Ấn addition PR #378](https://github.com/hptbee/b3_tuvi/pull/378) must complete integration before
this cohort extends the shared canonical composition, ID list, AI ledger and
artifact against then-current main. Its existing-record revision path must never
be used for insertion. Once registered, regenerate real canonical review bundles
and obtain an eligible separate registered editorial review. This PR deliberately
does not modify shared release files concurrently with that first integration.

The next audited alternatives remain blocked: Thiên Tài §3.56 has multiple
brightness/cohost/Sửu–Mùi exceptions; Thiên Đức/Nguyệt Đức §3.48 share their core;
Ân Quang/Thiên Quý §3.35 crosses p43–44 and must retain the continuation, while
Thiên Quý placement ambiguity remains unresolved. None is turned into a new rule.

## Checks and independent review

Four targeted tests pass, including source/hash and locator verification,
identity/element/condition/promotion mutations, unknown public identities and no
release permission, plus editorial-digest invalidation with stable source identity. Independent engineering review found a MEDIUM metadata guard
gap: false AUTHENTICATED/CLEARED/family/source-state claims could previously pass
private preparation. The guard and mutation tests now reject them; independent
rereview ran **4/4 PASS**, with no remaining HIGH/MEDIUM findings.

Independent domain review found no HIGH/MEDIUM/LOW fidelity issues after comparing
the actual drafts and full bounded entries. Neither reviewer grants eligible
editorial approval, source authentication or rights clearance. No hosted, full
backend, browser, Docker or deployment check is claimed for this isolated
source/meaning preparation. Canonical release count stays **0/12** on its base.
