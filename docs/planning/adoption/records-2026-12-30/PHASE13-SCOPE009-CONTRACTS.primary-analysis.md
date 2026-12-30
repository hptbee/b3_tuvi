<!-- Scope-009 Carbon High Session Provenance (immutable LF record) -->
> **Session Provenance (`AI_DELEGATED_DOMAIN_DECISION`):**
> - **Batch:** Batch B — 4 Non-Formation Contracts (MDC-LEVELC-MAJOR/2, MDC-MENH-RULE-E-NONNET/1, MDC-P2BR-DN-EXT/1, MDC-CT13-06-J1-SUP/1)
> - **Role:** `PRIMARY_ANALYSIS`
> - **Model / Provider:** `gemini-4-carbon-high` (`provider: "google"`)
> - **Antigravity Session `conversationId`:** `c756eff2-3076-4385-8741-cb3ea950c74a`
> - **Derived `delegatedDecision.js` `agentId` (`'a' + sha256(conversationId).slice(0, 16)`):** `a778130b6f994671a`
> - **Session Transcript `transcriptJsonlSha256`:** `56490db83772442a22fa404b52093dd462fb29b6e5ffb7146e06b5d97c207954`

---
# `PRIMARY_ANALYSIS` — Phase 13 `AUTHORITY_V2` Scope-009 (4 Non-Formation Candidate Contracts)

- **Review Role & Model:** `PRIMARY_ANALYSIS` (`gemini-4-carbon-high`, provider `google`)
- **Primary Session Conversation ID:** `c756eff2-3076-4385-8741-cb3ea950c74a`
- **Delegation Authority:** Bounded Owner instruction `OWNER-DELEGATION-2026-12-30` / `OD-DEL-CARBON-PHASE13-01` (tracked under Issue `#1149`)
- **Audited Baseline (`HEAD`):** `78bac5bee56b6476227f459c8d6d2fec4cd2a65e` (canonical release identical to `origin/main = 4457b766`)

## Executive Verdict Summary & Verified Collision-Free IDs

- `MDC-LEVELC-MAJOR/2` (`adoptionName: "MAJ-LEVELC-V2"`, `decisionFormat: "MAJ-LEVELC-DFR/2"`): `#OD-MAJ-FALLBACK-01` (`S1`), `#OD-MAJ-FALLBACK-PEER-01` (`S2`), `#OD-MAJ-FALLBACK-CLEANROOM-01` (`S3`), `#OD-MAJ-FALLBACK-NEGCTRL-01` (`S4`) -> **`ADOPT (narrow)`**. Per-cell `:1` complement-revision truthfulness gate in `v3Policy.js:445-460` REQUIRED so Base-Move PR B keeps `claimedReleasedDelta: 0` and never auto-releases `P2:thien_phu:phu_the:2` alongside stale `P2:thien_phu:phu_the:1` (`bfc753f52840`).
- `MDC-MENH-RULE-E-NONNET/1` (`adoptionName: "MENH-RULE-E-NONNET"`, `decisionFormat: "MENH-RULE-E-NONNET-DFR/1"`): `#OD-MENH-RULE-E-NONNET-01` (`S1`) -> **`ADOPT (narrow)`**. 4-bucket decomposition: fire ONLY when `0` `LIVE_PEER` is `UNRESOLVED`/`NOT_EVALUABLE`/non-empty `conventions`/`flags`/`reasons` AND every positive opposing peer is co-served (`RELEASED`) or explicitly dual-disclosed in reviewed `publicContent`. Fixes `v3Execution.js:769` missing `capability` on `PHA_QUAN_MENH_R2_UNIT_IDS`. Zero silent one-sided waiver of `that_sat:02` without `:03a`, `vu_khuc:03a` without `:17`, `liem_trinh:09` without `:15b`, or `that_sat:19` when `:09a` is `UNRESOLVED`.
- `MDC-P2BR-DN-EXT/1` (`adoptionName: "P2BR-DN-EXT"`, `decisionFormat: "P2BR-DN-EXT-DFR/1"`): `#OD-P2BR-DN-TY-NGO-4PAL-01` (`S1`) (or `#OD-P2BR-DN-TY-NGO-3PAL-01` omitting `quan_loc`) -> **`ADOPT (narrow)`**. Strictly `Tý (1)` / `Ngọ (7)` ONLY (`0` change to 10 intermediate hours `DN_BOUNDARY_OPEN`). Proves single-letter `入廟` (`['M']`) yields `0/144` `MATCH` under unaltered `combinedThaiDuongLeaf` (`B_DAY = ['廟','旺']`), so `quan_loc` (`J2:740`), `dien_trach` (`J2:768` Limb 1), and `phu_mau` (`J2:822` Limb 1) MUST NEVER be falsified to `['M','V']`; live `MATCH` + `NO_MATCH` confirmed on `phu_the` (`J2:579` `廟旺`), `dien_trach` (`J2:768` Limb 4 `陷地`), and `phu_mau` (`J2:822` Limbs 2–3 `陷地` + mandatory `J2:818` `SECTION_SCOPE_NOTICES.phu_mau`).
- `MDC-CT13-06-J1/1` (`adoptionName: "CT13-06-J1"`, `decisionFormat: "CT13-06-J1-DFR/1"`): `#OD-J1-IZTRO-SUP-EXCERPTS-01` (`S1`) -> **`ADOPT (narrow)`**. Strictly bounds P2 supporting-star (`category !== 'chinh_tinh'`) explicit units to locally committed MIT-pinned `iztro@2f00e2ab` `qa-assistants-excerpt.txt` (`e86b5411...`) and `juan1-fawei-excerpt.txt` (`d77f1e93...`); preserves `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`; explicitly disambiguates & keeps `phase5d1-ws4-j1-contracts/j1-contract-proposal.v1.json` byte-identical & `INERT` (`0` authority for absent `J1 問天梁` or 3 major cells); keeps `玄媼三宮`/`刑殺守子宮` locked fail-closed under `MDC-SPEC-AUX-VAR/1`; locks co-hostable couplets (`火鈴到遷移`, `福德遇空劫`) to conservative `same_palace` (`CO_HOST_ONLY`); requests adversarial ruling on `羊陀守疾厄` (`dist=2` distributive vs `UNRESOLVED`).

