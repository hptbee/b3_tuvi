# Wave-4 decision readiness packages: D-1 through D-7 and SP-01

> **Documentation only.** This document describes existing code, tests, evidence and open questions. No decision, approval or adoption is recorded or implied. Every domain described here has status `AI_DECISION_PENDING_OWNER_ADOPTION` or is INERT. Nothing changes by the existence of this document.

Base: `eca5bb2` (origin/main). Generated 2026-11-18.

---

## Table of contents

1. [D-1 — Brightness (MDC-D1-D6/1)](#d-1--brightness)
2. [D-2 — Formation Authority (MDC-D2/1)](#d-2--formation-authority)
3. [D-3 — Tứ Hóa (MDC-D3/1)](#d-3--tứ-hóa)
4. [D-4 — Synthesis Method (MDC-D4/1)](#d-4--synthesis-method)
5. [D-5 — Vô Chính Diệu Borrowing (D5-VCD-BORROWING)](#d-5--vô-chính-diệu-borrowing)
6. [D-7 — Temporal (MDC-D7/1)](#d-7--temporal)
7. [SP-01 — Tuần/Triệt/Không Vong](#sp-01--tuầntriệtkhông-vong)

---

## D-1 — Brightness

**Contract:** `MDC-D1-D6/1` (decisions: D1, DN-COMBINED, D6)
**Code:** [`d1Brightness.js`](../../../../backend/src/knowledge/semantics/domainContracts/d1Brightness.js)

### a. Existing evidence

| Item | Detail |
| --- | --- |
| Implementation | `d1Brightness.js` (351 lines). Exports `createD1Hook`, `evaluateSeatLabel`, `createProfileNotBoundHook`, `d1Disputes`, `p2BrightnessDisputes`, `adoptedBindings`, `combinedThaiDuongLeaf`, `dnAgree`, `profilePinProblem`, `contractReasons`, `isJ2BoundUnit`, `leadingGrade`, `labelGradesByBranch`. |
| Profile pin | W2 (iztro Juan 2) profile pinned at `D1_PROFILE_PIN` in `contracts.js`: `profileId: 'w2-iztro-juan2'`, `contentSha256: f5bfb1c5…`. Profile identity verified against content hash at runtime via `profilePinProblem()`. |
| BR-CONTEST/1 | 8 contested cells defined in `BR_CONTEST` (contracts.js L62-66): Thiên Lương at Thân, Thái Âm at Dậu/Tuất/Hợi, Tham Lang at Thìn/Tuất/Sửu/Mùi. Leaf agreement over candidate grades decides determinacy. |
| D1-AM3 disputes | 2 non-J2 variants (`B10D18` for Thái Âm at Mùi, `B4D08` for Thiên Cơ) disclosed as Rule D disputes; never decide. |
| DN-AGREE/1 + COMBINED | Thái Dương grades follow birth time (J2:164): 子 → NIGHT, 午 → DAY, other hours → `DN_BOUNDARY_OPEN`. Seat grade must be in the birth-set, and every member of that set must agree. |
| P2BR (palace hook) | `createD1Hook({ palace: { dn } })` extends brightness to non-Mệnh function palaces. Strict 閑 rule (OD-D1D6-P2-01a): every leaf at an overlay seat is UNRESOLVED. DN-COMBINED reaches only Nô Bộc and Tài Bạch (`P2BR_DN_PALACES`). |
| Tests | `domainContractsD1Delegated.test.mjs`, `domainContracts.integration.test.mjs`, `brightnessProfiles.test.mjs`, `brightnessSourceProfile.test.mjs`, `brightnessSourceProfileIsolation.test.mjs`, `p2PalaceBrightness.test.mjs`, `p2DecisionHook.integration.test.mjs`, `menh05aDecisionReadiness.test.mjs`. |
| Adoption status | D1 and DN-COMBINED are adopted via delegated decision records on main. D6 (display labels) adopted. All three decisions are in `AUTHORITY_V2` scope. |

### b. Exact unresolved decisions

| Decision | Question | Options |
| --- | --- | --- |
| Q-BR-01 (pre-existing) | C-LABELLED vs C-STRICT overlay handling | Status quo is C-STRICT (all 閑 seats UNRESOLVED). |
| Q-BR-02 | Register runtime brightness table as the Tân Biên profile? | 02-A register (metadata), 02-B register after human read, 02-C keep unregistered (status quo). |
| Q-BR-03 | Register the Qing chart (WQC) and allow as substitute? | 03-A no (status quo), 03-B own edition, 03-C substitute for 9 W2 gaps, 03-D replace W2 (not recommended). |
| Q-BR-04 | Use partial W2 table (159/168 cells)? | 04-A partial table with versioned fold list, 04-B raw labels, 04-C explicit non-grade marker, 04-D no table (status quo). |
| Q-BR-05 (= D-13) | Does 入廟 in the Liêm Trinh clause qualify L, T, or U? | Unresolved; evidence leans slightly to T. Only a qualified reader can settle. |

### c. Conflicting sources

- **Thái Âm at Dậu/Tuất/Hợi**: J2 verse vs table give different grades (入廟 vs 得地). BR-CONTEST/1 handles by leaf agreement.
- **Tham Lang at Thìn/Tuất/Sửu/Mùi**: profile table vs verse line 282 disagree (入廟 vs 廟/旺).
- **Thiên Lương at Thân**: verse 338 (陷地) vs table 341 (入廟) — single CONTESTED cell.
- **Thái Dương birth-time**: J2:164 describes day/night grades but boundary hours beyond 子/午 are open (`DN_BOUNDARY_OPEN`).

### d. Relevant witnesses

- 1152-chart engineering cohort used for all fire counts.
- Q-BR-05 T vs L: 免刑 parallel and 3/5 decidable parallels; harm-implied 58/114 (T) vs 73/114 (L).
- Profile identity: `profileContentSha256` verified at runtime by computing content hash.

### e. Technical consequences

- **Q-BR-02 adoption**: Registers the profile as "Tân Biên" in metadata. Zero served evaluation changes.
- **Q-BR-04 adoption**: Enables W2 table evaluations for #4/#7 入廟 and #6 陷宮 predicates. Both are profile-independent for current hits.
- **Q-BR-05 adoption**: Changes claim #14 fire count from bounded range 41..56 to a determinate value. Under T: 56 fires; under L: 41 fires.
- All profile changes require new binding pins and reviewed record updates.

### f. Required actions

- **Minimum viable decision**: Q-BR-02 (register profile metadata) and Q-BR-04 (approve W2 partial table). Both are zero-impact on served results.
- **Reader required**: Q-BR-05 (classical Chinese reading of 入廟 scope) — only a qualified human reader can settle.
- **Dependencies**: Q-BR-05 depends on Q-BR-04 for any W2 evaluation.

### g. Safe implementation dependencies

- Profile pin validation, BR-CONTEST/1 agreement, fold-dependency checks, DN-AGREE/1 + COMBINED: **all built and tested**.
- Palace brightness hook (P2BR): **built and tested**.
- Seat-label evaluation: **built and tested**.
- What must wait: any new profile registration (Q-BR-02/03), any new fold approval, and Q-BR-05 resolution.

---

## D-2 — Formation Authority

**Contract:** `MDC-D2/1` (decisions: D2-STRUCT, D2-DIGEST, D2-UNIT)
**Code:** [`d2FormationAuthority.js`](../../../../backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js)
**Private integration:** [`formationsV3Ext/schemaAndAuthority.js`](../../../../backend/private/formationsV3Ext/schemaAndAuthority.js) (2331 lines)

### a. Existing evidence

| Item | Detail |
| --- | --- |
| Implementation | `d2FormationAuthority.js` (173 lines). Pure. Exports `definitionIdentity`, `definitionDigestV1`, `sameDefinition`, `definitionDisputed`, `d2ReadingStatus`, `applyD2Policy`, `d2UnitEligibility`, `attachFormationToPalace`, `formationStarPeers`. |
| Schema/authority | `schemaAndAuthority.js` is the Layer-2 AST v3-ext schema validator, input sanitizer, school-profile validator, and fail-closed authority gate. 6 school profiles recognized (`vn-tam-hop-default`, `W1_QUANSHU`, `T1_TAN_BIEN`, `TRUNG_CHAU`, `TRUNG_CHAU_LUC`, `TRUNG_CHAU_VUONG`). Quarantined: `MODERN_HEURISTIC_DO_NOT_ADOPT`. |
| Governance locks | `GOVERNANCE_LOCKS_V3_EXT`: `publication: 'WITHHELD'`, `interpretationAllowed: false`, `promotedToCatalog: false`. |
| D2 policy output | Every `applyD2Policy()` result carries: `meaning: null`, `polarity: null`, `strength: null`, `grade: null`, `score: null`, `sentence: null`, `qualifierEffect: 'NOT_AUTHORIZED'`, `interpretation: INTERPRETATION_HOLD`, `publication: PUBLICATION`. |
| D2-R1 identity | 7 fields: `formationId`, `definitionId`, `sourceId`, `editionId`, `locator`, `passageDigest`, `definitionDigest`. All must be non-empty strings. |
| D2-R2 disputes | A disputed definition (CONFLICT research decision, non-null readingRelation, open disputes) is never positive. |
| D2-R6 peers | `formationStarPeers()` returns `precedence: 'NONE'`, `netting: false`, `suppression: false`, `polarityRead: false`. Every relation effect is `NOT_APPLIED`. |
| D2-R7 anchoring | `attachFormationToPalace()` refuses branch references (`BRANCH_NOT_FUNCTION_PALACE`), geometry relocation (`GEOMETRY_RELOCATION_REFUSED`), and non-anchor palaces (`NOT_AN_ANCHOR`). |
| Tests | `d2d4d7AdoptionReadiness.test.mjs`, `domainContractsD245.test.mjs`, `domainContractsUnit.test.mjs`. |
| Adoption status | **INERT. Not adopted.** Not in any AUTHORITY_V2 scope (genesis or pinned extension). No adoption record exists. `v2ActiveStagedKeys(authority)` never returns D2 keys unless a future scope extension + record merge occurs. |

### b. Exact unresolved decisions

| Decision | Question | Code behavior change |
| --- | --- | --- |
| D2-STRUCT | Adopt D2-C/v1 structural formation authority? | Removes `D2_NOT_ADOPTED` from `applyD2Policy()` results. Positive statuses are no longer blocked. Source-bound-only prose tier. |
| D2-DIGEST | Adopt `definitionDigestV1` (sha256 of key-sorted canonical JSON)? | `d2UnitEligibility()` starts computing real definition digests instead of null. |
| D2-UNIT | Adopt formation interpretation units bound to `(definitionId, definitionDigest, passageDigest)`? | Requires D2-STRUCT + D2-DIGEST. Units can be released under governance V2. |

### c. Conflicting sources

- **School profiles**: 6 profiles have different formation definitions. The code prevents cross-school mixing (each definition is source-bound).
- **Reading relations**: `UNRESOLVED_SOURCE_DISAGREEMENT` and `GENUINE_CONTRADICTION` are valid reading relations. The D2 policy preserves both sides without selecting a winner.
- **Conventions**: Decisive unapproved conventions keep status at UNRESOLVED. Only approved decisive conventions allow `APPLIES_UNDER_CONVENTION`.
- `MODERN_HEURISTIC_DO_NOT_ADOPT` is explicitly quarantined in `schemaAndAuthority.js`.

### d. Relevant witnesses

- **formationsV3Ext schema validation**: 2331-line comprehensive validator with tree limits (depth 8, nodes 64), Proxy detection, prototype-pollution prevention, accessor-trap rejection, and evaluative-token prohibition.
- **Authority gate**: `v2ActiveStagedKeys(authority).has(DK.D2_STRUCT)` is the sole gate. It currently returns false for all capabilities.
- Extensive denied-boolean-key lists in both `schemaAndAuthority.js` and `d2FormationAuthority.js` prevent authority spoofing.

### e. Technical consequences

- **D2-STRUCT adoption**: `applyD2Policy()` starts returning positive statuses for valid definitions. This is structural only — no prose, no meaning, no polarity.
- **D2-UNIT adoption**: Formation definitions become eligible for interpretation units (still requires independent editorial review and release under governance V2).
- **Impact on formationsV3Ext**: The authority gate in `schemaAndAuthority.js` reads from `d7ConventionAdoption()` already. D-2 adoption adds `DK.D2_STRUCT` to the active set, enabling formation structural results to flow.
- **No runtime formula change**: `runtimeFormulaChange: 'NOT_AUTHORIZED'` on every D2 result.

### f. Required actions

- **Minimum viable decision**: D2-STRUCT alone (structural authority). Can be adopted independently.
- **Full pipeline**: D2-STRUCT → D2-DIGEST → D2-UNIT (chain dependency).
- **Dependencies**: D2-UNIT requires both D2-STRUCT and D2-DIGEST.
- **Owner requirement**: Owner scope-extension merge to main + adoption record.

### g. Safe implementation dependencies

- Definition identity, digest, dispute detection, reading status, policy application, unit eligibility, anchoring, peer relations: **all built and tested**.
- Schema validator and authority gate: **built and tested (2331 lines)**.
- What must wait: scope extension in AUTHORITY_V2 genesis + adoption record.

---

## D-3 — Tứ Hóa

**Contract:** `MDC-D3/1` (decisions: L-10, D3-HUA-AGREE)
**Code:** [`d3TuHoa.js`](../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js)
**Private integration:** [`phiTinh/flyingAndGraph.js`](../../../../backend/private/phiTinh/flyingAndGraph.js) (1999 lines)

### a. Existing evidence

| Item | Detail |
| --- | --- |
| Implementation | `d3TuHoa.js` (202 lines). Exports `profilePinsProblem`, `profileSetIdentity`, `runtimeCastingProblem`, `hoaMarkerIds`, `hoaSlotsUsed`, `carriersByProfile`, `profileCells`, `unassignedCellGuard`, `lexicalGuardKinds`, `commonAncestorPath`, `hoaGuardPaths`, `hoaGuardReasons`, `createD3Hook`. |
| Profile pins | 5 Tứ Hóa profiles pinned in `D3_PROFILE_PINS` (contracts.js L75-82): `quanshu-ming-w1-ai`, `quanshu-qing-ws2`, `t1-tan-bien-8-23`, `iztro-nanpai-2f00e2ab`, `RUNTIME_ENGINE`. Content hashes verified at load. |
| L-10 evaluation | Every Hoa-keyed predicate is evaluated under EVERY registered complete profile. Determinate only if all five agree (unanimity requirement). |
| Guards | D3-AM1 (profile-set identity), D3-AM2 (化吉 generic, 化…祿 temporal), D3-AM3 (MARKER_IN_HOST / HOST_CARRIER Hoa-X lexical reading). Guards force subtrees to UNRESOLVED. |
| Layer scope | `layer: 'NATAL'` only. Decadal Hoa leaves return `TU_HOA_DECADAL_OUT_OF_SCOPE`. |
| phiTinh integration | `flyingAndGraph.js` builds comparative Tứ Hóa tables for Bắc Phái Phi Tinh / Phi Hóa research. Includes 3 isolated comparative profiles: `trung-chau-vuong-dinh-chi`, `trung-chau-luc-ban-trieu`, `bac-phai-kham-thien-18-star`. All `publication: 'WITHHELD'`, `interpretationAllowed: false`. The module uses `createD3Hook` from d3TuHoa.js for per-profile leaf evaluation. |
| Disputed stems | Canh, Tân, Nhâm identified as disputed across profiles (D7_WAVE2_BOUNDARY_LOCKS.d3TemporalGate.disputedStems). |
| Tests | `domainContractsD245.test.mjs`, `domainContractsUnit.test.mjs`, `domainContracts.integration.test.mjs`. |
| Adoption status | L-10 is **adopted** via delegated decision records on main (in AUTHORITY_V2 scope). D3-HUA-AGREE requires L-10 + D8-L-AGREE/2; it is adopted. |

### b. Exact unresolved decisions

| Decision | Question | Code behavior |
| --- | --- | --- |
| Non-natal D3 | Should D-3 extend to decadal/annual Hoa leaves? | Currently `TU_HOA_DECADAL_OUT_OF_SCOPE`. Requires D-7 + D-3 extension scope. |
| Profile disagreement cells | Disputed cells where 5 profiles disagree (Canh, Tân, Nhâm stems especially) | Currently UNRESOLVED (unanimity fails). No owner resolution mechanism exists for individual cells. |

**D-3 natal evaluation is adopted and functional.** The unresolved items are extensions (non-natal layers) and profile-level disagreements at specific stem cells.

### c. Conflicting sources

- **Disputed stems**: Canh (Hóa Khoa → Thái Âm/Thái Dương/Thiên Đồng across profiles), Tân (Hóa Quyền → Thái Dương/Thiên Lương), Nhâm (various). Comparative tables in `flyingAndGraph.js` show explicit disagreements.
- **Bắc Phái profile**: Many cells are `'UNRESOLVED_OR_GATED'` — 18 of 40 cells in the comparative table.
- **RUNTIME_ENGINE vs iztro-nanpai**: Content sha256 is identical (`0ee546cd…`), confirming they share the same profile.

### d. Relevant witnesses

- `profileSetIdentity()` computes sha256 of the sorted profile set for audit.
- `unassignedCellGuard()` ensures cells absent in any profile never produce a false NO_MATCH.
- `runtimeCastingProblem()` cross-checks chart Hoa casting against RUNTIME_ENGINE profile to verify consistency.

### e. Technical consequences

- **Non-natal extension**: Would require D-7 adoption + explicit scope extension. `createD3Hook` already supports `layer` parameter, but `layer !== 'NATAL'` returns UNRESOLVED.
- **Profile cell disagreements**: Unanimity requirement means disputed cells are permanently UNRESOLVED unless profiles converge or a resolution mechanism is adopted.
- **Impact on phiTinh**: Comparative tables are research-only and isolated. They never feed runtime evaluation.

### f. Required actions

- **No immediate action needed** for natal D-3 (adopted).
- **For non-natal**: D-7 must be adopted first. Then a D-3 scope extension record must be created.
- **For disputed cells**: Owner decision on how to handle profile disagreements (unanimity vs majority vs owner-selected profile).

### g. Safe implementation dependencies

- L-10 unanimity evaluation, all guard types, hook creation, profile verification: **all built, adopted, and tested**.
- Comparative tables in phiTinh: **built for research, fully isolated**.
- What must wait: non-natal layer activation (blocked by D-7), disputed-cell resolution policy.

---

## D-4 — Synthesis Method

**Contract:** `MDC-D4/1` (decision: D4-A)
**Code:** [`d4Synthesis.js`](../../../../backend/src/knowledge/semantics/domainContracts/d4Synthesis.js)

### a. Existing evidence

| Item | Detail |
| --- | --- |
| Implementation | `d4Synthesis.js` (118 lines). Exports `makeClaim`, `reviewBinding`, `declaredContradictions`, `synthesize`, `synthesisTextPrerequisites`, `UNKNOWN_STATES`, `DETERMINATE_STATES`, `ATTRIBUTION_FIELDS`. |
| Method | `method: 'NONE'`. No conclusion, verdict, score, grade, ranking or netting. Claims are referenced and ordered, never evaluated for content. |
| Claim validation | D4-R3: evidence statuses in `UNKNOWN_STATES` make claims UNKNOWN. Only `DETERMINATE_STATES` count as known. |
| Mixed source guard | D4-R4/CX4: Mixed-source claims are REFUSED with `MIXED_SOURCE_CLAIM`. Claims must be split into separately attributed units. |
| Contradiction handling | D4-R2: Source relations, disputes, and CONTESTED evidence declare contradictions. No winner selected. Both sides kept (`bothSidesKept: true`, `netting: false`). |
| Presentation order | Optional `presentationOrder` with `sourceRef` for ordering claims. Unsourced orders are refused. |
| Review binding | D4-R7: Binds to claim digest only, never creates or infers a reviewer, never makes a claim eligible for text. |
| Text prerequisites | `synthesisTextPrerequisites()` lists all blocking domain dependencies (D1/D6, D2, D3, D5, entailment, per-claim review). Publication stays WITHHELD. |
| Tests | `d2d4d7AdoptionReadiness.test.mjs`, `domainContractsD245.test.mjs`. |
| Adoption status | **INERT. Not adopted.** Not in any AUTHORITY_V2 scope. `D4_NOT_ADOPTED` on every result. |

### b. Exact unresolved decisions

| Decision | Question | Code behavior |
| --- | --- | --- |
| D4-A | Adopt D4-SYNTHESIS-METHOD/v1? | Removes `D4_NOT_ADOPTED` hold from `synthesize()`. Method stays NONE, text stays ineligible. Claims get structural ordering and contradiction tracking. |

### c. Conflicting sources

- Not applicable at D-4 level. Contradictions are declared by D-4 from D-2/D-5 input, not resolved.

### d. Relevant witnesses

- `declaredContradictions()` correctly identifies SOURCE_RELATION (sourceStated), DISPUTE, and CONTESTED_EVIDENCE contradictions.
- Presentation order applies claim ordering without changing any status.

### e. Technical consequences

- **D4-A adoption**: Only structural change — removes the hold. Method stays NONE. Claims gain formal ordering. No text ever becomes eligible (blocked by `synthesisTextPrerequisites`).
- **Downstream unlock**: D4-A is a prerequisite for future synthesis text (M5/M6/M7), but text eligibility requires separate D-1/D-2/D-3/D-5 adoptions plus entailment.
- **Low risk**: D4-A alone changes no served output.

### f. Required actions

- **Minimum viable decision**: D4-A alone. Zero impact on served results.
- **Dependencies**: None (D4-A has no `requires` dependencies).
- **Owner requirement**: AUTHORITY_V2 scope extension + adoption record.

### g. Safe implementation dependencies

- Claim creation, contradiction declaration, review binding, synthesis assembly, text prerequisite checking: **all built and tested**.
- What must wait: scope extension in AUTHORITY_V2 genesis + adoption record.

---

## D-5 — Vô Chính Diệu Borrowing

**Contract:** None (inert module, D5_NOT_ADOPTED)
**Code:** [`d5VoChinhDieu.js`](../../../../backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js)
**Private integration:** [`trungChau60/vcdVirtualComparator.js`](../../../../backend/private/trungChau60/vcdVirtualComparator.js) (997 lines)

### a. Existing evidence

| Item | Detail |
| --- | --- |
| Implementation | `d5VoChinhDieu.js` (91 lines). Exports `oppositeBranch`, `D5_SCOPES`, `d5ScopeFor`, `d5S1Trigger`, `d5BorrowingEvidence`, `d5PalaceEvidence`, `R_SECTION_CANDIDATE_ROSTER`, `ROSTER_STATUS`. |
| Scopes | 3 scopes: D5-S1 (tu_tuc, `RECOMMENDED_PENDING_OWNER_ADOPTION`), D5-S1b (tu_tuc child counts, WITHHELD), D5-S2 (menh, WITHHELD), D5-S3 (all other palaces, WITHHELD). |
| Trigger readings | 3 readings at Tử Tức: R_MAIN (chinh_tinh present), R_SECTION (candidate roster stars present), R_LITERAL (any star of category chinh_tinh/phu_tinh/tu_hoa). Marker-only → `D5_MARKER_READING_OPEN`. |
| Candidate roster | 32 stars: 14 major + 18 supporting (`R_SECTION_CANDIDATE_ROSTER`). Status: `CANDIDATE_NEEDS_REVIEW`. |
| VCD comparator | `vcdVirtualComparator.js` (997 lines): non-authoritative, isolated Layer-2 research. 5 modes: `DEFAULT_FAIL_CLOSED_D5`, `VIRTUAL_TRUNG_CHAU_LUC_BAN_TRIEU`, `VIRTUAL_TRUNG_CHAU_VUONG_DINH_CHI`, `VIRTUAL_NAM_PHAI_TOAN_THU`, `VIRTUAL_SIDE_BY_SIDE_4_SCHOOL`. All results carry: `d5AuthorityState: 'D5_NOT_ADOPTED'`, `borrowedStarsMutateOccupancy: false`, `geometryGrantsBorrowing: false`, `geometry: 'NAVIGATION_ONLY'`. |
| School views | 4 school-specific VCD views computed side-by-side: B3 (D-5 contract), Nam Phái Quanshū (J2:602 source-scoped), Việt Nam Tam Hợp (governs vs occupies), Trung Châu (Lục and Vương sub-lineages with pre-triad borrow). |
| Anti-spoofing | Extensive spoofing key detection (21 keys + regex pattern), authority flag rejection, Proxy detection, snapshot validation. |
| Tests | No dedicated D-5 test file on main. D-5 is exercised indirectly through VCD comparator tests and formation evaluation tests. |
| Adoption status | **INERT. Not adopted.** No contract registered in `CONTRACTS` array. No adoption mechanism exists. `D5_NOT_ADOPTED` on every result. |

### b. Exact unresolved decisions

| Decision | Question | Options |
| --- | --- | --- |
| D5-S1 trigger reading | What counts as "empty" at Tử Tức? | R_MAIN (no chinh_tinh), R_SECTION (candidate roster), R_LITERAL (any non-marker star). Currently all three readings are computed but no one is authoritative. |
| Marker reading (SP-01 intersection) | Do Tuần/Triệt markers count as "stars" for VCD trigger? | `D5_MARKER_READING_OPEN`: marker-only palace is UNRESOLVED, never MATCH. This is an open reading tied to SP-01. |
| Borrowing scope | Which palaces get VCD borrowing? | Only D5-S1 (tu_tuc) is recommended pending adoption. D5-S2 (menh) and D5-S3 (all others) are WITHHELD. |
| Brightness at empty branch | Is brightness re-evaluated at the empty branch or retained from opposite? | Currently `NOT_EVALUATED`. VCD comparator records both values but never decides. |
| Candidate roster review | Are all 32 R_SECTION candidate stars correct? | `ROSTER_STATUS: 'CANDIDATE_NEEDS_REVIEW'`. |

### c. Conflicting sources

- **Nam Phái (Quanshū)**: J2:602 says "如本宮無星曜專看對宮" (Tử Tức only). Different sub-readings disagree on "星曜" scope (all stars vs major stars).
- **Việt Nam Tam Hợp**: "Governs" (cai quản) opposite stars, not "occupies." Tuần/Triệt modifiers apply. Nhat Nguyệt Tinh Minh is a special VCD Mệnh configuration.
- **Trung Châu Lục**: Universal opposite borrow for all 12 palaces. No brightness inversion. Tứ Đại Không Vong has no effect.
- **Trung Châu Vương**: 60-star-system dual-pole pre-triad borrow. Step 1: opposite borrow. Step 2: tam phương tứ chính after step 1. Step 3: physical flanks unmoved. VCD in trine cascades treated specially.
- **Menh VCD**: W1 sources disagree: "命無正曜殀折孤貧" (unfavourable, no rescue), "若命宮無正曜者財官二宮有吉星拱照富貴全美" (Tài Quán auspicious support, not opposite borrowing), "命無正曜二姓延生" (adoption), "如命宮不見正星單值天空坐守" (Địa Không at Mệnh adverse).

### d. Relevant witnesses

- 1152-chart engineering cohort: VCD count is always 0, 2, or 4 on canonical engine charts (audit assertion in `compareAll12PalacesVcdVirtual()`).
- Zero double-empty opposite axes verified.
- Bác Sĩ + Thái Tuế 12-branch bijections ensure R_LITERAL = OCCUPIED when minAux >= 2.

### e. Technical consequences

- **D5-S1 adoption**: Enables VCD borrowing for Tử Tức. Opposite-palace stars become "borrowed context" for Tử Tức readings. Requires reviewed R-SECTION roster.
- **D5-S2/S3**: Extends borrowing to Mệnh / all palaces. Significantly more complex due to school disagreements.
- **Impact on VCD comparator**: The comparator is diagnostic-only. D-5 adoption changes `d5BorrowingEvidence()` output from `UNRESOLVED_D5` to real borrowing evidence for Tử Tức.
- **Impact on D-4 synthesis**: `synthesisTextPrerequisites()` lists `D5_ADOPTION` as a prerequisite for VCD-dependent claims.
- **SP-01 intersection**: Marker reading at empty palaces is a shared concern.

### f. Required actions

- **Minimum viable decision**: D5-S1 (Tử Tức only), plus candidate roster review.
- **Required evidence**: `REVIEWED_R_SECTION_ROSTER`, `SCHOOL_BINDING_FOR_BORROWING_UNIT`, `INDEPENDENT_COLLATION_OF_J2_602_OR_OWNER_ACCEPTANCE`, `ENGINE_CAST_TRIGGER_FIXTURES`.
- **Dependencies**: SP-01 (marker reading affects trigger).

### g. Safe implementation dependencies

- VCD trigger, opposite-branch geometry, all 4 school views, full 12-palace audit, spoofing prevention: **all built**.
- 60-star-system lookup and three-plate integration: **built in `temporalAndThreePlate.js`**.
- What must wait: roster review, SP-01 decision, scope extension, adoption record.

---

## D-7 — Temporal

**Contract:** `MDC-D7/1` (decision: D7-LN1)
**Code:** [`d7Temporal.js`](../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js)
**Private integration:** [`phiTinh/temporalAndThreePlate.js`](../../../../backend/private/phiTinh/temporalAndThreePlate.js) (1490 lines)

### a. Existing evidence

| Item | Detail |
| --- | --- |
| Implementation | `d7Temporal.js` (60 lines). Exports `D7_CONTRACT`, `D7_CONVENTION_DECISIONS`, `D7_WAVE2_BOUNDARY_LOCKS`, `d7ConventionAdoption`. |
| Convention mapping | `D7_CONVENTION_DECISIONS`: only `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` → `DK.D7_LN1`. Calculation scope only. |
| Adoption mechanism | `d7ConventionAdoption()` lifts `NOT_ADOPTED` to `OWNER_ADOPTED` only when: (1) convention is mapped, (2) static value is `NOT_ADOPTED`, (3) key is active in AUTHORITY_V2 lane of a genuine capability. `BLOCKED`, `PROPOSED`, `ENGINE_CONVENTION`, `PROVISIONAL_OPT_IN` are never lifted. |
| Wave-2 boundary locks | 7 aspects recorded in `D7_WAVE2_BOUNDARY_LOCKS`: contract, decision key, status (`INERT_NOT_ADOPTED`), P7-T01 scope, W1 Juan 6 audit (9 worked charts, start-age divergence, adjacent-palace anchor DV-1, Chang Sheng contradiction HW3-B-03, 5 pending human checks, `expertVerified: false`), calendar boundary sensitivity (leap day 15 rules, UTC+7 vs UTC+8 year 1984 divergence), D-3 temporal gate (natal only, non-natal reason code, disputed stems Canh/Tân/Nhâm). |
| Out-of-P0-scope | 4 items: `BAC_PHAI_PHI_TINH`, `BAC_PHAI_TU_HOA_SELF_TRANSFORM`, `BAC_PHAI_LAI_NHAN_CUNG`, `TRUNG_CHAU_THREE_PLATE_ROTATION`. |
| temporalAndThreePlate | 1490-line private research engine. Functions: `evaluateDaiVanAndTrangSinhProfile` (DV-1 vs DV-4 comparison), `evaluateTieuVanAndLuuTinhOverlay` (LN-1..LN-4 matrix, TV-3, Đẩu Quân divergence), `computeStartAgeDivergenceMatrix`, `lookupSixtyStarSystem`, `loadDefaultSixtyStarSystems`. All outputs carry `GOVERNANCE_LOCKS` (WITHHELD, no interpretation), `PRESENTATION_LOCK` (positions not events, no dated events, no polarity netting). |
| Anti-spoofing | 22 spoof-flag keys rejected. `extractSafeOptions()` with descriptor-safe WeakMap authority reading. Temporal activation forbidden unless explicitly allowed for spoof inspection. |
| Quarantine patterns | 9 regex patterns check output for quarantined source strings, modern heuristic tokens, and forbidden file paths. |
| Tests | `d2d4d7AdoptionReadiness.test.mjs`. Temporal evaluation indirectly tested through `annualMa.test.mjs`. |
| Adoption status | **INERT. Not adopted.** Not in any AUTHORITY_V2 scope. `INERT_NOT_ADOPTED` status. |

### b. Exact unresolved decisions

| Decision | Question | Code behavior |
| --- | --- | --- |
| D7-LN1 | Adopt LN-1 calculation (Thái Tuế year-branch pointer)? | Lifts `NOT_ADOPTED` on `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` convention to `OWNER_ADOPTED`. No Lưu Niên interpretation. No meaning. Calculation only. |
| DV-1 vs DV-4 | Adjacent-palace (DV-1) vs Mệnh-based (DV-4) Đại Vận? | Currently both computed side-by-side. No owner selection. `temporalAndThreePlate.js` compares them. |
| Start-age divergence | `startAge = cucNumber` vs `startAge = 0` vs `startAge = 1`? | Divergence matrix computed by `computeStartAgeDivergenceMatrix()`. Owner must decide which convention to adopt. |
| Tràng Sinh direction | Engine (Yang-Male/Yin-Female CW) vs v1_f0078 L c6 (Male CW/Female CCW)? | Both directions computed. Coincidence count tracked. Owner must decide. |
| Non-natal Hóa | Should D-3 extend to decadal/annual Hóa leaves? | `TU_HOA_DECADAL_OUT_OF_SCOPE` currently. Requires D-7 + D-3 extension. |
| Calendar boundary sensitivity | Day-15 leap rule, UTC+7 vs UTC+8 | 72/72 diverged leap rows. 69 civil days diverged in 1984. UTC+8 leap month 10 UNRESOLVED. |
| Human checks pending | HW-06, HW3-C-01, HW3-C-03, HW3-C-06, HW3-B-03 | Expert verification not done. |

### c. Conflicting sources

- **Đại Vận convention**: DV-1 (classical, adjacent palace k+1, no decade stem, leap-month days 1..14 BLOCKED) vs DV-4 (modern, Mệnh k, Ngũ Hổ Độn decade stem + 4 mutagens, leap-month day 15 split).
- **Tràng Sinh direction**: Engine vs historical formula column 6. For YIN_MALE and YANG_FEMALE charts, the two conventions produce completely different Tràng Sinh placements.
- **Start age**: `startAge = cucNumber` (B3 convention) vs `startAge = 0` or `startAge = 1` (alternative conventions). Divergence matrix shows all ages where they differ.
- **Calendar boundary**: UTC+7 (Vietnam civil time) vs UTC+8 (Taiwan/China time) for 1984 produces 1210 chart-level diffs.
- **Chang Sheng contradiction**: HW3-B-03 identifies a Chang Sheng direction contradiction in classical sources.

### d. Relevant witnesses

- DV-1/DV-4 comparison is performed for each of 12 periods (k=0..11) with start ages `cucNumber + k*10`.
- Tràng Sinh coincidence counting shows how many of 12 branches agree between engine and col6.
- Start-age divergence matrix covers all 5 Cục numbers [2,3,4,5,6].
- Quarantine audit ensures no forbidden source content leaks into output.

### e. Technical consequences

- **D7-LN1 adoption**: Only lifts one convention (`LUU_THAI_TUE_QUANSHU_YEAR_BRANCH`). Thái Tuế year-branch pointer becomes active. No Lưu Niên interpretation or meaning. Calculation only.
- **Impact on D-3**: D-7 is listed as the temporal gate for D-3 non-natal scope (`d3TemporalGate` in boundary locks). D-7 adoption is a prerequisite for extending D-3 to decadal Hóa.
- **Impact on temporalAndThreePlate**: The private engine already passes `authority = null` today. Wiring a live capability requires a separate reviewed change.
- **Low risk**: D7-LN1 alone changes only the Thái Tuế pointer convention. No prose, no events, no meaning.

### f. Required actions

- **Minimum viable decision**: D7-LN1 alone (Thái Tuế calculation). Zero meaning impact.
- **Dependencies**: None (D7-LN1 has no `requires` dependencies).
- **Pending human checks**: 5 items require expert verification before broader temporal adoption.
- **Owner requirement**: AUTHORITY_V2 scope extension + adoption record.

### g. Safe implementation dependencies

- Convention adoption mechanism, boundary locks, D-3 temporal gate definition: **all built and tested**.
- DV-1/DV-4 comparison, start-age matrix, Tràng Sinh comparison, 60-star-system lookup: **all built in temporalAndThreePlate.js**.
- What must wait: scope extension, human expert checks, calendar boundary resolution, Đại Vận convention decision.

---

## SP-01 — Tuần/Triệt/Không Vong

**Contract:** None (cross-cutting concern, no dedicated contract)
**Code:** Distributed across multiple modules

### a. Existing evidence

| Item | Detail |
| --- | --- |
| Engine markers | Tuần and Triệt are placed as `category: 'marker'` stars by the engine. `isTuan` and `isTriet` boolean flags on palace objects. |
| D-5 intersection | `d5S1Trigger()` in `d5VoChinhDieu.js`: marker-only palace returns `D5_MARKER_READING_OPEN`. Marker reading is `'OPEN'`. Whether markers count as "stars" for VCD trigger is an open reading. |
| VCD comparator handling | `vcdVirtualComparator.js`: `hasTuanMarker()` checks both `palace.isTuan` and `hasStarIn(palace, 'tuan')`. `hasTrietMarker()` checks both `palace.isTriet` and `hasStarIn(palace, 'triet')`. VCD comparator tracks `tuanTrietModifiers` and `tamKhongSetA/B` configurations but never applies them authoritatively. |
| Tam Khong configurations | VCD comparator computes two Tam Không set variants: Set A (Tuần+Triệt+Địa Không) and Set B (Tuần+Triệt+Thiên Không). Counts in TPTC, in Mệnh, and their combinations. `sp01AndD2Hold: 'BLOCKED_OPERAND:marker_and_CONFLICT_combo_63'`. |
| Formation evaluator | `formationsV3/leaves.js`: `MARKER_SCOPE_UNSPECIFIED` and `MARKER_LEAF_CONTRACT` define the marker leaf semantics. The formation AST supports `op: 'marker'` leaves with `markers`, `scope`, and `target` fields. |
| formationsV3Ext | `schemaAndAuthority.js`: marker leaves validated. `ALLOWED_LEAF_KEYS_EXT.marker` = `['op', 'markers', 'scope', 'target']`. |
| D8 register entry | `D8_WITHHELD` in contracts.js includes `'OQ-3'` and `'OQ-4'` which relate to marker scope questions. |
| Temporal handling | `temporalAndThreePlate.js`: `D5_BORROWING_HOLD.geometryGrantsBorrowing: false`. VCD comparator's school views record `tuanTrietSp01Posture: 'Tu Dai Khong Vong: no brightness inversion, no age-30 waning, no VCD Tam Khong auspiciousness.'` (both Trung Châu lineages). |
| `d5VoChinhDieu.js` marker guard | The VCD trigger at Tử Tức explicitly handles marker-only palaces: `if (!literal && marker) { trigger = 'UNRESOLVED'; reason = 'D5_MARKER_READING_OPEN' }`. Markers are category `'marker'` and are excluded from literal-star presence checks. |
| Adjudication register | `D-04` in OWNER_DECISION_REGISTER.md: "Does 空劫 mean Địa Không + Địa Kiếp, or Thiên Không?" — an identity decision affecting claim #2. Thiên Không is a separate catalog star from the Không/Kiếp pair. |
| Tests | No dedicated SP-01 test file. Marker handling tested indirectly through formation evaluation tests and VCD comparator tests. |
| Adoption status | **No dedicated adoption.** SP-01 is a cross-cutting concern referenced by D-5, D-8, and formations. |

### b. Exact unresolved decisions

| Decision | Question | Affected engines |
| --- | --- | --- |
| Marker ↔ VCD trigger | Do Tuần/Triệt count as "stars" for the VCD empty-palace trigger? | D-5 (all scopes). Currently `D5_MARKER_READING_OPEN`. |
| Marker scope in formations | What zone scope applies to marker leaves? | Formation evaluator. `MARKER_SCOPE_UNSPECIFIED` is the current default. |
| Không identity (D-04) | Does 空劫 = Địa Không + Địa Kiếp, or Thiên Không? | Claim #2 fire count changes: A=22, B=28, C=34. |
| Brightness inversion | Do Tuần/Triệt affect brightness at their palace? | No code implements this. VCD comparator says "no brightness inversion." |
| Age-30 waning | Do Tuần/Triệt have an age-30 waning effect? | No code implements this. VCD comparator says "no age-30 waning." |
| Tam Không auspiciousness | Is a VCD palace with Tuần+Triệt+Không configuration auspicious? | VCD comparator computes configuration data but status is UNRESOLVED. |
| Tứ Đại Không Vong | Trung Châu vs Tam Hợp vs Quanshū treatment | 3 schools disagree. VCD comparator records all views but no school is authoritative. |

### c. Conflicting sources

- **Trung Châu (both Lục and Vương)**: "Tứ Đại Không Vong: no brightness inversion, no age-30 waning, no VCD Tam Khong auspiciousness."
- **Tam Hợp (vn-tam-hop-default)**: Tuần/Triệt as modifiers on VCD palace. Tam Không configurations tracked. `formulaV1Satisfied` checks specific Tuần/Triệt+Thiên Không positions.
- **Quanshū (Nam Phái)**: J2:602 says "如本宮無星曜" — markers are not "stars" in this reading.
- **D-04 (Không identity)**: The 空/劫 pair in claim #2 — Địa Không + Địa Kiếp vs Thiên Không is an identity decision (register D-04), not an alias. Owner and reader advisory needed.

### d. Relevant witnesses

- VCD comparator's Tam Không set computations provide exact branch-by-branch marker positions.
- Nhat Nguyệt Tinh Minh special configuration at Mệnh VCD identified as a cross-cutting marker concern.
- Formation marker leaves provide the AST-level integration point.

### e. Technical consequences

- **Marker ↔ VCD adoption**: Changes the VCD trigger from `D5_MARKER_READING_OPEN` to either MATCH (markers don't count) or NO_MATCH (markers do count). Affects all D-5 scopes.
- **Marker scope in formations**: Determines how `op: 'marker'` leaves evaluate across palace zones.
- **Không identity**: Changes claim #2 fire count by +6 (B) or +12 (C) charts.
- **Cross-engine impact**: SP-01 decisions affect D-5, D-8, formation evaluation, and VCD comparator simultaneously.

### f. Required actions

- **Minimum viable decision**: The marker ↔ VCD trigger question (does a marker-only palace count as "empty"?). This is the most impactful single decision.
- **Dependencies**: SP-01 feeds into D-5 (trigger), D-8 (OQ-3/OQ-4), and formation evaluation.
- **Owner + reader**: Không identity (D-04) requires classical reader advisory.

### g. Safe implementation dependencies

- VCD trigger with marker guard: **built**.
- Tam Không configuration computation: **built**.
- Formation marker leaf support: **built**.
- School-specific views of Tuần/Triệt: **built in VCD comparator**.
- What must wait: owner decision on marker reading, Không identity, brightness inversion policy, Tứ Đại Không Vong cross-school resolution.
