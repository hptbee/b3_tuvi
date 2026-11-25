# Anti 2 Wave 16 (PR 2) — Source/Rights External-Receipt Escalation Contracts & Anti 3 Advanced Interpretation Handoff

> **Governance Lock (`INERT` / `WITHHELD` — `3455a3672e571b9e18ffac226bb292e1a1b15724`):**
> - `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `promotedToCatalog: false` | `runtimeActivated: false`
> - `ownerAuthorized: false` | `releaseAuthorized: false` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"`
> - `winnerProfileId: null` | `decisionOutcome: "AI_NO_DECISION"` | `claimedReleasedDelta: 0` | `authenticatedSourcesCount: 0` | `clearedRightsCount: 0`
> - Zero Anti 1 (`backend/src/**`) or Anti 3 (`backend/private/**`) runtime/catalog files are modified by this PR.

---

## 1. Deliverables & Canonical Digests

| Artifact | Scope | Canonical `packageSha256` |
| :--- | :--- | :--- |
| [`rights-and-auth-external-receipt-contracts.v1.json`](rights-and-auth-external-receipt-contracts.v1.json) | Workstream C: `4` gate-level authority-compatible evidence records (`GATE-RIGHTS-IZTRO-01`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`), `4` anti-spoofing external-approval receipt schemas (`15` global rejection codes), `0/24` documentary drift audit on `3455a367`, and `4` human/legal escalation dossiers (`ESC-LEGAL-IZTRO-01`, `ESC-LEGAL-WS-02`, `ESC-PALEO-NAJ-03`, `ESC-HIST-AUTH-04`) | `739a9effa2cf41a9658eb4fafa39675ceb9a0ccd368bb26842d1cc818873c6e5` |
| [`anti3-formations-and-tuhoa-evidence-handoff.v1.json`](anti3-formations-and-tuhoa-evidence-handoff.v1.json) | Workstream D: Anti 3 authority-compatible handoff (`48 + 10 + 1 + 4 = 63 / 63`): `10` encodable private formations (`WF16-01..WF16-10`, `44/44` witnesses `convertB3 === COMPUTED`, `39/40` AST trees pass live `validateTreeV3Ext`, `1` `combo_46` dynamic-target gap flagged, `0` invented restorations), `1` deferred D7 (`combo_21`), `4` separate name/remap (`combo_31, 42, 51, 52`), and `7` Cross-School Tứ Hóa records (`AI_NO_DECISION`, `winnerProfileId: null`, zero drift vs PR `#933`) | `0b25e2728473d0a0ed503400da74f2bdebcc7a146a1e03ac8f7632314d14cd00` |
| [`RIGHTS_AUTH_ESCALATION_AND_RECEIPT_CONTRACTS.md`](RIGHTS_AUTH_ESCALATION_AND_RECEIPT_CONTRACTS.md) | Human-readable Workstream C external-receipt schemas, documentary compliance checklists, & human/legal escalation brief | Pins `739a9effa2cf...` |
| [`ANTI3_FORMATIONS_AND_TUHOA_CONTRACT_HANDOFF.md`](ANTI3_FORMATIONS_AND_TUHOA_CONTRACT_HANDOFF.md) | Human-readable Workstream D `10`-formation Anti 3 handoff (`48 -> 58 / 63`) & Cross-School Tứ Hóa contract brief | Pins `0b25e2728473...` |
| [`verify.mjs`](verify.mjs) | Deterministic `--check` verifier for LF endings, links, path hygiene, canonical `packageSha256`, canonical 7-outcome enum alignment, `4` WS-C gate receipts, `22` WS-D record receipts, `48+10+1+4=63` partition, live `DEF-W15-CAL-01` `convertB3 === COMPUTED` witness check, live `validateTreeV3Ext` AST audit, and PR `#933` zero-drift parity | Deterministic check |
| [`advancedWave16RightsAndFormations.test.mjs`](../../../../backend/test/advancedWave16RightsAndFormations.test.mjs) | Focused `node --test` regression suite | Focused test |

---

## 2. Verification Commands

```bash
node docs/engineering/release-preparation/advanced-wave16-rights-and-formations/verify.mjs --check
node --test backend/test/advancedWave16RightsAndFormations.test.mjs
```