## Detailed Primary Analysis Findings & Clause Matrices

### Contract 1: `MDC-LEVELC-MAJOR/2`
- Gate: `explicitResults.length > 0 && explicitResults.every((r) => r.conventionFree === true && r.result === 'DOES_NOT_APPLY')`.
- `v3Policy.js:445-460`: per-cell lift of `MAJOR_LEVELC_OVERLAP_HELD` requires BOTH active `MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01` AND `:1` moved off pre-fallback digest onto approved post-QA complement digest free of `"chưa có diễn giải sách cổ riêng được phát hành"` / `"Chưa có mục riêng phát hành"`.
- 5 backend regime consumers to align: `v3Runtime.js:76-84,394-465`, `derivedMajorBasis.js`, `releasedSynthesisSections.js`, `temporalNatalOverlay.js`, `sharedTemporalDisplay.js`.

### Contract 2: `MDC-MENH-RULE-E-NONNET/1`
- 4-bucket decomposition of `1,295` placements (`591` `not_evaluable` + `704` `undet_peer`):
  - Bucket A (`UNRESOLVED`/`EXTERNAL_ABSENCE_GUARD` peer drag: `thien_phu:05/06a/06b`, `tu_vi:09`, `pha_quan:25..27` male `H-P2-1`, `pha_quan:25..29` dual-major `D8A-SOLO`, `pha_quan` + `van_khuc` `:04c`, `that_sat:02` at `Thìn` `Q-BR-01a`): MUST STAY 100% FAIL-CLOSED.
  - Bucket B (`v3Execution.js:765,769` missing `capability` + dual-disclosed `P2M3:pha_quan:menh:25..28`): unlockable on 0-`UNRESOLVED`-peer solo charts (`:25..:27` female solo without `Văn Khúc`, `:28` with `:19`/`:23` dual-disclosure parity verified).
  - Bucket C (`M3:menh:that_sat:02` vs unreleased `M3:menh:that_sat:03a` on `{Tý,Ngọ,Dần,Thân,Tuất}`): requires co-releasing `:03a` (`READY_PENDING_D1`) or reviewed dual-disclosure revision on `:02`; `Thìn` stays fail-closed.
  - Bucket D (`that_sat:19` vs `:09a`, `vu_khuc:03a` vs `:17`, `liem_trinh:09` vs `:15b`): MUST stay fail-closed until opposing peers are co-released or resolved.

### Contract 3: `MDC-P2BR-DN-EXT/1`
- `Tý(1)`/`Ngọ(7)` ONLY; `10` intermediate hours strictly `UNRESOLVED` (`DN_BOUNDARY_OPEN`).
- `phu_the` (`J2:579` `太陽廟旺` `['M','V']`): APPROVE (`MATCH` at `Ngọ` on `{3..7}`, `NO_MATCH` at `Tý` on `{1,2,11,12}`).
- `quan_loc` (`J2:740` `太陽入廟` `['M']` only): `0/144` `MATCH` (`DEAD`). Forbid inflating `['M']` to `['M','V']`! Decide between `3`-palace set (`{phu_the, dien_trach, phu_mau}`, `#OD-P2BR-DN-TY-NGO-3PAL-01`) vs `4`-palace set with `0` positive `['M']` units.
- `dien_trach` (`J2:768` Limb 4 `陷地逢羊陀火鈴空劫全無` `['H']`): APPROVE Limb 4 only; Limb 1 (`太陽入廟`) stays fail-closed.
- `phu_mau` (`J2:822` Limbs 2–3 `陷地克父` / `加羊陀火鈴空劫克父母早` `['H']`): APPROVE Limbs 2–3 only with mandatory `SECTION_SCOPE_NOTICES.phu_mau` (`J2:818`); Limb 1 (`太陽入廟`) stays fail-closed.

### Contract 4: `MDC-CT13-06-J1/1`
- Clean admissible supporting clauses (`12` groups across `ta_phu`, `huu_bat`, `hong_loan`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep`, plus explicit question on `kinh_duong`/`da_la` `羊陀守疾厄` `dist=2`).
- Explicitly locked fail-closed: `玄媼三宮`/`刑殺守子宮` (`MDC-SPEC-AUX-VAR/1`), `旺地`/`閑位`/`陷地` (`OD-SUPBR-EXT-01`, `Q-BR-01a`), `刑囚` (`OPEN:XING_QIU_IDENTITY`), standalone `沖破`, `吉星`/`兇星`/`殺`/`諸兇`/`尊星`/`惡星` (`OD-SUP-QUANTITY-01`), `行限`/child-sex (`D-7`/`Rule G`), `守身命->Thân` (`MDC-COSTAR/1` pure-`J2` lock), and all major-star lines / absent `J1 問天梁`.
