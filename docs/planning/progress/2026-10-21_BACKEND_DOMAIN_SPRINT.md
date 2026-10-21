# Progress report: Provisional profile validation, domain expansion, backend hardening and the API contract (2026-10-21)

**Base:** `main` at `760c76b` (#152–#154 merged). This work is in Draft PR #156 from `claude/backend-domain-sprint`, and is not on `main` until merged. Codex owns the frontend; this sprint changed no frontend file.

Nothing here is a human, expert or owner approval, a legal clearance or a publication. All 14 claims stay withheld, and `RECORD_GRANTS`, Tứ Hóa and the calendar are unchanged. Default eligibility is unchanged (applicability sha f6ba17c8…, 647 charts / 770 hits).

## Before → after

| Measure | Before | After |
| --- | --- | --- |
| Provisional profile independently audited | Codex audit (#152) | Plus a literal oracle over raw chart boxes: 0 mismatches on 1,152 charts; false-positive/false-negative risk under every recorded alternative; 53 witnesses; no bug found |
| Source-backed candidates prepared beyond the 14 claims | 0 safe | At least 8 SAFE_TO_PREPARE (Tài Bạch, Điền Trạch), **none added**. They would add at most +107 charts hypothetically, or +74 under the DE-P2-09 Lộc Tồn flank reading ([ERRATA](../../knowledge/research/domain-expansion-v1/ERRATA.md) L3). About 266 unkeyed co-host clauses were not scanned, so 8 is a lower bound (L4). Phụ Mẫu, Tử Tức, Tật Ách: still none. |
| Internal temporal structure | Modern Đại hạn/Tiểu hạn placements; derived tuổi mụ | Plus an opt-in lưu niên Thái Tuế palace pointer (Ming/Qing sourced; independent Tết-table oracle). The rule rests on one worked example plus the 12 year-branch headings, not on a stated general formula. |
| Non-API 404 | HTML that echoed the path (a todo) | Terminal JSON 404 with no echo |
| Backend security headers | None (nginx only) | nosniff, no-referrer, DENY, CSP `default-src 'none'`, CORP same-site, no-store |
| Repository paths in the public `/analyze` response | Present (`time.research`) | Removed; a value scan in the contract test guards it |
| Public API contract | Spread across documents | `PUBLIC_API_CONTRACT_V1.md`, a frontend handoff and 23 contract tests that pin status, code and key shape (not message text); G7/P5 resolved |

## Domains

| Domain | Status |
| --- | --- |
| Chart calculation | Unchanged |
| Formation matching | Unchanged (structural public DTO is in the contract) |
| Internal interpretation | Default unchanged; the provisional profile is audited |
| Semantic correctness | 8 new candidates prepared; nothing activated; the missing palaces stay blocked by policy and evidence |
| Source validation | No profile approved; Source Review 0/19 |
| Time analysis | One new internal structural capability (Thái Tuế pointer). Classical Đại hạn, Tiểu hạn, Nguyệt hạn, lưu Tứ Hóa and lưu Lộc remain blocked, each re-read against the sources. |
| AI narration | Unchanged (gated) |
| Public release and safety | Hardened (404, headers, parser scope, locator removal, non-activation tests); no interpretation released |

## Integration notes for Codex (frontend)

See [FRONTEND_API_HANDOFF.md](../../engineering/FRONTEND_API_HANDOFF.md):
- the contract and its field mapping;
- G3: a 429 response shows `[object Object]` in `App.jsx`;
- G3 applies to both the backend 429 and the nginx 429;
- E2E: the 4 failures that were on `main` at `760c76b` were fixed by #155. This branch merged with `ce214d8` passes 60/60.

## Remaining policy and source blockers

- **Owner decisions:** OD-CHART, the 26 open decisions, and the internal wording proposals.
- **The 8 SAFE candidates:** each needs its own source-review packet before becoming a claim, and adding it would change the default cohort.
- **Missing palaces:** blocked by the harm, fertility and medical policy.
- **Classical time formulas:** the sources give no general rule.
- **Approvals and grants:** Source Review c7/c9, rights, `owner_released`.

## Next backend priorities

1. Claim packets with dual review for the 8 SAFE candidates, as a separate cohort-changing PR that needs authorization.
2. Errata-driven readings on domain expansion: DE-P2-07, DE-P2-09 (the flank reading), and a scan of the roughly 266 unkeyed co-host clauses.
3. Deploy: `proxy_hide_header` for duplicate headers once deployment is authorised.
4. Contract proposals P1–P8 that need a backend change (G1, G4–G6, G8), coordinated with Codex.
