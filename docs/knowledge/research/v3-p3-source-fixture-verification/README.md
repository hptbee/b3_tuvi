# P3 source hardening and independently justified natal fixtures

Successor research from main `06434caba0ebca166620635246b5458e6549b833`, after merged #215 and #216. P1–P5 and the P2-unblocking packet remain frozen. Codex hptbee owns this research; Codex phuontun owns P3 runtime and P4 integration. This PR changes only the new packet and append-only research registrations.

No backend/frontend code, evaluator, chart formula, release ledger, shared roadmap or public artifact changes. `method: NONE`, publication WITHHELD, execution authorization NONE. All owner decisions remain open. Source authentication, rights and human/expert approval are not claimed. Passing structural checks is not an interpretation, scientific validation or release grant.

## Evidence gained

- Reacquired the registered Tân Biên digital working PDF, exact SHA-256 `941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458`. Text and rendered pages11,229,230,233 confirm the Khôi/Việt table, §19.2.5 definition across229–230 and §19.5 qualifications. This verifies the working digital edition, not a historical1956 original.
- Retrieved the accessible modern article [天乙拱命格](https://www.108s.tw/article/info/262). Its named both-star/tam-phương-tứ-chính definition is now captured with exact short quotations and surrounding-context description. Its academic/status discussion and Không/Kiếp qualification are modern commentary, not authenticated classical claims. The old catalog/classical blocker remains unchanged.
- Rechecked all eight P3 source-scoped specifications, original trees, exclusions, node source maps and expectations through pinned references. Added one explicitly separate modern source variant for review, not a replacement or alias grant.
- Constructed six actual Gregorian natal inputs with source-rule derivations and a separate versioned implementation comparison. Six Mệnh/Thân pairs, six Cục values and84 main-star positions agree with `iztro@2.6.3`; the independent reviewer also checked the arithmetic by hand.
- Derived eleven supporting-star positions for each fixture under an explicit source table. These are rule-derived facts; they are not all claimed cross-implementation compared. Ref001's25 covered star placements agree with the inherited ENGINE_CAST snapshot, which is comparison evidence only.

## Coverage and limits

| Item | State | Exact boundary |
|---|---|---|
| F-01 | PARTIAL_BLOCKED_FULL_COVERAGE | Covered calendar/core/major placements and11 source-derived supporting stars; Hỏa/Linh, Thiên Mã, Tứ Hóa, Tuần/Triệt, period labels and grade profiles remain unverified here. No full F-01 pass. |
| F-02 | COVERED_FOR_MENH_THAN_FACTS | 1993-03-10 Sửu has Mệnh Dần and Thân Thìn; Ref001 Ngọ has both Dậu. No Thân interpretation is invented. |
| F-03 | COVERED_FOR_SOURCE_BOUND_LOOKUP_DISCRIMINATION | The Sửu fixture has year Dậu → Văn Khúc versus Mệnh Dần → Lộc Tồn. Ref001 Dậu/Dậu cannot discriminate. No school is selected. |
| P3 positive/negative geometry | COVERED_FOR_SELECTED_SOURCE_GEOMETRIES | Real inputs for Phủ/Tướng facing Tài–Quan, Khôi/Việt giáp, host/opposition and broad modern zone, with actual natal negatives. Undefined modifiers do not become applicable. |
| Canh profile contrast | SOURCE_TABLE_CONTRAST_COVERED | 1990-02-01 Sửu is a host/opposition positive under captured modern Sửu/Mùi and negative under newly checked T1 Ngọ/Dần. Neither table is activated. |
| Interpretation execution | NOT_AUTHORIZED | D-2 open; brightness, chiếu/拱, 吉多, 身命無敗, 吉化 and exclusions retain their source-specific holds. |

The source-rule derivation is intentionally limited to regular lunar months and days divisible by Cục. Other Ziwei-day rules and leap-month handling are BLOCKED, not guessed. It is a small research derivation, not a general chart engine or a V3 evaluator.

Calendar evidence reuses the pinned read-only UTC+7 astronomy oracle in `backend/test/fixtures`, whose expected values do not come from the chart engine. Some DE441 observations also informed production calendar corrections, so complete observational independence is not claimed. A separate `lunar-javascript@1.7.7` Chinese-calendar comparator agrees on the five selected dates; this is not universal UTC+7 authority. `iztro` uses6tail `lunar-typescript`, related to `lunar-javascript`, so those calendars are **not counted as two independent families**. The external chart code is separate from B3; shared traditional algorithms and same-family texts are not independent historical corroboration.

The additional KV-GONG-CONTRAST input (1991-02-18 Thân hour) has Khôi at Mệnh Ngọ and Việt at Dần tam hợp, so broad 拱 geometry is positive while opposition-only is negative. This discriminates the alternatives without selecting either.

## Read the packet

[READINESS_MATRIX.md](READINESS_MATRIX.md) and [verification.json](verification.json) separate source-definition completeness, structural predicate readiness, interpretation predicates, Ref001 geometry and owner dependencies. [FINDINGS.md](FINDINGS.md) records newly verified source details and impossible alternatives. [FIXTURE_EVIDENCE.md](FIXTURE_EVIDENCE.md) explains each natal input, arithmetic, evidence class, negative control and missing coverage. [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) maps concrete integration work without activating rules. [REVIEW.md](REVIEW.md) records independent findings and rechecks.

[research.authored.json](research.authored.json) contains18 exact source spans/context hashes and readiness/decision deltas. [fixtures.authored.json](fixtures.authored.json) retains inputs, source-rule traces, captured versioned comparison outputs and limits. [evidence/acquisition.json](evidence/acquisition.json) records live PDF/HTML hashes and external package methodology; short new quotations and a dependency lock are retained under `evidence/`. Full external PDF/HTML and node_modules are deliberately not committed. Existing P1–P5 corpora remain hash-pinned references.

## Reproduce offline

```sh
node docs/knowledge/research/v3-p3-source-fixture-verification/build.mjs
node docs/knowledge/research/v3-p3-source-fixture-verification/build.mjs --check
node docs/knowledge/research/v3-p3-source-fixture-verification/validate.mjs
node --test docs/knowledge/research/v3-p3-source-fixture-verification/validate.test.mjs
node docs/knowledge/research/v3-p3-source-fixture-verification/build.mjs --expanded > /tmp/p3-verification-expanded.json
```

Offline validation rechecks source spans/context, the pinned astronomy receipts, independent captured positions, literal hand-derived traces and impossible-geometry guards. It does not pretend to rerun unavailable external packages. [replay-external.mjs](replay-external.mjs) separately verifies exact acquired artifacts, installed package versions/code hashes and all captured observations. Missing inputs fail explicitly as BLOCKED.

For a fresh external replay, download the two URLs and versions recorded in acquisition.json into a temporary directory; install iztro using [the exact lock](evidence/iztro-package-lock.json) and no scripts, and unpack lunar-javascript1.7.7. Then:

```sh
node docs/knowledge/research/v3-p3-source-fixture-verification/replay-external.mjs --pdf /tmp/p3-tan-bien.pdf --html /tmp/p3-108s-262.html --iztro /tmp/p3-iztro/node_modules/iztro --lunar /tmp/p3-calendar-check/package
```

The author and independent reviewer executed that replay on the recorded artifacts. Offline CI validates the receipt, not live availability. Replay against the baseline checkout when read-only engineering/audit inputs later change. Follow the [canonical append-only freeze procedure](../../../../scripts/research/README.md); no existing hash or frozen packet is rewritten.
