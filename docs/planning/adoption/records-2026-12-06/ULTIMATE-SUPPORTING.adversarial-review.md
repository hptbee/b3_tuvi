# Independent Adversarial Domain, Semantic, and Governance Review — Pending Completion Decision Inventory (`Issue #1048`)

- **Review Role:** `INDEPENDENT_ADVERSARIAL_REVIEW` (`b3.ai-delegated-domain-decision/1` compatible)
- **Reviewer Model:** `gemini-4-carbon-high` (`provider: "google"`, independent read-only adversarial audit)
- **Audited Repository State:** `D:/Project/b3_tuvi/.worktrees/anti1-autonomous-hub` (`origin/main` `a7401adc`, post-PR `#1049` `e8ba93b1703f83df68389f85fae1fae04f1385f8`)
- **Active Authority & Release Baseline:**
  - `V3_DOMAIN_AUTHORITY_V2_BASE`: `84b94e339e3cecacdf661e5ed07ff06caca3804c` (`AUTHORITY_V2.scope-002.json` and `AUTHORITY_V2.scope-003.json` active; `8/9` supporting keys live)
  - `backend/src/knowledge/v3Release/v3-release.v1.json` LF SHA-256: `21369ec67c89956f07546102e93d712e2755e2a196b28d66b132f6ffdec0f297` (`270 / 281` `RELEASED`, `11` `WITHHELD`; `155 / 168` Chính Tinh cells; `57 / 948` Phụ Tinh cells / `67 / 68` units; `REVISIONS-1.json`..`REVISIONS-42.json` committed; `v3TrineDisclosureBaseline.json` reduced `75 -> 1` `["P2:cu_mon:tu_tuc:1"]`)
- **Non-Authorization & Epistemic Lock:**
  - `status: "INDEPENDENT_ADVERSARIAL_AUDIT_ONLY"` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0`
  - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false` | `scoring: "NONE"` | `netting: false` | `definiteFutureEventPredictionsAllowed: false`
  - Zero Owner decisions, human paleographer sign-offs, legal copyright clearances, source authentications, or editorial approvals are invented or implied by this review.
- **Governing Normative Standards Audited Against:**
  - `docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md` (`OD-INTERP-01`, `OD-INTERP-02`, `OD-UX-01`, Rules A–H)
  - `docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md` (§§1–14)
  - `docs/tuvi/RELEASE_GOVERNANCE_V2.md` (`b3-release-policy/3`, `OD-REL-02..04`)
  - `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js` (`OWNER-DELEGATION-2026-11-09` scope limits)

---

## 1. Audited Package Inventory & Pinned LF SHA-256 Digests

1. **Master Package:** `docs/planning/adoption/pending/OWNER_ULTIMATE_COMPLETION_DECISION_PACKAGE.md` (`Issue #1048`)
2. **`OD-DOM-CLUSTERS-94-01`:**
   - `AUTHORITY_V2.scope-004.staged.json`: `757d7954a497cd8189d4ce9cc8bee6fc1288449d29015fd1a5ccf0e305440533`
   - `od-dom-clusters-94-and-gated-184.v1.json`: `bac1b76a7862caafa12dd770eb60ca1526fb003526c1b0091a0007e58d808572`
   - `README.md`: `45b190e7d9f6105510bc37b5b6a9368b698afc650887a0909c77c64f6d5829a9`
   - Underlying Cluster Memos (`OD-P2-HAO-01.memo.md`, `OD-COSTAR-PAIRING-01.memo.md`, `OD-SUPBR-EXT-01.memo.md`, `OD-SPEC-AUX-VAR-01.memo.md`, `GATED_184_POST_1028_RECONCILIATION.md`) and `backend/src/knowledge/domain/cluster94Contracts.js`
3. **`OD-SUPCTX-S4-01` (`MDC-SUPCTX-S4`):**
   - `supctx-s4-deadlock-resolution.spec.v1.json`: `0ceb52f5a68f5522b624753b76a5a69365d9d63fc692c368dc06542ddc9a3493` (live disk; `DECISION_MEMO.md` records historical `abd1bb60c0f3664c37e28982464ed21cf69ccb136c80f72194242d9925a435ab`)
4. **`OD-Q1-COSTAR-01` (`Q1-COSTAR-MAJOR-TAIL`):**
   - `COSTAR-MAJOR-AND-TAIL-SCOPE.spec.v1.json`: `626937364a9295717bb75cb8407de30a928f76fbfab48a586e7af18bfdea81e2` (live disk; `DECISION_MEMO.md` records historical `2c796fbc670a5a459ab15766264d14c404e29b00dac2b953683caf7ba7c6a4dd`)
5. **`SUP-EXT-BLOCKERS` & `WAVE8-SUPPORTING-BLOCKERS`:**
   - `supporting-extended-blockers-spec.v1.draft.json`: `731d3a037442f3863cc7d48226e5191e278fe360e82d416611f89057e9a0a3e6`
   - `DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json`: `7d53f83d4a0c79580efe8720241ce7871d9624bb085492705bd660c1c5d8a7b1`
   - `OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json`: `3abe668229ca8c4168ca1c02a6bd4069f84a4f2684915f42244ada4fe85fe50f`
   - `OD-SUP-J3-COMPOUND-PALACE-01.spec.v1.json`: `98d14f7e6919eedbca0662e6b0d8d5421d61f4237da0d7eebecebf190e70bca6`
6. **`MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1` (`D2-D4-D7-DFR/1`):**
   - `AUTHORITY_V2.scope-002.staged.json`: `282093d471c0ee84fef6b33347bdf1b6fb74c1c36b2b7a70ef2b04a58fc304aa`
   - `backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json`: `ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8`
   - `D2.decision-record.md`: `f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97`
   - `FD-P3-28.interpretation-candidate.withheld.json`: `bba03960df28ab34428463e1a46259195ebbbf79fd179716be0a946b2b1bc766`
   - `D4.decision-record.md`: `2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22`
   - `D7.decision-record.md`: `7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49`
7. **`OD-SUP-DERIVED-01` / `MDC-LEVEL-C-DERIVED-PILOT-01`:**
   - `pilot-manifest.v1.json`: `f97f45837504f8e71cd3a48f1c87cb97af8e05ef081c464ac7eb6f8c679fde62`
   - `README.md`: `4d8a93fbaa169b21b0f7596127b6faa08caba1413304a287d9f8c679fde62` / `4d8a93fbaa169b21b0f7596127b6faa08caba1413304a287d9f846fc6be55d8e`
   - `backend/private/integrationHub/controlledDerivedSupportingPilot.js` and `backend/private/integrationHub/levelCSupportingInference.js`
8. **`OD-CT13-01..06` (`CHINHTINH-FINAL-13`):**
   - `OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md`: `e22176b663a196d79ac83782bfcf2be428a6826dfbc4e26eebfce6a23c624095`
   - `chinh-tinh-final-13-evidence.v1.json`: `b761b3063d39bbb17a1e8ab21a9cd21cf4cfeb6c9ae4b2ceca07fa5d5ecb5a2e`
9. **`OD-QBR01A-01` (`Q-BR-01A`):**
   - `Q-BR-01A.spec.json`: `1a3cedb0c0c0d4e66892f6dd898d72957392a58a5dff52f6006e9e73b0bfe6b3`
10. **`P2:cu_mon:tu_tuc` Replacement:**
    - `docs/engineering/release-preparation/cu-mon-tu-tuc-replacement/README.md`, `docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/README.md`, `docs/engineering/release-preparation/tu-tuc-cm2-cohort/candidates.authored.json` (`P2:cu_mon:tu_tuc:2` contentDigest `216eaa743f093009a1e330d3877b7637a51ba7700de9b5c9f10da933a3a41d8b`)
11. **`M3:menh:that_sat:19` & Withheld-11:**
    - `that-sat-19-revisions-32-candidate.v1.json`: `20e3b2853f343b3864a979fcffd93c197a7603482b4f7c9cad8e73d5439f0e8e`
    - `wave16-that-sat-19-isolated-handoff.v1.json`: `c32aaa4a54abdc2ed7885fcbdc0351e7580d2a5de04a21ba39f0ef9f71032b3d`
    - `backend/src/knowledge/semantics/m3/wave2ThatSat19IsolatedSuccessor.js` and `evaluate-withheld-11-readiness.mjs`
12. **Supporting Closure, Wanli 1607, Source/Rights, Revision Hygiene & Delegation:**
    - `source-rights-decision-closure.v1.json`: `a57a49fadbbc5f4adcd49480b32cb7f0c01dbbcc8f418b9139ae3f09062e2b69`
    - `noncluster-and-pipeline-closure.v1.json`: `8f631a31719c045f0201261082b6cf82de81951c30abab55756a616aec8ede58`
    - `acquisition-and-recovery.v1.json`: `606791d412a41e6cfbad6c11021962c195c909cc2654fa5ae2c333dfa1cf5a1e`
    - `wave21-shiba-feixing-25-compatibility.v1.json`
    - `OD-REL-HD-01.decision-package.md`: `4f27a5f0f60771704e73bd2f5fec3381b274ab6b4ecfa81ea8061c272d898d40`
    - `OD-DEL-TIER1-01.delegation.proposed.json`: `714ca04ffd89ec5a94a1ba03a750f06871b0e8b036f3a51ee178ed6fdfd781a5`

---

## 2. Cross-Package Governance, Cryptographic & Sequencing Defects Caught

Before reviewing individual families, independent cross-package audit uncovered **five systemic integration hazards** across the staged artifacts in `Issue #1048`:

1. **`AUTHORITY_V2` Scope-Extension Slot Collision (`scope-002` vs `scope-004`/`scope-005`):**
   - `docs/planning/adoption/pending/D2-D4-D7/AUTHORITY_V2.scope-002.staged.json` retains a pre-`#985` filename (`scope-002`), whereas `docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json` (`MDC-SUPCTX/1` S1–S3) and `AUTHORITY_V2.scope-003.json` (`OD-SUP-TIER1-01`) are **already committed and immutable on `origin/main`**, and `OD-DOM-CLUSTERS-94-01` stages `AUTHORITY_V2.scope-004.staged.json`.
   - **Binding Rule:** Never overwrite `scope-002.json` or `scope-003.json`. Allocate strictly monotonic sequential scope indices (`scope-004.json`, `scope-005.json`, ...) in adoption order, regenerating SHA-256 pins in `adoptionPins.v2.json`.
