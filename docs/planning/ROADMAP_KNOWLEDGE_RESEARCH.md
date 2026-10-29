# Tử Vi Đẩu Số — Knowledge-First Research Strategy

> **2026-10-29:** current Tử Vi status moved to [CURRENT_STATUS.md](CURRENT_STATUS.md), and the execution order is in [MASTER_ROADMAP.md](MASTER_ROADMAP.md). The 2026-10-20 note below is kept as history.
>
> **Active roadmap — 2026-10-20:** current Tử Vi **status**, capability matrix and release gates are in [TUVI_ACTIVE_ROADMAP.md](TUVI_ACTIVE_ROADMAP.md). This document stays authoritative for the research-first **priority**, research method and the detailed research backlog (KR-01..08).
>
> **Priority update — 2026-10-25 (OD-IR-01):** the owner re-prioritised Tử Vi work around source-grounded **interpretation quality** ([TUVI_INTERPRETATION_ROADMAP_V3.md](TUVI_INTERPRETATION_ROADMAP_V3.md)). That roadmap now owns interpretation sequencing and phase acceptance. This document stays authoritative for **research method**, statuses and the KR backlog; research now serves the V3 phases. The text below is kept as adopted on 2026-10-17.

Status: **ACTIVE research roadmap**, adopted 2026-10-17. This is the canonical priority order and research backlog for `b3_tuvi`. The immediate deliverable is a deep, traceable, multi-source knowledge base; additional application features are deferred. This adoption changes documentation only and grants no source, runtime or release approval.

## Baseline and boundaries

Repository snapshot: `373686567d09a52f2cd4f6f7c1c7d1c26917bcc9`. The existing [source registry](../knowledge/sources.json) contains 14 source records and five edition records. These include bibliographic leads, secondary websites and software references; they are **not** 14 independently read books or five historically authenticated editions. Read each edition's authentication scope: an accepted working file, library record or archive item does not establish original-edition textual collation.

T030–T038 and their decisions, frozen passages, reviews and fixtures remain intact in the [engineering history](AUTODEV_MASTER_PLAN_V2.md) and [committed checkpoint](../../.b3/autodev/progress.md). T034 remains unapproved with unresolved evidence/index-contract issues; it is neither discarded nor a prerequisite for research in other areas. No existing approval is transferred to another passage, translation, edition or school.

T036–T038 measured 14 executable internal claims in nine palaces, matching 647/1,152 fixed charts (56.16%), with 770 claim hits and 123 charts with overlap. See [measurement scope](../engineering/quality/INTERPRETATION_COVERAGE.md) and [recorded results](../knowledge/research/juan2-palace/foundational-family-packet/engineering-evidence/coverage.json). These figures measure internal-note applicability, not knowledge depth, multi-source agreement or prediction accuracy. Phụ Mẫu, Tử Tức and Tật Ách have no approved executable claim; the other nine palaces also need substantial research beyond their narrow accepted notes.

AutoDev remains available for separately requested future engineering. This research strategy does not start or resume it, extend its review budget, or turn research tasks into implementation tasks. Public interpretation, AI narration and fortune prose remain closed. No application, schema, framework or database work is scheduled here.

## Research scope and method

Build understanding before selecting executable rules. Preserve original wording, translation and editorial interpretation as distinct layers; record uncertainties and counterexamples alongside positive statements.

- **Stars:** major and minor stars, aliases in Vietnamese/traditional/simplified Chinese, classifications, placement versus meaning, miếu/vượng/hãm terminology and source-specific distinctions.
- **All twelve palaces:** Mệnh, Phụ Mẫu, Phúc Đức, Điền Trạch, Quan Lộc, Nô Bộc, Thiên Di, Tật Ách, Tài Bạch, Tử Tức, Phu Thê and Huynh Đệ. Treat Thân as an overlay, not a thirteenth palace. Index major-star/palace statements, section preambles, reciprocal entries and explicit absence of material.
- **Combinations and relations:** same-palace versus đối cung, tam hợp, hội/chiếu and giáp; named formations versus their actual operands; thành/phá cách and strengthening/weakening clauses. Reuse the [unresolved combinations](../knowledge/UNRESOLVED_COMBINATIONS.md) and [remediation evidence](../knowledge/RULE_REMEDIATION_BACKLOG.md), rather than duplicating their rows.
- **Modifiers and exceptions:** brightness, branch, stem, Cục, gender/age clauses, adverse/benefic stars, Không/Kiếp, Tuần/Triệt, cohosts and conditional precedence. An opening sentence is not a complete palace judgment; retain later qualifications and exclusions.
- **School differences:** compare named editions and attributed schools separately, including Tam Hợp, Tứ Hóa/Phi tinh and Trung Châu where readable material supports attribution. Extend research around the [existing variants reference](../tuvi/TU_VI_SCHOOL_VARIANTS.md); do not infer an author's school from a website label or blend incompatible profiles.
- **Interpretation methodology:** distinguish natal structure, star–palace meaning, relational synthesis, modifiers, exceptions and time-dependent reasoning. Record how each source weighs conflicts and uncertainty. Historical gender, servant, marriage, health and fatalistic language must remain contextualized source history, without becoming personal advice or factual outcomes.

For each topic: locate the full relevant section; establish edition and reuse scope; retain a byte-identified lawful artifact or permitted locator/excerpt; transcribe and translate with context; compare independent textual witnesses; document agreement, differences and unresolved terms; then request a separately scoped source review when ready. Useful collected or disputed material may remain non-executable indefinitely. Neither a search hit nor model consensus establishes historical authenticity or empirical validity.

## Source inventory strategy

Use [sources.json](../knowledge/sources.json) for stable source/edition identities and the existing [provenance contract](../knowledge/provenance-contract.json) and [claim model](../tuvi/KNOWLEDGE_CLAIM_MODEL.md) for meaning and evidence. Keep research packets under `docs/knowledge/research/<topic>/`; use existing passage, review and decision conventions when applicable. This roadmap owns prioritization, not a second source catalog or approval database. Candidate leads stay in a topic packet until registration is justified; do not add speculative records to runtime-consumed JSON merely to count them.

Inventory lanes:

1. **Classical Chinese books and editions.** Start from the registered Quanshu tradition and retained Juan2/Juan3 evidence. Seek identifiable scans, critical editions and library/catalog records to distinguish work, edition, transcription and commentary. A modern transcription or another mirror of it is not independent classical corroboration. Record inaccessible material as an access gap.
2. **Vietnamese books and ebooks.** Revisit the existing Vũ Tài Lục, Thái Thứ Lang, Nguyễn Phát Lộc and Thiên Lương leads in the [dated source register](../tuvi/TU_VI_SOURCE_REGISTRY.md). Separate catalog metadata, readable ebook, re-typeset PDF and original scan; reconcile attribution/page differences before comparison. These are research leads, not newly verified availability or permission claims.
3. **Chinese ebooks and school commentaries.** Identify actual author/editor, edition, language and stated lineage; prioritize readable context explaining the same pilot topics. Compare translation choices against Chinese wording without silently correcting the source. A named tradition without an inspected text stays a lead.
4. **GitHub repositories.** Reuse the pinned iztro source/software dossiers as the starting software reference; discover other independently authored repositories only where they add texts, terminology, algorithms or provenance. Pin commit/path, trace upstream dependencies and record code/data/text licenses separately. Software behavior is a modern implementation witness, not proof of a classical rule; forks and copied corpora count as one source family.
5. **Legally usable datasets.** Evaluate licensed star/palace glossaries, text corpora, bibliographic metadata and synthetic chart fixtures. Record origin, version, license, attribution, permitted extraction/redistribution and transformation history. Unknown permissions mean metadata/locator-only retention pending clarification, not bulk ingestion. Do not collect identifiable birth charts or personal life histories as a shortcut to validation; any such future work needs its own consent/privacy scope.

