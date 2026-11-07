# Mệnh post-publication audit (2026-11-07)

**Status (updated 2026-11-07): the owner chose K-PP-1** (docs/planning/adoption/OD-PP-1.decision.md). The six commissioned rejections are now recorded under their own `-pp1` report paths, through the code-owned list `RECORDED_POST_PUBLICATION_REVIEWS`, and the six records are WITHHELD (AI_REJECTED). The two re-approvals are not recorded, because a second decision on an approved digest adds nothing. The text below is the pre-decision dossier.

The eight reports in `reports/` are genuine independent registered editorial reviews of digests that are already RELEASED. They are **not** in `ai-reviews/` and **not** in the AI ledger. Governance allows exactly one review per digest (`RELEASE_GOVERNANCE_V2.md`), and `record-ai-review.mjs` refuses a second report for a reviewed digest. That refusal is correct, and nothing here works around it.

There is currently **no post-publication withdrawal or correction path** for a released V3 record. The correction-path question OD-3 (`docs/planning/OD_M1_GOVERNANCE_CLOSURE.md`) is still open. So these records stay published until the owner decides one.

## How the audit was done

1. **Engineering audit.** An internal audit session checked the 26 released Mệnh units against J2 and swept 7,703 random casts. It flagged 8 released units. Thiên Đồng 04a was also flagged, but main already withholds it (rights-wording gate), so it was not re-reviewed.
2. **Fresh reviews.** Each flagged digest got a fresh review session under profile `claude-opus-editorial` (model `claude-opus-5-5`):
   - The sessions ran in parallel on 2026-11-07, between 03:28 and 03:34 UTC.
   - Each session read only an isolated directory: the bundle, the cited files as Git blobs, the full J2 text, the gateway contract and a sha256 manifest.
   - The reviewer was not shown the audit's conclusions. It was told the outcome is open.
   - Request ids come from the host transcripts and are not confirmed by the provider.

## Results

| Unit | Released digest | Re-review | Defect class |
| --- | --- | --- | --- |
| M3:menh:cu_mon:05 | `afbd6af1fc28…` | approved | none |
| M3:menh:liem_trinh:09 | `18991308b0b8…` | approved | none (LOW only) |
| M3:menh:that_sat:19 | `cc85b0998da8…` | **rejected** | condition + text |
| P2M3:pha_quan:menh:04a | `8ec29412cff1…` | **rejected** | condition (3 HIGH) + text |
| P2M3:pha_quan:menh:05 | `c478a9b4c5ad…` | **rejected** | condition + text |
| P2M3:pha_quan:menh:07 | `7ad7ffc4f2be…` | **rejected** | condition (HIGH) + text |
| P2M3:pha_quan:menh:12 | `5511c317d1a7…` | **rejected** | condition + text |
| P2M3:pha_quan:menh:14 | `f71de84a6bcd…` | **rejected** | condition + text (2 HIGH) |

The audit's claim about Cự Môn 05 (cô quả, yểu chiết against J2:305) was **not** upheld by the independent reviewer.

## What the six rejections share

Each rejection has a **condition-level** defect, so rewording the text cannot fix it. The reading is served on charts where an overriding or contrary clause of the same star section plainly applies or may apply. That clause is neither encoded as a peer or exclusion nor disclosed:

- **Phá Quân 04a, 05, 07:**
  - the Văn Khúc clause J2:367 (一生貧士，更入水鄉殘疾，雖富不久、夭折), not encoded against 04a; DSP-61 links it to 05 and 07 but not to 04a;
  - the body-palace verse J2:379 (不見傷殘定壽夭), which sits behind the missing body_palace predicate;
  - the untriggered openings J2:378 (破軍一曜最難當) and J2:382 (破軍女命不宜逢), whose scope is open (SCOPE-1).
- **Phá Quân 12:** the favourable female verse J2:381 (福壽昌, 旺夫益子) is not encoded as a contradicting peer on Tý/Ngọ female charts.
- **Phá Quân 14:** the favourable J2:378 (化祿科權) applies on every Giáp-born served chart and is not disclosed.
- **Thất Sát 19:** the female clause J2:349 (入廟加權祿，旺夫益子) is not encoded and not disclosed. The text also credits B3's MIXED grade to the book.

Fixing them takes new research-unit encodings: peer relations and exclusions, plus the body_palace predicate. Successor records would then be registered and reviewed in the usual way. That is research work, not an editorial revision.

## Options offered to the owner (K-PP-1 chosen)

The owner chooses one of these:

- **K-PP-1. Post-publication rejection path.** A registered review of a released digest that the owner commissions may be recorded as a rejection. That withholds the record and opens the normal rejection-path revision or a successor registration. The eight reports here would then be recorded as they are, with no re-run.
- **K-PP-2. Leave published.** The six stay released until successor units with corrected conditions are registered, reviewed and released through a supersession path. That path would also need defining.
- **K-PP-3. Withhold now by owner instruction.** The owner names the six records to withhold pending successors. That requires a code-owned withhold list (CODEOWNERS), like `RECORDED_V3_CORRECTIONS`.

The owner chose K-PP-1 in chat on 2026-11-07. The agent recorded that instruction and did not make the decision.