2. **`REVISIONS-32.json` Slot Collision & `baseDigest` Lineage Trap on `M3:menh:that_sat:19`:**
   - `that-sat-19-revisions-32-candidate.v1.json` and `wave16-that-sat-19-isolated-handoff.v1.json` Step 4 instruct staging `backend/src/knowledge/v3Release/revisions/REVISIONS-32.json`. On live `origin/main` `a7401adc`, **`REVISIONS-1.json` through `REVISIONS-42.json` are already committed and immutable**.
   - Worse, `that-sat-19-revisions-32-candidate.v1.json` binds `baseDigest: cc85b0998da8...` (computed from old `baseSourceRevision: 7f67498dae47...`) and cites `-cc85b0998da8-pp1.json` as `motivatedBy`. When Step 3 updates `DEFINITIONS` in `v3Policy.js` to the new `sourceRevision` (attaching `W2B-TS19-TS09A`), the unrevised packet record's `contentDigest` changes, which will trip `V3_REVISION_BASE_STALE` / `REVISION_REPORT_MISMATCH` unless `v3Inputs.js` / `v3Revisions.js` either applies the editorial successor via source-successor cohort binding or anchors the revision chain cleanly against the updated base digest.
3. **Live-Disk vs Historical-Memo Digest Drift (`OD-SUPCTX-S4-01` & `OD-Q1-COSTAR-01`):**
   - `supctx-s4-deadlock-resolution.spec.v1.json` (`0ceb52f5...` vs memo `abd1bb60...`) and `COSTAR-MAJOR-AND-TAIL-SCOPE.spec.v1.json` (`62693736...` vs memo `2c796fbc...`) carry refreshed live bytes. Any `.adoption.v2.json` or `.ai-delegated.v2.json` record must pin the **live `origin/main` LF SHA-256** (`parseAuthorityBase` fails closed on byte mismatch).
4. **Strict Boundary of `OWNER-DELEGATION-2026-11-09` (`delegatedDecision.js`):**
   - Under `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js`, `OWNER-DELEGATION-2026-11-09` authorizes paired AI domain adjudication (`PRIMARY_ANALYSIS` + `INDEPENDENT_ADVERSARIAL_REVIEW`) **only** for unresolved classical domain-contract semantics within existing `AUTHORITY_V2` scope.
   - It **cannot** be used to: (a) mint `AUTHORITY_V2.scope-00N.json` extensions (`parseV2ScopeExtension` requires an Owner `ownerInstruction` URL), (b) widen an explicit prior Owner cap (`OD-D1D6-P2-01` Q3 on `thai_duong` day/night; `OD-SRC-TB-01` on Tân Biên; `OD-SUP-KV-01` on Khôi–Việt; `OD-UX-01` on contextual-only inspector serving), (c) retire an already-`RELEASED` V3 unit (`P2:cu_mon:tu_tuc:1`), or (d) clear human paleography (`GATE-PLATE-NAJ-03`), legal rights (`OD-RIGHTS-WIKISOURCE-02`), or historical edition authentication (`GATE-HIST-AUTH-04`).

---

## 3. Master Adversarial Verdict Summary

| Family / Decision ID | Independent Verdict | Weak / Overclaiming Options Rejected | Primary Trap Identified |
| --- | --- | --- | --- |
| `OD-DOM-CLUSTERS-94-01` (`scope-004` umbrella) | `UPHOLD_WITH_CONDITIONS` | Treating `scope-004` adoption as unblocking 94 cells without secondary sub-gates; dropping 26 `or`-branch guards | 26 `or`-branches falsely evaluate `MATCH` under active `scope-003` if secondary-gate guards are omitted |
| `OD-P2-HAO-01` (`8` Cluster 1 Hao cells) | `UPHOLD_WITH_CONDITIONS` | Binding `耗` to `tue_pha` (`歲破`) or `pha_quan` (`化耗`) without explicit text | Thái Tuế / Bắc Đẩu conflation with Bác Sĩ ring `大小耗` (`J2:103`) |
| `OD-COSTAR-PAIRING-01` & `OD-Q1-COSTAR-01` (`Batch Q1`) | `UPHOLD_WITH_CONDITIONS` | `Q1-C1-B` (inline major attachment without woodblock proof); `Q1-C2-ALL-6` (releasing Q1b with conjunctive `"và"` 6-malefic prose) | Q1b prose says `"và"` (all 6 malefics) while AST omits `Tứ Sát`; 5/6 Q1 fixtures cast wrong majors |
| `OD-SUP-J3-COMPOUND-PALACE-01` (`4` `財福` cells) | `UPHOLD` (Option A Fail-Closed) | Option B (single-palace distributive split of `劫空臨財福之鄉`) | `dia_khong`+`dia_kiep` never co-occupy both `tai_bach` and `phuc_duc`; single-palace split over-triggers `生來貧賤` |
| `OD-P3-COSTARS` (`18+` supporting units) | `UPHOLD_WITH_CONDITIONS` | Excising `J2:596` Limb 3 (`主生離`) under `SUP-EX1`; inventing geography inputs for `東南/西北生人` | Polarity cropping (`OD-INTERP-02`) on `kinh_duong/da_la:phu_the` (`J2:596`) |
| `OD-SUPBR-EXT-01` (`26` cells) & `OD-SUP-QUANTITY-01` | `UPHOLD` (Option A Default; Option B strictly gated) | Wave 17 synthetic `RULE-BRIGHT-01/02` compromise; `starStatus.json`; arbitrary integer cutoff for `眾吉星` | Qing vs Ming `Linh Tinh` clash on 7/12 branches (`[2,5,9,10,12]` invert Miếu/Đắc vs Hãm); numeric star-count invention |
| `OD-SPEC-AUX-VAR-01` (`14` cells) & `GATE-EDITION-VARIANT-04` | `UPHOLD_WITH_CONDITIONS` | Silent Qing-only or Ming-only winner on `6` `R1C` female cells; polarity averaging (`MIXED`); collapsing `三宮`/`子宮` | 180-degree cát/hung inversion (`為兇/則佳` vs `為吉/不佳`) across Qing `J3:99` and Ming `W1` across 4 female palaces |
| `OD-SUP-VERB-HAO-01` (`18` verb/token cells) | `UPHOLD` (Option A Fail-Closed) | Blanket collapse of `同/逢/遇/有`, `耗忌`, `美陀`, and `截路空亡` into `SUP-ZONE` | `同` is co-occupancy (`same_palace`); `截路空亡` is refused (`SP-01`); `美陀` (`J2:758`) is scribal corruption |
| `OD-SUP-THAN-01` (`Q1a`/`Q1b`/`Q2` `命身` & Tân Biên) | `NON_DELEGABLE_HOLD` (`Q1a`/`Q2` T1 & `Q1b` WS1 rights); `UPHOLD_WITH_CONDITIONS` (AST) | Equating `Thân` with `Mệnh`; committing new Tân Biên prose | `9` cells cite restricted Tân Biên (`OD-SRC-TB-01`); `2` Q1b cells cite Wikisource (`WS1`) and require `than_cu_palace` |
| `OD-SUPCTX-S4-01` (`MDC-SUPCTX-S4/1`) | `UPHOLD_WITH_CONDITIONS` (Option A) | Option B (`parseV2ScopeExtension` duplicate `contractId` union-merging & `.r1.adoption.v2.json` chains) | Weakening `AUTHORITY_V2` immutability for 3 still-blocked units; 4-module `DK.SUP_XIANGSHENG` desync |
| `MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1` (`D2-D4-D7-DFR/1`) | `UPHOLD_WITH_CONDITIONS` | Adopting `5` impossible `catalogV2` combos; emitting M6 prose under `D4`; unlocking `11` `CAT3E` Đẩu Quân or `NGUYET_HAN` under `D7` | `scope-002` slot collision; `OD-SRC-TB-01` cap on `D2` promotions; `132/144` natal-vs-annual Đẩu Quân divergence |
| `4` Separable Hao vs `7` Wholly Impossible Hao Cells | `UPHOLD_WITH_CONDITIONS` (`tai_bach`); `NON_DELEGABLE_HOLD` (`tu_tuc` on WS1 rights) | Silent deletion of impossible `J2:648/655/656` & `J2:628`; synthesizing fake witnesses for the `7` impossible cells | `tu_tuc` valid clause (`ws13:2`) is gated by `OD-RIGHTS-WIKISOURCE-02` + undefined `惡星` + `MDC-D3/1` |
| `OD-SUP-DERIVED-01` / `MDC-LEVEL-C/1` (`18` pilot / `139` ceiling / `>139`) | `NON_DELEGABLE_HOLD` (Public serving); `UPHOLD_WITH_CONDITIONS` (Inert private diagnostic) | Serving `derivedFocusVi` as contextual reading (`OD-UX-01` breach); expanding beyond `139` into `261` `NO_SOURCE` or `192` barred cells | 10/18 pilot cells project Tân Biên (`T1`) general glosses where Quanshu has only placement verses (`OD-SRC-TB-01` laundering risk) |
| `OD-WANLI-1607-SCHOOL-PROFILE` (`44` Shiba Feixing records) | `NON_DELEGABLE_HOLD` (Nam Phái merge); `UPHOLD_WITH_CONDITIONS` (`RESEARCH_ONLY` isolation) | Evaluating any Wanli 1607 draft (`W23-B04-DRAFT-*`, incl. `6` `CONDITIONAL_EQUIVALENCE`) on B3 `3+M-H` charts | Reversed `6-M-H` Mệnh, `十二相貌宮` ≠ `父母宮`, inverted stem Yin/Yang, `chiYear+2` Thiên Không `0/12`, `26` barred T1 overlaps |
| `P2:cu_mon:tu_tuc` Replacement (`:1` -> `:2`) | `NON_DELEGABLE_HOLD` (`:1` retirement); `UPHOLD_WITH_CONDITIONS` (`:2` atomic swap) | Releasing `:2` while `:1` stays `RELEASED` (dual-serving bug); deleting `:1` from append-only `V3_RECORD_IDS` | `:2` draft `sourceDisclosureVi` omits uncollated-woodblock clause (`OD-REL-04`) and `relationNoticeVi` uses `"Lời cổ nhân"` |
| `M3:menh:that_sat:19` & Remaining `10` `WITHHELD` V3 Units | `UPHOLD_WITH_CONDITIONS` (`that_sat:19`); `UPHOLD` (`10` `WITHHELD` holds) | Direct `wave2-relation-successors.v1.json` edit; reusing occupied `REVISIONS-32.json`; releasing `pha_quan:menh` without `than_cu_palace` | `REVISIONS-32` slot collision (`REVISIONS-1..42` occupied) and `baseDigest` `cc85b099...` vs new `sourceRevision` chain |
| `OD-QBR01A-01` (`P2:vu_khuc:tat_ach:1` at Thìn/Tuất) | `UPHOLD_WITH_CONDITIONS` (Option B narrowed) | Option C (`Q-BR-01` B-A global `sourceBrightness.js` change before `HWF-05`); global `or(MATCH, UNRESOLVED)` guard stripping | Unscoped `maskedUnresolved` stripping in `domainContractBatch.js` could bypass `or(...)` or `D3` guards on other units |
| `OD-CT13-01..06` (`CHINHTINH-FINAL-13`) | `UPHOLD_WITH_CONDITIONS` (`01..04`); `NON_DELEGABLE_HOLD` (`05` plates); `UPHOLD` (`06` Option A) | `OD-CT13-06` Option C (`168/168` partner cross-indexing); serving `tu_tuc:thai_duong` at `Tý` hour (`夜生`); narrow `兇殺` on `死於外道` | `Tý` hour is `夜生` (`J2:604` `夜生最怕太陽照...恐無兒`); `OD-CT13-05` requires human `expertVerified: true` on NAJ plates |
| External Gates (`GATE-PLATE-NAJ-03`, `OD-RIGHTS-*`, `GATE-HIST-AUTH-04`, `OD-SRC-TB-01`, `OD-SUP-KV-01`, `8` `QUARANTINED`, `OD-REL-HD-01`, `OD-DEL-TIER1-01`) | `NON_DELEGABLE_HOLD` (Plates, WS Rights, Auth, T1/KV/Quarantined, `OD-DEL-TIER1-01`); `UPHOLD_WITH_CONDITIONS` (`OD-REL-HD-01` Option A, `IZTRO-OPT-A`) | AI self-setting `expertVerified: true`, `rights: CLEARED`, or `AUTHENTICATED`; repurposing moot `OD-DEL-TIER1-01` for autonomous merge/base-move | `OD-REL-HD-01` negation blindspot in `v3Revisions.js`; `OD-DEL-TIER1-01` stale pins and overbroad `REVIEWED_MERGE`/`PUBLIC_RELEASE` actions |