Every inventory entry should document, using existing fields or an accompanying research note: stable identity or provisional lead ID; title/author/editor/translator; language and edition; school attribution and its basis; URL/repository pin/file hash and actual access date/result; exact chapter/page/section locator; extraction method and OCR/image discrepancies; upstream source family; topic coverage; rights evidence and permitted use; known conflicts and next action. Unknown values remain unknown. Distinguish digital file identity, bibliographic identity and collation against an original. Preserve existing `authenticated` values and scopes; this strategy does not reinterpret or upgrade them.

Prefer usable, attributable and independent context over raw file count. Check rights per artifact and intended use: an old work's modern translation, scan or transcription can carry distinct restrictions, and a repository code license does not automatically license bundled books/data. Record the evidence for permissions; do not treat public accessibility as permission. This is an intake rule, not a claim that any named candidate is legally cleared.

## Research statuses and approval boundaries

Track **research progress** in each topic packet with these human-readable labels; they do not add enum values to runtime JSON:

- `LEAD`: bibliographic pointer only; text, identity or rights may be unavailable.
- `COLLECTED`: accessible artifact or permitted excerpt/locator retained, with provenance and known reuse limits; no semantic approval.
- `CONTEXT_MAPPED`: complete governing context, literal transcription, translation, aliases, modifiers and exceptions documented for the topic.
- `COMPARED`: independent source families compared with explicit agreements, differences and unresolved terminology. Comparison may reveal conflict.
- `REVIEW_READY`: exact source/condition/wording scope and required evidence frozen for a future source review; independently justified examples included where applicable. Non-executable scholarship need not invent chart fixtures.
- `SOURCE_REVIEWED`: actual source-review decision exists; report its exact verdict and limits, including disagreement or rejection. This label alone never means accepted.

Track `ACCESS_BLOCKED`, `RIGHTS_UNCLEAR`, `IDENTITY_UNRESOLVED`, `TEXT_CONFLICT` and `TERM_UNRESOLVED` as separate issue flags with a concrete next action. A blocked source does not block independent topics. Retain negative/disconfirming findings and prior versions rather than deleting them to improve metrics.

Maintain four independent dimensions on each topic summary:

1. **Collection/research:** the labels above and artifact access/reuse state.
2. **Source review:** exact accepted/limited/disagreed/unavailable result, edition/profile and immutable decision references. Use the existing independent source-review/comparator policy when acceptance is sought; a comparison note is not a fabricated reviewer judgment. An accepted review of one transcription is not multi-source corroboration.
3. **Runtime approval:** link an existing exact runtime claim/binding if one exists; otherwise `not_requested` or `not_approved`. Source-reviewed scholarship does not automatically become executable, and runtime-engineering work is outside this roadmap's present scope.
4. **Public-release permission:** retain existing withheld/closed gates independently of source or runtime acceptance. Rights to retain a text are also distinct from permission to publish personalized interpretation. No permission changes are made by this document.

Use existing stored decision vocabulary verbatim; these documentation labels neither replace the provenance layers nor weaken historical authentication, expert-verification or public-release gates.

## Focused backlog and sequencing

Items below are the research backlog, not approved runtime tasks. Initial bounded progress is recorded in the dated snapshot below; remaining acceptance criteria still apply. IDs `KR-*` identify this backlog only; preserve engineering IDs T030–T038. `READY` means sufficient direction to begin document research, not source approval. Work one bounded topic packet at a time; follow dependencies and move to another ready item when evidence is inaccessible.

