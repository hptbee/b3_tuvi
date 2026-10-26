# F-01 independent natal-calculation audit

Successor to merged #217, from main `a32a92163da378777d29fb0739680157597f8593`. Codex hptbee owns the evidence packet; Codex phuontun owns chart/V3 implementation. Only this directory and append-only freeze registrations change. No backend/frontend, prior packet, roadmap, release or publication changes. Method NONE, publication WITHHELD, execution authorization NONE; D-1/D-3 remain OPEN. No historical authentication, rights clearance, expert approval or scientific validation is claimed.

This audit reuses #217's six inputs,84 main-star positions and11 supporting-star rules through pinned references. It adds four non-personal input records: a Nhâm/Thân year, adjacent dates across the1994 lunar-year boundary and a female counterpart. These are actual reachable Gregorian inputs constructed for testing, not birth records of identified people. The female input shares date/hour with an inherited male input:10 distinct complete inputs,8 unique dates.

New Ref001 coverage is Hỏa/Linh, Thiên Mã and four transformed-carrier placements:7 additional star instances under explicit source profiles. The inventory accounts for all97 engine star instances:25 inherited positions,7 newly source-audited,65 still UNVERIFIED. F-01 remains **PARTIAL_NOT_COMPLETE**.112 major-star grade instances and96 Đại hạn labels are compared; comparison counts include repeated stars under different inputs, not112 new star identities or approved brightness operands.

The845 comparison rows contain646 MATCH,0 MISMATCH,137 SCHOOL_VARIANT,17 SOURCE_AMBIGUOUS and45 NOT_VERIFIED. No valid fixture currently produces INPUT_NOT_EVALUABLE; malformed inputs are tested separately. Rows repeat facts across source profiles. These numbers are not a completion percentage. No calculation defect is proved by the observed school disagreements. Tiểu hạn has source/external evidence but is not emitted by the audited chart API; unverified boundary cores remain blocked.

Read [COVERAGE_MATRIX.md](COVERAGE_MATRIX.md), [SOURCE_RULES.md](SOURCE_RULES.md), [FIXTURE_EVIDENCE.md](FIXTURE_EVIDENCE.md), [ENGINE_COMPARISON.md](ENGINE_COMPARISON.md), [DECISION_IMPACTS.md](DECISION_IMPACTS.md), [ENGINEERING_HANDOFF.md](ENGINEERING_HANDOFF.md) and [REVIEW.md](REVIEW.md). [audit.json](audit.json) contains compact rows with named columns, independent traces, hashes, source/record references, comparison counts and the exhaustive Ref001 inventory. Authored rules, sources and fixture input files contain no engine-derived expected placements. ENGINE_CAST and CROSS_IMPLEMENTATION observations live separately under `evidence/`.

## Reproduce

From the repository root, Node only, offline:

```sh
node docs/knowledge/research/v3-f01-independent-placement-audit/build.mjs --check
node docs/knowledge/research/v3-f01-independent-placement-audit/validate.mjs
node --test docs/knowledge/research/v3-f01-independent-placement-audit/validate.test.mjs
node docs/knowledge/research/v3-f01-independent-placement-audit/observe-engine.mjs
```

The last command executes the actual chart engine read-only as an observed comparison. The builder never imports backend runtime code; independent expectations use source rules, pinned #217 facts and the read-only astronomy fixture. No database, server, network, persistence or birth-data logs are needed. Run against the pinned baseline if later runtime changes invalidate pins. Do not refresh independent expectations to match a changed engine.

External replay is separate and fails BLOCKED when inputs are missing. Use the same pinned PDF and iztro/lunar-javascript installations as #217; its exact acquisition receipt and dependency lock are reused. New package-tree fingerprints and observations are retained here. Full PDF, npm packages and article corpora are not committed.

```sh
node docs/knowledge/research/v3-f01-independent-placement-audit/verify-pdf.mjs /tmp/p3-tan-bien.pdf
node docs/knowledge/research/v3-f01-independent-placement-audit/compare-external.mjs --iztro /tmp/p3-iztro/node_modules/iztro --lunar /tmp/p3-calendar-check/package
```

Offline CI verifies captured comparison receipts and derivations; it does not pretend to install or execute missing external software. Both external commands were actually run during authoring and independent review. Follow the [append-only freeze procedure](../../../../scripts/research/README.md); no inherited hash changes.
