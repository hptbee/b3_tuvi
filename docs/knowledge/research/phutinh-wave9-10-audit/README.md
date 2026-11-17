# Phu Tinh Wave 9-10 Tan Bien Audit (`phutinh-wave9-10-audit`)

Independent span, attribution, and domain-scope audit of all **126** `thai-thu-lang-tan-bien` supporting-star research records committed in Wave 9 (`63`) and Wave 10 (`63`).

- **Authority / Policy:** `OD-SRC-TB-01` strictly enforced (`audit-matrix.json` and all committed files are printable ASCII only; no PDF bytes or Vietnamese prose are stored in Git).
- **Verified PDF Edition:** `tan-bien-retypeset-277-cover-1956`, `277` pages, SHA-256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`.

## Summary (`126` records across `74` distinct sections)

| Audit Category | Count | Action |
| --- | ---: | --- |
| `VERIFIED_INDIVIDUAL` | 10 | Keep (`6.2.1` single-star `phuc_duc` bullets; `exactSingleSpanBodySha256` also recorded) |
| `VERIFIED_GROUP` | 76 | Keep as `GROUP` / `BLOCKED_WITH_EVIDENCE` |
| `VERIFIED_CONDITIONAL` | 38 | Keep as conditional `GROUP` / `BLOCKED_WITH_EVIDENCE` (explicit brightness, co-star, gender, or branch conditions) |
| `REQUIRES_HUMAN_ADJUDICATION` | 2 | **Retract from `SOURCE_RESEARCHED` via Wave 11 census amendment** (`hoa_cai:no_boc`, `hong_loan:no_boc` on p.173 duplicate `9.2.14`) |
| `INSUFFICIENT_EVIDENCE` | 0 | - |
| `MISATTRIBUTED` | 0 | - |

## Verification Commands

- Offline CI check (ASCII + 126-record coverage + hash alignment with Wave 9/10):
  `node docs/knowledge/research/phutinh-wave9-10-audit/validate.mjs`
- Local private-PDF check (requires local hash-verified `Tu-vi-dau-so.pdf` + `pypdf`):
  `python docs/knowledge/research/phutinh-wave9-10-audit/verify-from-pdf.py --pdf <path-to-Tu-vi-dau-so.pdf>`