- **KR-01 — P0 / IN_PROGRESS: inventory and rights baseline.** Audit existing source/edition records and retained packets before collecting more. Deliver a cited inventory note in the existing research area, grouping source families, actual readable assets, access/rights/identity gaps and priority acquisition actions across all five lanes. Done when every retained/shortlisted artifact has an explicit access/rights state, unknowns remain visible, and mirrors are not counted as independent books. Do not re-download or rewrite frozen evidence just to refresh its date.
- **KR-02 — P0 / IN_PROGRESS: terminology and interpretation-method pilot.** Start from existing domain/variant references and retained Chinese/Vietnamese passages. Document 正曜/主星, 吉星, 拱照, 空/耗, brightness and relation meanings with precise locators, ambiguity and examples of different readings. Deliver an annotated method comparison for one bounded topic, keeping quoted text, translation and editorial conclusions separate. Existing T019/T022 conflicts are evidence inputs, not presumed resolved. Complete comparison after KR-01 supplies an independent usable witness; otherwise retain a context map and the missing-source flag.
- **KR-03 — P0 / IN_PROGRESS: twelve-palace research index.** Build a section-level index for all 12 palaces, then a 14-major-star × 12-palace research grid (168 index cells, not 168 promised claims). Start detailed reading with Phụ Mẫu, Tử Tức and Tật Ách: record governing natal/day-night/brightness/relationship conditions before extracting individual statements. For every cell distinguish not searched, passage located, context mapped, conflicting or no passage found in the searched corpus. Link existing nine-palace notes without treating them as complete cells. Done when all 12 sections and the bounded grid have explicit evidence/gap states, not when more code matches charts.
- **KR-04 — P1 / IN_PROGRESS: multi-source star/palace pilot.** Compare Tử Vi and Thiên Lương across the 12-palace index in at least two independent textual source families, including a Vietnamese and a Chinese witness where usable. Preserve full cohost/adverse qualifications and note unavailable cells; then prioritize Thiên Phủ, Thiên Cơ and Thái Âm based on actual gaps. Done for the first two stars when each of their 24 cells has either a contextual comparison or an explicit unresolved/access gap. Two models, languages or mirrors of the same text do not satisfy source-family independence. The wider catalog remains backlog.
- **KR-05 — P1 / PENDING KR-02, relevant KR-03/04 contexts: combinations and exception dossiers.** Select a small batch from the existing unresolved/remediation lists by ambiguity and evidence value, including a relation ambiguity and a modifier/exception conflict. Link original decisions, surrounding passages, alternative parses and disconfirming cases; keep recognition, grade, breaking and interpretation separate. Done when each selected case has a bounded comparative disposition or a precise remaining evidence gap. No silent catalog/runtime correction.
- **KR-06 — P1 / PENDING KR-01, KR-02: school comparison and synthesis method.** Compare one shared topic across actually documented school/edition profiles. Record order of interpretation, weighting of cohosts/modifiers, contradictory cases and what each source leaves unspecified. Done when a reader can trace every proposed distinction to a source and identify what cannot be reconciled; no universal blended rule is required.
- **KR-07 — P1 / IN_PROGRESS: repository and dataset assessment.** Produce a small, rights-aware shortlist alongside the inventory, with pinned provenance, dependency/source-family map, licensing scope and concrete research use for each candidate. Include rejected or unusable candidates with reasons. Done when each shortlisted asset has an explicit lawful-use basis or a metadata-only hold, and software-derived expectations are distinguished from textual/domain evidence. No crawler, ingestion service, vector database or application feature is implied.

  **Initial KR-07 leads (Batch 1 assessments linked below; no blanket acquisition or reuse permission):**
  - [Renhuai123/ziwei-doushu](https://github.com/Renhuai123/ziwei-doushu): examine classical references, pattern predicates and released v4.0 generated interpretation data as research leads. Separate MIT code, CC BY 4.0 dataset terms and third-party quotations with different rights. Generated readings are not independent expert validation.
  - [x-haose/x-iztro](https://github.com/x-haose/x-iztro): compare structured knowledge packs, multilingual stable keys and documented pattern conditions. Trace its iztro ancestry; software parity does not corroborate an independent classical tradition.
  - [ziweiknows/ziwei-chat](https://github.com/ziweiknows/ziwei-chat): study evidence-grounded retrieval, question routing, answer checking and provenance presentation for future AI design. Apache-2.0 code licensing does not automatically cover bundled third-party texts.
  - [ziweiknows/ziwei-chart](https://github.com/ziweiknows/ziwei-chart) and its [por7/ziwei fork](https://github.com/por7/ziwei): UI/product references only, not two independent textual sources. Review GPL-3.0 upstream history and downstream notices before any code reuse; do not import implementations into this research phase.
  - Classical/Vietnamese reading leads: [紫微斗數全書 on Wikisource](https://zh.wikisource.org/wiki/紫微斗數全書/全覽) plus the already registered *Tử Vi Đẩu Số Tân Biên* (Thái Thứ Lang), *Tử Vi Hàm Số* and *Tử Vi Tổng Hợp* (Nguyễn Phát Lộc), *Tử Vi Nghiệm Lý* (Thiên Lương), and the Vũ Tài Lục translation/commentary. Verify exact text, edition, independent source family and permissions; a listing, scan or modern translation is not an authenticated or freely reusable edition.

  These are acquisition/research candidates, not source approvals or an extra canonical registry. Record actual access, edition/rights evidence, value, and hold/reject reasons in the KR-01/KR-07 research packet before promoting a source identity.
- **KR-08 — P2 / PENDING completed bounded dossiers: source-review handoff.** Select only stable comparative results for exact independent source review, preserving full contexts and disagreement records. Deliver source-scoped decisions or explicit unresolved outcomes through existing evidence infrastructure. Runtime activation/public release remain separately requested future work; a rejected or non-executable result is a useful research output.

Sequence: begin KR-01 and a bounded KR-02 context map; use findings to start KR-03's three uncovered palace sections and KR-04's first two stars. KR-06/07 can progress independently once their evidence dependencies are met. Expand only after reviewing the usefulness and diversity of the first dossiers; there is no deadline, source-volume quota or feature-delivery promise.

## Batch 1 progress — 2026-10-17

The [first substantive research packet](../knowledge/research/knowledge-first-batch-1/README.md) records actual reading, provenance and limits. It does not grant approvals or invoke AutoDev.

- **KR-01 — IN_PROGRESS; initial audit delivered:** assessment of all 14 registered sources and five edition records, with separate access, authentication, collation and rights states. Eleven provisional registered-source clusters are not eleven independently read books. Remaining: original-edition collation, rights clarification and acquisition follow-through.
- **KR-07 — IN_PROGRESS; initial assessment delivered:** all six requested repositories pinned and selected files inspected; shared source chains identified. Ranked shortlist includes a readable Chinese publisher preview, Vietnamese attributed text and new library/publisher leads. No bulk dataset download. Remaining: lawful acquisition of deep independent commentary and a usable Phi tinh/Tứ Hóa witness.
- **KR-02 — IN_PROGRESS; bounded pilot delivered:** five findings address absence terminology, explicit relational operands, Thiên Phủ qualifications, Tử Vi imagery and palace preambles. Actual Chinese/Vietnamese comparison is qualified by unresolved Vietnamese print attribution; no full cross-school consensus or review acceptance is claimed.
- **KR-03 — PREPARATION:** 12/12 section headings located; 3/12 priority preambles initially context-mapped. The 168 major-star/palace cells are not yet enumerated; no new cell-completion count is asserted. KR-04–KR-06/KR-08 remain pending their stated evidence dependencies.

Research-depth metrics were previously unbaselined. Batch 1 establishes record accountability at 14/14 sources and 5/5 editions, requested-repository assessment at 6/6, and the section/preamble figures above. No new original print authentication, source-review decision, runtime claim or public permission was produced. Historical engineering applicability figures were not rerun. Next priorities are the Hàm Số edition/Thiên Phủ comparison, original-scan collation, and deeper contextual cells in Phụ Mẫu/Tử Tức/Tật Ách; exact acquisition gaps are in the packet handoff.

## Batch 2 progress — 2026-10-17

[Batch 2](../knowledge/research/knowledge-first-batch-2/README.md) began from main `05e5c2d` after PR #64 merged. It preserves Batch 1 and stores actual conditional knowledge in [nine structured research records](../knowledge/research/knowledge-first-batch-2/knowledge-records.json), each linked to its dossier and byte-identified evidence. Research-storage acceptance includes unresolved/disputed readings and is separate from source review, runtime approval and public permission. Runtime-consumed registries and historical decisions are unchanged.

- **KR-02 — IN_PROGRESS:** contextual comparisons deepen named adverse sets, reciprocal cohost scope, brightness/day-night dependencies and the difference between a general favorable phrase and subsequent qualified branches. Universal 吉星/四殺 rosters, 無正曜/無星曜 equivalence, ambiguous punctuation and original-edition readings remain unresolved. No source-review verdict was produced.
- **KR-03 — IN_PROGRESS:** the lightweight [14 × 12 index](../knowledge/research/knowledge-first-batch-2/major-star-palace-index.json) now has 168/168 cells with reproducible literal locators in one retained corpus. Full sections for Phụ Mẫu, Tử Tức and Tật Ách were read in related iztro/Wikisource witnesses. Nine cells have manually researched records; 159 remain passage-location depth only. Cohost references are distinguished from standalone entries; previous approved evidence is not downgraded by these conservative navigation statuses.
- **KR-04 — IN_PROGRESS, bounded pilot only:** studied Phụ Mẫu × Tử Vi/Thiên Lương/Thái Dương/Thái Âm; Tử Tức × Tử Vi/Thiên Lương; Tật Ách × Tử Vi/Thiên Lương/Thiên Phủ. Five records are COMPARED, two CONFLICTING, two CONTEXT_MAPPED; the seven comparisons use an independently authored Vietnamese attribution with unresolved print identity. The required broader twelve-palace/two-family pilot is not complete. Thiên Lương/Tật Ách supports cohost-only scope; no standalone interpretation was invented.

New evidence questions include Nhật–Lương's differing reciprocal Phụ Mẫu wording, final-clause adverse scope in Lương/Tử Tức, and Kiếp Sát/Không Vong identity in Phủ/Tật Ách. The official original-scan lead returned HTTP 403; no print collation/authentication or bulk book acquisition occurred. Prioritize those disputes and an independent, edition-identified Tật Ách commentary next. KR-01/KR-07 acquisition gaps and KR-05/KR-06/KR-08 remain subject to their prior requirements. Existing runtime applicability was not rerun; source review, runtime and public-release gates are unchanged.

## Batch 3 progress — 2026-10-17

[Batch 3](../knowledge/research/knowledge-first-batch-3/README.md), based on current main `af410ab`, persists **14 new research records**: eleven new star/palace cases, two distinct witness supplements to earlier Tật Ách cases and one textual-layer terminology record. Historical Batch 1/2 and their exact evidence remain unchanged. The [cumulative reference](../knowledge/research/KNOWLEDGE_RECORD_INDEX.json) links records to their owning files without creating duplicate knowledge bodies or a runtime registry.

- **KR-02 — IN_PROGRESS:** source-specific day/night scope and internal Thiên Lương/Mệnh brightness variants are preserved. The apparent eighteen-正曜 roster occurs in an HTML tip block: its origin is unresolved, so it does not settle a classical universal definition. Multiple 耗 uses and clause-specific 四殺/空亡/劫殺 remain scoped questions. No original-edition authentication or global normalization follows.
- **KR-03 — IN_PROGRESS:** navigation remains 168 cells; substantive research grows **9 → 20/168 (11.90%)**, now represented in all twelve palaces. The other 148 cells remain at literal-location depth in this research series. The unchanged historical index and cumulative references distinguish paragraphs, cohost mentions and actual case records.
- **KR-04 — IN_PROGRESS:** additional cases cover Mệnh/Tử Vi, Thiên Phủ, Thiên Lương; Quan Lộc/Thiên Lương; Tài Bạch/Thiên Phủ; Phúc Đức/Thái Âm; Thiên Di/Thái Dương; Điền Trạch/Thái Âm; Nô Bộc/Thiên Phủ; Phu Thê/Thái Dương; Huynh Đệ/Thái Âm. A new author-published Chinese witness supplements Thiên Lương/Tật Ách, and an exact Hàm Số Phủ/Tật subsection improves that comparison. The complete two-family, twelve-palace Tử Vi/Thiên Lương target is still incomplete.

Cumulative structured research: **23 records**, 20 contextual cells, **18 cells compared including disputes**, four cells with CONFLICTING status and five with any explicit contradiction flag. The last two metrics differ because a COMPARED record may link an unresolved contradiction. Quanshu transmission, attributed Hàm Số and author-published 令东来 commentary are distinct textual/authored families with identity/ancestry limits; mirrors and embedded quotations are not independent books. The new internal brightness and marriage-timing tensions join the still-unresolved Nhật–Lương and Tử–Tham/Phụ Mẫu disputes.

Original-scan and lecture-PDF access gaps were bounded, then research continued from readable material. No source text/book/dataset was bulk imported. New source-review decisions, runtime approvals and public-release permissions remain zero; all public interpretation/AI narration gates stay closed. T034, prior approved evidence, runtime-consumed registries, formulas and application files are unchanged. Batch 4 priorities are exact edition collation for disputes, an independently authored Phủ/Nô and Âm/Huynh comparator, and remaining Thiên Cơ/Tử Vi/Thiên Lương cells. KR-05/KR-06/KR-08 acceptance criteria have not been bypassed by this research.

## Batch 4 progress — 2026-10-17

[Batch 4](../knowledge/research/knowledge-first-batch-4/README.md), based on main `a99b66f`, adds **14 persisted records**: nine Thiên Cơ cases (Mệnh, Quan, Tài, Phúc, Di, Điền, Nô, Phu Thê, Huynh), Tử Vi/Quan, Thiên Lương/Tài, two linked exact-case witness supplements and one source-specific conditional-method record. The [cumulative index](../knowledge/research/KNOWLEDGE_RECORD_INDEX.json) now points to **37 records / 31 contextual cells**; **137/168** cells remain at literal-location depth. Two supplements enrich existing cells rather than increasing the new-cell count of eleven.

- **KR-02 — IN_PROGRESS:** Cơ–Lương/Điền preserves the explicit absence of named adverse stars without inventing its converse. A separate method record retains one author's assistant/cohost/related-palace exception. Cơ brightness differences and suspected Cơ/Quan or Hàm Số wording remain source-scoped; no global hierarchy or scoring formula is introduced.
- **KR-03 — IN_PROGRESS:** 31/168 cells (**18.45%**) now have substantive contextual records. All twelve palaces remain represented; the 168-cell denominator excludes auxiliary stars, methods and arbitrary combinations. It measures research depth, not chart applicability or interpretation validity.
- **KR-04 — IN_PROGRESS:** all 31 contextual cells now have a performed comparison, including partial overlap/disputes. Newly read author-published Phủ/Nô and Âm/Huynh paragraphs fill the two exact-placement acquisition gaps, without validating historical quantities or overwriting Batch 3's CONTEXT_MAPPED snapshots. Remaining Tử Vi/Thiên Lương cells and full twelve-palace depth are still incomplete.

Five cells have a CONFLICTING-status record; nine have any explicit contradiction/uncertainty flag. [Ten research dispositions](../knowledge/research/knowledge-first-batch-4/dispositions.json) carry forward old questions and new ambiguities; **none is RESOLVED_WITH_EVIDENCE**. The three known textual/authored families remain Quanshu, attributed Hàm Số and 令东来: new URLs by one author do not add independent families. No original print authentication or school consensus was established. Dynamic author-page observation hashes are distinguished from retained, replayable source-span hashes.

Source-review/runtime approvals remain zero for the new research; public interpretation, AI narration and release gates remain closed. T034 and T030–T038 history, Batch 1–3 packet bodies, source registries, runtime claims and decisions are preserved. The only historical-tool maintenance adds Batch 4 to the explicit index refresh inputs and preserves Batch 3's own counters. No application code, technical review loop or full CI was run.

**Next bounded research:** obtain edition-identified pages for Cơ brightness and Cơ/Quan wording; deepen Cơ/Phụ Mẫu, Tử Tức and Tật Ách with their actual preambles; choose remaining Tử Vi/Thiên Lương gaps from the index; compare the assistant exception with another author at the same placement. Continue exact-page acquisition for prior disputes only with a new usable route, while progressing independently on readable cases. The [Batch 5 handoff](../knowledge/research/knowledge-first-batch-4/README.md#batch-5) owns concrete next steps.

## Batch 5 progress — 2026-10-17

[Batch 5](../knowledge/research/knowledge-first-batch-5/README.md) verified PR #67 merged and started from fetched main **`0bb82f9`**. Recalculation from committed records confirmed the 37-record/31-cell/10-open-disposition baseline. It adds **11 persisted records**: Cơ/Phụ Mẫu, Tử Tức, Tật Ách; Vi/Tài, Di; Lương/Phu, Di; two linked same-family digital collations; and two separate source-method records. Historical Batch 1–4 packet bodies, tools and decisions are unchanged.

- **KR-02 — IN_PROGRESS:** source-specific method records preserve Q3's examination order and conditional phá/cứu branches separately from Hàm Số's classification and palace scope. The assistant/cohost exception is compared without pretending different-palace examples confirm the exact Mệnh/Phụ configuration. No common score, exhaustive precedence system or school consensus follows.
- **KR-03 — IN_PROGRESS:** **31 → 38/168 contextual cells (22.62%)**, with **130** remaining at locator depth. Cơ now has contextual records at all 12 palaces, while branch depth, exact editions and meaning remain incomplete. Supplements and method records do not add cells. Current [index helper](../knowledge/research/knowledge-first-batch-5/refresh-index.mjs) owns the four explicit batch inputs; historical helpers remain frozen.
- **KR-04 — IN_PROGRESS:** **38 cells** have performed authored-source comparisons, including partial overlap/disputes. New records retain palace preambles and cohost/adverse conditions; Tử Vi/Thiên Lương still have **nine of 24 cells** without contextual records. Two new Wikisource collations remain same-family context mapping, not independent confirmation or extra compared cells.

Cumulative research is **48 records**: 44 star/palace records across 38 cells and four non-cell records. Seven cells have CONFLICTING status; twelve have explicit flags. All ten prior dispositions are carried forward unchanged, with new observations; four new bounded questions bring the active [disposition list](../knowledge/research/knowledge-first-batch-5/dispositions.json) to **14 unresolved, zero RESOLVED_WITH_EVIDENCE**. Cơ–Lương/Tử branch wording, the Cự Lương string in V's Cơ/Tật discussion and Vi–Phá/Di scope remain explicit rather than silently corrected.

Read families remain Quanshu transmission, attributed Hàm Số and 令东来 commentary. Wikisource revision1963110 preserves the difficult Cơ/Quan strings and Q brightness labels, but does not authenticate a print original or decide which reading is correct. A bounded new catalog/preview route failed; no original target page was obtained. Modern source bodies were not copied. Rights/edition/school limitations, positive and negative evidence and exact next actions are retained with the packet.

Research validation checks identities, spans, historical hashes, cumulative metrics, all ten carry-forwards and research-only diff scope. Small tests exercise only the new research validator/helper. No application tests, AutoDev, technical review loop, app/runtime change or new approval occurred. T034 is still unapproved; source review and expert verification were not executed; public interpretation, AI narration and release permissions stay closed. These metrics describe research progress, not chart applicability, prediction accuracy or production readiness.

**Batch 6:** acquire identified print pages for the disputed Cơ clauses; seek an independent author on the exact Cơ–Lương/Tả–Hữu Mệnh/Phụ configuration; prioritize remaining Vi/Phu and Lương/Điền or cohost-only Phúc cases; investigate Q3's lộc nguyên and conditional order without a universal hierarchy. See the [concrete handoff](../knowledge/research/knowledge-first-batch-5/README.md#batch-6).

## Batch 6 progress — 2026-10-17

[Batch 6](../knowledge/research/knowledge-first-batch-6/README.md) started from fetched main **`d95a4cd`** after confirming PR #68 merged. Recomputed committed baseline: 48 records, 38/168 contextual cells, 130 locator cells, 14 open dispositions; Cơ contextual at 12/12 palaces. Historical Batch1–5 evidence, tools and decisions remain frozen.

- **KR-02 — IN_PROGRESS:** a newly read Wang-attributed `鬥數零談` witness offers a partial Cơ–Lương/assistant comparator. It lacks the exact Vi/Phụ receiving-assistance endpoint and includes additional Xương/Khúc; it cannot confirm the full exception or universal precedence. Edition and shared-source dependencies remain provisional.
- **KR-03 — IN_PROGRESS:** three new cells, **Vi/Phu, Lương/Điền, Lương/Phúc**, raise contextual coverage **38 → 41/168 (24.40%)**, leaving 127 at locator depth. The Lương/Phúc classical material is cohost-only; no missing standalone entry was invented. Tử Vi/Lương still have six of 24 contextual gaps.
- **KR-04 — IN_PROGRESS:** five linked, same-family image collations deepen Cơ/Mệnh, Tử, Tật, Quan and Phủ/Nô. An actual old-print reproduction reads Quan `為良不見…` and Phủ/Nô `衛家`, while retaining the Tử寅申 versus natal辰戌 mismatch in the same artifact. These are source-scoped observations, not edits to the retained corpus or authentication of an entire original edition.

The [packet](../knowledge/research/knowledge-first-batch-6/evidence.json) preserves observed title/compilation/publisher credits, the visible library stamp/labels, digital leaf/pane locators and short manual transcripts. The uploader's 1600 date and custody chain remain unauthenticated; print folio/year/editionId remain null. No images, OCR corpus, full PDF or modern book bodies were committed. The old scan is one Quanshu family, not a new author. Three known families plus one provisional Wang authorship do not establish four historically independent traditions; Ling quotations and shared ancient sayings are explicit dependencies.

Cumulative **57 records** comprise 52 star/palace records across 41 cells and five non-cell records. All 41 cells have performed authored comparisons including partial/disputed overlap; seven have CONFLICTING status and 12 have flags. [Fourteen dispositions](../knowledge/research/knowledge-first-batch-6/dispositions.json) retain all previous fields with additive observations; **zero RESOLVED_WITH_EVIDENCE**. Narrow scan readings improved, while exact editions, full assistant configuration, V2179 and explanatory glosses remain open.

Current [refresh helper](../knowledge/research/knowledge-first-batch-6/refresh-index.mjs) adds the Batch6 file explicitly; validation covers source/span identity, manual-note integrity, independent cell accounting, all 14 carry-forwards, 83 historical hashes and research-only scope. No AutoDev, application code, technical review loop, full CI, source-review approval, runtime approval or release-gate change. T034 remains unapproved; public interpretation and AI narration stay closed.

**Batch 7:** authenticate the new reproduction against official catalog/colophon; collate exact Cơ wordings with another edition and V2179 with its own print; seek a complete assistant-configuration comparator; select from Vi/Tật–Nô–Điền–Phúc and Lương/Huynh–Tài. The [bounded handoff](../knowledge/research/knowledge-first-batch-6/README.md#batch-7) owns precise next steps.

## Batch 7 progress — 2026-10-17

[Batch7](../knowledge/research/knowledge-first-batch-7/README.md) starts from fetched main811655f/mergedPR69 and adds three records: Vi/Nô, Lương/Huynh and one non-cell assistant-operand supplement. Full primary governing contexts and reciprocal clauses are mapped; cumulative**60records/43contextual cells/125locator cells**, with41previously authored-compared cells. Two new comparisons are within one source witness, not new independent authors.

The Batch6handoff listed two already-covered cells; [explicit correction](../knowledge/research/knowledge-first-batch-7/corrections.json) preserves its historical files and identifies actual remaining Vi/Huynh, Vi/Điền, Vi/Phúc and Lương/Nô. Official catalogue/IA/printed Hàm Số routes fail at proxy CONNECT403; no fresh images/pages or authenticated edition. The four prior scan/digital variants and exact assistant exception remain unresolved. All14dispositions stay open; none evidence-resolved. Source registry, T030–T038, T034unapproved state and all runtime/public gates unchanged.

The [Batch8handoff](../knowledge/research/knowledge-first-batch-7/HANDOFF_BATCH_8.md) owns the next adaptive step after the independent Batch7checkpoint is validated and committed. No AutoDev, app/E2E/full CI or new platform.

## Batch 8 progress — 2026-10-17

[Batch 8](../knowledge/research/knowledge-first-batch-8/README.md) was planned after validated Batch 7 commit `5d7757245fe2f046756156f32953a3e7e52dc8c4`. Four source-scoped records map Vi/Huynh, Vi/Điền, Vi/Phúc and Lương/Nô with complete retained governing sections. Coverage rises **43 → 47/168**, with **64 records and 121 locator-only cells**. All 24 Vi/Lương cells now have some context, including cohost-only Lương/Phúc; full interpretation is not complete. Four intra-witness comparisons add zero independent authors; authored-compared cells stay 41.

Three scoped Vi–Phá questions retain reciprocal wording and surrounding conditions rather than selecting a preferred outcome. All 14 earlier dispositions retain every field; there are now **17 open, zero evidence-resolved**. Seven cells retain CONFLICTING research status; 15 carry question flags. Modern original access remains unavailable; Batch 7 CONNECT failures were not needlessly repeated. No new authenticated edition or source body was acquired.

The [methodology comparison](../knowledge/research/knowledge-first-batch-8/METHODOLOGY.md) separates freshly read retained Q contexts from secondary Hàm Số/Ling/provisional Wang research notes. The [seven-sample audit](../knowledge/research/knowledge-first-batch-8/AUDIT.md) adds one explicit schoolScope metadata clarification without editing historical records. No universal score, new source decision or approval follows. Batch 7 and all previous evidence remain hash-protected. No AutoDev, runtime, app CI, browser or release-gate changes; T034 remains unapproved.

The [Batch 9 handoff](../knowledge/research/knowledge-first-batch-8/HANDOFF_BATCH_9.md) prioritizes complete Vi–Phá pages/glosses, official artifact identification, exact independent assistant configuration and deeper independent comparisons. It does not start Batch 9.

## Batch 9 progress — 2026-10-17

[Batch9](../knowledge/research/knowledge-first-batch-9/README.md) starts from fetched main `52f578e` / merged PR70. One non-cell source-scope supplement uses freshly read pinned Quanshu Q&A and juan1 alongside full palace entries. It constrains Vi–Phá branch/relation comparisons without choosing a Huynh quantity, property outcome or Phúc reading. Same-family context adds no independent author. **65 records / 47 contextual cells / 121 locator-only cells / 41 authored-compared cells**; **17 open, zero evidence-resolved**.

All previous disposition fields and 132 historical hashes are preserved. Official NDL metadata access remains CONNECT-blocked; edition, printed pages, exact assistant configuration and previous variants remain unresolved. No AutoDev, source/runtime/public approval or application changes. The [Batch10 handoff](../knowledge/research/knowledge-first-batch-9/HANDOFF_BATCH_10.md) requires adaptive planning after the validated commit, then bounded new-star contexts, depth/audit and a read-only readiness assessment.

## Batch 10 progress — 2026-10-17

[Batch10](../knowledge/research/knowledge-first-batch-10/README.md) was planned after validated Batch9 commit `001948d`. Four new cells — Phủ/Quan, Âm/Tài, Dương/Quan, Đồng/Phúc — and two linked old-cell depth supplements bring **65 → 71 records, 47 → 51/168 contextual cells and 121 → 117 locator-only cells**. Phủ/Tài was already covered and was not duplicated. All six comparisons are same-family; authored-compared cells stay41. Seven cells retain CONFLICTING status;17carry explicit flags.

The full selected palace/star/Q&A contexts preserve generic versus named adverse groups, relation endpoints, brightness and temporal qualifiers. New B10D18 preserves Âm/Mùi labels利益versus陷 without choosing a table. All17old questions and history remain unchanged; **18open/0evidence-resolved**. No new independent author, authenticated edition, printed page or source approval. The depth matrix, source-specific methodology and six-sample audit record missing semantics without inventing them.

The [read-only readiness assessment](../knowledge/research/knowledge-first-batch-10/READINESS_ASSESSMENT.md) distinguishes71unreviewed research records from14existing narrowly approved internal claims, all publicly withheld and not expert verified. It recommends focused research and source-review preparation; no new engine/pilot/AutoDev or runtime activation. All156historical hashes protect Batch9, earlier evidence and the read-only contracts inspected. The [Batch11 handoff](../knowledge/research/knowledge-first-batch-10/HANDOFF_BATCH_11.md) identifies source/gloss and unstudied-star priorities; Batch11 has not begun. Public gates and T034 remain unchanged.

## Batch 11 progress — 2026-10-17

[Batch11](../knowledge/research/knowledge-first-batch-11/README.md) starts from fetched main `a6797e6` / mergedPR71. Eight complete standalone Quan/Tài contexts for Vũ, Liêm, Tham and Cự raise **71→79records,51→59/168contextual cells,117→109locator-only cells**. Each of these previously zero-cell stars now has two cells; Tướng/Sát/Phá remain zero. Full star/Q&A/palace contexts preserve relation, brightness, continuation, generic operands and age/temporal ambiguity. All new comparisons are same-family CONTEXT_MAPPED; authored-compared cells stay41.

All18historical dispositions remain open, zero evidence-resolved. No new independent author/edition authentication/source approval;184historical hashes protect Batch10and earlier evidence/decisions. Public/runtime gates, T034 and T030–T038 remain unchanged. The [Batch12handoff](../knowledge/research/knowledge-first-batch-11/HANDOFF_BATCH_12.md) calls for adaptive remaining-star contexts, depth audit and source-review preparation only after the validated commit; no AutoDev/application implementation.

## Batch 12 progress — 2026-10-17

[Batch12](../knowledge/research/knowledge-first-batch-12/README.md) was planned after validated11commit `285a838`. Six complete standalone contexts for Tướng/Quan–Tài, Phá/Quan–Tài and Sát/Quan–Di raise **79→85records,59→65/168contextual cells,109→103locator-only cells**. Sát/Tài is not invented from cohost continuations. Allseven formerly zero-cell stars now have two own contexts, without implying complete interpretation. Allnew comparisons remain within-source; authored-compared cells stay41. All18dispositions remain open, zero evidence-resolved;203historical hashes preserve11and earlier evidence.

The conditional-method analysis distinguishes different operands/configurations, relation/time and unresolved disagreement without scoring/precedence. Seven-sample depth audit preserves cohost-only and modern-original limitations. [Source-review preparation](../knowledge/research/knowledge-first-batch-12/SOURCE_REVIEW_PREPARATION.md) yields **NO_ELIGIBLE_CANDIDATE**; no actual approval process or runtime predicate is created. The [assessment](../knowledge/research/knowledge-first-batch-12/READINESS_ASSESSMENT.md) prioritizes independent acquisition and modifier/exception completeness over raw record count. Existing14internal claims and allpublic/source/runtime gates remain unchanged; no AutoDev/app implementation. [Batch13handoff](../knowledge/research/knowledge-first-batch-12/HANDOFF_BATCH_13.md) is recommendations only.

## Quality metrics and research completion

Report a dated snapshot after each bounded research batch, with scope/denominator, source and edition references, unresolved counts and comparison to the previous snapshot. Store results with that topic packet, not in a new dashboard/framework. Initial documentation audit establishes 14 registered sources/five editions and the recorded engineering figures above; the research-depth metrics below were initially **not baselined**; the dated Batch 1–6 snapshots above now supply bounded denominators. Do not fill them from filenames or historical headline counts.

- **Inventory accountability:** artifacts with recorded access, identity, pin/hash where available and rights state / all inventoried artifacts; separately report usable, inaccessible and rights-unclear totals. First inventory target: 100% explicit states, not 100% permission or authenticity.
- **Independent breadth:** distinct readable textual source families, editions, languages and evidenced school profiles per topic. Report mirrors, shared upstream texts and software references separately. Pilot target: two independent textual families where available, with gaps shown rather than forced agreement.
- **Palace and star depth:** context-mapped palace sections /12 and explicitly indexed major-star/palace cells /168; separately count cells with two-family comparison, modifiers, exceptions and unresolved terms. Indexing every cell does not mean every cell has source-reviewed knowledge. Minor-star expansion uses a separately named, bounded catalog denominator.
- **Traceability and contextual completeness:** reviewed dossier statements with exact source/edition/locator, original span or permitted reference, translation, governing context and retained modifiers/exceptions / all statements in the reviewed batch. Target every statement traceable or explicitly marked unsupported; extraction count is not semantic coverage.
- **Disagreement visibility:** compared topics with agreement, variant, conflict, missing source and missing terminology, plus closure reasons and reopened cases. Do not optimize for a high acceptance rate or count unresolved cases as failures to be hidden.
- **Review quality:** exact source decisions by verdict and scope, independent reviewer evidence and fixture provenance where applicable; distinguish source review from historical authentication, expert verification and empirical validation. No count alone grants approval.
- **Engineering and release separation:** retain runtime claim counts, fixed-cohort applicability/overlap/per-palace coverage and public permissions as separate columns when reported. The recorded 56.16% is a regression/applicability observation; increasing it is not this phase's success criterion. No new runtime measurements or approval changes were performed for this roadmap adoption.

A batch is complete when its question and searched corpus are bounded, retained material has provenance/rights states, contextual comparisons and negative findings are traceable, unresolved issues have next actions, and existing frozen evidence/decisions are preserved. Full knowledge completeness, historical authenticity and prediction validity must not be inferred from this research completion condition.

## Documentation ownership and engineering handoff

This file owns the active research strategy, priorities, statuses and quality definitions. [sources.json](../knowledge/sources.json) owns registered identities; topic packets own collected evidence and comparative results; existing decisions own exact source verdicts; current bindings own executable scope; release permissions remain separately governed. [Documentation navigation](../README.md) and the [canonical map](../engineering/meta/CANONICAL_SOURCES.md) point here.

[Master Plan V2](AUTODEV_MASTER_PLAN_V2.md) retains engineering history/backlog, and [Sprint 9–14](ROADMAP_SPRINT_9_14.md) retains the previous conditional engineering sequence. They do not schedule new features ahead of this research phase. A future explicitly requested engineering task may reuse AutoDev and its normal readiness/testing/review gates, naming the exact research evidence it consumes; this roadmap does not authorize that transition or change the previous invocation's budget.

## Knowledge-First Batch 13 checkpoint

[Source identity/conflict audit](../knowledge/research/knowledge-first-batch-13/README.md) preserves85records/65contextual cells and18open dispositions. NDL SRU blocked before origin; no new original edition or independent witness. Continue bounded standalone contexts in Batch14; no source approval or runtime changes.

## Knowledge-First Batch 14 checkpoint

[Deep Vũ/Liêm/Tham/Cự Điền–Phúc research](../knowledge/research/knowledge-first-batch-14/README.md): eight new standalone contexts,93records/73contextual/95locator-only. Full continuations, source ambiguities and terminal clauses retained; eight same-family comparisons, no new independent author.18open/0resolved; no approval or activation.

## Knowledge-First Batch 15 checkpoint

[Tướng/Sát/Phá complete contexts](../knowledge/research/knowledge-first-batch-15/README.md): six new standalone contexts,99records/79contextual/89locator-only. Sát uses Nô and Phúc; no invented Sát/Điền or Sát/Tài standalone. Terminal gender claim retained as unverified historical text, no personal inference.18open/0resolved; all new comparisons same-family, no source approval.

## Knowledge-First Batch 16 checkpoint

[Modifier/relation/exception analysis](../knowledge/research/knowledge-first-batch-16/README.md):20bounded documentation matrix topics and semantic audit, zero new indexed records.99records/79contextual/89locator-only unchanged. Distinguishes named/generic operands, host/beneficiary, missing relations, natal/temporal layers and terminal exclusions. No scoring, runtime rules or approval.

## Knowledge-First Batch 17 — consolidated current checkpoint

[Final maturity, readiness and next roadmap](../knowledge/research/knowledge-first-batch-17/README.md): 99 records (92 star/palace and 7 non-cell), 79/168 contextual cells (47.02%), and 89 locator-only cells. The 41 historically authored-compared cells include partial and disputed scopes. All 18 dispositions remain open; none is resolved with evidence. No new independent author or original edition was authenticated.

All 168 cells have a non-exclusive research-depth assessment. The 20 methodology topics are documentation, not approved rules. Source-review preparation remains **NO_ELIGIBLE_CANDIDATE**: all 99 research records have source review unexecuted, while the separate 14 internal claims remain publicly withheld. Continue targeted source, glossary and independent exact-context research; formal review requires its actual entry criteria, and an engineering pilot requires separate authorization. No AutoDev, merge, deployment or runtime/public-gate change.

## Knowledge-First Batch 18 checkpoint

[Evidence-layer and textual audit](../knowledge/research/knowledge-first-batch-18/README.md): ten scoped cases, no new indexed records. Two new institutional catalogue routes denied before origin. Retained S145/S147 notes separated from fresh image authentication; source/predicate gaps remain explicit.99records/79contextual/18open/0resolved; no new independent author, edition or approval.

## Knowledge-First Batch 19 checkpoint

[Deep Đồng and Phủ contexts](../knowledge/research/knowledge-first-batch-19/README.md): eight new Đồng cells and PhủĐiền/PhuThê, ten full standalone records with governing preambles/continuations and modifier analysis.109records/89contextual/79locator-only; Đồng9contexts,Phủ7. New comparisons are all same-family;41historicallyauthored-compared cells remain; two newly recorded Đồng questions bring open dispositions to20,0resolved. No source/runtime/public approval.

## Knowledge-First Batch 20 — current consolidated checkpoint

[Semantic completeness, maturity and next roadmap](../knowledge/research/knowledge-first-batch-20/README.md): 109 records (102 star/palace and 7 non-cell), 89/168 contextual cells (52.98%), and 79 locator-only cells. Ten representative old/new cases were audited. There are 20 open dispositions (18 inherited plus 2 new Đồng questions), none resolved with evidence.

The 104 comparison objects remain distinct from the 41 historically authored-compared cells, which include partial/disputed scopes. No new independent exact authored match or edition authentication. Source-review preparation remains **NO_ELIGIBLE_CANDIDATE**; all 109 research source reviews are unexecuted, and the separate 14 internal claims remain publicly withheld. Continue targeted source, glossary and independent-context research. Formal review and any future authorized engineering pilot retain their actual entry gates. No AutoDev, runtime or public-permission change.

## Batch 21 — evidence-first checkpoint

[Focused Đồng textual research and blocker matrix](../knowledge/research/knowledge-first-batch-21/README.md) concludes **NO_MATERIAL_EVIDENCE_GAIN**. A newly read raw Markdown pin repeats the same unresolved Quan and Canh-branch strings; general modern prose is not independent exact-configuration evidence. B19D19/B19D20 remain open, no candidate qualifies. Canonical index unchanged:109records/89contextual/104comparisonobjects/20open/0resolved; all source/runtime/public gates preserved. Next task is an identified complete Quanpage and exact authored gloss, not automatic coverage expansion.

## Coverage expansion — Batch 22

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-22/README.md): 117 records /97 contextual /71 locator-only; +8 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 23

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-23/README.md): 127 records /107 contextual /61 locator-only; +10 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 24

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-24/README.md): 133 records /113 contextual /55 locator-only; +6 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Batches22–24 final coverage and depth decision

Current canonical index:133records (126star/palace+7non-cell),113/168contextual (67.26%),55locator-only. Huynh/Tử14each; eight supporting-star documentation findings add zero indexed records. New24comparisons allwithin-source, total128objects;41historicallyauthored-comparedcells includepartial/disputedscopes.20open/0resolved,0eligiblecandidates,133unreviewed/not-runtime-approvedrecords;14existinginternalclaims remain publiclywithheld.

Read [final maturity](../knowledge/research/knowledge-first-batch-24/MATURITY_ASSESSMENT.md), [semantic audit](../knowledge/research/knowledge-first-batch-24/SEMANTIC_AUDIT.md), [readiness](../knowledge/research/knowledge-first-batch-24/SOURCE_REVIEW_READINESS.md) and [next roadmap](../knowledge/research/knowledge-first-batch-24/POST_BATCH_24_ROADMAP.md). Independent discovery was deliberately deferred for this run; no blocked route repeated. Recommended next primary direction is independent evidence acquisition when genuinely new lawful readable access exists, with remaining complete Mệnh/Phụ/Tật/Nô/Di coverage as secondary work. No automatic newbatch, sourceapproval, AutoDev or engineering authorization.

## Coverage expansion — Batch 25

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-25/README.md): 141 records /121 contextual /47 locator-only; +8 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 26

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-26/README.md): 150 records /130 contextual /38 locator-only; +9 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 27

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-27/README.md): 160 records /140 contextual /28 locator-only; +10 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 28

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-28/README.md): 160 records /140 contextual /28 locator-only; +0 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 29

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-29/README.md): 160 records /140 contextual /28 locator-only; +0 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 30

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-30/README.md): 160 records /140 contextual /28 locator-only; +0 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Post-Batch30 current research state

