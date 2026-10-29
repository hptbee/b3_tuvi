# Editorial candidate (PROPOSED): Vũ Khúc / Thiên Di

> **PROPOSED, NOT CANONICAL.** This text has not been reviewed, recorded or published. The canonical content files (`backend/src/knowledge/v3Release/`, the cohort `*.authored.json`) are unchanged. Machine-readable form: [candidate.proposed.json](candidate.proposed.json).

## 1. Proposed public text

| Field (served as) | Vietnamese |
| --- | --- |
| `paragraphs[0]` | Toàn Thư chép: Vũ Khúc ở cung Thiên Di mà đồng cung với Thất Sát hoặc với Phá Quân thì “thân tâm bất đắc tĩnh thủ”, tức thân và tâm không thể yên, khó giữ mình ở yên một chỗ. Theo cách hiểu truyền thống, lời này mang ý không thuận lợi. |
| `conditionVi` | Lời này chỉ áp dụng khi Vũ Khúc nằm trong cung Thiên Di và cùng cung đó có Thất Sát, hoặc cùng cung đó có Phá Quân. Chỉ cần một trong hai sao. Chữ “đồng” trong sách là cùng cung; ở đây không tính trường hợp Thất Sát hay Phá Quân chỉ xung chiếu hay tam hợp từ cung khác. |
| `exclusionVi` | Câu này không nêu trường hợp loại trừ nào. Sách cũng không kèm điều kiện về độ sáng (miếu, hãm), Tứ Hóa, năm sinh, tuổi hay giới tính cho lời này. |
| `cautionVi` | Đây là nhận định truyền thống mang sắc thái bất lợi. Sách không nói rõ nguyên nhân, mức độ hay thời điểm. Đây không phải khẳng định chắc chắn về sức khỏe, tính cách hay số phận của người có lá số. |
| `detailVi` (served as `sourceExplanationVi`) | Dòng Vũ Khúc trong mục Thiên Di gồm bốn vế: lời chung về Vũ Khúc, vế đồng cung Tham Lang, vế đồng cung Thất Sát hoặc Phá Quân, và vế cuối về Kình Dương, Đà La, Hỏa Tinh, Linh Tinh. Lời trên chỉ dựa vào vế thứ ba; ý làm nhà buôn lớn của vế Tham Lang không thuộc trường hợp này. Sách không nói rõ lời chung về Vũ Khúc ở đầu dòng có áp dụng thêm cho trường hợp đồng cung này hay không; lời luận ở đây không dựa vào lời chung ấy. Vế cuối nói gặp thêm Kình, Đà, Hỏa, Linh thì ra ngoài chuốc thị phi; đó là một lời bất lợi riêng, không làm lời trên nhẹ đi hay đổi chiều, cũng không phải điều kiện để lời trên áp dụng. |
| `relationNoticeVi` | Mục Thất Sát ở cung Thiên Di có một câu riêng cho trường hợp Thất Sát đồng cung Vũ Khúc. Hai câu bàn về những khía cạnh khác nhau, không phủ định nhau, và được trình bày riêng khi mỗi câu đủ điều kiện. |
| `attributionVi` | Tử Vi Đẩu Số Toàn Thư, bản chép điện tử (iztro) quyển 2, mục Thiên Di, dòng Vũ Khúc. |
| `sourceDisclosureVi` (unchanged, canonical sentence) | Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc. |

The server also appends the canonical provenance note; it is not part of the editorial fields.

## 2. Sentence → source map

Source ids are the canonical lineage ids of the current record (all exist there; checked by `validate.mjs`).

