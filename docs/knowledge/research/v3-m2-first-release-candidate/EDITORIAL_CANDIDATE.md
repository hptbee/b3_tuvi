# Editorial candidate (PROPOSED): Vũ Khúc / Thiên Di

> **PROPOSED, NOT CANONICAL.** This text has not been reviewed, recorded or published. The canonical content files (`backend/src/knowledge/v3Release/`, the cohort `*.authored.json`) are unchanged. Machine-readable form: [candidate.proposed.json](candidate.proposed.json).

## 1. Proposed public text

| Field (served as) | Vietnamese |
| --- | --- |
| `paragraphs[0]` | Toàn Thư chép: Vũ Khúc ở cung Thiên Di mà đồng cung với Thất Sát hoặc với Phá Quân thì “thân tâm bất đắc tĩnh thủ”, tức thân và tâm không được yên, khó giữ mình ở yên một chỗ. Sách cổ xếp đây là lời luận bất lợi. |
| `conditionVi` | Lời này chỉ áp dụng khi Vũ Khúc nằm trong cung Thiên Di và cùng cung đó có Thất Sát, hoặc cùng cung đó có Phá Quân. Chỉ cần một trong hai sao. Thất Sát hay Phá Quân chỉ chiếu từ cung khác (xung chiếu, tam hợp) thì không tính. |
| `exclusionVi` | Câu này không nêu trường hợp loại trừ nào. Sách cũng không kèm điều kiện về độ sáng (miếu, hãm), Tứ Hóa, năm sinh, tuổi hay giới tính cho lời này. |
| `cautionVi` | Đây là nhận định truyền thống mang sắc thái bất lợi. Sách không nói rõ nguyên nhân, mức độ hay thời điểm. Đây không phải khẳng định chắc chắn về sức khỏe, tính cách hay số phận của người có lá số. |
| `detailVi` (served as `sourceExplanationVi`) | Dòng Vũ Khúc trong mục Thiên Di gồm bốn vế: lời chung về Vũ Khúc, vế đồng cung Tham Lang, vế đồng cung Thất Sát hoặc Phá Quân, và vế cuối về Kình Dương, Đà La, Hỏa Tinh, Linh Tinh. Lời trên chỉ dựa vào vế thứ ba; ý về buôn bán của vế Tham Lang không thuộc trường hợp này. Vế cuối nói gặp thêm Kình, Đà, Hỏa, Linh thì ra ngoài chuốc thị phi; đó là một lời bất lợi riêng, không làm lời trên nhẹ đi hay đổi chiều, cũng không phải điều kiện để lời trên áp dụng. |
| `relationNoticeVi` | Mục Thất Sát ở cung Thiên Di có một câu riêng cho trường hợp Thất Sát đồng cung Vũ Khúc. Hai câu không phủ định nhau và có thể cùng được trình bày khi mỗi câu đủ điều kiện; chúng không được gộp làm một và không bù trừ tốt xấu cho nhau. Sách cũng không nói rõ lời chung về Vũ Khúc ở đầu dòng có áp dụng thêm cho trường hợp đồng cung này hay không; lời luận ở đây không dựa vào lời chung ấy. |
| `attributionVi` (unchanged) | Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Thiên Di, dòng Vũ Khúc. |
| `sourceDisclosureVi` (unchanged, canonical sentence) | Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc. |

The server also appends the canonical provenance note; it is not part of the editorial fields.

## 2. Sentence → source map

Source ids are the canonical lineage ids of the current record (all exist there; checked by `validate.mjs`).