160records(153star/palace+7non-cell),140/168contextual(83.33%),28locator-only,155comparisonobjects;41historicallyauthored-comparedcellsincludepartial/disputedscopes.27newcontexts25–27,13methodfindings28and6formations/6relations29; no indexedaddition28–30.20open/0resolved,0eligiblecandidate,newindependentsource0.14existinginternalclaimsremainwithheld. Read [A–Fassessment](../knowledge/research/knowledge-first-batch-30/PER_STAR_PALACE_ASSESSMENT.md), [domainreadiness](../knowledge/research/knowledge-first-batch-30/DOMAIN_GAPS.md) and [nextroadmap](../knowledge/research/knowledge-first-batch-30/POST_BATCH_30_ROADMAP.md). RecommendB:newidentifiedreadableindependentevidencewithspecificentry/exitcriteria;A/Csecondary;Drequiresseparateauthorization/exactapprovedscope. NoautomaticBatch31,AutoDev,sourceapproval,merge/deploy.

## Coverage expansion — Batch 31

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-31/README.md): 171 records /151 contextual /17 locator-only; +11 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Coverage expansion — Batch 32

[Validated research checkpoint](../knowledge/research/knowledge-first-batch-32/README.md): 171 records /151 contextual /17 locator-only; +0 complete contexts. Same-family comparison only; 20 open/0 resolved, no new approvals. Current coverage instruction defers independent source discovery without resolving its blockers.