---

## 4. Per-Family Adversarial Analysis, Verdicts, and Binding Conditions

### 4.1 Family 1 — `OD-DOM-CLUSTERS-94-01` (`94` Supporting Cells / `96` Units) & All Secondary Sub-Gates

#### Adversarial Critique & Traps
1. **False-Readiness & `or`-Branch Leakage Trap (`cluster94Contracts.js`):**
   - Adopting `AUTHORITY_V2.scope-004.staged.json` (`MDC-P2-HAO/1`, `MDC-COSTAR/1`, `MDC-SUPBR-EXT/1`, `MDC-SPEC-AUX-VAR/1`) unlocks **zero** units directly to `RELEASED` and leaves almost all 94 cells blocked behind secondary sub-gates (`OD-P3-COSTARS`, `OD-SUP-VERB-HAO-01`, `OD-SUP-QUANTITY-01`, `OD-SUP-THAN-01`, `OD-SUPCTX-S4-01`, `MDC-D3/1`, `OD-Q1-COSTAR-01`, `OD-SUP-J3-COMPOUND-PALACE-01`, `GATE-EDITION-VARIANT-04`, `GEOMETRIC_DIA_KIEP_INVARIANT`).
   - Crucially, **26 cells** (including `hoa_tinh:no_boc`, `linh_tinh:dien_trach`, `kinh_duong:huynh_de`, `da_la:huynh_de`) contain `or(...)` trees where one sibling branch uses only already-active `scope-003` keys! Without explicit secondary-gate fail-closed wrapping (`cluster94InertEvaluator` / `domainContractBatch.js` leaf-gate enforcement), Kleene `or(MATCH, UNRESOLVED) = MATCH` would leak partial-verse matches before the gated sibling branch is ruled.
2. **Cluster 1 (`OD-P2-HAO-01`, `8` reachable cells):**
   - Weak option trap: expanding `耗` to include `tue_pha` (`歲破/大耗` in Thái Tuế ring) or `pha_quan` (`北斗化耗`) contradicts `J2:103` (`大小耗` Bác Sĩ ring) and active `MDC-P2SETS/1#P2-HAO` (`HAO-A`).
3. **Cluster 2 (`OD-COSTAR-PAIRING-01` `46` cells / `48` units + `OD-Q1-COSTAR-01` + `OD-SUP-J3-COMPOUND-PALACE-01` + `OD-P3-COSTARS`):**
   - **`OD-Q1-COSTAR-01` (`Batch Q1`, `12` `dia_khong`/`dia_kiep` cells):**
     - *Trap A (`Q1-C1-B` Over-Attachment):* Attaching section-tail `空劫` clauses to inline co-host majors (`太陽`, `巨門`, `天相`, `破軍`) without woodblock punctuation proof conflates two distinct `J2` syntactic patterns (`J2:766` inline vs `J2:554/577/688/738` section tail).
     - *Trap B (`Q1-C2-ALL-6` Conjunctive Prose vs Omitted AST Bug):* On the `6` Q1b cells (`huynh_de`, `thien_di`, `dien_trach` — `J2:554`, `J2:688`, `J2:766`), current authored prose renders `加羊陀火鈴空劫` conjunctively (`"và"` — requiring all 6 malefics simultaneously, which is geometrically impossible or ultra-narrow), while the AST omits `羊陀火鈴` completely! Five of six `cohostUnresolved` fixtures also cast `thien_dong` or `[]` instead of entry-head majors (`tu_vi`/`thien_phu`).
   - **`OD-SUP-J3-COMPOUND-PALACE-01` (`4` cells: `dia_khong/dia_kiep` × `tai_bach/phuc_duc`, `J3:566` `劫空臨財福之鄉生來貧賤`):**
     - *Trap (Option B Distributive Split):* `dia_khong` and `dia_kiep` co-host only at `Tị(6)` / `Hợi(12)`. Because `dist(tai_bach, phuc_duc) = 2`, `空劫` **never** co-occupy both `tai_bach` and `phuc_duc` on the same chart. Splitting `財福之鄉` into single-palace occupancy (`tai_bach` alone OR `phuc_duc` alone) turns a paired-axis wealth-fortune statement into a single-palace trigger for `"sinh ra nghèo hèn"` (`生來貧賤`), violating Rule C (over-broad adverse trigger) on a `WS3`-only passage missing from Ming `NAJ W1` `卷五`.
   - **`OD-P3-COSTARS` (`18+` supporting units, incl. `J2:596` `kinh_duong/da_la:phu_the`):**
     - *Trap (Limb-3 Excision):* `J2:596` reads `羊陀入廟加吉星遲娶免刑或久和，陷地早克...加日月巨機火鈴武殺主生離`. Limb 3 (`主生離` — marital separation) is reachable across all 32 cast combinations at Tứ Mộ (`辰戌丑未`). Excising Limb 3 under `SUP-EX1` to publish Limb 1 (`遲娶免刑或久和`) alone is direct polarity cropping (`OD-INTERP-01` Rule E / `OD-INTERP-02`). Pre-`J2:553` Mệnh essays (`J2:418–485`) also embed `東南生人` / `西北生人` birth-geography operands that have zero deterministic chart input (`NOT_EVALUABLE`).
4. **Cluster 3 (`OD-SUPBR-EXT-01` `26` cells + `OD-SUP-QUANTITY-01`):**
   - *Trap A (Synthetic Compromise & Unsourced Tables):* Wave 17 `RULE-BRIGHT-01/02` reverses `申子辰` (`陷 -> đắc`) and `巳酉丑` (`得地 -> hãm`) against Qing Toàn Thư; `starStatus.json` is an unsourced modern table barred by Domain Contract §13. Meanwhile Qing (`WQC`/`WS3`) and Ming (`NAJ W1V`) clash on `linh_tinh` across **7 of 12 branches** (`[2,4,5,8,9,10,12]`), including **5 hard Miếu/Đắc vs Hãm inversions** (`[2,5,9,10,12]`).
   - *Trap B (`OD-SUP-QUANTITY-01` Numeric Threshold Invention):* Inventing an integer threshold (such as `count >= 2` or `>= 3`) for `眾吉星` (`huu_bat/ta_phu:phu_the`) or `吉星多` (`kinh_duong:menh`) violates Domain Contract §2 Invariant 3 and §9.
5. **Cluster 4 (`OD-SPEC-AUX-VAR-01` `14` cells + `GATE-EDITION-VARIANT-04`):**
   - *Trap (`R1C` Polarity Inversion & Multi-Palace Coupling):* Across the `6` female-chart cells (`dao_hoa:{dien_trach,phu_the,tai_bach,tu_tuc}`, `thien_hinh:{phu_the,tai_bach}`), Qing `J3:99` (`為兇 / 則佳`) and Ming `NAJ W1` (`w1_juan5a_I.txt` `為吉 / 不佳`) invert polarity 180 degrees while coupling 4 palaces (`夫君, 子媳, 財帛, 田宅`) and undefined `敗絕空亡`. Choosing one edition silently violates Rule D; averaging to `"mixed"` violates `OD-INTERP-02`. On `thien_dieu:phu_the` (`玄媼三宮`) and `thien_hinh:tu_tuc` (`刑殺守子宮`), `三宮` and `子宮` are unresolved classical homonyms.
6. **Sub-Gates `OD-SUP-VERB-HAO-01` & `OD-SUP-THAN-01`:**
   - `OD-SUP-VERB-HAO-01`: `同` is strict co-occupancy (`same_palace`), never `SUP-ZONE`; `截路空亡` is refused (`Domain Contract §5.1 SP-01`); `美陀` (`J2:758`) is a scribal corruption of `羊陀` requiring Ming plate collation.
   - `OD-SUP-THAN-01`: `Q1a` (`4` cells) and `Q2` (`5` cells) depend on **Tân Biên (`T1`)** (`OD-SRC-TB-01`), while `Q1b` (`thien_hinh:menh`, `thien_dieu:menh`) cites Wikisource `WS1` (`OD-RIGHTS-WIKISOURCE-02`) and governs `命身` (`Mệnh` vs `Thân`).

