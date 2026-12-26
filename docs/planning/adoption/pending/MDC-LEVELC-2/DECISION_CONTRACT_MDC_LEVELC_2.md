# Supporting Decision Contract `MDC-LEVELC/2` (`SUP-LEVELC-DFR/2`) — Controlled Derived Fallback Regime

> [!IMPORTANT]
> **STATUS: `INERT / STAGED — NOT ACTIVE`**
> - This specification package is **100% inert documentation and draft contract metadata** staged for future task `P6C-T007B`.
> - It modifies **zero** runtime source files, **zero** `adoptionPins.v2.json` entries, **zero** release artifacts, and **zero** files under `contracts-2026-12-06/`.
> - **Baseline (`immutable`):** [`MDC-LEVELC/1` (`SUPPORTING_DECISION_CONTRACT_LEVELC.md`)](../../contracts-2026-12-06/SUPPORTING_DECISION_CONTRACT_LEVELC.md) and [`supporting-level-c-decisions.v1.json`](../../contracts-2026-12-06/supporting-level-c-decisions.v1.json) remain completely unchanged.
> - **Adopts:** `0` automatic releases.
> - **Source & Rights Posture:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.

- **Contract ID:** `MDC-LEVELC/2` (`adoptionName: "SUP-LEVELC-V2"`)
- **Decision Spec:** [`supporting-level-c-decisions.v2.json`](./supporting-level-c-decisions.v2.json) (`id: "SUP-LEVELC-DFR/2"`)
- **Supersedes (only upon active adoption, overlapping cells only):** `MDC-LEVELC/1` (`SUP-LEVELC-DFR/1`) — supersedes only `MDC-LEVELC/1`'s unconditional suppression rule on overlapping cells (`authorizedExplicit.length > 0`). Because `AUTHORITY_V2` scope extensions are strictly add-only (`authorityV2.js:105-108` rejects any `contractId` already in `priorContractIds`), `MDC-LEVELC/1` remains active for uncovered cells (`authorizedExplicit.length === 0`).
- **Status:** `DRAFT_INERT_PENDING_ADOPTION` (`INERT / STAGED — NOT ACTIVE`)
- **Companion Template:** [`CONCISE_COMPLEMENT_TEMPLATE.md`](./CONCISE_COMPLEMENT_TEMPLATE.md)
- **Companion Activation Checklist:** [`CONSUMER_CHECKLIST.md`](./CONSUMER_CHECKLIST.md)
- **Governance Policies:** [`INTERPRETATION_EDITORIAL_POLICY.md`](../../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (`OD-INTERP-01`/`02`), [`INTERPRETATION_DOMAIN_CONTRACT.md`](../../../../tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), [`RELEASE_GOVERNANCE_V2.md`](../../../../tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`), [`M3_DOMAIN_CONTRACT_RUNTIME.md`](../../../../engineering/M3_DOMAIN_CONTRACT_RUNTIME.md)

---

## 1. Scope & Motivation

Under immutable [`MDC-LEVELC/1`](../../contracts-2026-12-06/SUPPORTING_DECISION_CONTRACT_LEVELC.md), [`v3Runtime.js`](../../../../../backend/src/knowledge/v3Release/v3Runtime.js) suppresses every `derived_rule` record whenever `(starId, palaceId)` has **at least one** authorized `explicit_rule` record (`hasExplicitStar = rawMatches.some(r => !isDerivedRecord(r) && !isFormationRecord(r))`), even when every explicit record on the evaluated chart deterministically returns a convention-free `DOES_NOT_APPLY`.

On the current repository baseline (`supportingLevelCCohorts.js` + `v3Content.js`), `839` `:1` Level C supporting-star records exist, of which **`39` cells** overlap explicit supporting-star units:
- **`37` shadowed cells** overlapping non-`EXP-4` explicit supporting units (`da_la|tu_tuc`, `dia_khong|menh`, `hoa_tinh|{huynh_de,menh,no_boc,quan_loc,tai_bach,tu_tuc}`, `huu_bat|phu_the`, `kinh_duong|{menh,phu_mau,tu_tuc}`, `linh_tinh|{dien_trach,huynh_de,menh,no_boc,quan_loc,tu_tuc}`, `loc_ton|{huynh_de,menh}`, `ta_phu|{menh,phu_the,phuc_duc,quan_loc,tu_tuc}`, `van_khuc|{dien_trach,menh,phu_the,tai_bach,tat_ach,tu_tuc}`, `van_xuong|{no_boc,phu_mau,phu_the,quan_loc,tai_bach,tu_tuc}`).
- **`2` `EXP-4` cells** (`huu_bat|menh`, `ta_phu|no_boc`), coordinated to avoid double AI editorial review with `P7B-T002`.

`MDC-LEVELC/2` defines the **strictly narrow, fail-closed `derived_fallback` regime** that allows a cell's independently reviewed `:1` complement card to be served **only** when every authorized explicit single-star record for that `(starId, palaceId)` is deterministically and convention-free `DOES_NOT_APPLY` on the cast chart.

---

## 2. Normative Invariants (`SUP-LEVELC-DFR/2`)

### 2.1 `OD-SUP-FALLBACK-01` (`S1`) — Strict `derived_fallback` Trigger Predicate

For a chart selection `(starId, palaceId)` where `starInPalace === true` and `authorizedExplicit` contains all non-derived, non-formation authorized records (`!isDerivedRecord(r) && !isFormationRecord(r)`):

1. Evaluate all records in `authorizedExplicit` first. Each record produces a result object exposing `conventionFree` (`actual && actual.unitId === unitId && Array.isArray(actual.conventions) && actual.conventions.length === 0`) and `result`.
2. **Exact activation predicate (AND of all clauses):**
   ```js
   explicitResults.length > 0 &&
   explicitResults.every(r => r.conventionFree === true && r.result === 'DOES_NOT_APPLY')
   ```
3. **Fail-closed exclusions (NEVER activate `derived_fallback`):**
   - **Never** on any `APPLIES` or lifted `APPLIES_UNDER_CONVENTION` result (explicit rule wins).
   - **Never** on any `EXCLUDED` result, even when `conventionFree === true` (an explicit classical exclusion on this chart must remain truthful `no_applicable`, never overridden by derived prose).
   - **Never** on `undetermined` (failed execution, thrown error, `null`, missing `unitId`, or non-empty `conventions[]`).
   - **Never** on `CONTESTED`, `UNRESOLVED`, `NOT_EVALUABLE`, or `not_evaluable`.
   - **Never** when `authorizedExplicit.length === 0` (those uncovered cells continue under `MDC-LEVELC/1` `regime: "derived_rule"`).
4. **Typed output & disclosure:**
   - When the predicate holds, `v3Runtime.js` evaluates the cell's authorized `:1` derived records and serves matching convention-free/decision-lifted items with typed **`regime: "derived_fallback"`** (never `"derived_rule"` and never `"explicit_rule"`).
   - Epistemic classification treats `derived_fallback` as `explicitRulePresent: false` (no explicit rule **applied** on this chart; the existing explicit rule(s) were evaluated and returned convention-free `DOES_NOT_APPLY`).
   - UI rendering must switch strictly on the typed enum `c.regime === 'derived_fallback'` (never prose parsing), displaying a plain-Vietnamese badge clarifying that explicit classical conditions for this cell do not apply on this chart and this card is a controlled derived complement.
   - Public DTO exact-key validation must be updated atomically in `P6C-T007B` (see [`CONSUMER_CHECKLIST.md`](./CONSUMER_CHECKLIST.md)); no runtime code emits `derived_fallback` before `AUTHORITY_V2` activation and base move.

### 2.2 `OD-SUP-FALLBACK-PEER-01` (`S2`) — `formation_peer` Non-Suppression (`F-06`)

1. Preserve `isFormationRecord` / `formation_peer` non-suppressing behavior in [`v3Runtime.js`](../../../../../backend/src/knowledge/v3Release/v3Runtime.js):
   - A `formation_peer` record is **never** counted inside `explicitResults` (so it never triggers, satisfies, or blocks `derived_rule` or `derived_fallback`).
   - A `formation_peer` record is **never** suppressed or dropped when `explicit_rule`, `derived_rule`, or `derived_fallback` items are evaluated or served for the same `(starId, palaceId)`.
   - On VCD `menh` anchor selections (`starInPalace === false`), only canonical `isFlankingMenhAnchorRecord` formations are eligible; `derived_fallback` **never** fires when `starInPalace === false`.
2. Preserve `peerPolicy: { precedence: 'NONE', netting: false, suppression: false, polarityRead: false }` unchanged.

### 2.3 `OD-SUP-FALLBACK-CLEANROOM-01` (`S3`) — Clean-Room Anti-Laundering Whitelist & Editorial Constraints

1. **Strict Clean-Room Input Whitelist (Anti-Laundering Lock):**
   - Every `:1` card governed by `MDC-LEVELC/2` may read **ONLY**:
     - (a) committed `backend/src/knowledge/stars/supporting-star-release.v1.json` (`publication.state === "released"`),
     - (b) `backend/src/engine/palaceCatalog.js` and `backend/src/engine/starCatalog.js`,
     - (c) deterministic `tuviRules.mjs` placement geometry and `calculationDependencies` (`luuHaTable: "t1-tan-bien-8-31"` for `luu_ha`),
     - (d) `sectionScopeNotices.js` (`J2:601/604` on `tu_tuc`, `J2:818` on `phu_mau`) plus `derived-juan2.txt` Doctor-12 / placement-formula lines where applicable.
   - **Prohibited inputs (`0` tolerance):**
     - `0` barred *Tân Biên* prose (`171` [`OD-SRC-TB-01`](../../OD-SRC-TB-01.decision.md) cells — zero quoting, paraphrasing, or laundering),
     - `0` Wikisource-gated excerpts (`OD-RIGHTS-WIKISOURCE-02`),
     - `0` unverified NAJ plates (`GATE-PLATE-NAJ-03`),
     - `0` retracted `QUARANTINED` passages,
     - `0` school-incompatible *Wanli 1607* (`6-M-H`) texts.
2. **Concise Clean-Room Template Lock:** Every governed `:1` card must satisfy [`CONCISE_COMPLEMENT_TEMPLATE.md`](./CONCISE_COMPLEMENT_TEMPLATE.md) (`< 600` words per card, `0` `"không ghi câu luận trực tiếp"`, `0` raw Han, `0` internal codes such as `MDC-`, `SCOPE-`, `EX-`, `CO-`, or `J2:<line>`, `PRECONDITION_DROPPED === 0`, and `OD-SUP-KV-01` / `luu_ha` `t1-tan-bien-8-31` disclosures where applicable).
3. **Editorial Polarity, Non-Certainty & Zero Scoring:**
   - **Polarity preservation (`OD-INTERP-01` / `OD-INTERP-02`):** preserve classical favourable, unfavourable, mixed, or neutral polarity without hiding, weakening, or euphemising kin, family, health, longevity, fertility, morality, wealth, or fate meanings.
   - **Non-certainty framing (`Rule G`):** never emit certain medical, mortality, or fertility predictions; frame all readings as traditional symbolic interpretations.
   - **Zero numeric scoring (`Domain Contract §9`):** no point totals, weights, percentages, or polarity netting between `explicit_rule`, `derived_fallback`, and `formation_peer`.
4. **Source & Rights Posture:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`. Never claim a source is authenticated or that rights are cleared.

### 2.4 `OD-SUP-FALLBACK-NEGCTRL-01` (`S4`) — Negative-Control Exclusions

The following outcomes on any authorized explicit record for `(starId, palaceId)` unconditionally **block** `derived_fallback`:
- `EXCLUDED` (even when `conventionFree === true`)
- `undetermined` (failed execution, exception, `null`, mismatched `unitId`, or non-empty `conventions[]`)
- `CONTESTED`
- `UNRESOLVED`
- `not_evaluable` / `NOT_EVALUABLE`

Any selection returning one of the above with zero `APPLIES` explicit items must return truthful `no_applicable` (for settled `EXCLUDED`) or `not_evaluable` (for `undetermined` / `CONTESTED` / `UNRESOLVED` / `NOT_EVALUABLE`), never `derived_fallback`.

---

## 3. Exact Two-PR `AUTHORITY_V2` Activation Procedure

Activation strictly follows the no-signature, append-only `AUTHORITY_V2` lane documented in [`M3_DOMAIN_CONTRACT_RUNTIME.md`](../../../../engineering/M3_DOMAIN_CONTRACT_RUNTIME.md):

### Preconditions (Before Opening Adoption PR A)
1. Register Owner delegation instruction **`OWNER-DELEGATION-2026-12-26`** verbatim in `DELEGATION_INSTRUCTIONS` (`backend/src/knowledge/semantics/domainContracts/delegatedDecision.js`) with a real GitHub `#issuecomment-` relay permalink from the Owner.
2. Commit paired independent evidence documents (`PRIMARY_ANALYSIS` and `INDEPENDENT_ADVERSARIAL_REVIEW`) with distinct `agentId` values (`/^a[0-9a-f]{16}$/`) and matching LF SHA-256 digests.
3. Freeze final reviewed bytes and LF SHA-256 digests for `DECISION_CONTRACT_MDC_LEVELC_2.md` and `supporting-level-c-decisions.v2.json`.

### Step 1 — `Adoption PR A` (Metadata, Scope Extension & Pin Registration)
1. Add immutable scope extension file `docs/planning/adoption/v2/AUTHORITY_V2.scope-NNN.json` adding `MDC-LEVELC/2` (naming the genesis SHA and the real `#issuecomment-` relay permalink), and append its LF SHA-256 to **both**:
   - `V2_SCOPE_EXTENSIONS` in `backend/src/knowledge/semantics/domainContracts/authorityV2.js`
   - `V3_V2_SCOPE_EXTENSIONS` in `backend/src/knowledge/v3Release/v3Inputs.js`
2. Register `MDC-LEVELC/2` (`SUP-LEVELC-DFR/2`, `adoptionName: "SUP-LEVELC-V2"`) with exact pinned doc/spec LF SHA-256 digests in `backend/src/knowledge/semantics/domainContracts/contracts.js`.
3. Add the v2 adoption/delegation record under `docs/planning/adoption/v2/` and append its LF SHA-256 to `backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json` (never modifying prior pins).
4. Merge `Adoption PR A` to `main`. **Do NOT advance `V3_DOMAIN_AUTHORITY_V2_BASE` in PR A.**

### Step 2 — `Base-Move PR B` (Runtime Trust-Base Advancement)
1. In a separate reviewed PR after `Adoption PR A` is accepted on `origin/main`, advance `V3_DOMAIN_AUTHORITY_V2_BASE` in [`v3Runtime.js`](../../../../../backend/src/knowledge/v3Release/v3Runtime.js) to the exact full 40-char SHA of the `Adoption PR A` merge commit on `origin/main`.
2. Merge `Base-Move PR B` to `main`.

### Step 3 — Post-Base-Move Implementation (`P6C-T007B`) & Fresh Editorial Reviews
1. Execute the atomic backend + frontend consumer updates and negative-control test matrix listed in [`CONSUMER_CHECKLIST.md`](./CONSUMER_CHECKLIST.md).
2. Author/re-author the `39` `:1` complement cards (`37` shadowed + `2` `EXP-4`, coordinating with `P7B-T002` to avoid double AI review) using [`CONCISE_COMPLEMENT_TEMPLATE.md`](./CONCISE_COMPLEMENT_TEMPLATE.md).
3. Run fresh, digest-bound **`b3-release-policy/3`** AI editorial reviews (`gemini-4-carbon-high` / `carbon-high-editorial`, or authorized secondary/escalation reviewer under `REVIEWER_MODEL_POLICY`) on **every** changed or newly governed card. Zero approvals transfer automatically from `MDC-LEVELC/1` digests.
