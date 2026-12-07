# Wave 26 — Phase B: 63-Entry Formation Lifecycle Matrix, Unified Thành–Phá–Biến Engine & Pilot/Cohort Handoffs

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`, `scoring: "NONE"`, `netting: false`, `winner: null`, `winnerProfileId: null`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`. Zero public runtime edits, zero new `backend/test/` files (`696` preserved), zero automatic V3 releases (`RELEASED === 0`).

---

## 1. Deliverables & Pinned Artifacts

- **Unified Canonical Lifecycle Engine (additive ESM):** [`canonicalLifecycleEngine.js`](../../../../backend/private/formationsV3Ext/canonicalLifecycleEngine.js)
  - Unifies all 4 divergent state taxonomies (`formationsV3/structure.js`, `formationsV3Ext/evaluateExt.js`, `trungChau60/formationStatesAndVariants.js`, `wave12FormationsExt.js` / `wave16FormationsExt.js`) into the `9`-state non-netted multi-axis model `CANONICAL_FORMATION_LIFECYCLE_STATES`.
  - Enforces all Phase B3 invariants (`primaryStarsAloneNeverThanhCach`, `singleAdverseStarNeverAutoPhaCach`, `polarityContrastNeverAutoBienCach`, `bothBreakAndRescuePreserved: true`, `contradictoryEvidencePreserved: true`, `polarityNetted: false`, explicit `evidenceRefs[]` on every transition).
  - Implements `reconcile63FormationCatalogLifecycle()` across all `63/63` entries and all `10` Phase B1 classifications (`reconciliationDigestSha256`: `4531217e97121d539ec4ed181c8329c7a4a6713b04bc9438570d15ec7245d268`).
- **Declarative AST Phase Catalog (additive ESM):** [`declarativePhaseCatalog.js`](../../../../backend/private/formationsV3Ext/declarativePhaseCatalog.js)
  - `18` declarative AST phase specs (`FD-P3-28`, Tier-1 `FD-V07`/`FD-V12A`/`FD-V55A`, Tier-2 `pureGeometrySpecs7`, and flagship contrasts `combo_01`, `combo_10`, `combo_15`, `combo_22`, `combo_41a`, `combo_44`, `combo_46`) validated via `validateTreeV3Ext` and evaluated via `evaluateTreeV3Ext`.
- **Priority P0 `FD-P3-28` Handoff:** [`FD_P3_28_ANTI1_HANDOFF.md`](./FD_P3_28_ANTI1_HANDOFF.md) & [`fd-p3-28-release-ready-handoff.v1.json`](./fd-p3-28-release-ready-handoff.v1.json) (`artifactSha256`: `a82651e49a82285b0aeebb48f5cb2b637bb3fd53b769ae6b0666c6e9a67369ae`)
- **Phase B5 Tier-1 & Tier-2 Cohorts Handoff:** [`NEXT_COHORTS_ANTI1_HANDOFF.md`](./NEXT_COHORTS_ANTI1_HANDOFF.md) & [`tier1-d2p3-and-tier2-w1-cohorts.v1.json`](./tier1-d2p3-and-tier2-w1-cohorts.v1.json) (`artifactSha256`: `84434cedd4dbeb9e51d6070f1156d154ef49791aafac56120b07424c2826825a`)
- **Master Wave 26 Verification Artifact & Builder:** [`wave26-formation-lifecycle-and-pilots.v1.json`](./wave26-formation-lifecycle-and-pilots.v1.json) (`artifactSha256`: `7f01dc4aed7fc48440c1234b2a9ae1dc7b88744c0926aa11155f6317e4e4bd5d`) & [`build-and-verify.mjs`](./build-and-verify.mjs)

---

## 2. Phase B1 — 63-Entry Catalog Lifecycle Reconciliation (`RELEASED === 0`)