## Knowledge hardening — Batch 33

[Consolidated checkpoint](../knowledge/research/knowledge-first-batch-33/README.md): 171 records, 151/168 contextual cells and seventeen remaining locators. Four scopes screened against all ten Source Review entry criteria; zero eligible candidates, no formal review or new approval. Canonical index unchanged since Batch 31.

[Next bounded research option](../knowledge/research/knowledge-first-batch-33/NEXT_STEP.md): recover selected readable Nô Bộc contexts from the existing corpus. Remaining gaps comprise nine readable unselected cells, five Mệnh layer analyses and three cases without standalone evidence in the inspected section. External evidence intake follows the [future integration checklist](../knowledge/research/knowledge-first-batch-33/CLAUDE_INTEGRATION_CHECKLIST.md) only when separately authorized and independently verified. No automatic next batch, engineering or release transition.

## Research checkpoint — Batch 34

[Packet](../knowledge/research/knowledge-first-batch-34/README.md): 171 records, 151/168 contextual, 17 locator-only. Printed-image verification remains unavailable under observed proxy denial; no source approval, independent-author increase or runtime/public permission change.

## Research checkpoint — Batch 35

[Packet](../knowledge/research/knowledge-first-batch-35/README.md): 185 records, 165/168 contextual, 3 locator-only. Printed-image verification remains unavailable under observed proxy denial; no source approval, independent-author increase or runtime/public permission change.

