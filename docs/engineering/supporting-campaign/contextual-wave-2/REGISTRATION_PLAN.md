# Contextual wave 2: registration eligibility and plan

Baseline `main` `3b47f537`, which includes the merged #610. **This is a
read-only plan.** It changes no registry, artifact, ledger, pin or runtime
code. The integration coordinator applies the steps below and serializes them
with the other shared-file edits. All 17 proposals stay WITHHELD with
REVIEW_NOT_PERFORMED.

## Eligibility

A proposal is ELIGIBLE_FOR_REGISTRATION only if all of these hold:

- the source is located and reproducible;
- every operand is decided, or is fail-closed in a way that still lets some
  charts APPLY;
- the star identity is clear;
- a supporting contextual registration path exists. For the Toàn Thư Q&A,
  that path would need a new source family first.

| # | Proposal | Class | Blocker / what is missing |
|---|---|---|---|
| 1 | `SUP-CTX2:tuong_quan:phu_the:T1-14.27:male` | DOMAIN_BLOCKED | OD-SUP-THAN-01 **Q2** (ch.14 intro: gating condition, or OD-H5-SCOPE-01-style companion notice). `T1_PHU_THE_CH14_CONTEXT` is always UNRESOLVED, so no chart can APPLY. If Q2 = (A), it becomes ELIGIBLE after the operand is replaced by a mandatory notice and engine-cast controls are added |
| 2 | `SUP-CTX2:tuong_quan:phu_the:T1-14.27:female` | DOMAIN_BLOCKED | Same as #1 |
| 3 | `SUP-CTX2:tue_pha:menh:T1-3.62` | DOMAIN_BLOCKED | OD-SUP-THAN-01 **Q1** (“Mệnh, Thân”) |
| 4 | `SUP-CTX2:kiep_sat:menh:T1-3.53` | **ELIGIBLE_FOR_REGISTRATION** | Host-only predicate. T1 placement is MATCH. Precondition P0 below (exact-PDF span replay) |
| 5 | `SUP-CTX2:kiep_sat:tat_ach:T1-3.53` | **ELIGIBLE_FOR_REGISTRATION** | As #4. The clause is a ch.3 entry, not a ch.11 Tật Ách entry, so the ch.11 introduction does not gate it. If Q2 = (A) extends a ch.11 notice to every Tật Ách reading, this unit needs that notice text too |
| 6 | `SUP-CTX2:thien_ma:menh:T1-3.30` | DOMAIN_BLOCKED | OD-SUP-THAN-01 **Q1** (“Mệnh Thân”, no comma) |
| 7 | `SUP-CTX2:dao_hoa:menh:T1-3.36-L9:male` | DOMAIN_BLOCKED | OD-SUP-THAN-01 **Q1** |
| 8 | `SUP-CTX2:dao_hoa:menh:T1-3.36-L9:female` | DOMAIN_BLOCKED | OD-SUP-THAN-01 **Q1** |
| 9 | `SUP-CTX2:dao_hoa:menh:T1-3.36-L11` | DOMAIN_BLOCKED | `UNDEFINED_SAT_TINH_SET` (RU.UNDEFINED_SET: membership, “nhiều” threshold and “hội hợp” zone). No adopted T1 Sát-tinh set ruling exists, and the fail-closed result is always UNRESOLVED |
| 10 | `SUP-CTX2:dao_hoa:menh:T1-3.36-L13:female` | DOMAIN_BLOCKED | OD-SUP-THAN-01 **Q1**, plus a T1 meeting-zone ruling (`MEETING_RIEU_DA_KY`) and the Binh/Tướng/Thai identity (`MEETING_BINH_TUONG_THAI`). Sensitive-content editorial check also required |
| 11 | `SUP-CTX2:hong_loan:menh:T1-3.36-L9:male` | DOMAIN_BLOCKED | OD-SUP-THAN-01 **Q1**, plus the T1 Hồng Loan placement profile (`T1_TANBIEN: SOURCE_AMBIGUOUS`; needs an explicit profile limit or a ruling) |
| 12 | `SUP-CTX2:hong_loan:menh:T1-3.36-L9:female` | DOMAIN_BLOCKED | As #11 |
| 13 | `SUP-CTX2:hong_loan:menh:T1-3.36-L11` | DOMAIN_BLOCKED | `UNDEFINED_SAT_TINH_SET`, plus the Hồng Loan placement limit |
| 14 | `SUP-CTX2:hong_loan:menh:T1-3.36-L13:female` | DOMAIN_BLOCKED | As #10, plus the Hồng Loan placement limit |
| 15 | `SUP-CTX2:dau_quan:quan_loc:T1-3.51` | DOMAIN_BLOCKED | `UNDEFINED_BRIGHT_GOOD_SET` (always UNRESOLVED). Also SOURCE_READY_NEEDS_IMPLEMENTATION: `supporting-tanbien-pairs-1/evidence/t1-3-51.txt` has no acquisition record (page, extractor, replay) |
| 16 | `SUP-CTX2:thien_hinh:menh:TT-QA` | DOMAIN_BLOCKED | OD-SUP-THAN-01 **Q1b** (身命 compound), plus a Thiên Hình miếu/brightness decision (`MIEU_REVERSAL_THIEN_HINH`; no brightness profile adopted). Also SOURCE_READY_NEEDS_IMPLEMENTATION: a new supporting source family for the Toàn Thư Q&A (`SUPPORTING_T1` accepts only `thai-thu-lang-tan-bien`) |
| 17 | `SUP-CTX2:thien_dieu:menh:TT-QA` | DOMAIN_BLOCKED | OD-SUP-THAN-01 **Q1b**, plus the new Toàn Thư Q&A source family |

