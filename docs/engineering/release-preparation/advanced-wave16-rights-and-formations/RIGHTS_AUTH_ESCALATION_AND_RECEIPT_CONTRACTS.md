# Wave 16 Workstream C — Source Authentication & Rights External-Receipt Contracts & Human/Legal Escalation

> **Governance Lock (`INERT` / `WITHHELD` — Zero Legal Clearances or Historical Authentications Claimed):**
> - Machine-verified backing artifact: [`rights-and-auth-external-receipt-contracts.v1.json`](rights-and-auth-external-receipt-contracts.v1.json) (`packageSha256 = 739a9effa2cf41a9658eb4fafa39675ceb9a0ccd368bb26842d1cc818873c6e5`).
> - Extends merged PR `#929` ([`source-rights-decision-closure.v1.json`](../supporting-wave15-rights-and-blockers/source-rights-decision-closure.v1.json), `packageSha256 = 3c49bb062789d67cd80f90ce8a46053a6f3f725a04ea4e42b37097cea052980a`) on baseline `3455a3672e571b9e18ffac226bb292e1a1b15724`.
> - Zero documentary drift across PRs `#925–#934`: `0/24` primary anchors changed (`sources.json` `15749672...`, `source-identity.json` `f5e64b48...`, `RIGHTS_MATRIX.json` `144efdc1...`, `v3-release.v1.json` `ffb83a08...`, `ai-release-ledger.json` `ccc9b58f...` `248/248` `UNRESOLVED`).

---

## 1. Gate-Level Authority-Compatible Evidence Records (`4` Gates, Canonical 7-Outcome Schema)

| Gate ID | Evidence Outcome | Affected Scope | Required External Receipt Schema | `proofReceiptSha256` |
| :--- | :--- | :--- | :--- | :--- |
| **`GATE-RIGHTS-IZTRO-01`** | `NEEDS_RIGHTS_CLEARANCE` | `226` released V3 J2 units + `131` unreleased supporting J2 cells + `1` HW-06:1 unit | `iztro-legal-or-upstream-receipt.v1` | `d3b8659c209f...` |
| **`GATE-RIGHTS-WIKISOURCE-02`** | `NEEDS_RIGHTS_CLEARANCE` | `30` `WS_CONTRIB_GATE_02` cells (`4` Batch K1 + `26` downstream) + `10` mixed-edition cross-refs | `wikisource-rights-and-attribution-receipt.v1` | `1427c6aae1b5...` |
| **`GATE-PLATE-NAJ-03`** | `NEEDS_SOURCE_AUTHENTICATION` | `37` plate-gated supporting cells (`38` units / `22` unique NAJ loci, `0/22` `expertVerified`) + `1` released V3 AI-check + `6` adjacent Chính Tinh plates | `naj-paleographer-signoff-receipt.v1` | `bab49788a770...` |
| **`GATE-HIST-AUTH-04`** | `NEEDS_SOURCE_AUTHENTICATION` | `248` registered V3 (`237` released + `11` withheld) + `208` unreleased supporting cells (`AUTH-PREREQ-01..05`) | `historical-source-authentication-receipt.v1` | `f34ae0d53e5e...` |

---

## 2. Fail-Closed External-Approval Receipt Schemas (`15` Global Anti-Spoofing Rejection Codes)

Modeled on `authority.js` / `authorityV2.js` (`additionalProperties: false`, `OWNER_INSTRUCTION_URL` permalink regex, `SHA256`, `COMMIT40`, `ISO_UTC`, rejecting self-attested AI claims, unpinned URLs, IA re-upload substitution, frozen-file mutation, rights upgrade without counsel, authentication upgrade without all 5 `AUTH-PREREQ-01..05`, and Luo Hongxian `1550` pseudepigraphy claims):

1. **`iztro-legal-or-upstream-receipt.v1`:** Three mutually exclusive paths — (a) upstream `@SylarLong` clarification permalink + response SHA-256, (b) licensed counsel memo digest, or (c) Owner risk-acceptance `#issuecomment-N` keeping `rightsStatus: "UNRESOLVED"` + dual-notice addendum SHA-256.
2. **`wikisource-rights-and-attribution-receipt.v1`:** Owner `#issuecomment-N` permalink + updated `LICENSE_AND_ATTRIBUTION.md` & `NOTICE.md` LF SHA-256s + reconciled `sources.json:21` SHA-256 while proving modern Vietnamese works (`V1/T1/H1` lines `38/55/80`) retain `"Không chép nguyên văn."` + `WS-LEG-01..05` dispositions.
3. **`naj-paleographer-signoff-receipt.v1`:** Named human paleographer credentials + COI disclosure SHA-256 + mandatory `「国立公文書館所蔵」` credit + Owner addendum permalink leaving frozen `source-identity.json` (`f5e64b48...`) untouched + per-locus direct NAJ-IIIF frame binary SHA-256s (`v2_f0025.jpg`, `v2_f0006.jpg`, etc.) + signed LF transcription diffs.
4. **`historical-source-authentication-receipt.v1`:** All `5` `AUTH-PREREQ-01..05` proofs (physical shelfmark & anti-double-counting, bibliographic dating, Chen Chao-Yin 2021 Luo Hongxian 1550 pseudepigraphy disclosure pinned to `6d80e32c...`/`17d0089c...`, ≥2 independent physical witness collation, and human panel + Owner signatures).

---

## 3. Explicit Human / Legal Escalation Dossiers

| Escalation ID | Recipient Role(s) | Exact Open Decision | Blocked Downstream Yield |
| :--- | :--- | :--- | :--- |
| **`ESC-LEGAL-IZTRO-01`** | Owner / Legal Counsel / `@SylarLong` | Resolve root MIT vs `ancientBook-2.html` `"© 2025 iztro.com All rights reserved."` or document Owner risk acceptance | `24` Tier-1 `33->57` + `131` unreleased J2 + `226` released regularized |
| **`ESC-LEGAL-WS-02`** | Owner / Legal Counsel | Rule on CC BY-SA 3.0/4.0 + GFDL share-alike boundary (`WS-LEG-01..05`), attribution placement, & `sources.json:21` reconciliation | `4` Batch K1 `57->61` + `26` downstream WS + `10` mixed-edition cross-refs |
| **`ESC-PALEO-NAJ-03`** | Human Paleographer / Owner | Inspect `22` NAJ `子060-0001` loci (`4` pre-pinned plates + `18` direct NAJ-IIIF captures) & adopt `source-identity.json:30` addendum | `2` Stage-4 HW-02/06 `61->63` (`3` units) + `35` P4 W1 = `37` cells (`38` units) |
| **`ESC-HIST-AUTH-04`** | Bibliographic Scholar / Human Panel / Owner | Execute `AUTH-PREREQ-01..05` on physical archival exemplars (note: `OD-REL-04` permits publication with `PROVENANCE_NOTE_VI` while `UNRESOLVED`) | `248` registered V3 + `208` unreleased supporting cells |