## Research checkpoint — Batch 36

[Packet](../knowledge/research/knowledge-first-batch-36/README.md): 185 records, 165/168 contextual, 3 locator-only. Printed-image verification remains unavailable under observed proxy denial; no source approval, independent-author increase or runtime/public permission change.

## Post-Batch36 decision

Retained-source recovery added fourteen contexts: all nine readable own palace entries and five explicit natal Mệnh layer dossiers. Current inventory is 185 records /165 contextual /3 locator-only. The three own-entry limitations remain Sát/Tài, Sát/Điền and Tham/Tật; no further promotion is justified by existing cohost material.

The archive catalog/IIIF host was denied by the current proxy: zero images read, zero printed findings integrated, no source-registry change. All fourteen current claim approvals remain unchanged and withheld. Five scopes were screened against fifty entry criteria; no eligible new candidate or independently justified fixture design was produced.

Recommend [future verified Vietnamese comparison](../knowledge/research/knowledge-first-batch-36/NEXT_DECISION.md) only after separate authorization and actual passage/edition verification, with the [translator-versus-commentator interface](../knowledge/research/knowledge-first-batch-36/VIETNAMESE_HANDOFF.md). Print re-verification also needs a permitted archive session, not repeated denied requests. See [exact blockers](../knowledge/research/knowledge-first-batch-36/SEMANTIC_BLOCKERS.md) and [maturity](../knowledge/research/knowledge-first-batch-36/MATURITY_ASSESSMENT.md). No automatic Batch37, Source Review, engineering pilot or public release.

