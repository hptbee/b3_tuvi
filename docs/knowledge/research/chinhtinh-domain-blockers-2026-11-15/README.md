# Chính tinh domain-blocker inventory (2026-11-15)

Research and planning only. This packet adopts, releases, authorises and decides nothing.

- `build-inventory.mjs` recomputes the 30 cells that the coverage matrix of `643020a5` labelled BLOCKED_D3 (7), BLOCKED_H5 (2) and BLOCKED_OTHER_DOMAIN (21) against the decisions active on main (pinned AUTHORITY_V2 records and the v1 D-8 / D-8a records). It writes `inventory.generated.json`.
- The per-cell residual table is an AI author's static reading of J2 against the adopted decision scopes. It is not an evaluator result: no unit was compiled or evaluated.
- `validate-inventory.mjs` checks that the committed output equals a fresh `build-inventory.mjs --check`. `validate-inventory.test.mjs` runs the same check under `node --test`.
- Decision package: `docs/planning/OD_DOMAIN_BLOCKERS_UNBLOCK_PACKAGE_2026-11-15.md` (draft, not adopted).

Independent review (2026-11-15): the "active on main" claim for D-3 `MDC-D3/1#L-10` and P2-SETS matches `adoptionPins.v2.json` and the runtime base `8bb26890`. D3-HUA-AGREE (S3) and the disputed 庚 / 辛 / 壬 cells stay open, so "D-3 is decided" applies to L-10 only.
