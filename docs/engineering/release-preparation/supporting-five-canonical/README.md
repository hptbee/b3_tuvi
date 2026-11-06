# Hình, Diêu and Hỷ — bounded canonical intake

Baseline main: `5c30b488e7f69c32c064ad45d3080801ae21603a` (23 supporting records, zero released). This additive branch registers three individually sourced cores from the unchanged [five-star private proposals](../supporting-five-knowledge/README.md). Đào Hoa/Hồng Loan remain source-limited and unregistered. PR #398 merged while this work was being validated. Its exact Đường Phù/Hoa Cái registration is preserved from main; this branch adds neither new claims nor revisions to those records.

| Record | Meaning evidence | Canonical checks | Editorial / publication |
| --- | --- | --- | --- |
| `thien_hinh` | Pinned Qing Hình Q&A and verse | Integrity and regression pass | REVIEW_NOT_PERFORMED / WITHHELD |
| `thien_dieu` | Pinned Qing Yao Q&A and verse; profile-bound Riêu correspondence | Integrity and regression pass | REVIEW_NOT_PERFORMED / WITHHELD |
| `thien_hy` | Retained individual first favourable Tân Biên bullet | Integrity and regression pass | REVIEW_NOT_PERFORMED / WITHHELD |

The [successor definitions](candidates.authored.json) reuse the exact original identity, classification, attributes, themes, conditions, disputed readings, exclusions and meaning locators. They remove the obsolete unregistered-stage gap and update the editorial version to `supporting-five-canonical.1`. Two disclaimer-only revisions avoid reader-addressed health/longevity wording detected by the existing regression guard. Hình's monk/Daoist exception and severe cô hình/yểu/bần/family clauses, Diêu's adverse conduct/longevity clauses and qualified favourable branches are preserved. The original private drafts, hashes and historical handoff remain unchanged. No global detector or exemption changed.

`T1-OBS` remains explicitly **OBSERVATION_ONLY**, confined to unresolved source comparisons; it supplies no meaning theme or condition. Modern dictionaries establish profile-specific names, not an independent classical meaning witness. Qing source-family labels identify one transcription family; they do not authenticate its historical text. The Tân Biên capture verifies retained bytes, not a fresh PDF/image verification. Source authentication and rights remain UNRESOLVED. No unsupported adverse Hỷ claim is added.

The bounded composer is extracted from the existing D registration and reused with explicit pinned descriptors. It accepts no dynamic research lookup. Tests pin all 23 preceding full records, check the unchanged D derivation and reject altered cohort/source bytes and duplicate identities. Existing reviewer history and all old ledger entries are preserved; new entries contain zero decisions.

## Review handoff

[Current-content intake](intake.json) records canonical identities, exact digests, source revisions, editorial versions and bundle hashes. It is engineering preparation, not a registered editorial report. Generate the private bundles with:

```sh
node scripts/release/prepare-ai-review.mjs --library supporting --star thien_hinh
node scripts/release/prepare-ai-review.mjs --library supporting --star thien_dieu
node scripts/release/prepare-ai-review.mjs --library supporting --star thien_hy
```

Outputs stay in ignored `.b3/ai-review/supporting/`; do not commit full private bundles. An eligible registered reviewer must inspect the exact current bundle and record authentic provenance and a digest-bound verdict. No eligible reviewer was executed in this session. Future changes to provisional review-stage wording also require a fresh digest and review. Registration does not clear rights, resolve source variants, execute conditions or grant publication.

## Verification

Focused registration/source tests: 34/34 passed, exit 0, 12.431 s. Initial broader regression run: 65/67 passed; both failures were expected-string-count assertions (689 versus 741 after adding three records), not guard failures. The counts were updated while preserving every string-level assertion; the policy suite was rerun separately. Actual HTTP → strict client → existing React disclosure plus adapter/component regressions: 146/146 passed, exit 0, 5.86 s. After rebasing onto merged #398, HTTP/React tests passed 150/150 (7.45 s). The rebase revealed one missing fixture dependency list entry, fixed after independent review. The old C test also expected 20 records on independently tested main (which actually has 23); only its count and stand-alone prefix assertion were reconciled. The exact final command results and tested commit are recorded in the PR.

Independent source/domain review found no remaining HIGH/MEDIUM; it verified retained adverse and conditional clauses and the observation boundary. Independent engineering/security review verified all previous records, ledger/artifact entries, pins and no-publication behavior and found no confirmed findings. Neither review is a registered editorial approval.

All 26 branch supporting records remain WITHHELD. Main retains 23 until merge. Main-star, contextual and V3 decisions are unchanged. Docker, deployment, hosted CI and browser E2E were not run.