## Research checkpoint — Evidence integration (sequence 37)

[Packet](../knowledge/research/evidence-integration/README.md): verified integration of the Claude Ming-print and Vietnamese-source packets. W1 and Batch 6's archive.org item are one copy and, by AI visual comparison, one digitization (historical IDs kept, corrections recorded as supersessions). Six dispositions gain observations (5 narrowing, 1 dependent-witness); all 20 remain open. The edition metadata is review-only because `sources.json` is runtime-read. All 14 claims are unchanged and withheld; six carry research-only variant notes and `phuc-co-cu` has a low-priority re-review note. Glyph readings remain AI-only: the next step is a human paleographic re-read of the regions listed in the packet.

## Research audit — Full knowledge audit and standardization

[Packet](../knowledge/research/full-knowledge-audit/KNOWLEDGE_AUDIT_REPORT.md): a domain-by-domain audit of major stars, supporting stars, formations, method, temporal knowledge, disputes, sources and terminology.
- Searching the full hash-matched T1 edition, V1 and W2 located passages for 33 of 39 unlocated formations. 10 of these rest only on dependent V1 text, and all differ from the runtime formulas in some condition.
- Proposals go to [Codex](../knowledge/research/full-knowledge-audit/CODEX_ENGINEERING_HANDOFF.md) and a [human expert queue](../knowledge/research/full-knowledge-audit/HUMAN_EXPERT_REVIEW_QUEUE.md).
- Next: [research priorities](../knowledge/research/full-knowledge-audit/NEXT_RESEARCH_PRIORITIES.md), starting with the Quanshu formation chapters in W1 and a human paleographic read.

