# B19D19 — independent transcription cross-check and release gate assessment

> **Current follow-up:** the original W1 images are accessible through ordinary institutional HTTP/IIIF and were reacquired with exact hashes. Two separate non-blind AI image readings now support the distinct Hợi/prose and Dậu/Q&A clauses; frame0096 contains the exact prose continuation. See [source/engineering evidence and unresolved final-adoption gate](../engineering/release-preparation/b19d19-layer/README.md). The 403/no-image statement below is historical, not the current source-access result. No human verification or final adoption is inferred.

Date: 2026-11-02. Scope: `M3:menh:thien_dong:04a`.
Status: **RESEARCH_ONLY / NOT ADOPTED / NO RELEASE**.

## Evidence checked independently of the existing packet

1. Q&A (問天同星所主若何): `不宜六庚生人居酉地，終身不守`. The 酉 reading appears in multiple public transcriptions:
   - https://ziwei.ist/zh-Hant/learn/classics/wenda-tiantong
   - https://xingge.tw/ja/quanshu/wenda-tiantong
   - https://8698tw.home.blog/2016/08/04/%E3%80%8A%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8%E3%80%8B%E5%8D%B7%E4%B8%80_%E8%AB%B8%E6%98%9F%E5%95%8F%E7%AD%94%E8%AB%96_%E5%95%8F%E5%A4%A9%E5%90%8C%E6%89%80%E4%B8%BB%E8%8B%A5%E4%BD%95/
   - https://blog.udn.com/article/article_print.jsp?f_ART_ID=4040202&f_CODE=1785394514837&uid=DejaVu
2. Prose: J2:201's `若在亥地庚生人下局` (亥) is separately recorded in the repository's frozen source transcription and the assessment packet. See `docs/knowledge/research/v3-m3-menh-next-cohort-assessment/README.md`.
3. The National Archives of Japan W1 print catalog is identified as `子060-0001`: https://www.digital.archives.go.jp/file/1078787 . Its online page returned HTTP 403 to the automated reviewer on 2026-11-02. **No original page image or full-resolution folio was examined in this pass.**

### Dependency caution

Agreement among several online transcriptions does **not** establish independent witnesses; they may descend from one shared text. The source-layer difference, 亥 versus 酉, remains a real research issue. Neither a search-result excerpt nor an AI model is a substitute for a W1 image reading.

## Vietnamese gloss (provisional and attributed)

- **Prose:** “Nếu ở cung Hợi, người sinh năm Canh thuộc hạ cục” (`下局`). This is an attributed traditional statement, not a validated real-world prediction.
- **Q&A:** “Không hợp với người sinh năm Canh ở cung Dậu; trọn đời khó giữ được [điều gì đó]” (`終身不守`). **Object unspecified:** the source does not say whether the object is money, position, family standing, or another matter. Do not invent one.
- **Do not infer equivalence:** `下局` and `終身不守` are different predicates.

## Decision matrix

| Proposition | Research verdict | Implementation consequence |
| --- | --- | --- |
| The prose transcription states 亥 | SUPPORTED_BY_TRANSCRIPTION | Keep `04a` source operand unchanged |
| The Q&A transcription states 酉 | SUPPORTED_BY_TRANSCRIPTION | Preserve as separate context-only candidate |
| The printed W1 pages independently confirm both | NOT_VERIFIED | Need direct f.20/f.95 image reading |
| Both sentences are intentionally separate rules in the same edition | PLAUSIBLE_NOT_PROVEN | Owner direction approved conditionally, NOT adopted |
| `04a` may be promoted to READY now | NOT_JUSTIFIED | Leave SOURCE_VARIANT and ENCODABLE_PENDING_RESEARCH unchanged |

## Required execution sequence

1. Obtain legible W1 folio images for 冊1 f.20 and f.95; capture folio/page identifiers, exact glyphs, and provenance, plus independent human verification of the reading.
2. Add a domain gloss explaining the distinction between layers and whether a common provenance or an editorial mismatch best explains the difference. Obtain an independent review, with a negative verdict leading to revisions.
3. If the print supports the approved direction, create a **separate adoption record** for DR-B19D19-LAYER per the repo's governance contract, using a reviewed commit and evidence hashes; do not reuse the conditional direction document as an adoption artifact.
4. Author/verify successor for `04a` with Hợi+Canh; retain Q&A Dậu+Canh as non-executable until source registration. Run witness checks, relation/peer checks, frozen pin/registry checks, release builder and HTTP/API–React integration tests.
5. Declare Thiên Đồng Mệnh unblocked only when the decision gate and downstream verification/release gates are actually green.

### Known chart-based witness seeds (not re-executed here)

- Positive for prose `04a`: 2000-02-23 05:00, female.
- Negative for `04a`: 2016-09-11 20:00, female; 2020-09-14 21:00, male (Dậu/Canh).
- These are the *committed test literals* from PR #360, **not** newly tested results.

## Outcome

B19D19 remains **STILL_UNRESOLVED**, `04a` **ENCODABLE_PENDING_RESEARCH**. This report intentionally does not modify code, decisions, policies, unit status, or release manifests. Removing the block by changing a status string would be a false verification.
