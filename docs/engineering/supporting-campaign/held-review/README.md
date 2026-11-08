# Current handoffs for the baseline fourteen held records

Baseline: merged main `c52fb6cd` (2026-11-07). The initial metadata phase preserves historical handoffs, source captures,
reports and ledgers. Its later rejection-motivated `REVISIONS-7.json` changes
only Thiên Tài/Giải Thần wording and requires fresh digest-bound review;
canonical identity sync and artifact regeneration are serialized at integration.
The [current metadata](handoff.generated.json) binds each identity, current
content digest, source revision, editorial version, source spans, blockers and
private-bundle hash. It contains no full review bundle or source passage.

| Baseline default disposition | Records | Next action |
| --- | --- | --- |
| REVIEW_READY / AI_NO_DECISION | Thiên Quan, Phượng Các, Long Trì, Thiên Phúc, Thiên Không, Đào Hoa | Separate eligible registered editorial review of the exact current bundle. |
| REVISION_REQUIRED / AI_REJECTED | Thiên Tài, Giải Thần | Existing genuine rejection-driven wording revision, complete source input and fresh review of the new digest. |
| SOURCE_BLOCKED | Thái Tuế, Quan Phù F9, Thiếu Âm, Tướng Quân, Đẩu Quân, Phá Toái | Explicit complete-source preparation; source-anchor integrity alone is insufficient. |

Tướng Quân is additionally **RECORD_MALFORMED**. Its public dispute paragraph
contains two Han textual variants, which the existing public projection rejects.
Its internal source text must stay exact. No current rejection exists for this
record, so this audit cannot invent one to unlock the revision mechanism.

Thiên Tài and Giải Thần have actual committed rejected reports at their current
digests. Their reports flag incomplete source evidence, unsupported inferences
or hedges, public rights/authentication/review-state language and process jargon.
These are correction requirements, not permission to omit any favourable,
adverse, shared-subject or conditional clause. The report paths and decisions
remain in the metadata; no same-digest approval or fabricated rejection is added.

## Deterministic current metadata

```sh
node scripts/release/prepare-supporting-held-handoff.mjs --write
node scripts/release/prepare-supporting-held-handoff.mjs --check
node --test scripts/release/prepare-supporting-held-handoff.test.mjs
```

This small selector reuses the existing canonical audit/evaluator and existing
`prepare-ai-review.mjs`; it adds no release rules. The source-blocked default
classification is intentional even where a complete private context is available:
the reviewer must explicitly select the complete-source option. A clone with
no private cache must never be described as source-complete.

## Reproduced private contexts

A fresh download of the existing Tân Biên URL had byte SHA-256
`941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`.
PyMuPDF 1.26.6 reads 277 pages. The bounded
[reproduction metadata](context-reproduction.json) records successful private
bundle preparation for Thái Tuế, Quan Phù F9, Đẩu Quân and Phá Toái. Each complete
bundle's canonical hash exactly matches its existing historical handoff.

Reproduce from the exact privately supplied PDF bytes:

```sh
python3 scripts/release/recover-supporting-held-context.py PRIVATE_PDF_PATH
node scripts/release/prepare-ai-review.mjs --library supporting --star thai_tue --complete-source-context
node scripts/release/prepare-ai-review.mjs --library supporting --star quan_phu_f9 --complete-source-context
node scripts/release/prepare-ai-review.mjs --library supporting --star dau_quan --complete-source-context
node scripts/release/prepare-ai-review.mjs --library supporting --star pha_toai --complete-source-context
```

The recovery script pins PyMuPDF 1.26.6, pypdf 6.10.0 and the PDF bytes, trims
PDF line edges and reproduces one retained line wrap for Thái Tuế. It writes
six ignored hash-named cache files (the four web-parser contexts and the two
original pypdf sections); the existing completion loader then checks section,
clause, range and anchor bindings. No source text is committed. The raw byte
hash is a new observation, not authentication of the historical source or
rights clearance. Images were not inspected.