#### Verdicts & Mandatory Binding Conditions
- **`OD-DOM-CLUSTERS-94-01` Umbrella:** `UPHOLD_WITH_CONDITIONS`
- **`OD-P2-HAO-01`:** `UPHOLD_WITH_CONDITIONS` on **Option B (Strict Bác Sĩ Ring `dai_hao`/`tieu_hao` on the `8` reachable cells)**
- **`OD-COSTAR-PAIRING-01` & `OD-Q1-COSTAR-01`:** `UPHOLD_WITH_CONDITIONS` on **`Q1-C1-A` (Strict Entry-Head Major)** + **`Q1-C2-SPLIT-Q1A` (`6` pure `空劫` Q1a cells only; keep `6` Q1b cells held)**
- **`OD-SUP-J3-COMPOUND-PALACE-01`:** `UPHOLD` **Option A (Fail-Closed `UNRESOLVED`)**
- **`OD-P3-COSTARS`:** `UPHOLD_WITH_CONDITIONS`
- **`OD-SUPBR-EXT-01` & `OD-SUP-QUANTITY-01`:** `UPHOLD` **Option A (Fail-Closed `UNRESOLVED`)** by default; Option B permitted only under multi-edition agreement + `GATE-PLATE-NAJ-03`
- **`OD-SPEC-AUX-VAR-01`:** `UPHOLD_WITH_CONDITIONS` on **Option A (Fail-Closed / Dual-Tradition `SOURCE_DISPUTED`)**
- **`OD-SUP-VERB-HAO-01`:** `UPHOLD` **Option A (`PRESERVE_UNRESOLVED_UNTIL_PER_TOKEN_ADJUDICATION`)**
- **`OD-SUP-THAN-01`:** `NON_DELEGABLE_HOLD` on `Q1a`/`Q2` (`OD-SRC-TB-01`) and `Q1b` rights (`OD-RIGHTS-WIKISOURCE-02`); `UPHOLD_WITH_CONDITIONS` on `命身` AST separation

**Binding Conditions:**
1. **Implementation & Runtime:** Preserve fail-closed secondary-gate blocking across all `94` cells (`cluster94Contracts.js`), specifically blocking the `26` `or`-branch leak paths until every leaf's secondary gate is adopted. Never wire `starStatus.json` or Wave 17 synthetic `RULE-BRIGHT-01/02` into V3 evaluation.
2. **AST Encoding:**
   - `OD-P2-HAO-01`: Bind `耗` strictly to `['dai_hao','tieu_hao']`; keep `dia_kiep` geometric Tị/Hợi impossibilities (`GEOMETRIC_DIA_KIEP_INVARIANT`) explicit.
   - `OD-Q1-COSTAR-01`: Strip non-head inline majors from Q1a exclusion/unresolved arms under `Q1-C1-A`; rewrite all 5 drifted `cohostUnresolved` fixtures to cast `tu_vi`/`thien_phu` (`thien_dong` on `phuc_duc`); hold all 6 Q1b cells until AST encodes disjunctive `SUP-SISHA` (`羊陀火鈴`) exclusions matching classical `加羊陀火鈴空劫`.
   - `OD-P3-COSTARS`: Encode `J2:596` Limb 3 (`加日月巨機火鈴武殺主生離`) as an explicit exclusion or `LIVE_PEER` (`CONTESTED`) on `kinh_duong/da_la:phu_the`; keep `東南/西北生人` `UNRESOLVED` (`NOT_EVALUABLE`); separate `Mệnh` occupancy from `than_cu_palace` (`Thân`) on `命身` clauses (with Mệnh ≠ Thân discriminating fixtures per Domain Contract §11).
   - `OD-SUPBR-EXT-01` (if Option B ever selected): Evaluate brightness across both Qing (`WQC`/`WS3`) and Ming (`W1V` post-`GATE-PLATE-NAJ-03`), returning `UNRESOLVED`/`CONTESTED` on the 7 clashing `linh_tinh` branches `[2,4,5,8,9,10,12]` unless school-scoped; keep `眾吉星`/`吉星多` `UNRESOLVED`.
3. **Vietnamese Prose Disclosures:** Mandatory `HAO-B` (`tue_pha` / `Phá Quân` alternative) disclosure in `exclusionVi`/`relationNoticeVi` on all `OD-P2-HAO-01` units; zero averaging of `R1C` Qing-vs-Ming polarity inversions; preserve unsoftened marital-separation (`sinh ly`) and adverse clauses (`OD-INTERP-02`) with Rule G non-certainty.
4. **UI Boundaries:** Cells held by secondary sub-gates or `SOURCE_DISPUTED` (`R1C`) must evaluate `not_evaluable` / `contested` and render the `OD-UX-01` neutral unavailable state—never partial single-limb favourable readings.

---

### 4.2 Family 2 — `OD-SUPCTX-S4-01` (`S4: SUP-XIANGSHENG` Architectural Deadlock)

#### Adversarial Critique & Traps
1. **Option B Trust-Weakening Trap (`CONFIRMED` Overengineering):** Mutating `parseV2ScopeExtension()` in `authorityV2.js`, `v3Inputs.js`, and `authority-v2-adapter.mjs` to permit duplicate `contractId` union-merging and `.r1.adoption.v2.json` revision chains weakens the core append-only `contractId` uniqueness invariant of `AUTHORITY_V2` solely to avoid re-keying `3` unregistered Wave-5 draft units (`linh_tinh:huynh_de:1`, `loc_ton:phu_the:1`, `loc_ton:huynh_de:1`)—all 3 of which **remain blocked anyway** by `BRIGHTNESS_NO_J2_TABLE:LINH_TINH`, `TRIET_LO_KHONG_VONG`, `WUKE_BASE_SEPARATION`, and `XIANGSHENG_NON_YIN_BRANCHES`.
2. **4-Module Key Desynchronization Trap:** `cluster94Contracts.js:152` (`SECONDARY_GATE_DECISION_KEYS['OD-SUPCTX-S4-01']`) and `domainContractBatch.js:526` (`supCtxLeafKeys`) currently hardcode `'MDC-SUPCTX/1#SUP-XIANGSHENG'`. Adopting Option A (`MDC-SUPCTX-S4/1#SUP-XIANGSHENG`) without updating all four call sites in lockstep will cause `p2PendingOutcome` to fail closed with `P2_DECISION_NOT_LISTED`.

#### Verdict & Mandatory Binding Conditions
- **Verdict:** `UPHOLD_WITH_CONDITIONS` on **Option A (Append-Only `MDC-SUPCTX-S4/1`, preserving `AUTHORITY_V2.scope-002.json` and `parseV2ScopeExtension` untouched)** (Option C Defer also acceptable until secondary blockers clear; **REJECT Option B**).
- **Binding Conditions:**
  1. **Implementation & Runtime:** Keep `parseV2ScopeExtension()` duplicate-`contractId` rejection unchanged. Update `DK.SUP_XIANGSHENG` atomically across `contracts.js`, `supCtx.js`, `domainContractBatch.js`, `cluster94Contracts.js`, and the 3 Wave-5 manifests; pin live LF SHA-256 `0ceb52f5a68f5522b624753b76a5a69365d9d63fc692c368dc06542ddc9a3493`.
  2. **AST Encoding:** Restrict `SUP-XIANGSHENG` strictly to `SZ-A′` (`寅` branch `3` only, Fire/Wood star set); keep `水` stars at `寅`, non-`寅` branches, `無克` base separation, and `無製` (`J2:594`) `UNRESOLVED`.
  3. **Vietnamese Prose & UI:** Disclose the `寅`-only scope restriction where served; keep the 3 units unserved (`not_evaluable`) until their remaining secondary gates resolve.

---

### 4.3 Family 3 — `MDC-D2/1`, `MDC-D4/1`, `MDC-D7/1` (`D2-D4-D7-DFR/1` Minimal Layer 2–4 Bundle)

#### Adversarial Critique & Traps
1. **`MDC-D2/1` (`FD-P3-28` Phiếm Thủy Đào Hoa & Formation Catalog):**
   - *Tân Biên Expansion Trap:* `FD-P3-28` (`P3C-28-02`) cites pre-existing `docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt` (`thai-thu-lang-tan-bien`, `phu-giai/84`), a modern Vietnamese compendium with zero classical Quanshu parallel (`S2-09` single-witness). Under `OD-SRC-TB-01`, `D2-DIGEST` (`capture_bound -> source_bound` promotion) **must never** be used to commit new Tân Biên verbatim `span.txt` files for other formations.
   - *Impossible Catalog Trap:* `5` of `9` `catalogV2.js` conflict groups (`combo_05`, `combo_38`, `combo_48`, `combo_12`) and `dingpin-07` have **`0 / 518,400`** reachable sexagenary charts; `D2P-3/5/6/7/8/11` must remain excluded.
   - *Polarity Trap:* Earlier `P3C-28-01` softened `"nên rất mờ ám xấu xa"` and `"hoang đàng"`. Successor `P3C-28-02` restores full classical strength (`OD-INTERP-02`), which must not be re-softened during editorial review.
2. **`MDC-D4/1` (`D4-A`, `method: NONE`):**
   - *Implicit Weighting Trap:* `presentationOrder` (`J2:664` Mệnh-first for Tật Ách; `J2:601–603` Tử Tức order) is reading sequence only. Rendering `presentationOrder` as a rank, dominance badge, or net verdict violates Domain Contract §8.2 and §9.
3. **`MDC-D7/1` (`D7-LN1`, `LUU_THAI_TUE` Pointer Only) & `11` `CAT3E` Đẩu Quân:**
   - *Transit Over-Unlock Trap:* `D7-LN1` defines **only** the branch pointer `viewingYearBranch` (`LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`) with **zero function-palace rotation**. On the `11` non-Mệnh Đẩu Quân cells (`DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json`), annual transit `fixChi(viewingYearBranch - anSaoMonth + hour)` diverges from natal `fixChi(thaiTuePos - anSaoMonth + hour)` in **`132 / 144` (`91.67%`)** `(natalYearBranch, viewingYearBranch)` pairs, and `dau_quan:tai_bach` / `quan_loc` invoke `其月`/`其年月` (`NGUYET_HAN`, explicitly `BLOCKED`). In addition, `E-4b` (~2% civil-day Tết vs Lập Xuân boundary) and Trung Châu school rotation (`TSV-02`) remain open, and all `10` Quanshu temporal drafts have `ast: null`.