| Field / sentence | Source ids | Basis |
| --- | --- | --- |
| paragraphs[0].0 | J2-691, J2-THIEN-DI | Source clause; `靜守` sense restored |
| paragraphs[0].1 | J2-691, P2-UNITS | Unit valence (convention; no explicit 吉/凶 word) |
| conditionVi.0 | J2-691, J2-THIEN-DI, P2-UNITS | Exact encoded condition |
| conditionVi.1 | J2-691, P2-UNITS | cohostMode ANY_OF (disjunction) |
| conditionVi.2 | J2-691, P2-UNITS | `同` = same palace only |
| exclusionVi.0 | J2-691, J2-THIEN-DI-CONTEXT, P2-UNITS | Source silence; `exclusion: null` |
| exclusionVi.1 | J2-691, P2-UNITS, EDITORIAL-POLICY | Source silence; Rule C |
| cautionVi.0 | J2-691, P2-UNITS, EDITORIAL-POLICY | Rules A, D |
| cautionVi.1 | J2-691, P2-UNITS | Source silence on cause, degree, timing |
| cautionVi.2 | EDITORIAL-POLICY | Rule G |
| detailVi.0 | J2-691, J2-THIEN-DI-CONTEXT, P2-UNITS | Line structure (units `:1`, `:4`, `:2`, `:3`) |
| detailVi.1 | J2-691, P2-UNITS | Disjoint Tham Lang variant |
| detailVi.2 | J2-691, P2-UNITS | Tail is additive, not an exclusion |
| relationNoticeVi.0 | J2-700, P1-RELATIONS | REL-R-02 peer; not quoted |
| relationNoticeVi.1 | P1-RELATIONS, P1-RELATION-RULINGS | REL-R-02 COMPATIBLE, SHOWN_TOGETHER (R-P2-4) |
| relationNoticeVi.2 | P1-SCOPE-RULINGS, P2-UNITS | SCOPE-1 on the opening `:1` (D-8a open); neutral; opening not quoted |
| attributionVi | J2-691, J2-THIEN-DI, J2-IDENTITY | Unchanged |
| sourceDisclosureVi | J2-IDENTITY, EDITORIAL-POLICY | Canonical disclosure, unchanged |

## 3. What changed and why

| Change | Reason (finding) |
| --- | --- |
| `靜守` rendered as "bất đắc tĩnh thủ … khó giữ mình ở yên một chỗ" | Sprint AB LOW: the "stay put" sense was lost |
| "trong hoàn cảnh ra ngoài" removed | Sprint AB LOW: narrowed the clause |
| Directive sentences rewritten as reader statements | Sprint AB LOW; later audit |
| "đơn vị", "danh tính", "sao chủ quản", "Đuôi" removed | Later audit L5; Sprint AB LOW |
| Line structure described in full (four clauses) | Sprint AB INFO: the opening clause was omitted |
| One neutral sentence on the opening clause's open scope | SCOPE-1 lists this pair (`P2:vu_khuc:thien_di:1`, UNRESOLVED); the Tham Lang rejection shows the referent must be exact: "lời chung về Vũ Khúc ở đầu dòng" |
| Classical term quoted with a gloss, not a Vietnamese rendering quoted as the book's words | Rule D; Thiên Tướng reviewer's LOW on quoting practice |

Unchanged: polarity, the disjunction, the absence of exclusions, the tail's separateness, the REL-R-02 disclosure substance, attribution and disclosure.

## 4. Self-checks (not a review)

Run with the existing helpers (scratch observer, then `validate.mjs`):

| Check | Result |
| --- | --- |
| `validEditorial` (canonical editorial shape and private-text pattern) | pass |
| `validPublicContent` on the would-be record | pass |
| Release regression (`textRegressionReasons`: Rule G, raw ids, markup) on every served text | clean. A first draft of `cautionVi` ("…, nên lời này không phải là khẳng định chắc chắn về sức khỏe …") tripped `CERTAIN_WITH_TOPIC`; it was split into two sentences. |
| Internal vocabulary (MIXED, hồ sơ, đơn vị, đề xuất, danh tính, sao chủ quản, codes, ids) | 0 hits (current canonical text: 2 served strings with hits) |
| Disjunction, adverse polarity and adverse tail present | yes |
| Source definition unchanged (`sourceRevision`) | yes, `a7b064d6f1bb33b1e121fdc4429a7803a004ba8229f372233cef63d5b3dcf64d` |
| Proposed DTO size (`released`) | 2,840 bytes, well under the 64 KiB cap |

## Digest

**Would-be content digest (CONDITIONAL):** `17809aa901afb42c10bee26f0842173fb42d04a0c73b62e51b3ef730e938d165` (editorial version `1ddbe52a2a89f46178d3d5b1d53340cf631f701b53192c4ce4897ef31be305ae`, source revision unchanged).

- **How computed:** only with existing pure helpers: `v3Content.recordOf` over the exact record shape `v3Revisions.applyV3Revisions` builds for revision 1 (`candidateVersion` `cohort-vi/1+r1`, `baseDigest` = current, `motivatedBy` = `aiReportPath` of the current digest, the rationale and revision sentence map in `candidate.proposed.json`). No builder, recorder or ledger was run with it.
- **Why conditional:** that `motivatedBy` path must hold a recorded **rejected** report, but the only genuine review of the current digest is an unrecorded approval. The digest is reachable only after an owner correction-path decision (M1 task 4). If that decision changes the record shape, the candidate version or the rationale, the digest changes and must be recomputed; any review must bind to the digest the builder then prints.
