# Evidence Candidates & Anti-1 / Anti-2 Handoffs (`v1`, `c1c817b2`)

**RESEARCH CANDIDATES & HANDOFF ONLY.** This engineering research package synthesizes verifiable local primary-source candidates (`W1`, `derived-juan2.txt`, `derived-juan3.txt`, `juan1-fawei`, `qa-*`, `w1_juan3_f79_C.txt`) alongside Stream A–F collation, license-quarantine, computational-parity, and coverage-census findings at `origin/main` `c1c817b2f208f402b55e95090a00fe439477d3c9`.

It adopts no domain contract, authenticates no edition, clears no rights, registers no editorial review, and authorizes no public release. This directory is outside `docs/knowledge/research/` (`frozen-research-manifest.json`), so frozen historical research artifacts remain untouched.

---

## Package Contents

| File | Purpose |
|---|---|
| [structured-candidates.json](./structured-candidates.json) | `83` structured research candidates (`248` SHA-256 verified local anchors across `21` committed repo files) with live B3 `starIds` / `palaceIds`, school attribution, required conditions, exclusions, B3 comparisons, and mandatory `UNRESOLVED` / `WITHHELD` / `NOT_REVIEWED` / `NONE` flags. |
| [HANDOFF_ANTI_1.md](./HANDOFF_ANTI_1.md) | Governance & domain-contract handoff for **Anti 1**: live `c1c817b2` reviewer posture (`OD-REV-CARBON-01` adopted `#714` & `carbon-medium-escalation` registered `#715`; `OD-REV-DEFAULT-AGY-01` adopted `#716` & `carbon-high-editorial` registered `#717` for the pending `1+21+3` queue), `9` concrete `carbon-medium-escalation` benchmarks (`OD-P2-03`), Chính Tinh matrix reclassifications, and `D-1`/`D-2`/`D-3`/`D-4`/`D-5`/`D-7`/`MDC-SUP*`/calendar boundary inputs. |
| [HANDOFF_ANTI_2.md](./HANDOFF_ANTI_2.md) | Supporting-star coverage roadmap for **Anti 2**: exact `418 -> 500/948` (`82`-cell `NO_SOURCE` gap) arithmetic, NAJ `W1 卷之四` restorations (`phuc_duc:van_khuc`, `phu_the:thien_ma`, `huynh_de:liem_trinh`), `17` untapped Priority-3 leads/variants, next un-transcribed `W1` frames (`75`, `78 R–L`), mandatory homonym guardrails, and Stream C placement discrepancies. |
| [validate-classical-candidates.mjs](../../../../scripts/research/validate-classical-candidates.mjs) | Deterministic validator recomputing every `fileLfSha256` & `spanLfSha256`, verifying live `starCatalog.js` / `palaceCatalog.js` / `combination-research.json` IDs, blocking quarantined paths and forbidden evaluative numeric keys (`score`, `weight`, `points`, `confidence`, `rank`, `percentage`, `ratio`), and enforcing `UNRESOLVED` / `WITHHELD` flags. |
| [validate-classical-candidates.test.mjs](../../../../scripts/research/validate-classical-candidates.test.mjs) | Automated `node --test` suite testing real `structured-candidates.json` validation, Windows CRLF-to-LF parity, and negative rejection fixtures. |

---

## Structured Candidate Inventory (`83` Candidates / `248` Verified Local Anchors)