#### Verdict & Mandatory Binding Conditions
- **Verdict:** `UPHOLD_WITH_CONDITIONS` on `MDC-D2/1` (`S1–S3`), `MDC-D4/1` (`S1`), and `MDC-D7/1` (`S1`), and `UPHOLD` **Option A (Keep `11` `CAT3E` Đẩu Quân & all `29` `TEMPORAL_D7_GATED` cells `INERT`)**.
- **Binding Conditions:**
  1. **Implementation & Runtime:** Rename `AUTHORITY_V2.scope-002.staged.json` to the next unused sequential `AUTHORITY_V2.scope-00N.json` (`N >= 4`) before adoption. Enforce `OD-SRC-TB-01` (zero new committed Tân Biên `span.txt` files) on all future `D2-DIGEST` promotions. Keep `D4` private (`0` public synthesis prose across all `9` M6 sections and `12` palace dossiers until a separate `ENTAILMENT_CONTRACT` + per-claim digest gate is adopted). Keep all `29` `TEMPORAL_D7_GATED` supporting cells, `11` `CAT3E` Đẩu Quân cells, `NGUYET_HAN`, and `10` `ast: null` Quanshu temporal drafts locked `INERT`.
  2. **AST Encoding:** `FD-P3-28` requires exact co-occupancy of `tham_lang` + `dao_hoa` at `Tý(1)` (or `liem_trinh` + `tham_lang` + `dao_hoa` at `Hợi(12)` per `phu-giai/84` exact limbs) with `D2P-3/5/6/7/8/11` excluded (`VARIANT_CONFLICT_OPEN`, `BLOCKED_OPERAND`). `D7-LN1` outputs `{ branchId, natalPalaceAtBranch }` only—never rotated `luu_nien` 12-palace maps or `luu_*` dynamic star rings.
  3. **Vietnamese Prose Disclosures:** `FD-P3-28` must retain unsoftened adverse wording (`"mờ ám xấu xa"`, `"hoang đàng"`, `"túng thiếu"`), explicit single-source attribution to *Tử Vi Đẩu Số Tân Biên* (`Rule D`), and non-certainty character framing (`Rule G`).
  4. **UI Boundaries:** Formation cards (`Layer 2`) must display as a separate formation layer citing constituent stars/palaces, never inside single-star `OD-UX-01` slots. `D4` `presentationOrder` must never render numeric scores, percentages, or priority badges. Any future `D7-LN1` pointer UI must display school attribution (*Toàn Thư Lưu Thái Tuế*), civil-year Tết vs Lập Xuân boundary notice (`E-4b`), Trung Châu divergence notice (`TSV-02`), and zero dated-event predictions.

---

### 4.4 Family 4 — `4` Separable Hao Cells (`dai_hao/tieu_hao` × `tai_bach/tu_tuc`) vs `7` Wholly Impossible Hao Cells

#### Adversarial Critique & Traps
1. **Natal Geometry Proof (`1,728`-State Exhaustive Invariant):**
   - Under `tuviRules.mjs`, `dist(dai_hao, tieu_hao) = 6`, `dist(hao, loc_ton) = 3`, `dist(hao, kinh_duong/da_la) ∈ {2, 4}`, and `Linh Tinh + Không/Kiếp` co-occupy only Tứ Mộ `{2, 8}` whereas Bác Sĩ `Hao` never lands on `{2, 8}` (`0 / 1,728` hits).
   - Synthesizing fake witnesses or mutating natal placement for the `7` wholly impossible cells (`dai_hao:{no_boc,phu_mau,quan_loc,tat_ach}`, `tieu_hao:{no_boc,phu_mau,tat_ach}`) would corrupt Layer-1 engine truth.
2. **Silent Deletion Trap & Hidden Wikisource Gate on `tu_tuc`:**
   - On `dai_hao/tieu_hao:tai_bach`, reachable `J2:642` (`廉貞同...如耗劫天空常在官府中破財`) co-exists in the same palace chapter with impossible `J2:648/655/656` (`祿存/羊陀 + 耗`). Silently dropping `J2:648/655/656` hides genuine classical evidence of `HAO-B` (`tue_pha` / `化耗` ring divergence). Moreover, `J2:642` carries **dual lexical ambiguity**: `耗` (`HAO-A` vs `HAO-B`) **and** `天空` (`thien_khong` vs `dia_khong`, mandated by the `P2-SETS` adversarial review), plus `OD-P3-COSTARS` (`廉貞同`) and `OD-SUP-VERB-HAO-01`.
   - On `dai_hao/tieu_hao:tu_tuc`, the sole separable reachable clause (`ws-toan-thu-wave13-excerpts.txt:2`, `形性賦 L85: 機刑殺蔭孤星論嗣續之宮加惡星忌耗，不為奇特`) is sourced from **Wikisource `WS1` (`OD-RIGHTS-WIKISOURCE-02`)** and additionally gated on undefined `惡星` (`OD-SUP-EXING-EX-01`), `忌` (`MDC-D3/1`), and `J2:604` (`P2-J2-604`).

#### Verdict & Mandatory Binding Conditions
- **Verdict:** `UPHOLD_WITH_CONDITIONS` on the `7 + 4` split for `dai_hao/tieu_hao:tai_bach`; **`NON_DELEGABLE_HOLD`** on authoring/releasing `dai_hao/tieu_hao:tu_tuc` until `OD-RIGHTS-WIKISOURCE-02` + `OD-SUP-EXING-EX-01` (`惡星`) + `MDC-D3/1` are resolved.
- **Binding Conditions:**
  1. **Implementation & AST:** Keep all `7` `WHOLLY_IMPOSSIBLE_HAO_CELLS` permanently non-synthesized (`0` units). On `dai_hao/tieu_hao:tai_bach`, require `OD-P2-HAO-01` + `OD-P3-COSTARS` + `OD-SUP-VERB-HAO-01` + `MDC-P2SETS/1#P2-TIANKONG` before registration. Hold `dai_hao/tieu_hao:tu_tuc` behind `OD-RIGHTS-WIKISOURCE-02`.
  2. **Vietnamese Prose Disclosures:** Any unit authored for the `4` separable cells **must explicitly disclose** the omitted geometrically unreachable Bác Sĩ clauses (`J2:648/655/656` on `tai_bach`; `J2:628` and `ws13:5` on `tu_tuc`) and explain that under Bác Sĩ placement `Lộc Tồn / Kình Đà` never co-occupy `Đại/Tiểu Hao`, noting the `tue_pha` (`歲破`) / `Phá Quân` (`化耗`) school alternative (`HAO-B`), plus dual `天空` (`Thiên Không` vs `Địa Không`) disclosure on `J2:642` and `J2:604` notice on `tu_tuc`.
  3. **UI Boundaries:** The `7` wholly impossible cells permanently show the `OD-UX-01` neutral unavailable notice.

---

### 4.5 Family 5 — `OD-SUP-DERIVED-01` / `MDC-LEVEL-C/1` (`MDC-LEVEL-C-DERIVED-PILOT-01` `18` Cells, `139`-Cell Ceiling & Expansion Beyond `139`)

#### Adversarial Critique & Traps
1. **Direct Collision with `OD-UX-01` (`INTERPRETATION_EDITORIAL_POLICY.md` §7) & Domain Contract §3.2:**
   - `OD-UX-01` states unconditionally: *"When no released contextual reading matches, the inspector says so in one short, neutral sentence... It never fills the gap with general star knowledge. It never fabricates a contextual conclusion."*
   - In `pilot-manifest.v1.json`, `derivedFocusVi` (e.g., `"Phóng chiếu giả thuyết thụ động: thuộc tính 'chủ thông minh' của Bác Sĩ sang ngữ cảnh học vấn và công việc (Quan Lộc); không có văn bản cổ cung Quan Lộc riêng"`) concatenates a general star gloss (`博士屬水主聰明`) with a palace domain gloss (`Quan Lộc`). Serving this in the star-in-palace contextual inspector without an explicit Owner amendment to `OD-UX-01` violates `OD-UX-01` and Domain Contract §2 Invariant 1 / §3.2 (*"governs is not occupies"*).
2. **Hidden `OD-SRC-TB-01` Tân Biên Laundering Trap Inside the `18` Pilot & `139` Cells:**
   - Cross-auditing `pilot-manifest.v1.json` reveals that **at least 10 of the 18 pilot cells** (`an_quang`, `giai_than`, `long_duc`, `nguyet_duc`, `phong_cao`, `thien_duc`, `thien_hy`, `truc_phu`, `tue_pha`) draw their semantic star glosses from **Tân Biên (`T1`)** general-star records (`proposal.supporting-tanbien-pairs-1.*`), because classical Quanshu Vol. 2 (`L126`, `L153`, `L155`, `L162`) contains **only placement formulas (`安星訣`), zero semantic prose**, for those stars! Projecting Tân Biên general glosses into 12-palace contextual slots risks laundering around the `171` barred Tân Biên palace cells (`OD-SRC-TB-01`) via back-door general-gloss projection.
3. **Expansion Beyond `139` Cells (`261` Other `NO_SOURCE` + `192` Barred/Quarantined):**
   - The remaining `261` of `400` `NO_SOURCE` cells fall into `PARTIAL_PALACE_COVERAGE_SILENT_HERE` (stars that *do* have selective 12-palace classical rules elsewhere and are intentionally silent in this palace), `STAR_ABSENT_FROM_CHECKED_CLASSICS` (`thien_tai`, `thien_quan`, `thieu_am`, `thieu_duong`), or `HOMONYM_OR_PALACE_NAME_COLLISION_ONLY` (`thien_tru`, `thien_y`, `tu_phu`, `van_tinh`). Expanding Level C beyond `139` into those `261` cells—or into `171` barred Tân Biên, `13` barred Khôi–Việt, or `8` `QUARANTINED` cells—would fabricate readings across selective classical silence and governance bars.