## Research checkpoint — Batch 37

[Packet](../knowledge/research/knowledge-first-batch-37/README.md): 187 records, 167/168 contextual, 1 locator-only. Two direct named-star QA contexts, with explicit joint/conditional limits, add 2 cells; Sát/Tài stays locator-only. Seven external searches were inaccessible, while native Git reproduced the existing QA pin. No new author, print witness, source approval or runtime/public permission change.

## Post-Batch37 bounded decision

Canonical union 167/168 is based on the unchanged record contract: Sát/Điền is a **joint 田宅、父母 QA context**, and Tham/Tật is the exact conditional QA clause. The immutable Juan2 classifications remain missing-own-entry/cohost-limited for all three original targets. No missing passage was rewritten. See [metric contract](../knowledge/research/knowledge-first-batch-37/COVERAGE_CONTRACT.md).

Only Sát/Tài remains locator-only. Next exact research task: obtain an identifiable readable 七殺/財帛 governing passage with all cohost, branch/brightness, supporting/adverse and terminal qualifications. Do not reassign Vi/Vũ/Liêm cohost outcomes to Sát. Use the recorded acquisition routes only in a permitted environment; no unchanged denied retry or unfinished Claude intake. The two QA contexts still lack accepted predicate semantics and independent reachable fixture designs; formal review and engineering require separate authorization. Read [acceptance/action matrix](../knowledge/research/knowledge-first-batch-37/TARGET_ACCEPTANCE.md) and [handoff](../knowledge/research/knowledge-first-batch-37/HANDOFF.md).

## Research — Knowledge wave 2

[Packet](../knowledge/research/knowledge-wave-2/README.md): the Ming print (NAJ 子060-0001) was mapped by chapter and partly read by AI. Its 定富貴貧賤一十四等訣 has named 格 absent from the Qing transcription (e.g. 甲第登庸格, 夾貴/夾敗格, 日月並明格). All 63 formations were reassessed. Results:
- Formation discrepancies, supporting-star foundations, brightness, Tứ Hóa and temporal matrices go to [Codex](../knowledge/research/knowledge-wave-2/CODEX_ENGINEERING_HANDOFF.md).
- New paleography tasks go to [human review](../knowledge/research/knowledge-wave-2/HUMAN_REVIEW_QUEUE_DELTA.md).
- No disposition, claim, index or runtime change; 0 Source Review candidates are eligible.