1. **Priority 1A — `26` Unencoded P3 Formations (`priority1UnencodedFormations`):** All `15` Toàn Thư Chinese-Only and `11` T1-Fragment formations missing from [catalogV2.js](../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js) (`11` have Wave 3 specs in `PREDICATE_SPECIFICATIONS.json`; `15` lack specs).
2. **Priority 1B — `29` `W1`-Attested Missing Classical Formations (`priority1W1MissingFormations`):** All `28` `MISSING_FROM_B3_CLASSICAL` rules (`20` natal + `8` `定雜局` temporal) plus `dingpin-07` (`君子在野`, fixing the external `而吉` → `而言` inversion bug) surfaced from `Renhuai123/ziwei-doushu` (`d4ae2ac231a47146d9e2801fc9a017d712cb3289`) and anchored strictly to committed Ming `W1` files inside `docs/knowledge/research/knowledge-wave-2/w1-transcriptions/` (explicitly excluding `lib/nihai/*`, `docs/tianji-ziwei/*`, `lib/classics/data/*`, and all `19` `MODERN_HEURISTIC_DO_NOT_ADOPT_AS_CLASSICAL` detectors). Two entries (`dinggui-27 金輿扶駕`, `dingfu-04 蔭印拱身`) are tagged `astronomicallyReachable: false` (`0/144`).
3. **Priority 2 — `9` Chính Tinh Cell Audits & NAJ `W1 卷之四` Resolutions (`priority2ChinhTinhAudits`):** All `7` `NS`/`SL` cells (`phuc_duc:thien_luong`, `dien_trach:that_sat`, `tat_ach:tham_lang`, `tat_ach:thien_luong`, `tai_bach:that_sat`, `thien_di:thien_phu`, `quan_loc:thien_dong`) plus Stream B primary-plate resolutions for `no_boc:liem_trinh` (`BOD` `FABRICATED_PAIR` resolved by `W1` `v2_f0017` `天府同多奴多婢`) and `huynh_de:liem_trinh` (`W1` `v2_f0003` proving `兄弟感情融洽，但兄弟不多。` is a modern interpolation).
4. **Priority 3 — `19` Supporting-Star Packages & Guardrails (`priority3SupportingCandidates`):** All `17` Stream F packages (`3A` untapped leads, `3B` `W1` corroborations/variants, `3C` `J2:553–629` verification, homonym guards, and `14` non-31 minor-star leads) plus `2` Stream B NAJ `W1 卷之四` restorations (`RF-P3-phuc_duc-van_khuc-W1-restoration` and `RF-P3-phu_the-thien_ma-W1-restoration`).

---

## Policy, Governance & Related Existing Docs

- **B3 Interpretation & Release Governance:** [INTERPRETATION_EDITORIAL_POLICY.md](../../../../docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md) (`OD-INTERP-01` / `OD-INTERP-02`), [INTERPRETATION_DOMAIN_CONTRACT.md](../../../../docs/tuvi/INTERPRETATION_DOMAIN_CONTRACT.md), and [RELEASE_GOVERNANCE_V2.md](../../../../docs/tuvi/RELEASE_GOVERNANCE_V2.md) (`b3-release-policy/3`).
- **Live Antigravity & Baseline Governance (`c1c817b2`):** [ANTIGRAVITY_AGENT_WORKFLOW.md](../../../../docs/engineering/ANTIGRAVITY_AGENT_WORKFLOW.md), [OD-REV-CARBON-01.decision.md](../../../../docs/planning/adoption/OD-REV-CARBON-01.decision.md), [OD-REV-DEFAULT-AGY-01.decision.md](../../../../docs/planning/adoption/OD-REV-DEFAULT-AGY-01.decision.md), [ai-reviewers.json](../../../../docs/knowledge/releases/ai-reviewers.json), and [CURRENT_STATUS.md](../../../../docs/planning/CURRENT_STATUS.md).
- **Existing Upstream & Edition Screening Context (`#708`–`#712`):** [external-source-comparison-v1](../../../../docs/engineering/release-preparation/external-source-comparison-v1/README.md), [external-classics-screening-v1](../../../../docs/engineering/release-preparation/external-classics-screening-v1/README.md), [jielan-edition-lead-v1](../../../../docs/engineering/release-preparation/jielan-edition-lead-v1/README.md), and [luo-attribution-scholarship-v1](../../../../docs/engineering/release-preparation/luo-attribution-scholarship-v1/README.md). Merged sibling Anti-3 deliverables on `main` ([historical-editions-witness-v1](../historical-editions-witness-v1/README.md), [external-ziwei-deep-comparison-v2](../external-ziwei-deep-comparison-v2/README.md), and [cross-school-comparative-v1](../cross-school-comparative-v1/README.md); reconciled from earlier draft folder names `editions-and-witness-collation-v1/`, `external-engine-and-classics-audit-v1/`, and `cross-school-and-temporal-matrix-v1/` per `REC-README-01`).

---

## Verification Commands

Run from repository root:

```sh
node scripts/research/validate-classical-candidates.mjs
node --test scripts/research/validate-classical-candidates.test.mjs
node scripts/check-doc-links.mjs
```