#### Verdict & Mandatory Binding Conditions
- **Verdict on Public Contextual Serving (`OD-SUP-DERIVED-01` Option A):** **`NON_DELEGABLE_HOLD`** (recommend **Option B: Keep all `139` `GENERAL_GLOSS_OR_FORMULA_ONLY` cells closed** to public star×palace serving, preserving `OD-UX-01` neutral-unavailable + existing collapsed *"Kiến thức chung về sao"*).
- **Verdict on Private Diagnostic Layer (`controlledDerivedSupportingPilot.js` / `levelCSupportingInference.js`) & Conditions IF Owner Explicitly Amends `OD-UX-01`:** `UPHOLD_WITH_CONDITIONS`
- **Binding Conditions:**
  1. **Hard Ceiling at `139` Cells (Zero Expansion Beyond `139`):** Permanently forbid Level C inference on all `261` non-`GENERAL_GLOSS_OR_FORMULA_ONLY` `NO_SOURCE` cells, all `171` `barredTanBien171` cells, all `13` `barredKhoiViet13` cells, and all `8` `QUARANTINED` cells.
  2. **Implementation & Runtime:** Keep `guardLevelCPublicEmission` (`LEVEL_C_PUBLIC_EMISSION_BLOCKED`) active; never admit `regime: "derived_rule"` (`explicitRulePresent: false`) records into `v3-release.v1.json` (`scope: "STAR_PLACEMENT"`). Remove or quarantine `pilotDerivedFocusVi` prose templates from `levelCSupportingInference.js` until Owner explicitly rules on `OD-UX-01`. Maintain `CANONICAL_CONTEXTUAL_READING_PRECEDENCE`, `UNRESOLVED_D5_NO_BORROWING_MUTATION` on Vô Chính Diệu palaces, and `SEC-01`/`SEC-02` server-cast verification.
  3. **Anti-Laundering Attribution (`OD-SRC-TB-01`):** Never project a Tân Biên (`T1`) general gloss onto any cell in `barredTanBien171`; for any non-barred `NO_SOURCE` cell whose semantic gloss comes only from Tân Biên (`Quanshu = placement formula only`), explicitly disclose that classical Toàn Thư records only the placement verse (`安星訣`) without semantic meaning.
  4. **UI Boundaries (even if Owner ever authorizes Option A):** Never render Level C inside the primary contextual reading card; keep the `OD-UX-01` *"Chưa có lời luận cổ riêng cho sao này tại cung này"* banner visible first; render any Owner-authorized derived reference only in a visually segregated secondary accordion (*"Đối chiếu gián tiếp từ tính chất chung của sao — không có phú cổ riêng cho cung này"*); never net `releasedMajorPolarityDistribution` into a cát/hung score (`Domain Contract §9`).

---

### 4.6 Family 6 — `OD-WANLI-1607-SCHOOL-PROFILE` (`44` *Thập Bát Phi Tinh* Records, Incl. `26` Overlapping Barred Tân Biên)

#### Adversarial Critique & Traps
1. **Total Structural Incompatibility with B3 Nam Phái / Quanshu (`0 / 44` `VERIFIED_EQUIVALENT`):**
   - `wave21-shiba-feixing-25-compatibility.v1.json` proves that *Xử Nữ Thập Bát Phi Tinh Sách Thiên Tử Vi Đẩu Số Toàn Tập* (`《萬曆續道藏》1607`) is a separate Ming *18-Flying-Star* astrological system, **not** Quanshu / Nam Phái Tử Vi:
     - **Reversed Mệnh Formula:** `fixChi(6 - lunarMonth - hour)` (backward by month) vs B3 `fixChi(3 + anSaoMonth - hour)` (forward by month), plus 2.5-day Thân progression. Even on the `6` `CONDITIONAL_EQUIVALENCE` cells (`thien_dieu`, `thien_hinh`, `thien_hu`) where the star's own branch formula coincides in non-leap months, **the function palace sitting on that branch is different on almost every chart** (`menhBranchCoincidesOnWitness: false`)!
     - **12th Palace Domain Mismatch (`PALACE_SCOPE_CONFLICT`):** Wanli 1607's 12th palace is `十二相貌宮` (facial physiognomy: `美貌/古貌/破相`), **not** `父母宮` (`phu_mau`, Parents).
     - **Inverted Stem Yin/Yang:** `甲丙戊庚壬 = 陰`, `乙丁己辛癸 = 陽` (exact opposite of standard Tử Vi).
     - **Star Identity & Formula Collisions:** `紫微` (`chiYear + 7` annual ring vs Cục+Day), `天空` (`chiYear + 2` = B3 Tang Môn, `0/12` match with B3 `thien_khong`), `紅鸞` (`chiYear + 1` forward + aliased to `太陰` vs B3 `5 - chiYear`, `10/12` clash), `天哭` (`3 - chiYear` vs `8 - chiYear`), `天福`/`天貴`/`天壽`/`文昌` (`91.7%–93.3%` mismatch), and 1607-only co-stars (`天杖, 天異 [≠ Thiên Y], 毛頭, 天刃 [≠ Kình Dương], 天貫, 天印 [≠ Quốc Ấn], 天庫`).
2. **Back-Door Tân Biên Laundering Trap:** `26` Wanli 1607 passages share `(starId, palaceId)` labels with `barredTanBien171` cells (`hong_loan`, `thien_quy`, `thien_hu`, `thien_khoc`, `thien_dieu`, `thien_hinh`). Serving Wanli 1607 prose on a B3 chart to "recover" barred Tân Biên cells would evaluate 1607 verses on wrong star coordinates and wrong palace geometry.
3. **External Gates:** Acquired via Chinese Wikisource (`OD-RIGHTS-WIKISOURCE-02`) with `sourceAuthentication: UNRESOLVED` (`GATE-HIST-AUTH-04`).

#### Verdict & Mandatory Binding Conditions
- **Verdict:** **`NON_DELEGABLE_HOLD`** on any Nam Phái / `v3-release.v1.json` integration; `UPHOLD_WITH_CONDITIONS` **only on Strict School Isolation (`schoolId: "wanli-1607-shiba-feixing"`, `schoolStatus: "RESEARCH_ONLY"`)**.
- **Binding Conditions:**
  1. **Implementation & AST:** Zero Wanli 1607 records (including the `6` `CONDITIONAL_EQUIVALENCE` drafts `W23-B04-DRAFT-16..21` and `W23-B04-DRAFT-11`) may ever execute against B3's `3 + M - H` chart cast or enter `v3-release.v1.json`. Any future `CALCULATING` mode requires an explicit Owner scope expansion (`AGENTS.md` Principle 2), a dedicated 18-Flying-Star chart caster (`6 - M - H` Mệnh, 2.5-day Thân, 18-star ring, `相貌宮` ≠ `父母宮`), `OD-RIGHTS-WIKISOURCE-02`, and `GATE-HIST-AUTH-04`.
  2. **UI & Prose:** Zero Wanli 1607 prose may appear in Nam Phái/Quanshu chart views or substitute for `barredTanBien171` cells.

---

### 4.7 Family 7 — `P2:cu_mon:tu_tuc` Replacement (`P2:cu_mon:tu_tuc:1` Retirement -> `P2:cu_mon:tu_tuc:2`, Last `1/75` Trine Baseline Item)

#### Adversarial Critique & Traps
1. **Verified Live Defect on `:1`:** Released `P2:cu_mon:tu_tuc:1` (`bca52482c77c...`) omits core `吉星` (`CO-1` without `ta_phu`) from its exclusion, falsely serving `"một con"` (`一人`) when `Cự Môn + Thiên Cơ` co-host `Văn Xương` (`J2:617`: `有吉星同二人`), omits the `J2:604` `S8` notice, and is the sole remaining `1/75` entry in `v3TrineDisclosureBaseline.json`.
2. **Dual-Serving vs Append-Only Packet Trap (`v3Policy.js:141`):**
   - `v3Policy.js:141` enforces `p.records.length === V3_RECORD_IDS.length` (append-only `V3_RECORD_IDS` and `ai-release-ledger.json`), so `:1` **cannot be deleted** from `V3_UNIT_IDS`.
   - Conversely, if `:2` is released while `:1` remains eligible, a clean `Cự Môn + Thiên Cơ` chart serves **both `:1` and `:2` simultaneously**, and a chart with `Văn Xương` excludes `:2` while **still falsely serving `:1` ("một con")**!
3. **Two Editorial Rubric Traps Caught in Draft `P2:cu_mon:tu_tuc:2` (`tu-tuc-cm2-cohort/candidates.authored.json`):**
   - **Line 235 (`sourceDisclosureVi`):** Draft `:2` currently reads `"Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tử Tức), dựa trên bản chép iztro."` — omitting the mandatory `OD-REL-04` uncollated-source warning (`"Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc."`) used across `REVISIONS-32..42`!
   - **Line 233 (`relationNoticeVi`):** Draft `:2` opens with `"Lời cổ nhân của cung Tử Tức..."`, the exact unverifiable attribution phrase flagged in Round-1 editorial rejections (`OD-REL-HD-01.decision-package.md:57`) and replaced in `REVISIONS-34..41` with neutral `"Câu luận chung trong phần cung Tử Tức..."`.

#### Verdict & Mandatory Binding Conditions
- **Verdict:** **`NON_DELEGABLE_HOLD`** on retiring already-`RELEASED` `P2:cu_mon:tu_tuc:1` without explicit Owner authorization; `UPHOLD_WITH_CONDITIONS` on the **atomic `:1 -> :2` replacement architecture** once Owner authorizes retirement of `:1`.
- **Binding Conditions:**
  1. **Atomic Subtractive Cutover (Implementation):** Keep `P2:cu_mon:tu_tuc:1` in append-only `V3_UNIT_IDS` / `V3_RECORD_IDS` and `ai-release-ledger.json`, and withhold `:1` subtractively in `v3Policy.js` (via `RECORDED_V3_QA_FINDINGS` / `RECORDED_V3_RETIREMENTS` bound to `bca52482c77c...`) **in the exact same commit** that promotes `gemini-4-carbon-high`-approved `P2:cu_mon:tu_tuc:2` to `RELEASED` and empties `v3TrineDisclosureBaseline.json` (`1 -> 0`). Zero commits on `main` may serve both `:1` and `:2` or leave `:1` active alongside `:2`.
  2. **AST Encoding (`:2`):** Preserve `cohostStarIds: ["thien_co"]` at Mão/Dậu, full `EX-1` malefic exclusion + `CO-1` (`van_xuong`, `van_khuc`, `huu_bat`, `thien_khoi`, `thien_viet`; `ta_phu` geometrically unreachable at Mão/Dậu as documented).
  3. **Pre-Review Vietnamese Prose Fix on `:2`:** Before running `gemini-4-carbon-high` editorial review, align `sourceDisclosureVi` strictly to `OD-REL-04` (`"Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc."`), replace `"Lời cổ nhân"` with `"Câu luận chung trong phần cung Tử Tức"`, and retain both `OD-H5-SCOPE-01` (`T-D`), `P2-J2-604` (`S8`), and trine (`tam phương tứ chính`) disclosures.

---

### 4.8 Family 8 — `M3:menh:that_sat:19` (`wave2ThatSat19IsolatedSuccessor.js`) & Remaining `10` Hard-Withheld V3 Units

