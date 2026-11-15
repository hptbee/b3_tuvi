# Supporting Star Knowledge V1

> **Current-state note — 2026-11-15 (documentation refresh against `main` `8149500f`).** The status banners and tables below are dated snapshots and are kept as written. Where they conflict with this note, this note and the committed artifacts win. On `main`:
> - **General supporting-star library:** 79 canonical records, **79 RELEASED**, 0 WITHHELD, 0 unregistered ([`supporting-star-release.v1.json`](../../backend/src/knowledge/stars/supporting-star-release.v1.json); [campaign checkpoints](../../docs/engineering/supporting-campaign/README.md)). The last registrations were decided in [OD-SUP-TQ-01](../../docs/planning/adoption/OD-SUP-TQ-01.decision.md), [OD-SUP-NHH-01](../../docs/planning/adoption/OD-SUP-NHH-01.decision.md), [OD-SUP-KV-01](../../docs/planning/adoption/OD-SUP-KV-01.decision.md), [OD-SUP-PAIR-01](../../docs/planning/adoption/OD-SUP-PAIR-01.decision.md) and [OD-SUP-QPHU-01](../../docs/planning/adoption/OD-SUP-QPHU-01.decision.md) (Quan Phủ `quan_phu_1ee7`, two sources, released). Source authentication and rights stay UNRESOLVED.
> - **Other libraries:** main stars 1 RELEASED / 13 WITHHELD; contextual 0 RELEASED / 161 WITHHELD; V3 artifact 155 RELEASED / 12 WITHHELD of 167 (from `buildStarRelease.mjs`, `buildContextualRelease.mjs` and `buildV3Release.mjs --check`). All 8 supporting contextual units are RELEASED, including the Phá Toái × Mệnh successor (#595). **Runtime (derived, needs a Git-capable trusted runtime):** the AUTHORITY_V2 lane is on at `V3_DOMAIN_AUTHORITY_V2_BASE` `8bb26890` (the #530 merge; switched on by #600), the combined capability is `OWNER_ADOPTION_V1_V2`, and all 155 released V3 records are served (`V3_COMMITTED_UNSERVED` is empty). The `MDC-P2BR/1` palace-brightness contract (#601/#602) is implemented but not adopted, so it is inactive.
> - **Reviewer registry:** [`ai-reviewers.json`](../../docs/knowledge/releases/ai-reviewers.json) also holds the Claude Fable 5.2 (thinking effort low) escalation profile `claude-fable52-escalation`, added add-only beside the Fable 5.1 one by [OD-REV-FABLE52-01](../../docs/planning/adoption/OD-REV-FABLE52-01.decision.md); see [Release governance V2](../../docs/tuvi/RELEASE_GOVERNANCE_V2.md).
> - **Source reproducibility:** [OD-SRC-TB-01](../planning/adoption/OD-SRC-TB-01.decision.md) (#592) added the tracked [source-context manifest](../engineering/release-preparation/supporting-release-audit/source-context-manifest.json) and `scripts/release/rebuild-supporting-source-context.mjs --pdf`, which rebuilds the private source contexts locally; they stay uncommitted. Six released supporting records are `REPRODUCIBLE_WITH_AUTHORIZED_SOURCE`, never `CLEAN_CHECKOUT`. Two are `NOT_REPRODUCIBLE`: the withheld Tướng Quân primary record (`RECORD_BLOCKED`, Han in its public content; the star is served by `tuong_quan.toan_thu`) and `pha_toai` (`SOURCE_BLOCKED`, still released). #599 revised the Lưu Hà / Phá Toái general disclosure under [OD-REV-CLAIMS-01](../planning/adoption/OD-REV-CLAIMS-01.decision.md); the reviewers who approved the revised `pha_toai` digest also read a private excerpt the manifest does not reproduce, so it moved to the manifest's `notReproducible` list. The audit matrix is RELEASED 78, SOURCE_BLOCKED 1, RECORD_BLOCKED 1. Publication stays 79/79 released. Source authentication and rights stay UNRESOLVED ([details](../engineering/release-preparation/supporting-release-audit/README.md#source-context-reproducibility)).

**Current canonical audit (`3e543071`, 2026-11-06):** 79 catalog supporting identities; **36 canonical records, 0 RELEASED / 36 WITHHELD**. The original twelve remain frozen; additive registrations compose the current cohort. **35 REVIEW_READY**, Thiên Thương **REGRESSION_BLOCKED**; no eligible editorial review has been performed for these digests. See the [complete release-readiness matrix and handoff](../engineering/release-preparation/supporting-release-audit/README.md). Older counts below are historical snapshots, not the current cohort.

**Additive cohort note (2026-11-04):** the frozen research packet retains its
historical 12 records. Current canonical tooling composes one bounded Quốc Ấn
addition, giving 13 canonical records, all WITHHELD. See the
[registration and exact-digest review handoff](../engineering/release-preparation/supporting-blessing-1/README.md).
`SUPPORTING_STAR_IDS` remains the historical export for frozen tools;
`CANONICAL_SUPPORTING_STAR_IDS` defines the current runtime cohort. Existing
content/review/release gates and the public `/1` contract remain unchanged.

**Current status (2026-11-04, main `f961e5fd`):** Canonical general supporting-star knowledge has **12 records, 0/12 RELEASED**. Publication follows [Release governance V2](RELEASE_GOVERNANCE_V2.md), `b3-release-policy/3`, current-content exact digests and eligible registered AI editorial review, not the superseded four-human-gate design below. PR #376 prepared **registered, canonical current-digest Văn Xương/Văn Khúc review intake**, but no eligible review or approval has been performed. PR #372 contains one PRIVATE, noncanonical Khôi–Việt pair proposal, `BLOCKED_PAIR_CONTRACT`; PRs #374/#377 verified/biên soạn **five PRIVATE** Thiên Hình/Diêu, Đào Hoa, Hồng Loan and Thiên Hỷ records (two source-limited). The five and the Khôi–Việt pair are **not** additional registered library records. The 14-main-star `/api/stars` contract is separate.

## 1. Scope

**Canonical V1 cohort (12; unchanged by the private Khôi–Việt pair proposal):** `loc_ton` Lộc Tồn, `kinh_duong` Kình Dương, `da_la` Đà La, `hoa_tinh` Hỏa Tinh, `linh_tinh` Linh Tinh, `dia_khong` Địa Không, `dia_kiep` Địa Kiếp, `van_xuong` Văn Xương, `van_khuc` Văn Khúc, `thien_ma` Thiên Mã, plus `ta_phu` Tả Phù and `huu_bat` Hữu Bật, whose evidence held. `thien_khoi` and `thien_viet` are excluded: every committed witness treats them only as a pair (see the [packet README](../knowledge/research/supporting-stars-v1/README.md)).

Ids are the engine catalog ids (`backend/src/engine/starCatalog.js`). A name match is never treated as identity: an alias is recorded only when research establishes it.

**Deferred:** `thien_khong` and any historical Thiên Không / Địa Không conflation; Lưu (period) variants; Tuần and Triệt; the four Tứ Hóa stars; every star without sufficient evidence.

**Three levels, kept apart.** *General* (what a classical source says about the star) is served here. *Contextual* claims (the star in a palace or with given stars) are researched as `conditions` and described in prose, but no rule engine is built: the contextual engine belongs to Contextual Interpretation V2. *Personalized* readings of a user's chart are never produced.

**Editorial policy.** Interpretation and editorial work follows the canonical Tử Vi interpretation and editorial policy (OD-INTERP-01, [current editorial policy](INTERPRETATION_EDITORIAL_POLICY.md)): keep favourable and unfavourable meanings with their polarity and conditions, attribute every claim, never soften, never invent conditions, never turn longevity or illness symbolism into a personal prediction, and keep research separate from publication.

## 2. Packet (research, frozen)

`docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json`, schema `b3.supporting-star-library/1`, `libraryId: "supporting-stars-v1"`. One record per cohort star, `recordId: "supporting-stars-v1.<starId>"`:

| Field | Content |
| --- | --- |
| `starId`, `nameVi`, `nameHan` | Catalog id and name; Han name of at most 4 characters |
| `aliases` | `[{ name, kind: "spelling" \| "historical" \| "school", note }]`, only when established |
| `classification` | `{ value: "cat_tinh" \| "sat_tinh" \| "trung_tinh" \| "unclassified", groupVi, evidence, confidence, disputed }` |
| `sourceFamilies` | Registered `sourceId`s cited; duplicate transcriptions of one family never count as corroboration |
| `attributes` | **Optional keys only**: `element`, `dipper`, `transformation`. A key is present only when a source records it. Brightness, governed palace and the like are absent, never guessed |
| `themes` | `{ key, labelVi, polarity: "favourable" \| "unfavourable" \| "neutral", conditional, evidence, confidence }` |
| `conditions` | Sourced contextual statements: `{ key, kind, summaryEn, polarity, evidence }`; prose only, no engine |
| `disputedReadings`, `excludedScopes`, `gaps` | As in Star Knowledge V2 |
| `editorial` | `overviewVi`, `favourableVi`, `unfavourableVi`, `conditionsVi`, `disputesVi` (may be empty), `limitationsVi[]`, `method`, `sourceTextVisibleToAuthor: false`, `version` |
| `status` | The non-granting research vocabulary; `secondReview: "pending"` |
| `publicContent`, `contentDigest`, `sourceRevision`, `editorialVersion` | Derived; the digest is what reviewers approve |

Evidence locators are `{ source, startLine, endLine, lfSha256 }` into `sourceFiles`, exactly as in Star Library V1/V2. Confidence is `MEDIUM` or `LOW` only.

**Secondary records (OD-SUP-TQ-01).** A star may also have at most one code-declared secondary record (enforced by the evaluator profile check), `recordId: "supporting-stars-v1.<starId>.<scope>"`. Declarations live in `SUPPORTING_SECONDARY_RECORDS` (`supportingStarContent.js`); the only one is `tuong_quan.toan_thu`. It is the record of Tướng Quân bound solely to the 全書 element-list entry, authorized by [OD-SUP-TQ-01](../planning/adoption/OD-SUP-TQ-01.decision.md).

- A secondary record is registered beside the star's primary record and never revises, supersedes or replaces it.
- It has its own AI ledger entry, its own digest-bound reviews and its own release evaluation. The evaluator keys records by record key (`<starId>` for the primary record, `<starId>.<scope>` for the secondary record).
- A per-record revision names a star, so it targets only that star's primary record.
- The public API still serves at most one record per star. A star is released only when exactly one of its records is eligible. If both are eligible, no precedence is adopted and the star is withheld until the owner decides.

## 3. Public content and digest

`backend/src/knowledge/stars/supportingStarContent.js` (pure) defines `buildSupportingPublicContent(record)`, `supportingPublicContentProblems(content)` and reuses `canonicalJson` / `contentDigestOf` from `starContent.js`.

```json
{ "sections": [
    { "key": "overview", "titleVi": "Tổng quan", "paragraphs": ["…"] },
    { "key": "favourable", "titleVi": "Ý nghĩa cát", "paragraphs": ["…"] },
    { "key": "unfavourable", "titleVi": "Ý nghĩa hung", "paragraphs": ["…"] },
    { "key": "conditions", "titleVi": "Điều kiện và tương tác", "paragraphs": ["…"] },
    { "key": "disputes", "titleVi": "Khác biệt nguồn", "paragraphs": ["…"] },
    { "key": "limitations", "titleVi": "Giới hạn", "paragraphs": ["…"] } ],
  "facts": {
    "classification": { "value": "sat_tinh", "groupVi": "Tứ sát", "disputed": false },
    "aliases": ["…"],
    "attributes": { "element": { "valuesVi": ["Kim"], "disputed": false } },
    "themes": [{ "key": "…", "labelVi": "…", "polarity": "unfavourable", "conditional": true, "disputed": false }] } }
```

Rules: sections in that fixed order; `overview`, `favourable`, `unfavourable`, `conditions` and `limitations` always present; `disputes` present only when the record has disputes; 1–8 paragraphs per section; every paragraph a safe string (non-blank, ≤ 4000 characters, no `<>`, no control characters), at most 24000 characters in total. `facts.attributes` carries only keys that the record has (`element` → `{ valuesVi, disputed }`, `dipper` → `{ value, disputed }`, `transformation` → `{ termVi, disputed }`). `themes`: 1–16, `labelVi` ≤ 200. `aliases`: 0–8 strings ≤ 40.

## 4. Release (active AI review; historic human-gate details below)

> **Executable policy:** release follows [RELEASE_GOVERNANCE_V2](RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`), the registered-AI editorial ledger `docs/knowledge/releases/supporting-stars-v1/ai-release-ledger.json`, exact-content digests and artifact schema `b3.star-release/2`. The human gates listed below are **superseded historical notes**. Engineering verification and a PRIVATE proposal cannot supply an editorial approval.

- Reviewers: the shared `docs/knowledge/releases/authorized-reviewers.json` (unchanged, empty).
- Ledger: `docs/knowledge/releases/supporting-stars-v1/review-ledger.json`, schema `b3.star-release-ledger/1`, `libraryId: "supporting-stars-v1"`, one entry per record, four empty append-only gate lists.
- Evaluator: `starReleaseGates.js` gains a library profile (`createReleaseEvaluator`); `evaluateStarRelease` keeps its exact V2 behaviour. Gates, reasons, separation of duties, digest binding and the bootstrap rule are shared, not copied.
- Artifact: `backend/src/knowledge/stars/supporting-star-release.v1.json` is **currently `b3.star-release/2`**, `libraryId: "supporting-stars-v1"`, built and checked by `backend/scripts/buildStarRelease.mjs`; the old `b3.star-release/1` shape belongs only to the historical V1 design.

## 5. Public API

| Request | Response |
| --- | --- |
| `GET /api/supporting-stars` (also `/`) | 200 `{ schema: "b3.public-supporting-star-index/1", stars: [envelopes] }` in cohort order |
| `GET /api/supporting-stars/:starId`, a cohort id | 200 `b3.public-supporting-star-knowledge/1` envelope |
| anything else | 404 `{ error, code: "STAR_NOT_FOUND" }`, same path rules as `/api/stars` (raw path `^[a-z_][a-z0-9_]{0,31}$`, no decoding) |

Withheld: `{ schema, starId, displayName, scope: "general", publication: { state: "withheld", audience: "public" } }`. Released adds `content` (section 3) and `contentVersion: "supporting-stars-v1"`. `displayName` comes from the engine catalog. Shared `/api` stack: security headers, `no-store`, public rate limit, JSON 404. No query parameter, no birth data, no fallback to `/api/meanings`. `/api/stars` is not changed.
