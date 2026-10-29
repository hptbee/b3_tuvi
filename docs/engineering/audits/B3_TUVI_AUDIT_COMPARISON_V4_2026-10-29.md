# B3 Tử Vi — Independent Audit Comparison & Master Roadmap V4

> **Imported evidence.** Owner-supplied comparison of the GPT-6 and Claude feature audits, imported unchanged on 2026-10-29 except that the link to the GPT-6 audit (not in this repository) was turned into plain text. Original file SHA-256 `1999c18ba68b6e54d329c1ca33ecc900d8e41f617f06026f5ba794a436d0416d`. It is a proposal, not an owner decision; the canonical plan derived from it is [MASTER_ROADMAP](../../planning/MASTER_ROADMAP.md).

**Ngày tổng hợp:** 2026-10-29 (Asia/Ho_Chi_Minh)  
**Repo:** <https://github.com/hptbee/b3_tuvi>  
**Baseline cố định của hai báo cáo:** `26a849335ac2d038a6280c6c444f980f4c376a4d` (merge PR #260).  
**Inputs:** `B3_TUVI_FEATURE_AUDIT_ROADMAP_2026-10-29.md` (GPT-6; 26 feature groups; static GitHub audit) và `B3_TUVI_FEATURE_AUDIT_CLAUDE_2026-10-29.md` (Claude Opus 5.5; 33 feature rows; có chạy local tests).  
**Scope:** Tử Vi (không tính Thần Số Học). Đây là **báo cáo so sánh và kế hoạch đề xuất**, không phải quyết định Product Owner, editorial approval, expert verification hoặc giấy phép release. Không có code, policy, ledger hoặc release artifact nào được thay đổi khi tạo báo cáo này.

## 0. Executive decision

**Kết luận chung của cả hai auditor:** B3 đã có nền tảng natal chart, API/UI, domain contracts, private P2–P5 evidence và kiểm soát release; **chưa sẵn sàng để tự nhận là hệ thống luận giải toàn bộ lá số hoặc dự báo vận hạn**. Khả năng public hiện tại rất hạn chế, bất kể số lượng nghiên cứu và module nội bộ đã lớn.

**Hướng ưu tiên thống nhất:** `khôi phục CI` → `xử lý discrepancy provenance và release-validator` → `sửa đường revision/gateway` → `thử một public V3 placement unit có đủ chứng cứ` → `mở rộng P2 theo từng ô star × palace` → `P3 tương tác/cách cục` → `P4/P5 synthesis` → `P7 temporal` → `AI narrator / production`. Các nhánh nghiên cứu nguồn và kiểm kê coverage có thể chạy song song nếu không tự cấp quyền thực thi/publication.

**Không tính % hoàn thành Tử Vi.** Độ phủ research, runtime applicability, domain authenticity, registered editorial approval, public release và user value có mẫu số khác nhau.

### Evidence tier

- **Verified at snapshot:** mã nguồn, GitHub API release artifacts và ledger đọc trực tiếp tại commit cố định; nội dung `tu_vi` report; `matches[0]`; `starIds[0]`; policy yêu cầu request ID; Actions ở trạng thái `queued` trong kết quả GitHub API.
- **Reported by Claude, not independently re-run by GPT:** backend `1,375/1,375` unit, frontend `1,149/1,149` Vitest, calendar tests; Windows `check-star-ledger` FAIL do CRLF; các số thống kê `39/119`, số lượng queued workflow_dispatch, các probe chính xác cho T01, tổng 48 merges chưa có hosted check. Các số này đáng lưu, cần tái hiện trên môi trường chuẩn trước khi tự coi là baseline CI.
- **Unverified classical truth:** original-book authentication, traditional expert oracle, branch/school rule resolution, rights clearance and real predictive validity. AI reviews không phải kiểm định khoa học hay chuyên gia.

## 1. Compare two independent reports

| Chủ đề | GPT-6 | Claude Opus 5.5 | Disposition | Hành động V4 |
|---|---|---|---|---|
| Tổng quan sản phẩm | Chart/structural mature; V3 content withheld | Đồng ý, rõ hơn 33 features | **AGREED** | Giữ tách engineering/public/domain |
| Public artifacts | 1/14 major, 0/12 supporting, 0/161 contextual, 0/4 V3 | Trùng khớp | **VERIFIED** | Dùng artifact-driven metrics |
| 647/1,152 fixed cohort | Internal claim applicability, not product completion | Đồng ý | **AGREED** | Không đưa vào % sản phẩm |
| P2 corpus | 119 Ref001 units, 93 executable variants | Thêm 14/168 cells, 39/119 có hai witness theo audit | **AGREED + NEW DETAIL** | Lập 168-cell register, verify witness counts |
| P3/P4/P5 | Private evidence/dossiers, method NONE | Đồng ý; 25 projections reference-only, no active synthesis | **AGREED** | Đừng public verdict from dossiers |
| CI | Hosted queued, staging unproved | Claude báo 22 dispatch queued, nhiều merge thiếu CI | **NEW OPERATIONAL RISK** | P0 investigate runner/action billing/quota and rerun |
| Existing `tu_vi` release | Policy vs schema mismatch, general awareness | Report explicitly says no API request ID | **NEW VERIFIED POLICY CONFLICT** | Owner-authorized disposition; never backfill |
| V3 recording/revision | Risk of automatic release, no approved-without-rejection revision | Identifies `starIds[0]` bug in multi-revision history | **NEW VERIFIED CODE DEFECT** | Targeted ledger checker tests and fix |
| V3 multi-match | Not specified | Runtime takes `matches[0]` | **NEW VERIFIED CODE LIMIT** | Guard more than one record until versioned multi-result support |
| T01 uncertain natal dates | General Tết/certainty tests required | Shows `BOUNDARY_UNCERTAIN` can remain ready | **STRONGLY SUPPORTED; FIXTURE REQUIRED** | Fail closed on uncertain natal context |
| Windows ledger CRLF | Mentioned LF-sensitive validation | Actual local failure 26/27 | **REPORTED LOCAL FAIL** | Reproduce, avoid unsafe normalization of historical source bytes |
| Calendar & supporting star source | Partial independent oracle | Adds 1,139 uncertain dates, 15 less-asserted stars, Nguyệt Đức suspect | **SOURCE-SCOPED, SOME HYPOTHESES** | Independent worked fixtures; no silent formula change |
| Docs status | Dated roadmap drift | Specific stale P3/P4/P5 and readiness passages | **VERIFIED DRIFT** | Update current state while preserving historical audits |
| Roadmap strategy | One minimal V3 first, then generalize | At most 2 V3 units, then per-cell P2 | **AGREED** | Choose **1 pilot** first, 2nd only after observed success |

### Correct interpretation of Claude's additions

1. **Missing API request ID in live `tu_vi`:** `docs/knowledge/releases/star-library-v2/ai-reviews/tu_vi-bac0934f590e.json`, field `provenanceEvidence`, explicitly says it was not exposed/recorded and was filled by the lead after the review. `docs/tuvi/RELEASE_GOVERNANCE_V2.md:185` requires session/transcript reference **and** API request ID in the PR. `aiReleasePolicy.js` merely requires bounded nonempty text. **A genuine discrepancy exists**. It is *not* proof of a fabricated AI review; the original report even discloses a reviewer grep unexpectedly seeing earlier materials. An owner/authorized governance determination is necessary for the existing public record and future approvals. Do not forge retroactive metadata, assume a host request ID is provider attestation, or silently revoke history.
2. **Multi-record gateway:** `backend/src/knowledge/v3Release/v3Runtime.js:26,30` filters eligible items and selects `matches[0]`. Today there are **zero** released V3 items, so this is an **upcoming multi-match correctness issue**, not evidence of an existing released-user defect. A fail-closed `not_evaluable`/explicit refusal for >1 is safer than silently dropping a released record; full multi-item presentation should have versioned contract acceptance.
3. **Superseded-digest check:** `scripts/release/check-star-ledger.mjs:386` uses `new Map([[V3_LIBRARY.starIds[0],v3.superseded]])`, whereas other libraries handle a per-record map. Reproduce with **revision of a non-first V3 item and two simultaneous revisions** and correct the mapping; avoid relaxing append-only checks.
4. **T01 / uncertain natal calendar:** `backend/src/time/timeContext.js:324-339` closes modern major/minor on `BOUNDARY_UNCERTAIN` but separately closes `luu_thai_tue` only for `CONFLICTING`, unless sibling year capability is itself unavailable. This is a **specific fail-closed design question** that needs the Claude cases plus synthetic controls. Do not equate `calculationReadiness: READY` with admissible P7 interpretation.
5. **CI queue:** Github API reports queued workflow runs; neither auditor has demonstrated whether root cause is Actions billing, organization policy, GitHub capacity, disabled runners or workflow configuration. Claude's count and `~48 merges` are audit observations at a timestamp, not yet an independently reproduced operational diagnosis. Do not claim no CI enforcement exists in code; say **hosted protection evidence is absent** until the exact head passes.
6. **Windows CRLF:** Claude observed a local failed ledger check (`V3_SOURCE_OR_DEFINITION_INVALID`, `PACKET_MALFORMED`); `.gitattributes` pins many source files but does not cover every immutable/pinned policy input. Investigate actual offending bytes versus canonical pins before selecting normalization or `eol=lf`. Never rewrite frozen raw source/old reviews just to make hashes pass.
7. **Source and calibration:** 167/168 major-star×palace research passages *located* ≠ 14/168 cells with applicable authored P2 units ≠ 1/14 public general star records. Proposed `day_night_birth` etc. need source and predicate contract; do not infer that a named helper missing means all equivalent guards are absent.

## 2. Verified public/product baseline

| Layer | Structural/private availability | Canonical public meaning |
|---|---|---|
| Calendar V4 | 1960-01-01..2199-12-31, UTC+7 engine convention, disputed boundary days | Calculation output only |
| Natal 12 palaces / Mệnh/Thân / stars | Public chart/UI, private disputed profiles | No chart-wide interpretation |
| 63 formations | Structural matcher and source-dispute research | No approved formation prose |
| General 14 chính tinh | 14 artifact entries | **1** (`tu_vi`) |
| 12 phụ tinh | 12 artifact entries | **0** |
| Contextual V2 | 161 candidates | **0** |
| V3 P2 star-in-palace | 119 Ref001 units, 93 execution-capable, four public candidates | **0/4** |
| V3 P3 | 25 reference projections / eight source-formation records | None |
| V3 P4/P5 | Palace/whole-chart evidence dossiers, `method:NONE` | No integrated verdict |
| P7 | Temporal context, T01 contract proposal, annual Mã foundation | No temporal meaning; T01 `SCOPE_APPROVED_CONTRACT_PENDING` |
| AI narration | Unrouted prototype, source-ID grounding checks | No free prose |

## 3. P0–P7 — acceptance-oriented readiness

| Phase | Engineering readiness | Domain acceptance | Public state | Next gate |
|---|---|---|---|---|
| P0 chart/domain oracle | Chart calculation + audits | Partial F-01, independent historical/expert placement oracle incomplete | Structural | Complete specified independent fixtures; no claim of universal correctness |
| P1 IU schema/evaluation | Schemas, migration, Rule E implemented | Historic migration blockers, source origins and relations scoped | Private | Fix real bugs, keep status axes |
| P2 stars × function palaces | Ref001 119, 93 execution-capable | Only 14 distinct cells represented; 168-cell acceptance unmet | 4 candidates withheld | Cell ledger + independent positive/negative/unknown tests |
| P3 relations/formations | 25 projections, eight guarded formation records | D-2, variants/definitions and some operands unresolved | No meaning | Source-to-formula adjudication, no geometry-as-meaning |
| P4 palace | Twelve private dossiers | D-4 method NONE; D-5 VCD unresolved | Private | Extend sourced unit base; owner method decision with evidence |
| P5 chart | Private whole-chart dossier | Four named meaning families lack source-defined IU; no score | Private | Source-backed sentence-attribution and contradiction model |
| P6 gateway/UI | Released-only endpoint and React display | Reviewer provenance, editorial and multi-record gates pending | 0/4 V3 | One compliant pilot release with complete fixture matrix |
| P7 temporal | Private context/pointers, T01 proposal | Contract not adopted; other P7 unauthorized | Withheld | Contract review → owner adoption → T01 private evaluator; no automatic T05 |

## 4. V4 milestone plan

### M0: Restore *evidence-producing CI* (P0; first)

**Owner:** Codex phuontun (CI/engineering), with GitHub repo admin for Actions settings.  
**Scope:** Capture queued run ids/times and repo workflow settings; check Actions concurrency/billing/runner state; fix true root cause without skipping `research`, `ledger`, `docs`, backend coverage or release builders; run full checks on current main and proposed PR heads; investigate failed Windows check separately.  
**Done when:** exact-head hosted CI has a complete PASS, or a formally documented NO-GO with independently reproducible alternative checks approved by the owner. Never label queued as passed.  
**Parallel:** hptbee can update **status docs only**, retaining historical snapshots.

### M1: Close provenance and revision integrity gaps (P0/P1)

**Owners:** hptbee governance audit, phuontun implementation, actual Product Owner decision, independent Claude reviewer for *new* content only.  
**Steps:**
1. Evidence-pack check for `tu_vi`'s real report: declared missing API request ID, reviewer transcript/provenance and disclosed independence limitations. Owner chooses disposition under a **versioned** policy/transition; do not fake request IDs or convert historic claims to verified provider evidence.
2. Decide whether missing API request ID can be replaced by auditable host transcript **only if expressly owner-approved**. Keep reviewer policy `NOT_APPROVED` for GPT. Align **written** operator rule, report schema, validator and CI tests only after authorization.
3. Fix `check-star-ledger.mjs` per-record superseded-digest mapping with regression for first, non-first and concurrent revisions. Fix actual Windows CRLF defect, retaining historical hash-binding semantics.
4. Fix `v3Runtime` multi-match ambiguity with fail-closed behavior or versioned multi-result release design. Preserve current `b3.v3-public-interpretations/1` contract until versioned acceptance.
5. Reconcile Sprint AB/AC two genuine REJECT and two APPROVE reports with original reviewer transcripts/hashes. Never edit review verdicts, model metadata or reviewer history.

**Done when:** policy/validator/operator agreement, integrity tests green, no unreviewed publication, explicit corrective disposition for existing `tu_vi` and approved-but-unrecorded revisions.

### M2: Prove **one** safe V3 star-at-palace release (P1)

**Candidate:** Vũ Khúc/Thiên Di, *conditional on genuine approval provenance and editorial readiness*.  
**Do NOT:** globally release four items, imply full Thiên Di-palace meaning, drop OR (`Thất Sát OR Phá Quân`) or adverse qualifications, auto-publish Thiên Tướng despite `MIXED`/internal labels.  
**Workflow:** record only genuine rejections when admissible → source-faithful editor revisions (new content digest) → fresh independent review on new digest → approved release PR with exact-head CI, builder `--check`, real positive/negative/unknown fixtures, public UI and privacy regression. The existing `tu_vi` discrepancy must be resolved before new approvals.  
**Done when:** one approved source-scoped reading is shown only under matching server-cast context, 0 private source/AST/reviewer data exposed, all other units maintain correct withholding; owner/CI obligations met.

### M3: Build the **168-cell P2 coverage ledger** and useful per-palace coverage (P1/P2)

**Owners:** Claude (original-source domain research), hptbee (coverage/independent evidence), phuontun (typed predicates/runtime).  
**Scope:** Map 14 main stars ×12 function palaces; record `SOURCE_LOCATED / IU_AUTHORED / EXECUTABLE / DISPUTED / NO_SOURCE / UNRESOLVED / RELEASED` independently by cell and condition, not a single percentage; reconcile 167/168 located passage evidence with ~14 authored cell dispositions, source ties and school conflicts; prefer Mệnh pilot across actual source-supported stars. Carefully admit new research for Huynh Đệ, Tài Bạch, missing legacy-claim palaces only after independent constraints/fixtures. Add typed missing predicates as warranted by located clauses, not unchecked natural-language guessing.  
**Done when:** every cell has a truthful state and evidence pointer (including NO_SOURCE/UNRESOLVED); each released unit has independent positive/negative/unknown tests; P2 code supports multiple charts without Ref001-hard-coded assumptions. **Cell tracking completion is not 168 valid readings.**

### M4: Correct source-defined **interactions and formation definitions** (P2)

**Scope:** Reconcile the 63-formation catalog against independently located clauses, including formation variants and breaking/exclusion conditions; status all source variants and missing operands. D-2 decision for disputed definition families, not a mass approval. Extend P3 beyond reference projections only when a real independent typed evaluator and witnesses exist. Rule E cross-layer/overlap semantics must be explicit, not inferred from matching palace text.  
**Done when:** every targeted FORMATION unit binds to source, exact geometry and qualifier, and a mismatch cannot silently become APPLIES. Public release stays per digest.

### M5: Source-grounded P4/P5 synthesis (P2)

**Scope:** D-4 decision on **sourced reading method**, D-5 on VCD borrowing, four missing P5 meaning families, sentence-to-IU attribution, all 12 function-palace output states. Do not score fate or net favourable/unfavourable. Dossiers may remain `method:NONE` until sources suffice; this is safer than invented whole-chart prose.  
**Done when:** selected palace reading is traceable sentence-by-sentence, source contradictions disclosed, unknowns stay unknown, no fabricated “phú–quý–thọ” prediction.

### M6: P7 **narrow T01 temporal** in a separate track (P2)

**Source scope:** `QUANSHU_MING_QING / P7-C-TAISUI / quanshu-ming-qing-year-branch-palace-v1 / LUU_THAI_TUE`, `MIXED/EMPHASIS_ONLY`. Owner scope confirmed in #257, **canonical contract still proposed**.  
**Sequence:** independent domain and technical review → real owner contract adoption → private runtime T01 with trusted chart/year/branch evidence and boundary-uncertain natal closure → independent MATCH/NO_MATCH and stale-profile tests → only then per-digest publication review. No public forecast, no other D-7/T05 activation by association.  
**Done when:** internal T01 is evidence-bound and fail-closed; content release remains separately controlled.

### M7: Reliable product and responsible natural-language UX (later; parallel ops preparations)

**Scope:** OD-CHART owner decision, staging/TLS/edge rate limiter, identity/privacy of query-string birth inputs, smoke for new public routes, safe log-sentinel, accessible chart, print/mobile, rollback, truthful uncertainty explanations. Natural-language narrator only from already released typed claims, with sentence-level attribution and fail-closed unknowns.  
**Done when:** staging and operational checks observed, owner go-live, security protections active; no reliance on private model-invented interpretation.

## 5. Proposed 10 next PRs — staged, with independent exit criteria

| Slot | Owner | Change | Depends on | Acceptance / no-go |
|---|---|---|---|---|
| **PR-01 (P0)** | phuontun + repo admin | Actions queue/root cause, exact-head CI restoration; record diagnostic evidence | none | Hosted check actually completed; all gates preserved. May require admin action outside PR |
| **PR-02 (P1, parallel)** | hptbee | Current-status docs reconciliation: active roadmap, star knowledge V2, chart-only readiness, Reference Chart 001; link original dated baselines | none | Scope docs-only, correct current status at selected SHA, no retroactive alteration of audit evidence |
| **PR-03 (P0 governance)** | hptbee + owner | Owner decision on `tu_vi`/future review provenance; versioned report/operator policy mapping; no forged attestations | authentic report evidence | Written rule, validator and historical disposition agree, exact audit trail |
| **PR-04 (P1)** | phuontun | Fix non-first/multi-record V3 superseded-digest chain + Windows CRLF leak, separate commits or PRs if collision | reproducible fixtures | Append-only and source pins still fail closed, Linux+Windows reproducible PASS |
| **PR-05 (P1)** | phuontun | V3 gateway >1 released item in same selection: fail-closed/versioned design; no `matches[0]` truncation | definition of safe output | Actual HTTP/component tests for 0/1/2 matches, no unauthorized release |
| **PR-06 (P1)** | hptbee/Claude + phuontun | Authenticated Sprint AB/AC rejections recording only, then separately propose revision-correction policy for approved-but-unrecorded unit | PR-03; complete provenance | Real reports immutable, rejection ledger append-only, 0 new releases; tests green |
| **PR-07 (P1)** | Claude editor + independent Claude reviewer + phuontun | New editorial digests for rejected units; handle Thiên Tướng only through expressly authorized correction path; first Vũ Khúc pilot after complete gates | PR-03–06, exact-head CI | No old approval reused for new digest; 1 controlled release at most; others withheld |
| **PR-08 (P1, parallel)** | hptbee domain | 168-cell ledger and source/condition/witness audit; Mệnh-first source planning | none | Source distinctions 167 located/14 authored/0 generalization not confused; no invented interpretations |
| **PR-09 (P1, parallel)** | phuontun + Claude domain | T01 `BOUNDARY_UNCERTAIN` proof and contracted fail-closed guard, plus explicit independent T01 contract review *without adoption* | proposed contract; reviewer independence | 1967/2031/2054 and near-Tết fixtures; no T01 release or T05 grant |
| **PR-10 (P1, parallel)** | phuontun | Production ingress limiter + new route log-sentinel/smoke and input privacy review | staging decision / threat model | New birth data endpoints covered, proxy identity safe, logs do not emit birth inputs |

**Important:** PR-03, PR-06 and PR-07 involve different owners and review sessions. Do not combine an unapproved policy amendment with a supposedly already-approved editorial report. A report approval may automatically release content after the builder writes an eligible artifact: review the exact warning and artifact diff before merge.

## 6. Owner decision register — no unauthorized assumptions

| Decision | Current known status | Recommended timing |
|---|---|---|
| GPT reviewer policy | `NOT_APPROVED`; Claude Opus default/Fable escalation retained | Keep unchanged |
| P7 T01 scope | `SCOPE_APPROVED_CONTRACT_PENDING` per #257 | Adopt exact canonical contract only after independent review |
| Release provenance and `tu_vi` existing approval | Source policy/report conflict | **NOW**: owner chooses explicit compliant disposition |
| Approved-but-unrecorded editorial repair | Existing V3 revisions require recorded rejection | NOW, but no fabricated rejection or retroactive approval overwrite |
| OD-CHART | Pending | Before staging/public launch; no assumption that a GitHub merge grants deployment |
| D-1 brightness / D-3 Tứ Hóa | Pending | Before grade/Hóa-keyed P2 release, separate school-specific decisions |
| D-2 formation definitions | Pending | Before broader P3 meanings |
| D-4 synthesis / D-5 VCD | Pending | Before actual P4/P5 integrated interpretation |
| D-6 unsourced grades | Pending | Presentation/disclosure, not something engine labels can certify |
| D-8 source-scoped conventions | Pending by rule | When a specific unit depends on a decisive convention |
| Rights/source authenticity | Generally unresolved | Conspicuous disclosure + owner/legal review where publication requires it |

## 7. Metrics and gates — do NOT collapse

1. **Calculation:** independently verified placement/oracle cases / tested cases, with source/edition identity and `UNRESOLVED` separately.
2. **Source research:** independent located passages by star×palace; 167/168 is a **text-location metric**, not release.
3. **Interpretation specification:** authored source-bound IU by cell and conditions; 119 units exist for Ref001, across 14 cells; no invented global completeness.
4. **Execution:** runnable unit, applies, under-convention, contested, unresolved, not-evaluable, does-not-apply all kept distinct.
5. **Editorial:** real recorded per-digest reports vs proposed local reviewer reports; invalid/missing evidence blocks or remains flagged.
6. **Release:** **1/14 general major, 0/12 supporting, 0/161 contextual, 0/4 V3** at frozen baseline.
7. **End-user coverage:** randomly sampled real input charts that produce **genuinely released** source-scoped Mệnh readings, measured independently from authoring fixtures; never use 647/1152 fixed internal cohort as this metric.
8. **Operational:** exact-main CI PASS timestamp, queue age, Windows/Linux reproducibility, staging smoke, privacy leak tests, rollback evidence.

## 8. Final recommended next step

**First action:** Assign phuontun to investigate GitHub Actions queue and reproduce the Windows ledger failure **without reducing coverage/release protections**. Concurrently assign hptbee the current-state doc reconciliation and 168-cell status ledger (research-only, no release authority). Claude can independently prepare the owner-facing provenance risk packet for `tu_vi` and the per-record revision strategy, but must not approve its own authored content. The Product Owner should then make a narrow, evidence-backed provenance decision. Only after trustworthy validation should the first V3 approval be recorded or published.

**Success condition for the next review round:** exact CI/Windows evidence, authentic reviewer provenance or an explicit policy blocker, no unauthorized publication, and a reviewed 168-cell map. Then switch from infrastructure proof to *user-visible, source-grounded* per-palace reading quality.

## 9. References (fixed baseline)

- GPT-6 audit `B3_TUVI_FEATURE_AUDIT_ROADMAP_2026-10-29.md` — local comparison input, **not present in this repository** (link removed on import).
- [Claude audit](B3_TUVI_FEATURE_AUDIT_CLAUDE_2026-10-29.md) — uploaded comparison input (not necessarily present in product repository).
- `docs/planning/TUVI_ACTIVE_ROADMAP.md`; `docs/planning/TUVI_INTERPRETATION_ROADMAP_V3.md`.
- `docs/tuvi/RELEASE_GOVERNANCE_V2.md:185`; `backend/src/knowledge/stars/aiReleasePolicy.js:452,512`.
- `docs/knowledge/releases/star-library-v2/ai-reviews/tu_vi-bac0934f590e.json:169`.
- `backend/src/knowledge/v3Release/v3Runtime.js:26-30`; `scripts/release/check-star-ledger.mjs:383-386`.
- `backend/src/time/timeContext.js:313-339`; `docs/engineering/calendar/CALENDAR_V4_COMPATIBILITY.md`.
- `docs/knowledge/research/v3-p4-palace-meaning-coverage/COVERAGE_AUDIT.md`.
- `backend/src/knowledge/stars/star-release.v2.json`; `backend/src/knowledge/stars/supporting-star-release.v1.json`; `backend/src/knowledge/contextualRelease/contextual-release.v1.json`; `backend/src/knowledge/v3Release/v3-release.v1.json`.
- `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json` and `docs/knowledge/releases/ai-reviewers.json`.
- `docs/planning/OD_P7_T01_SCOPE_DECISION.md` and owner-confirmation PR #257.
- `.github/workflows/ci.yml`; `.gitattributes`; `deploy/smoke.mjs`.

*Future versions must re-check main, PR merges, CI and release artifacts; this file describes the 2026-10-29 frozen comparison only.*