#### Adversarial Critique & Traps
1. **`M3:menh:that_sat:19` (`#931` Isolated Loader):**
   - The isolated relation channel (`wave2ThatSat19IsolatedSuccessor.js` + `W2B-TS19-TS09A` `LIVE_PEER` + `M3:menh:that_sat:09a` `CONJUNCTIVE_ZONE` `['menh','thien_di','tai_bach','quan_loc']`) cleanly prevents false `APPLIES` on Case A (`Lộc Tồn` in Mệnh at Dần/Thân -> `CONTESTED`) and Case B (`Quyền/Lộc` hội chiếu -> `CONTESTED`) while preserving released `M3:menh:liem_trinh:09` (`18991308b0b8681f087266589b37432a3c4bc5ad35f8c8f73f5b15847e93fd64`) byte-for-byte.
   - **Traps to Guard:** (a) `REVISIONS-32.json` is already occupied (`REVISIONS-1..42.json` exist on `main`); (b) updating `DEFINITIONS` in `v3Policy.js` from `7f67498dae47...` to the isolated definition changes `M3:menh:that_sat:19`'s base packet `contentDigest` away from `cc85b0998da8...`, so revision lineage (`motivatedBy` `-pp1`) must be wired via source-successor cohort binding or updated digest chain without breaking `check-star-ledger`; (c) classical female-verse clauses (`"vô nam nữ, bất miễn hình phu lịch khổ tân"`, `"làm vợ lẽ, làm tì nữ, người hầu"`) must remain completely unsoftened (`OD-INTERP-02`).
2. **Remaining `10` Hard-Withheld V3 Units (`evaluate-withheld-11-readiness.mjs`):**
   - `5` `P2M3:pha_quan:menh:{04a,05,07,12,14}`: Rightly `WITHHELD` (`AI_REJECTED` `-pp1`). `:04a/:05/:07` require `than_cu_palace` (`natalFactsCondition.js`) to encode peer `:22` (`J2:379` `破軍暗曜共鄉，水中作塚` / `身宮...傷殘/壽夭`) plus `J2:367` (`夭折`) and `J2:382` (`破軍女命不宜逢`).
   - `4` `P2:{that_sat,liem_trinh,thai_am,tu_vi}:quan_loc:1`: Rightly `BLOCKED_SOURCE_LIMITED_DO_NOT_SUBMIT` (`exclusion: null` dropped unadopted `D3-HUA-AGREE`, `CSI-D-052`, `CSI-D-053`, `OD-P2-HAO-01`; cells already covered by `:2`).
   - `1` `P2:loc_ton:dien_trach:1`: Rightly `HOLD_DO_NOT_SUBMIT_SUPERSEDED_BY_R2` (`exclusion: null` dropped adverse `J2:783` `田宅少`; superseded by released `:2`).

#### Verdict & Mandatory Binding Conditions
- **Verdict:** `UPHOLD_WITH_CONDITIONS` on `M3:menh:that_sat:19` isolated promotion (subject to Owner sign-off); `UPHOLD` `WITHHELD` holds on the remaining `10` units.
- **Binding Conditions:**
  1. **Implementation & Runtime:** Allocate the next sequential `REVISIONS-<N>.json` (`N >= 43`, never overwriting `REVISIONS-32.json`); resolve the `7f67498dae47... -> new sourceRevision` vs `cc85b0998da8...` `-pp1` motivation chain cleanly in `v3Inputs.js` / `v3Revisions.js`; assert `M3:menh:liem_trinh:09` digest `18991308b0b8...` and all other `270` released digests remain unchanged; require fresh Round-2 `gemini-4-carbon-high` editorial review on the final post-wiring `contentDigest`.
  2. **AST & Prose (`that_sat:19` & `pha_quan:menh`):** Preserve `sex == "female"` + `['menh','thien_di','tai_bach','quan_loc']` `W2B-TS19-TS09A` `CONTESTED` peer guard and unsoftened `OD-INTERP-02` female/family clauses with Rule G non-certainty. Never resubmit `P2M3:pha_quan:menh:{04a,05,07}` without `than_cu_palace` `:22` peer encoding and unsoftened mortality/injury disclosures (`Rule G`).

---

### 4.9 Family 9 — `OD-QBR01A-01` (`OVERLAY_PENDING_QBR01A` on `P2:vu_khuc:tat_ach:1` at Thìn/Tuất)

#### Adversarial Critique & Traps
1. **Option C Premature Scope Mutation Trap:** Adopting `Q-BR-01` B-A (`sourceBrightness.js`) before human woodblock verification (`HWF-05`) mutates global seatless-`陷` brightness semantics across the corpus. Reject Option C.
2. **Global Blast-Radius Trap Inside `domainContractBatch.js` on Option B:**
   - `P2:vu_khuc:tat_ach:1` exclusion `$.items[1]` is `and(brightness(vu_khuc, ["H"]), or(kinh_duong, da_la, hoa_tinh, linh_tinh))`. At Thìn (`5`) / Tuất (`11`) (`入廟`) when `四殺` are absent, `or(四殺)` is `NO_MATCH`, so `and(...) = NO_MATCH` by Kleene absorption, placing `OVERLAY_PENDING_QBR01A` in `maskedUnresolved`.
   - **Critical Catch:** `domainContractBatch.js:58–60` (`leafReasons`) is shared by **all `313` M3 units and all `P2`/supporting units** (`m3Intrinsic` and `p2PendingOutcome`), and `maskedUnresolved` is **also** populated on `or(MATCH_ARM, UNRESOLVED_ARM) = MATCH`! If Option B blindly drops `maskedUnresolved` everywhere in `leafReasons`, a positive condition `or(A, B_guarded_unresolved)` could bypass a mandatory contract/lexical guard! Furthermore, if a `四殺` star sits in the **opposite palace (`xung chiếu`)**, the sibling `P2-KIAN` opposite-zone arm must still surface `UNRESOLVED` so `P2:vu_khuc:tat_ach:1` withholds.

#### Verdict & Mandatory Binding Conditions
- **Verdict:** `UPHOLD_WITH_CONDITIONS` on **Option B (`MASKED_UNRESOLVED_NON_BLOCKING_WHEN_CONJUNCT_FALSE`)** (Option A safe fallback; **REJECT Option C** until `HWF-05` human plate check).
- **Binding Conditions:**
  1. **Implementation & AST:** Do **not** strip `maskedUnresolved` globally from `or(MATCH, UNRESOLVED)` positive trees or `D3` `hoaGuards`. Narrow non-blocking `maskedUnresolved` strictly to **conjunctive (`and`) exclusion subtrees determinately falsified (`NO_MATCH`) by a resolved sibling conjunct** (or specifically to `OVERLAY_PENDING_QBR01A` when `四殺` are absent from both host and opposite zones). Retain `maskedUnresolved` in diagnostic evaluation metadata.
  2. **Verification Proof:** Execute a full 281-unit V3 + 313-unit M3 regression matrix proving that **only** `P2:vu_khuc:tat_ach:1` at Thìn (`5`) / Tuất (`11`) without `四殺` (in host or opposite palace) transitions from `not_evaluable` to served, while `M3:menh:that_sat:02`, `M3:menh:thai_duong:02a`, and all Thìn/Tuất charts **with** `四殺` remain `not_evaluable` / `excluded`.

---

### 4.10 Family 10 — `OD-CT13-01..06` (`CHINHTINH-FINAL-13`: Final `13` Unreleased Chính Tinh Cells)

#### Sub-Family Verdicts, Attacks, and Binding Conditions

1. **`OD-CT13-01` (`huynh_de:thai_duong`, `tu_tuc:thai_duong`, `tat_ach:thai_duong` — `Q-TD-DN-P2`):**
   - **Attack:** (a) Widening `OD-D1D6-P2-01` Q3 beyond `no_boc`/`tai_bach` requires explicit Owner authorization (`NON_DELEGABLE_HOLD` without Owner instruction). (b) **Domain Trap on `tu_tuc:thai_duong` at `Tý` Hour:** `Tý` hour (`chiHour = 1`) is **midnight (`夜生`)**, and `J2:604` (`P2-J2-604`) explicitly warns `夜生最怕太陽照...恐無兒`! Serving a favourable `J2:608` child count (`八人` / `三人`) at `Tý` hour without withholding or contesting on `J2:604` `夜生` publishes a direct classical self-contradiction! (c) On `huynh_de:thai_duong` (`J2:556`), `太陰同五人` at `Sửu(2)` (`太陽陷`) collides with `陷地，不和欠力`, and `J2:556` (`無殺`) conflicts with reciprocal `J2:563` (`加左右昌曲`). (d) On `tat_ach:thai_duong` (`J2:667`), solo `太陽頭風...` (`:1`) was already rejected in P6 without `:2` (`陷宮`) and `:3` (`太陰同加化忌，羊陀主眼目有傷` vs `J2:673` + `D3-HUA-AGREE` + W1 `v2_f0012` punctuation check).
   - **Verdict:** `UPHOLD_WITH_CONDITIONS` on Option B (conditional on Owner widening Q3): keep `10/12` hours `DN_BOUNDARY_OPEN` (`UNRESOLVED`); block/contest `tu_tuc:thai_duong` at `Tý` (`夜生`) against `J2:604`; exclude/contest `huynh_de:thai_duong` at `Sửu(2)` (`陷地`) and disclose `J2:563`; require `D3-HUA-AGREE` + `v2_f0012` verification + complete `:1/:2/:3` sibling coverage on `tat_ach:thai_duong`.
2. **`OD-CT13-02` (`phu_the:thai_am` — `耗忌` & `夫同同`):**
   - **Attack:** `耗忌` (`J2:585`) vs `家忌` (`J2:654`) was explicitly left open in `M3-D3`, and `夫同同` (`J2:585`) is a scribal corruption of `天同同` (`J2:582`).
   - **Verdict:** `UPHOLD_WITH_CONDITIONS` on Option B: decompose `耗忌` in `J2:585` (`加羊陀火鈴空劫耗忌，不克主生離`) disjunctively into `{P2-HAO (HAO-A + HAO-B disclosure), L-10 化忌}` with mandatory multi-profile `D3-HUA-AGREE` fail-closed `UNRESOLVED` on stems where 4-school Tứ Hóa disagrees (`Canh`/`Nhâm`); keep `家忌` (`J2:654`) separate; **never** author `夫同同 -> 天同同` as a positive clause without human `HW-*` verification of Ming `NAJ W1` frame 5–6 (only non-`夫同同` limbs `太陽同` / `天機同` may be authored prior to `HW-*`, disclosing `夫同同` and `J2:582`).
