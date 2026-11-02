# DR-B19D19-LAYER — source comparison and proposed disposition (research only)

> **Follow-up:** official catalog/IIIF images have now been reacquired and directly inspected by two non-blind AI reviewers. Exact source clauses are confirmed in viewer frames0019–0020 and0095–0096; these are not printed folios20/95. See the [pinned image observations, gloss, closed successor draft and real-chart tests](../engineering/release-preparation/b19d19-layer/README.md). Historical access/inspection limits below describe the earlier pass. Final adoption, human authentication and release are still not established.

Date: 2026-11-02. Scope: Thiên Đồng × Mệnh, `M3:menh:thien_dong:04a`.
Authority: **NONE**. Research note only; **no owner adoption, human W1 folio verification, READY promotion, registration, release, or public output change**.

## Question

The Thiên Đồng prose clause and the Thiên Đồng question-and-answer clause have different stem/seat combinations. Do they contradict, or can they be preserved as two distinct source statements pending an authoritative interpretation?

## Evidence trace

| Witness / layer | Exact clause | Seat | What this proves | Limits |
| --- | --- | --- | --- | --- |
| J2 prose, encoded as `04a`, source line J2:201 | `若在亥地庚生人下局` | 亥 (Hợi) | The J2 prose transcription predicates 下局 for a Canh-born person at Hợi | The W1 print page has not been directly authenticated by a human in this review |
| Q&A `問天同星所主若何`, Wikisource 卷一 | `不宜六庚生人居酉地，終身不守` | 酉 (Dậu) | The separately presented Q&A transcription predicates 終身不守 for a Canh-born person at Dậu | Not an independent print witness; Q&A is unregistered/context-only in B3 |
| Prose `天同水，南斗化福`, Wikisource 卷二 | `若在亥地庚生人下局，更遇羊陀火鈴忌沖合，則孤單破相目疾` | 亥 (Hợi) | Public prose transcription reproduces the Hợi reading and the adverse continuation `04b` | A downstream transcription, not independent W1 print authentication |
| W1 catalog, National Archives of Japan | `新鋟希夷陳先生紫微斗數全書`, call number `子060-0001`, Ming imprint, 2 volumes / 7 juan | — | Identifies the particular print edition to inspect | Catalog metadata alone does not verify the characters on f.20 or f.95 |

Sources (checked 2026-11-02):
- https://zh.wikisource.org/wiki/紫微斗數全書/卷一 — Q&A, `問天同星所主若何`.
- https://zh.wikisource.org/wiki/紫微斗數全書/卷二 — prose, Thiên Đồng section.
- https://www.digital.archives.go.jp/file/1078787 — W1 catalog, call number `子060-0001`.
- Internal: `docs/knowledge/research/v3-m3-menh-next-cohort-assessment/README.md`, section `thien_dong:04a and B19D19`.
- Internal: `docs/knowledge/research/v3-m3-menh-cohort-a-decision-packet/README.md`, Thiên Đồng decision request.

## Analysis

**Observed:** the prose and Q&A layer have distinct Chinese characters, distinct seats (亥 versus 酉), and different predicates (下局 versus 終身不守). A shared 六庚/庚 stem is not evidence that both refer to the same seat or that the predicates are equivalent.

**Proposed conservative interpretation:** retain BOTH as separate attributed source statements, with their original layer and edition provenance. Do not emend Hợi into Dậu or Dậu into Hợi. Do not assert that one explains, supersedes, or corroborates the other. A two-clause preservation is a **hypothesis for editorial and owner review**, not a settled source ruling.

**Still unresolved:** whether W1's two layers represent intentionally different rules, variant readings, a compilation discontinuity, or a transcription/printing error. External transcriptions are not an independent human reading of the Ming print.

## Proposed handling — NOT ADOPTED

1. Preserve `04a` as the Hợi + Canh candidate, with provenance of J2 prose; maintain `ENCODABLE_PENDING_RESEARCH` and B19D19 SOURCE_VARIANT hold.
2. Record the Dậu + Canh Q&A text as a separate **context-only candidate**, not a new unit: the Q&A source is not registered and cannot be silently promoted to an executable rule.
3. Use `PARALLEL_SOURCE_CLAUSES_PROPOSED` only as a **descriptive term in this document**, not as an existing engine enum, schema value, or approved relation.
4. A future reviewer must inspect W1 冊1 f.20 and f.95 directly, record an independently verifiable transcription and gloss that identifies both layers, and explain why they should remain distinct or how they relate. Seek a human/owner DR-B19D19-LAYER ruling if the dispute cannot be closed through authenticated source evidence.
5. Before any release: author a reviewed successor packet; retire or supersede frozen wave2e projection as necessary; register and pin the successor; verify positive and negative casts; perform independent editorial review and release build. Explicitly disclose `04b` (adverse continuation) and `13b` (favourable related reading) as **not determinable**, not absent, where unresolved.

## Explicit non-goals

- This note does **not** declare B19D19 resolved, adopt DR-B19D19-LAYER, or unlock Thiên Đồng.
- This note does **not** claim to have read physical folios or directly inspected full-resolution images of W1.
- No code, frozen research packet, decision JSON, registry pin, allowlist, or runtime behavior is changed.
- Existing PR #360 decision packet assertions and validation expectations remain unchanged.

## Suggested review checklist

- [ ] Confirm W1 original f.20 and f.95 characters from the images, not copied transcriptions.
- [ ] Verify the source-layer labels and identify edition dependencies.
- [ ] Assess whether the two predicates are logically compatible without adding unwritten conditions.
- [ ] Independently review Vietnamese gloss and source-attribution wording.
- [ ] Record an explicit disposition with authority, review commit, and evidence locators.
- [ ] Only then consider a READY successor and release gates.