**Totals:**

| Class | Count |
|---|---:|
| ELIGIBLE_FOR_REGISTRATION | 2 |
| SOURCE_READY_NEEDS_IMPLEMENTATION (as the primary class) | 0 |
| DOMAIN_BLOCKED | 15 |
| SOURCE_LIMITED | 0 |
| NOT_ELIGIBLE | 0 |

Three of the DOMAIN_BLOCKED proposals (#15, #16, #17) also carry a
needs-implementation gap.

Blocking decisions and the proposals each one blocks:

| Decision | Proposals |
|---|---|
| OD-SUP-THAN-01 Q1 | #3, #6, #7, #8, #10, #11, #12, #14 |
| OD-SUP-THAN-01 Q1b | #16, #17 |
| OD-SUP-THAN-01 Q2 | #1, #2 |
| Undefined-set rulings | #9, #13, #15 |
| T1 meeting zone and Binh/Tướng/Thai identity | #10, #14 |
| Hồng Loan T1 placement limit | #11–#14 |

## Registration plan for `P2:kiep_sat:menh:1` and `P2:kiep_sat:tat_ach:1`

The template is the Thái Tuế / Tướng Quân registration. Private units were
added in `aa0dc86a5`, and the WITHHELD V3 registration followed in `36373b79a`.

### P0. Source replay (precondition, not run here)

The committed capture `release-preparation/supporting-y-kiep-1/evidence/kiep-sat.txt`
was made with `PARENT_OBSERVED_WEB_PDF_PARSED_TEXT_LITERAL_LF_NO_TYPO_REPAIR`
(`acquisition.json`; PDF46, parser lines 1404–1407, `fullPdfBytesRehashed: false`).

1. Replay §3.53 from the pinned PDF (SHA-256 `941b1045…`) with pypdf 6.10.0,
   following `tue-cai-tuong-menh/capture-source.py`, up to the §3.54 heading.
2. If the physical pypdf span (trailing spaces kept) differs from the committed
   capture, add a new complete-section capture at
   `docs/knowledge/research/v3-p2-supporting-kiep-sat/evidence/t1-section-3.53.txt`.
   Record the legacy capture as `retainedLegacyCapture`, as was done for
   `T1-KHONG` in `thien-khong-menh/sources.json`.
3. Never rewrite the old capture.
4. Recompute the clause span if the bytes change. Today the clause is lines 3–4,
   `0692ea99738b15117aff45aa37609fc556fd2888d2fd4dab08632908d947d176`.

### 1. Private research packet

Create `docs/knowledge/research/v3-p2-supporting-kiep-sat/` containing:

- `evidence/t1-section-3.53.txt` (from P0).
- `kiep-sat-units.json`: start from `contextual-wave-2/p2-units.proposed/t1-3-53.json`.
  - Point `source.path` and `locator.path` at the research capture.
  - Set `encodeStatus: "READY"` and `blockers: []`. The listed dependencies are
    release gates, not encode blockers.
  - Keep `condition = star_present` (host only), with `palace` set to `menh` or
    `tat_ach`.
  - Write a gloss and notes that keep the “Địa Kiếp thứ hai” comparison-only,
    no-alias boundary.
- `README.md`, `ENGINEERING_HANDOFF.md`, `validate.mjs` and `validate.test.mjs`,
  following `v3-p2-supporting-tue-cai-tuong/`.
- `build-pins.mjs`, copied from `v3-p2-supporting-tue-cai-tuong/build-pins.mjs`:
  - `expectedFiles` is the units file; the capture, `sources.json` and
    `candidates.authored.json` of `contextual-wave-2`;
    `placement/coverage.generated.json`; and the p1/p2 conventions and
    relations.
  - It defines one family:
    `{id:'supporting-kiep_sat-t1', stars:['kiep_sat'], palaces:['menh','tat_ach'], units:{'P2:kiep_sat:menh:1':…, 'P2:kiep_sat:tat_ach:1':…}}`.

### 2. Registry pins (shared; coordinator)

1. Run `node docs/knowledge/research/v3-p2-supporting-kiep-sat/build-pins.mjs --write`.
   It writes `backend/src/knowledge/semantics/interpretationV3/supporting-kiep-sat-context-registry-pins.v1.json`
   with schema `b3.supporting-p2-registration/1`.
2. In `backend/src/knowledge/semantics/interpretationV3/p2Encoding.js`, load and
   freeze the new pins, then add `...supportingKiepSatPins.families` to
   `supportingContextFamily()`.
3. In `backend/src/knowledge/semantics/interpretationV3/p2SupportingContext.js`:
   - add the pins import;
   - add the loaders `loadSupportingKiepSatSources`,
     `loadP2SupportingKiepSatContext` and
     `loadPublishedP2SupportingKiepSatContext`;
   - add the descriptor to the list in `verifySupportingPublishedClosure`.
4. Check that `relations.json` has no peer edge or cell dispute naming
   `kiep_sat:menh` or `kiep_sat:tat_ach`. If one exists, the closure check
   fails closed by design.

### 3. Cohort preparation

Create `docs/engineering/release-preparation/supporting-kiep-sat-context-1/`,
mirroring `supporting-tue-cai-tuong-context-1/`.

**`kiep-sat.authored.json`** (`schema`, `cohortId`, `about`, `author`,
`unitsRef`, `sources`, `candidates`):

- Source ids: `T1-KIEP-CLAUSE` (lines 3–4), `T1-KIEP-CONTEXT` (lines 1–4),
  `T1-KIEP-MAPPING` (placement row `kiep_sat`, T1 MATCH),
  `T1-KIEP-SOURCE-DESCRIPTOR` and `T1-KIEP-UNITS`.
- Each candidate's editorial is copied **verbatim** from
  `contextual-wave-2/candidates.authored.json`, so the digests stay bound:
  - Mệnh: `ce6d8c983f43e1403721d871ef1333a738f4e390ad76dea245676d882f32cfe1`
  - Tật Ách: `8899cd7d5c9fb04832af168891006de69ee824c4134e5c80006731ba6b53b396`
- Include `sentenceMap` and `statementMap`. Every editorial field maps to
  source ids.

The folder also holds:

- `baseline.json`;
- `verify.mjs`, copied from the template with
  `deriveSupportingKiepSatRecords`; it writes `handoff.json` and checks that
  each record is `AI_NO_DECISION` and WITHHELD;
- `README.md`.

### 4. V3 release inputs (shared; coordinator)

1. In `backend/src/knowledge/v3Release/v3Content.js`:
   - add `SUPPORTING_KIEP_SAT_UNIT_IDS=['P2:kiep_sat:menh:1','P2:kiep_sat:tat_ach:1']`
     and append it to `V3_UNIT_IDS`;
   - add these `PUBLIC_IDENTITIES`:
     - `'P2:kiep_sat:menh:1':['kiep_sat','menh',[],'unfavourable']`
     - `'P2:kiep_sat:tat_ach:1':['kiep_sat','tat_ach',[],'unfavourable']`
   - The valence is UNFAVOURABLE as proposed. The proposal names NEUTRAL as the
     reviewer's alternative for a pure comparison. If review changes it, change
     the identity together with the definition.
2. In `backend/src/knowledge/v3Release/v3Inputs.js`:
   - add source family `T1_SUPPORTING_KIEP_SAT` to the supporting scope check
     in `cohortRecords`, with `starId === 'kiep_sat'`, `palace ∈ {menh, tat_ach}`
     and cohosts `[]`;
   - require the five `T1-KIEP-*` source ids;
   - add `V3_SUPPORTING_KIEP_SAT_REGISTRATIONS` (cohort path and SHA-256, units
     path, unitIds) and `SUPPORTING_KIEP_SAT_CONTENT_DIGESTS`, taken from the
     first derive;
   - add `deriveSupportingKiepSatRecords` and append it in `deriveV3Packet`.
3. In `backend/src/knowledge/v3Release/v3Policy.js`, add the two definition
   digests to `DEFINITIONS` with a “registration only” comment.
4. In `backend/src/knowledge/v3Release/v3Execution.js`, add
   published-executor routing through
   `supportingContextRegistry(root, loadPublishedP2SupportingKiepSatContext, SUPPORTING_KIEP_SAT_UNIT_IDS)`,
   cached and failing closed as with `supportingPhaToaiR2`. Without this
   routing, a future release cannot be served.
5. `sectionScopeNotices.js` needs no change. Tật Ách is not a notice palace
   unless OD-SUP-THAN-01 Q2 (A) adds one.

### 5. Builders (coordinator-owned artifacts)

1. `node backend/scripts/buildV3Release.mjs --write` adds 2 WITHHELD
   candidates (`AI_NO_DECISION`) to `v3-release.v1.json`. Also sync the AI
   ledger `docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json`
   (`syncAiLedger`, as in `36373b79a`). On `3b47f537` the artifact has 156 released of 168;
   after this step it has 156 released of 170.
2. Run `node backend/scripts/buildContextualRelease.mjs --check` and
   `node backend/scripts/buildStarRelease.mjs --check`. Neither should change.
3. Regenerate `docs/engineering/supporting-campaign/inventory.generated.json`
   with its existing generator. Then run `contextual-wave-2/build.mjs --write`:
   the two cells move to `CANONICAL_WITHHELD`. Run `validate.mjs` afterwards.
4. Run the docs inventory regenerator for the new folders.

### 6. Review bundles (after registration)

1. For each record, run `node scripts/release/prepare-ai-review.mjs --library v3 --star <recordStarId>`.
   The record star id is in `supporting-kiep-sat-context-1/handoff.json`.
2. The existing `contextual-wave-2/review-bundles/kiep_sat__*.json` hold the
   same editorial digest and source text, as reviewer context.
3. Two independent registered reviewers are needed, recorded with
   `scripts/release/record-ai-review.mjs`. The author must not review.

### 7. Acceptance tests for the coordinator (not run here)

- `backend/test/supportingKiepSatP2.test.mjs`, following
  `supportingTueCaiTuongP2.test.mjs`. It covers pins, mutation rejection and
  exact-span integrity.
- `backend/test/supportingKiepSatV3Registration.test.mjs`, following
  `supportingTueCaiTuongV3Registration.test.mjs`. It checks that the records
  are WITHHELD with `AI_NO_DECISION` and that the public identity is exact.
- Engine-cast controls through the existing natal engine: Kiếp Sát at Mệnh,
  Kiếp Sát at Tật Ách, a negative (Kiếp Sát elsewhere), and the 1967-07-20
  uncertain-calendar control, which must be NOT_EVALUABLE.
- Update the count fixtures in `backend/test/fixtures/v3CommittedRelease.mjs`.

Source authentication and rights stay UNRESOLVED. Registration does not mean
review or release.
