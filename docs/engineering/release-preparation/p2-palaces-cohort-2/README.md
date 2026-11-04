# Thất Sát × Thiên Di: two private source-bound engineering verifications

> Successor: [bounded canonical registration](../p2-canonical-registration-1/README.md) registers only :5, preserving its exact digest and keeping it WITHHELD. :2 remains unregistered. Original unregistered statements below describe the #370 preparation baseline, not a new release.

Baseline: `b29c71592cc858c9713dbe3ada713a3149781958`.
This adds two exact-digest editorial proposals and reproducible verification of existing P2 units, not new domain rules or public permission. No Mệnh record, frozen packet, reviewer, ledger or canonical release artifact is changed.

| Unit | Exact clause (J2:700) | Required same-palace cohost | Private engineering result |
| --- | --- | --- | --- |
| `P2:that_sat:thien_di:2` | 武曲同動中則吉 | Vũ Khúc | VERIFIED against existing execution contract |
| `P2:that_sat:thien_di:5` | 紫微同在外多遂誌 | Tử Vi | VERIFIED against existing execution contract |

Both retain favourable clauses **and** the source's adverse six-malefic tail, pair/entry attachment alternatives and B3-ADJ convention. Noncomputable alternatives remain listed; this verification does not settle them or authenticate a transcription. The Vũ Khúc J2:691 restlessness clause remains compatible / SHOWN_TOGETHER under P1 REL-R-02: polarity is not a contradiction oracle. No CONTESTED relationship is invented for these two units.

The eight literal cases in [witnesses.authored.json](witnesses.authored.json) cover each unit's APPLIES, DOES_NOT_APPLY, EXCLUDED and APPLIES_UNDER_CONVENTION outcomes. Inputs were found through engine search; expected predicates were independently compared to source clauses. They are **not independently authenticated golden charts**. Full host/opposite facts and literal expectations are checked against fresh engine casts. The uncertain 1967-07-20 case remains NOT_EVALUABLE. Source/profile-specific limitations and exact digests are in [verification.generated.json](verification.generated.json).

## Reproduce

```sh
node scripts/release/prepare-p2-palace-cohort.mjs --check --cohort=p2-palaces-cohort-2
node scripts/release/prepare-p2-palace-cohort.mjs --check-verification --cohort=p2-palaces-cohort-2
node scripts/release/prepare-p2-travel-cohort.test.mjs
node scripts/release/prepare-p2-palace-cohort.mjs --write-bundles --cohort=p2-palaces-cohort-2
```

Full proposed review bundles are local ignored files with mode 0600. Tracked data is a proposed editorial definition, not a registered report. Source authentication and rights remain UNRESOLVED. Both units remain unregistered / WITHHELD, with **zero release permission**. A genuine eligible registered reviewer must review canonical current-content bundles after bounded registration; proposal reviews cannot be transferred into approvals. Coordinate that separate change with Claude to avoid shared-registry edits.

## Coverage and continuation

Current canonical baseline is **23 RELEASED / 29 records**, six WITHHELD, **12 released cells /168**. The frozen v9 ledger records 27 authored-or-better cells; private-stage counts are historical snapshots, not inferred from current public counts. This cohort adds engineering evidence for **two units in one already COMPILED cell**, not a new authored or released cell. Newly RELEASED: **0**.

Existing Moon/Parents and Giant/Property preparation is reused unchanged in identity and digest. Its generated summary is refreshed from the stale 23-record registry count to 29; old private-stage counts are no longer presented as current. The bounded exporter accepts only the two named cohorts. No public executor or frontend architecture is changed.

Next independent candidates require their own exact source and peer review: Sun/Health, Cơ/Children, Đồng/Servants and Tử Vi/Spouse. This cohort does not establish their readiness or bypass brightness/Tứ Hóa decisions.

## Local validation and review

On the baseline above plus this proposed tree:

- `node backend/test/p2TravelCohortPreparation.test.mjs`: six PASS, exit 0 (30.375 s), covering preparation/provenance/witness/private-file/HTTP; also registered in the canonical backend runner.
- `node scripts/release/prepare-p2-palace-cohort.test.mjs`: 14 PASS, exit 0 (9.350 s); unchanged existing cohort digests checked.
- `node scripts/release/p2-palace-cohort-http.test.mjs`: four PASS, exit 0 (0.933 s); existing synthetic release transport and actual canonical denial preserved.
- Both cohort preparation `--check`, `--check-verification --cohort=p2-palaces-cohort-2`, `node backend/scripts/buildV3Release.mjs --check`, `node scripts/release/check-star-ledger.mjs`, `node scripts/research/freeze-research.mjs --check`, `node scripts/research/validate-research.mjs`, `node scripts/check-doc-links.mjs` and `git diff --check`: PASS, exit 0. Ledger uses the accepted main base; no nonauthoritative bypass.
- Independent source review found compatible source scope retained. Independent engineering/security review found two MEDIUM issues (existing-file regeneration and mislabelled J2 span); both fixed with mutation/regeneration regressions and follow-up review found no remaining HIGH/MEDIUM. A restricted child-process test initially hit EPERM; the permitted rerun passed without weakening the test.

These are local results, not hosted CI. Full backend/frontend and browser E2E were not run for this private preparation-only change. Docker/deployment and hosted Actions remain DEFERRED. No canonical positive publication fixture or actual review was created.
