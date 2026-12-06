# Supporting Decision Contract `MDC-LEVELC/1` (`SUP-LEVELC-DFR/1`) — Controlled Derived Supporting-Star Contextual Regime

- **Contract ID:** `MDC-LEVELC/1` (`adoptionName: "SUP-LEVELC"`)
- **Decision Spec:** [`supporting-level-c-decisions.v1.json`](./supporting-level-c-decisions.v1.json)
- **Pilot Baseline:** [`../pending/MDC-LEVEL-C-DERIVED-PILOT-01/README.md`](../pending/MDC-LEVEL-C-DERIVED-PILOT-01/README.md)
- **Owner Campaign Mandate:** Verbatim 2026-12-06 directive ([`OD-DEL-CARBON-ULTIMATE-01`](../OD-DEL-CARBON-ULTIMATE-01.decision.md)) authorizing completion of all mathematically reachable Supporting-Star contextual cells under governed release.
- **Release Posture:** Staged contract specification only (inactive in Phase A; adopts `0` automatic releases; `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`; runtime and UI wiring take effect only after `AUTHORITY_V2` adoption, base move, and reviewed implementation).

## Normative Invariants of `S1` (`OD-SUP-DERIVED-01`)

1. **Distinct Epistemic Regime (`regime: "derived_rule"`, `explicitRulePresent: false`):**
   - Level C units are controlled, source-grounded contextual projections of a star's **released general nature** (`supporting-star-release.v1.json`) onto a **canonical functional palace domain** (`palaceCatalog.js`) where no eligible `explicit_rule` is released for `(starId, palaceId)`.
   - Level C never claims an explicit classical 12-palace verse exists for that cell (`explicitRulePresent: false`).
2. **Strict Clean-Room Input Whitelist (Anti-Laundering Lock):**
   - Every Level C unit and generator may read **ONLY**: (a) committed `backend/src/knowledge/stars/supporting-star-release.v1.json` (`publication.state === "released"`), (b) `backend/src/engine/palaceCatalog.js` & `starCatalog.js`, (c) deterministic `tuviRules.mjs` star-placement geometry & `calculationDependencies` (`luuHaTable: "t1-tan-bien-8-31"` for `luu_ha`), and (d) `sectionScopeNotices.js` (`J2:601/604` on `tu_tuc`, `J2:818` on `phu_mau`) plus `derived-juan2.txt` Doctor-12 / placement-formula lines where applicable.
   - **Zero contact, reading, quoting, or paraphrasing** of barred Tân Biên palace sections (`171` `OD-SRC-TB-01` cells), Wikisource-gated excerpts (`OD-RIGHTS-WIKISOURCE-02`), unverified NAJ plates (`GATE-PLATE-NAJ-03`), retracted `QUARANTINED` passages, or school-incompatible *Wanli 1607* (`6-M-H`) texts.
   - Where Quanshu records only a placement verse (`安星訣`) and general semantics come from released `supporting-stars-v1.<starId>`, `sourceDisclosureVi` / `attributionVi` must state this explicitly. Solo `thien_khoi` / `thien_viet` units must include the `OD-SUP-KV-01` caveat that classical `魁鉞` pair/co-star conditions are not claimed. The `7` wholly impossible Hao cells must note Bác Sĩ vs `HAO-B` co-host non-applicability.
3. **Canonical `explicit_rule` Cell Precedence in `v3Runtime.js`:**
   - Upon runtime activation, whenever `(starId, palaceId)` has **at least one authorized `explicit_rule` record** in `v3Runtime.js`, `v3Runtime.js` shall evaluate **only** `explicit_rule` records for that cell (preserving truthful `no_applicable` on `EXCLUDED`/`DOES_NOT_APPLY` and `not_evaluable` on `undetermined`) and suppress `derived_rule` records completely.
   - Mathematically unreachable cells (`22` non-fixed `thien_thuong` / `thien_su` cells) are permanently excluded (`0` Level C units).
4. **Typed Runtime & UI Disclosure (`OD-UX-01` Extension):**
   - Upon runtime activation, `v3Runtime.js` shall attach typed `regime: "derived_rule"` to served `MDC-LEVELC/1` items, and `ReleasedV3Readings.jsx` shall switch strictly on `c.regime === "derived_rule"` (never prose parsing) to display the Vietnamese badge `"Diễn giải suy dẫn có kiểm soát — không có câu sách cổ riêng tại cung này"` above the collapsed `"Kiến thức chung về sao"` section.
5. **Full Editorial & Polarity Gate (`b3-release-policy/3`):**
   - Zero automatic releases: every Level C unit starts `WITHHELD`, preserves unsoftened classical auspicious/inauspicious polarity (`OD-INTERP-01`/`02`) with non-certainty framing (`Rule G`) and zero numeric scoring (`Domain Contract §9`), and releases only after independent `gemini-4-carbon-high` (`carbon-high-editorial`) digest-bound approval.