Thiếu Âm and Tướng Quân complete-context hashes were **not reproduced** from
this extraction. Whitespace/reflow-only checks did not match the retained pins;
no words were changed to force a match. Thiếu Âm preparation fails
`SOURCE_CONTEXT_UNAVAILABLE`; Tướng Quân fails earlier at record integrity.
Their historical metadata is not proof that the original full input is accessible
now. Preserve both gaps until the original exact context is recovered or a
reviewed successor source proposal is accepted.

Separately, pypdf 6.10.0 reproduced the existing section hashes for Thiên Tài
§3.56/page46 (`152933c7ba2d1b3f6d4ff075d69be5f2dc5daf97e290fbb107df6f99ad2d329c`)
and Giải Thần §3.47/page45
(`05316a7e2b303d7daf281a89578efb7156074255d3433284d6b722a3207a1bda`).
Their source definitions use `sectionLfSha256`/clause indices/codepoint offsets.
The bounded compatibility update recognizes this existing schema alongside the
six existing web-parser definitions. It checks the section hash, declared PDF
and extractor identity, each exact clause hash and each codepoint anchor. It
labels section-local lines separately and invents no global parser coordinates.
The same regular-file, non-symlink/non-hardlink, 64KiB and four-section limits
apply. Default preparation discovers the full-context requirement in the cited
source metadata even though these two records lack the newer record-level flag.
Anchor-only bundle writes now remain blocked for both records.

The newly authored `REVISIONS-7.json` changes only Thiên Tài and Giải Thần wording,
using their genuine committed rejections. All five Thiên Tài cases, both
polarities, the shared three-Giải subject and the individually named Điền Trạch
OR Tài Bạch adverse clause remain. It removes public rights/review-state prose,
the extra either-luminary negative inference and the poverty hedge. Claims,
conditions, exclusions, evidence, status and every other record remain unchanged.
The new digests require fresh eligible reviews; no previous approval is reused.

```sh
node scripts/release/prepare-ai-review.mjs --library supporting --star thien_tai --complete-source-context
node scripts/release/prepare-ai-review.mjs --library supporting --star giai_than --complete-source-context
```

The campaign metadata must be regenerated after the integration owner performs
the ordinary identity-only ledger sync and artifact checks for the two revisions.
Before that sync, preparation correctly fails stale-ledger integrity. Actual
six-complete-bundle reproduction used a temporary canonical copy with only its
identity fields synced; no real ledger, report, decision or artifact was written.
Four earlier bundle hashes remain exact. The revised two have complete private
source input under the new compatibility path, with unchanged content digests
between blocked and complete preparation. The default audit still reports their
source input as blocked unless completion is explicitly selected.

## Eligible review access

The committed registry has an authorized default `claude-opus-editorial`
(`claude-opus-5-5`) and escalation-only `claude-fable-escalation`
(`claude-fable-5-1`). Tool discovery in this session found no callable
Claude/Fable/Anthropic reviewer connector; no `claude` or `fable` executable or
corresponding environment-variable names were available. This is a session
capability observation, not a claim about all other sessions.

**REVIEW_NOT_PERFORMED.** GPT source/engineering review is not an eligible
substitute. Transfer the exact ignored current bundle to an independent eligible
session; record only its authentic digest-bound report and real provenance
through `record-ai-review.mjs`. Source authentication and rights stay UNRESOLVED.
All fourteen records remain WITHHELD; all37 existing releases are preserved.

## Serialized integration receipt

The integration owner has now performed the identity-only sync and regenerated
the artifact and this metadata after the two wording revisions. The preceding
temporary-copy paragraph records the earlier authoring check, not the current
integration state. All52 public artifact entries remain unchanged (37 RELEASED,
15 WITHHELD). The two target identity triples changed; the50 other ledger
entries and every decision, source-authentication and rights status are unchanged.
Existing review-tool regressions now pass10/10 after the two pre-sync failures.

All six completed-context bundles were actually generated at current canonical
digests and checked against the reproduction metadata; the four historical
bundle hashes remain exact. Seven additional current plain bundles (the six
ready baseline records plus newly registered Luu Ha) were prepared:13 local
review-ready inputs total, zero reviews or new releases. Luu Ha has its separate
canonical handoff; the14-row metadata here remains a scoped baseline cohort.
Source authentication and rights remain unresolved. Native Windows behavior,
concurrent ancestor races, full suites and source-image authentication are not
established by these checks.