3. **`OD-CT13-03` (`phu_the:thien_phu` — `相生` Beyond `寅` & W1 `紫微同諧老` vs B3 `晚娶得諧老`):**
   - **Attack:** Earth star `Thiên Phủ` never matches `SZ-A′` (`寅` Wood `木剋土`). Extending `相生` beyond `寅` hits the classical split between strict `生我` (`Tỵ/Ngọ` Fire -> Earth) and `比和` (`辰戌丑未` Earth = Earth) with zero branch table in `J2:61–64`. Worse, Ming `NAJ W1` (`v2_f0005`, `W1-R09/R10`) reads `紫微同諧老` (corroborated by `J2:577` `天府同諧老` at Dần/Thân), whereas B3 `J2:584` prints `晚娶得諧老` (turning a Tử Vi co-host rule into a general late-marriage rule!).
   - **Verdict:** **`NON_DELEGABLE_HOLD` pending human paleographer `expertVerified: true` on `v2_f0005` (`W1-R09/R10`)**; if Option B is subsequently drafted, restrict deterministic `MATCH` strictly to `生我` (`Tỵ/Ngọ` Fire -> Earth) while keeping `辰戌丑未` (`比和`) `UNRESOLVED`, never invent marriage-age cutoffs for `遲娶`/`晚娶`, and disclose both W1 `紫微同諧老` and B3 `晚娶得諧老` (`Rule D`).
4. **`OD-CT13-04` (`thien_di:liem_trinh` — `兇殺`, `三方`, & `死於外道` Mortality Tail):**
   - **Attack:** `J2:693` (`加羊陀並三方有兇殺死於外道`) attaches an unenumerated malefic set (`兇殺`) across `三方` to a severe mortality tail (`死於外道` — dying away from home). Defining `兇殺` narrowly (`Tứ Sát` only) lets favourable co-host readings (`出外通達近貴`, `七殺同在外廣招財`, `天相同動中則吉`) fire `APPLIES` on charts carrying `Không Kiếp`, `Hóa Kỵ`, `Thiên Hình`, or `Kiếp Sát` in `三方`! Conversely, softening `死於外道` violates `OD-INTERP-02`, while stating `"sẽ chết nơi đất khách"` violates `OD-INTERP-01` Rule G.
   - **Verdict:** `UPHOLD_WITH_CONDITIONS` on narrowed Option C (or Option A Hold): use **asymmetric fail-closed exclusion** on positive `liem_trinh:thien_di` limbs—core `{kinh_duong, da_la, hoa_tinh, linh_tinh, dia_khong, dia_kiep}` in `host + tam hợp` evaluates `EXCLUDED`, while wider candidate `兇殺` members (`thien_hinh`, `kiep_sat`, `dai_hao`, `tieu_hao`, `hoa_ky` across all 4 Tứ Hóa profiles) or opposite-palace (`xung chiếu`) malefics evaluate **`UNRESOLVED` (withheld, never `NO_MATCH`)**; do **not** author `死於外道` as a standalone positive-trigger mortality verdict while `兇殺` is unenumerated; disclose `死於外道` unsoftened in `exclusionVi`/`cautionVi` with mandatory `OD-INTERP-01` Rule G non-certainty framing and reciprocal `J2:696/698/700` peer disclosures.
5. **`OD-CT13-05` (`quan_loc:thien_dong` & `thien_di:thien_phu` — NAJ W1 Textual Repairs):**
   - **Attack:** AI visual transcription of `v2_f0019.jpg` (`W1-R12..R18`) and `v2_f0015.jpg` cannot set `expertVerified: true` (`RELEASE_GOVERNANCE_V2.md` §1). On `v2_f0019.jpg` (`J2:743`), W1 reads `太陰同加權祿吉美，天梁同權貴，太陰同陷宮胥吏論`: because `Thiên Đồng + Thái Âm` co-host only at `Tý(1)` (`旺`) and `Ngọ(7)` (`陷`), `Ngọ(7)` must be split/excluded as `陷宮胥吏論` and coordinated with `CSI-D-052` (`P2:thai_am:quan_loc:1`).
   - **Verdict:** **`NON_DELEGABLE_HOLD` until human paleographer records `expertVerified: true` on `HQ-01` (`v2_f0019.jpg`) and `W1-J4-THIENDI-HUYNHDE` (`v2_f0015.jpg`)**; `UPHOLD_WITH_CONDITIONS` on Option A thereafter with mandatory B3 corruption disclosure (`太陽昌曲科/天姿/胥更` and `扶，持`), `Ngọ(7)` `陷宮` guard, NAJ `「国立公文書館所蔵」` credit, and `sourceAuthentication: "UNRESOLVED"`.
6. **`OD-CT13-06` (`5` Own-Entry-Absent Cells: `tai_bach:that_sat`, `phuc_duc:thien_luong`, `dien_trach:that_sat`, `tat_ach:tham_lang`, `tat_ach:thien_luong`):**
   - **Attack:** Option C (`168/168` partner cross-indexing) violates `OD-UX-01` anchor identity and misleads solo placements (`0` solo `J2`/`W1` `卷四` text exists). Option B (`卷一` Q&A) is blocked by `OD-RIGHTS-WIKISOURCE-02` (`WS1`), uncaptured `問天梁`, `GATE-PLATE-NAJ-03` (`卷一` plates), and undefined `刑囚`/`暗殺`/`交並`/`豐餘`.
   - **Verdict:** **`UPHOLD` Option A (Recommended `163 / 168` Strict `J2`/`W1` Boundary & `OD-UX-01` Neutral-Unavailable)**; **REJECT Option C**; hold Option B behind `OD-RIGHTS-WIKISOURCE-02` + `卷一` plates + J1 operand contracts.

---

### 4.11 Family 11 — Non-Delegable External Gates, Source Hygiene, `OD-REL-HD-01` & `OD-DEL-TIER1-01`

1. **`GATE-PLATE-NAJ-03` (`27` primary / `37` total supporting cells + `OD-CT13-05` + `OD-SUP-KV-01` Pt.4; `0/27` `expertVerified`):**
   - **Verdict:** **`NON_DELEGABLE_HOLD`**. AI vision readings never satisfy `expertVerified: true`. Mandatory NAJ credit (`「国立公文書館所蔵」`, call no. `子060-0001`, URI `https://www.digital.archives.go.jp/file/1078787`, modified/transcribed notice); never cite Internet Archive `IA-20260506_20260506_1217` as an independent witness.
2. **`OD-RIGHTS-WIKISOURCE-02` (`23` primary / `30` checklist / `84` overlap cells, `WS1/WS2/WS3` CC BY-SA 3.0/4.0 + GFDL):**
   - **Verdict:** **`NON_DELEGABLE_HOLD`**. AI may never adjudicate CC BY-SA share-alike copyleft contagion (`WS-LEG-01..05`) on a `license: null` repository or set `rights: "CLEARED"`. The `4` domain-ready Tier-1 `Batch K1` cells (`thien_khoc/thien_hu` × `menh/phu_mau`) remain blocked until Owner selects `WS-OPT-C` (locator+hash without committed Wikisource verbatim text) or `WS-OPT-A` (legal/Owner CC BY-SA clearance).
3. **`OD-RIGHTS-IZTRO-01` (Optional Attribution Hygiene under `OD-REL-02..04`):**
   - **Verdict:** `UPHOLD_WITH_CONDITIONS` on `IZTRO-OPT-A` as internal/repository documentation hygiene only: keep `rights: "UNRESOLVED"` in `ai-release-ledger.json` unless set by human Owner; emit **zero** rights/license strings in served V3 content (`v3Content.js` `PUBLIC_RIGHTS_WORDING` / `OD-REL-03`); freeze against adding new iztro HTML mirrors.
4. **`GATE-HIST-AUTH-04` (`sourceAuthentication: "UNRESOLVED"` across `281` V3 units & `301` active unreleased supporting cells):**
   - **Verdict:** **`NON_DELEGABLE_HOLD`** on setting `AUTHENTICATED`. Preserve `PROVENANCE_NOTE_VI` (`"Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc."`, `OD-REL-04`) across all served V3 records.
5. **Hard Exclusions (`OD-SRC-TB-01` `171` barred Tân Biên + `34` locator-only, `OD-SUP-KV-01` `13` barred Khôi–Việt, `8` `QUARANTINED`, `14` `ACCESS_BLOCKED` physical/paywalled editions):**
   - **Verdict:** **`NON_DELEGABLE_HOLD` (Permanent Fail-Closed Exclusion)**. Forbid paraphrase evasion around Tân Biên; forbid laundering `4` Bazi/Thất Sát `孤辰` passages into `co_than` or `4` `論小兒命` pediatric mortality verses into adult natal `Mệnh`; never claim global classical non-existence for the `14` uninspected `ACCESS_BLOCKED` archival editions.
6. **`OD-REL-HD-01` (`DECISION_REQUIRED_SOURCE_REFS` for `post_release_correction`):**
   - **Live-Repo Note & Trap:** Option A (`{'MDC-P2SETS/1#P2-J2-604': ['J2-604']}`) was already wired into `v3Revisions.js` and `RELEASE_GOVERNANCE_V2.md` (2026-11-15 delegation) and exercised in PR `#1049` (`REVISIONS-36..41`). However, `RELEASE_GOVERNANCE_V2.md:164` documents a **negation blindspot** (a MEDIUM+ QA `defect` mentioning `J2-604` in a negation still binds!).
   - **Verdict:** `UPHOLD_WITH_CONDITIONS` on formal Owner ratification of Option A: keep `DECISION_REQUIRED_SOURCE_REFS` frozen strictly to `{'MDC-P2SETS/1#P2-J2-604': ['J2-604']}`; require PR review verification that any cited QA finding *affirmatively* requires the added locator; **never** apply `OD-REL-HD-01` to `P2:cu_mon:tu_tuc:1` (which requires `:2` definition replacement, not text-only `addedSourceRefs`).
7. **`OD-DEL-TIER1-01` (`OD-DEL-TIER1-01.delegation.proposed.json`):**
   - **Attack:** `33/33` Tier-1 W26 units were already adopted (`#1027/#1028`) and released (`#1044`); pinned digests (`ffb83a08...`, `3455a367...`) are stale (`failClosedOnDrift: true`); and `allowedActions` (`REVIEWED_MERGE`, `RUNTIME_BASE_MOVE`, `PUBLIC_RELEASE`) overreach safe single-writer PR merge review.
   - **Verdict:** **`NON_DELEGABLE_HOLD` (Retire `OD-DEL-TIER1-01` as Moot / Superseded)**; keep `LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE` enforced.
