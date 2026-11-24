# Anti 2 Wave 15 (PR 2) — 15 Missing Trung Châu Formations & Cross-School Tứ Hóa Primary Evidence

> **Governance Lock (`INERT` / `WITHHELD` — `9c8bb9b14b79d2c9b988870e53ffe298eb4a8def`):**
> - `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `scoring: "NONE"` | `netting: false`
> - Zero Anti 1 (`backend/src/**`) or Anti 3 (`backend/private/**`) runtime/catalog files are modified by this PR.

---

## 1. Deliverables & Canonical Digests

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`trung-chau-15-missing-formations-handoff.v1.json`](trung-chau-15-missing-formations-handoff.v1.json) | Workstream C: Forensic closure of `combo_41` `36+26=62` gap & `kinh-duong-nhap-mieu.json` 62-char dropped `"fd"` bug + full source-backed specs for all `15` missing formations (`64/64` spans, `60/60` live `ENGINE_CAST` witnesses, `15` mathematical impossibility proofs) | `e926b117bd19397350aa043b498d6bbadb1cd1209a715c7f1c5ef0245b99593d` |
| [`cross-school-tuhoa-primary-evidence-dossier.v1.json`](cross-school-tuhoa-primary-evidence-dossier.v1.json) | Workstream D: Primary cross-school Tứ Hóa dossiers (`Canh`, `Tân`, `Nhâm`, `Mậu`, `Quý`), `36/36` verified spans + `10` NAJ `W1` plates, `40/40` Khâm Thiên partial-profile audit (`21` attested + `19` `UNRESOLVED_OR_GATED`), `HW3-B-03` Tràng Sinh proof, & Anti 3 / Anti 1 handoff table | `5bd8be2df25ff89eb4ea38fd08c45c88c199416978656b9c870da8f5ee553468` |
| [`TRUNG_CHAU_15_MISSING_FORMATIONS_HANDOFF.md`](TRUNG_CHAU_15_MISSING_FORMATIONS_HANDOFF.md) | Human-readable forensic report & 15-formation Anti 3 handoff brief (Workstream C) | Pins `e926b117bd19...` |
| [`CROSS_SCHOOL_TUHOA_PRIMARY_EVIDENCE_DOSSIER.md`](CROSS_SCHOOL_TUHOA_PRIMARY_EVIDENCE_DOSSIER.md) | Human-readable cross-school Tứ Hóa evidence dossier & Anti 3 / Anti 1 handoff (Workstream D) | Pins `5bd8be2df25f...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, links, path hygiene, `packageSha256`, `64` WS-C spans, `60` live `ENGINE_CAST` witnesses, `36` WS-D spans, `review-b.json` forensic check, and `40/40` Khâm Thiên parity | Deterministic check |
| [`advancedWave15FormationsAndTuHoa.test.mjs`](../../../../backend/test/advancedWave15FormationsAndTuHoa.test.mjs) | Focused `node --test` regression suite | Focused test |

---

## 2. Verification Commands

```bash
node docs/engineering/release-preparation/advanced-wave15-formations-and-tuhoa/verify.mjs --check
node --test backend/test/advancedWave15FormationsAndTuHoa.test.mjs
```