| Classification (Phase B1) | Cumulative Flag Count | Mutually Exclusive Primary Count | Notes |
| :--- | ---: | ---: | :--- |
| `STRUCTURALLY_IMPLEMENTED` | `58` | `0` | `36` `formationsV3` + `12` Wave 12 + `10` Wave 16 natal structural models |
| `SOURCE_SUPPORTED` | `23` | `0` | `14` `AI_ACCEPTED` + `9` `CONFLICT` `source_bound` Tân Biên spans |
| `CONDITIONS_COMPLETE` | `1` | `0` | `combo_28` (`FD-P3-28`) only (`0` non-D2 blockers) |
| `REVIEW_READY` | `1` | `0` | `combo_28` (`P3C-28-02` authored + active Scope-004 `MDC-D2/1`) |
| `RELEASE_ELIGIBLE` | `1` | `1` | `combo_28` pending independent `carbon-high-editorial` Q1–Q8 verdict |
| `RELEASED` | **`0`** | **`0`** | Verified against `v3-release.v1.json` (`0` P3 units released; never conflated with `63/63` disposition) |
| `TEMPORAL_ONLY` | `1` | `1` | `combo_21` (*Linh Xương Đà Vũ*, requires `MDC-D7/1`) |
| `REMAPPED` | `1` | `1` | `combo_52` -> `combo_17` (`0/518,400` dual natal Thiên Mã impossible) |
| `DEPRECATED` | `3` | `3` | `combo_31`, `combo_42`, `combo_51` (`0/518,400` impossible / unattested) |
| `EXTERNALLY_BLOCKED` | `57` | `57` | Blocked by unadopted contracts (`D-1`, `D-3`, `D-5`, `SP-01`, `D2P-3/5/6/7/8`) or missing reviewed spans |
| **Total** | — | **`63 / 63`** | Structural disposition `36 + 12 + 10 + 1 + 4 = 63 / 63`, **`0/63` RELEASED** |

---

## 3. Five-Point Handoff to Anti 1 (Release Commander)

1. **Scope & Artifact:** Consume [`FD_P3_28_ANTI1_HANDOFF.md`](./FD_P3_28_ANTI1_HANDOFF.md) (`a82651e4...`) and [`NEXT_COHORTS_ANTI1_HANDOFF.md`](./NEXT_COHORTS_ANTI1_HANDOFF.md) (`84434ced...`).
2. **Immediate P0 Patch (`FD-P3-28`):** Update stale hardcoded `BLOCKED_PENDING_ADOPTION` at `p3FormationPilotReadiness.js:695`, narrow `sentenceMap` citations in `candidate.authored.json` so `J1:145`/`J2:278` stay comparative-only, regenerate `contentDigest`/`bundleDigest`, submit to `carbon-high-editorial` Q1–Q8, and upon `APPROVE`, register `P3:formation:phiem_thuy_dao_hoa:1` in `v3-release.v1.json` with `D2-R6/R7` peer display.
3. **Next Decision Track (Tier-1 `D2P-3`):** Convene bounded Carbon High `AI_DELEGATED_DOMAIN_DECISION` narrow tie-break solely for `FD-V07A` (`combo_07`), `FD-V12A` (`combo_12`), and `FD-V55A` (`combo_55`); keep `combo_05/38/48` (`0/518,400`) and `combo_11/26/34` blocked.
4. **Governance & Isolation Boundaries:** All files under `backend/private/formationsV3Ext/` remain strictly `INERT`, `WITHHELD`, zero public exposure, `backend/test/` count unchanged at `696`.
5. **Reproducible Verification:** Run `node --v8-pool-size=1 docs/engineering/research-wave26/formation-lifecycle-and-pilots/build-and-verify.mjs --check`.

---

## 4. Five-Point Handoff to Anti 2 (Knowledge Production)

1. **Scope & Artifact:** Consume [`NEXT_COHORTS_ANTI1_HANDOFF.md`](./NEXT_COHORTS_ANTI1_HANDOFF.md) (`84434ced...`) and [`wave26-formation-lifecycle-and-pilots.v1.json`](./wave26-formation-lifecycle-and-pilots.v1.json) (`7f01dc4a...`).
2. **Tier-1 Editorial Prep:** Verify the `3` `INERT`/`WITHHELD` Vietnamese candidate drafts (`P3C-07-DRAFT-01`, `P3C-12-DRAFT-01`, `P3C-55-DRAFT-01`) against their pinned `phu-giai/88`, `phu-giai/83`, and `phu-giai/70` spans once Carbon High resolves `D2P-3`.
3. **Tier-2 Primary W1 Verification:** Complete dual-blind primary W1 transcription and classical reading verification for all `7` `pureGeometrySpecs7` entries (`RF-P1-W1-patterns-19/20`, `dinggui-04/05/18`, `dingfu-03/05`) using their live-verified `spanLfSha256` pins.
4. **Non-Negotiable Honesty & Rights Locks:** Preserve `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `OD-INTERP-01/02` polarity fidelity, and `0/63` released accounting until `b3-release-policy/3` approvals land.
5. **Unchanged Baseline Boundaries:** Do not re-open deprecated/impossible combos (`combo_31`, `combo_42`, `combo_51`, `combo_52`) or temporal-only `combo_21` without `MDC-D7/1`.

---

## 5. Reproducible Verification

```bash
node --v8-pool-size=1 docs/engineering/research-wave26/formation-lifecycle-and-pilots/build-and-verify.mjs --check
```
