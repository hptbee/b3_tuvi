# Catalog 1.2.1 — scoped editorial correction review

Date: 2026-11-21. This is an AI editorial review, not expert verification, scientific validation, book-edition authentication, or rights clearance.

The changes correct the Birthday 11 reading for day 29, remove the claim that Personal Day always differs on the next day, use the selected date in cycle copy, explain Pinnacle 3 reduction, and remove two assumptions about a slower or narrower fourth pinnacle. The profile and calculation formulas remain 1.2.0. The remaining catalog retains the review history recorded in `CONTENT_1_1_REVIEW.md` and `CONTENT_1_2_REVIEW.md`; the following reviews cover the changed passages and their calculation context, not a fresh independent review of all 154 readings.

- `/root/independent_content`: independently checked the changed passages and calculation context; no blocking issue reported.
- `/root/editorial_review2`: independently checked the changed passages and calculation context; no blocking issue reported.

The reviewed catalog bytes have SHA-256 `3a5cfb4fe2d1f3d653aa95732e3fd5d6e9fe6067ff921e4d939594c2035c45ad`; the reviewed stage copy has SHA-256 `c9b8ba747f1f3daae9a587d3b54bd5495258da06931d82b1201d6d245b2e9fa2`. The catalog records evidence ID `editorial-content-1.2.1-2026-11-21`. This is a recorded review reference; the existing runtime content gate does not verify these hashes.

Local validation: `node --test backend/test/numerologyContent.test.mjs backend/test/numerologyCore.test.mjs backend/test/numerologyApi.test.mjs` passed. Regression cases cover both days 11 and 29 and the repeating 2024 leap-day boundary. Existing public eligibility, source limitations and withholding for Master 33, Challenge 0 and advanced-indicator interpretations remain unchanged. The single-inspector [154-reading disposition](CONTENT_1_2_DISPOSITION_2026_11_21.md) records remaining limitations and unreachable catalog identities.