| Field / sentence | Source ids | Basis |
| --- | --- | --- |
| paragraphs[0].0 | J2-691, J2-THIEN-DI | SOURCE_CLAUSE: 七殺破軍同身心不得靜守 under 遷移宮; 不得 = cannot; 靜守 = stay quietly in one place (cf. 不宜靜守 J2:691, 不耐靜守 J2:690). |
| paragraphs[0].1 | J2-691, P2-UNITS | UNIT_ENCODING: valence UNFAVOURABLE is the unit encoding; the clause has no explicit 凶/不吉 word, so the text attributes it to the traditional reading, not to a word of the book. |
| conditionVi.0 | J2-691, J2-THIEN-DI, P2-UNITS | UNIT_ENCODING: and(star_present vu_khuc@thien_di, or(same_palace[vu_khuc,that_sat], same_palace[vu_khuc,pha_quan])). |
| conditionVi.1 | J2-691, P2-UNITS | UNIT_ENCODING: cohostMode ANY_OF; conjunction structurally unsatisfiable. |
| conditionVi.2 | J2-691, P2-UNITS | UNIT_ENCODING: 同 read as same palace; only same_palace leaves are encoded. |
| exclusionVi.0 | J2-691, J2-THIEN-DI-CONTEXT, P2-UNITS | SOURCE_SILENCE: exclusion null. |
| exclusionVi.1 | J2-691, P2-UNITS, EDITORIAL-POLICY | SOURCE_SILENCE: no brightness, Tứ Hóa, stem, age or sex leaf (Rule C). |
| cautionVi.0 | J2-691, P2-UNITS, EDITORIAL-POLICY | EDITORIAL_POLICY: Rules A, D. |
| cautionVi.1 | J2-691, P2-UNITS | SOURCE_SILENCE: no cause, degree or timing stated. |
| cautionVi.2 | EDITORIAL-POLICY | EDITORIAL_POLICY: Rule G. |
| detailVi.0 | J2-691, J2-THIEN-DI-CONTEXT, P2-UNITS | SOURCE_CONTEXT: four clauses of J2:691 (units :1, :4, :2, :3). |
| detailVi.1 | J2-691, P2-UNITS | SOURCE_CONTEXT: 貪狼同作巨商 is a disjoint co-host variant. |
| detailVi.2 | P1-SCOPE-RULINGS, P2-UNITS | OPEN_QUESTION: SCOPE-1 on P2:vu_khuc:thien_di:1 (D-8a open); neutral; opening not quoted. |
| detailVi.3 | J2-691, P2-UNITS | SOURCE_CONTEXT: 加羊陀火鈴在外招是非 is unit :3, additive, not an exclusion. |
| relationNoticeVi.0 | J2-700, P1-RELATIONS | RELATION_RULING: REL-R-02 peer P2:that_sat:thien_di:2; the unreleased peer text is not quoted (serving rule). |
| relationNoticeVi.1 | P1-RELATIONS, P1-RELATION-RULINGS | RELATION_RULING: REL-R-02 COMPATIBLE_NO_RELATION, SHOWN_TOGETHER (R-P2-4): restlessness vs auspicious-in-movement address different aspects. |
| attributionVi.0 | J2-691, J2-THIEN-DI, J2-IDENTITY | ATTRIBUTION: same witness; "bản chép điện tử" clarifies the iztro transcription for readers. |
| sourceDisclosureVi.0 | J2-IDENTITY, EDITORIAL-POLICY | CANONICAL_DISCLOSURE: RELEASE_GOVERNANCE_V2 §4 verbatim; unchanged. |

## 3. What changed and why

| Change | Reason (finding) |
| --- | --- |
| `靜守` rendered as "bất đắc tĩnh thủ … không thể yên, khó giữ mình ở yên một chỗ" (`不得` = cannot) | Sprint AB LOW; PR #274 pre-review LOW-4 |
| Polarity attributed to the traditional reading ("Theo cách hiểu truyền thống, lời này mang ý không thuận lợi"), not to a word of the book | PR #274 pre-review MEDIUM-1: the clause has no explicit 凶/不吉; the polarity is the unit encoding |
| Relation notice rewritten for readers; the directive "không được gộp … không bù trừ" removed; the unreleased peer is not quoted (serving rule) | PR #274 pre-review MEDIUM-2 |
| Same-palace reading of `同` stated as the reason chiếu does not count | PR #274 pre-review LOW-3 |
| Opening-clause scope sentence moved from the relation notice to `detailVi` | PR #274 pre-review LOW-5 |
| "ý về buôn bán" → "ý làm nhà buôn lớn" (`作巨商`) | PR #274 pre-review LOW-6 |
| Attribution: "bản chép điện tử (iztro)" | PR #274 pre-review LOW-7 |
| "trong hoàn cảnh ra ngoài" removed | Sprint AB LOW: narrowed the clause |
| Directive sentences rewritten as reader statements; "đơn vị", "danh tính", "sao chủ quản", "Đuôi" removed | Sprint AB LOW; later audit L5 |
| Line structure described in full (four clauses) | Sprint AB INFO |
| One neutral sentence on the opening clause's open scope (SCOPE-1 on `P2:vu_khuc:thien_di:1`), exact referent "lời chung về Vũ Khúc ở đầu dòng" | Tham Lang rejection precedent |

Unchanged: unfavourable polarity, the disjunction, the absence of exclusions, the tail's separateness, the REL-R-02 substance, the canonical disclosure. The two pre-reviews on PR #274 are not registered reviews.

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
| Proposed DTO size (`released`) | 2,876 bytes, well under the 64 KiB cap |

## Digest

**Would-be content digest (CONDITIONAL):** `8a5a0e82a7e9ed68cda42ed02e591b98068a4cfafb755c0e89f6ef01dd111ebb` (editorial version `6bed8da28d8f4a6d7d77fd35fb47a76205efed44ef0a88a1da2b5cffaab17c2d`, source revision unchanged).

- **How computed:** only with existing pure helpers: `v3Content.recordOf` over the exact record shape `v3Revisions.applyV3Revisions` builds for revision 1 (`candidateVersion` `cohort-vi/1+r1`, `baseDigest` = current, `motivatedBy` = `aiReportPath` of the current digest, the rationale and revision sentence map in `candidate.proposed.json`). No builder, recorder or ledger was run with it.
- **Why conditional:** that `motivatedBy` path must hold a recorded **rejected** report, but the only genuine review of the current digest is an unrecorded approval. The digest is reachable only after an owner correction-path decision (M1 task 4). If that decision changes the record shape, the candidate version or the rationale, the digest changes and must be recomputed; any review must bind to the digest the builder then prints.
