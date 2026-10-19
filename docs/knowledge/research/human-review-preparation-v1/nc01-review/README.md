# NC-01 Source Review dossier (worker R8)

This directory follows [../CONTRACT.md](../CONTRACT.md). R8 ran no git command and made no network request, and it wrote only inside this directory. No status, score, gate, claim, profile, runtime file or frozen packet was edited.

## Scope

NC-01 (pack SR-C-02, "Tiểu hạn anchor and direction (全書)") is the second candidate of the proposed first Source Review batch. This dossier covers:

- the governing Qing evidence and the current structural interpretation (research and runtime, read-only);
- age-related conditions, alternative scope options and their effect on each gate;
- all unmet gates, the c7 decision-form spec and the c9 case-design requirements;
- rights, draft panel questions and the fields a final approval record would need.

## Files

| File | Content |
| --- | --- |
| [DOSSIER.json](DOSSIER.json) | Machine-readable dossier: identity, standard, recorded gates (copied unchanged from READINESS.json), evidence with locators and hashes, variants, structural interpretation, age analysis, scope options, c7/c9 specs, scenario properties, rights, dependencies, observations, panel questions, approval-record fields, states. |
| [DOSSIER.md](DOSSIER.md) | The reviewer-ready dossier. |
| `counts.mjs` | A read-only self-check; it writes nothing and exits non-zero on a problem. |

## Limits

- **Statuses:** recorded statuses are copied unchanged. No gate is MET, and nothing is pre-marked N_A for any scope option.
- **No invented content:** no panel decision, reviewer identity, signature, age, formula, example outcome or approved operand is invented.
- **Scenario properties:** every one is `AI_PROPOSAL_NOT_C9`. They are properties only, and none is a c9 case.
- **Text:** no T1/V1/H1 text appears. Qing text is cited by file and line in `source-reproducibility-v3/qing-excerpts/` and described, not quoted. Witness variants show only the differing characters.
- **Scope option S-C** is AI-identified, not a recorded option.
- **Depends on R9 (`human-review-protocol/`):** TPL-PANEL (being added), TPL-C7, TPL-C9 (being extended), TPL-REACH (IND-07), TPL-COI, TPL-OWNER, TPL-ADJ, and the append-only scoring-addendum procedure (PROCESS.md §7 P9, §9). R9 line numbers are not cited because R9 files are still changing.
- **Lead review fixes applied** (V2-02/03/04/08/09, V3-05/06/08):
  - HW3-C-08 (scoring rule and the meaning of "independent") is now an OWNER prerequisite.
  - HW3-C-10 is an OWNER question (with DOMAIN_REVIEWER input), linked to R6 TP-03.
  - No record sets a gate status; the approval record carries evidence references for a later scoring addendum.
  - Panel question ids are now PQ-NC01-xx, and owner questions OQ-NC01-xx.
  - Panel members are identified by pseudonymous reviewerIdentifier.
- **Rights:** there is no legal conclusion, and unknown rights stay UNKNOWN or RIGHTS_UNCERTAIN.

## What `counts.mjs` checks

- The c1–c10 recorded statuses and acts, the vector, the tally and the unmet list all equal READINESS.json NC-01. No gate is MET or N_A.
- Every scenario property carries `AI_PROPOSAL_NOT_C9`, and the researcher proposal count matches.
- States use only the contract vocabulary, and no forbidden state appears as a value.
- The governing-line hashes and the SR-WS2-173-179 range hash are recomputed from the committed excerpt and compared with EXCERPT_INDEX.json.
- No CJK run of 6 or more characters appears in DOSSIER.json, DOSSIER.md or README.md, and all three are LF with a trailing newline.
- It pins no hash of any input file.

## Evidence receipt

**Commands** (run with Git Bash from the repo root or the paths shown):

```
tr -d '\r' < <file> | sha256sum                                   # input/output hashes over LF content
sed -n 82,84p <excerpt> | head -c -1 | sha256sum                  # governing-line hash (v3 citedLinesSha256 convention)
sed -n 78,84p <excerpt> | head -c -1 | sha256sum                  # reproduces the SR-WS2-173-179 range hash ed499990…b17f
node docs/knowledge/research/human-review-preparation-v1/nc01-review/counts.mjs   # exit 0, problems []
```

Read-only inspection used grep, sed, cat and node one-liners over the inputs below.

**Inputs.** Paths are relative to `docs/knowledge/research/` unless they start with `backend/`, and each hash is a sha256 over the LF content.

| Input | sha256 |
| --- | --- |
| human-review-preparation-v1/CONTRACT.md | `fcb8a3ce7a53858ce2b6647f2001e6853adfa19c3b929c7f470710307756f333` |
| citation-readiness-v1/source-review-readiness/READINESS.json | `af49bfac9fb1eac3460672a6ba50c32315217b651c455e7b28d08942f422bc90` |
| citation-readiness-v1/source-review-readiness/READINESS.md | `296d4b47744c1e48ef7dfd288ee2fbcea8920a5a2f198420cd382bfcfd297865` (drift: C3's own receipt records `59f26acb…`; the Lead edited the file in PR #103 after C3 recorded it) |
| knowledge-first-batch-36/SOURCE_REVIEW_PREFLIGHT.md | `3b41774558a25c5a9091efeb6e9939433aa4711a675f9c8f629f88e1b54f27ca` |
| knowledge-first-batch-33/SOURCE_REVIEW_PREFLIGHT.md | `1e68d43741add1674f2561d5164e4720c1e8d32148111f02f02a50d44d4d7c2f` |
| knowledge-wave-2/SOURCE_REVIEW_READINESS.md | `a766d2711ecd10e81837b0ea6b4c3c98c0a74ac02f928b031ebbf3ca3c586e69` |
| knowledge-wave-3/temporal/SOURCE_REVIEW_CRITERIA_REASSESSMENT.md | `a17d4e13caa78ed63ae72f60160372f9bbb68e376f05491d79833ea50c54120f` |
| knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json | `da04f42a33acd51e5707452193b8f4430c3403f7e3eb712c8400ec3ab16b164f` |
| knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.md | `ba1851bf37b17fa38e4b84346ce26eb563d06f541d5745d6a9ad0197ab74d88c` |
| knowledge-wave-3/temporal/TEMPORAL_PROFILES.md | `62595d7b339f832b01452b8bda4acf0df2a12c841282dcbf7e6eae24d99fd7af` |
| knowledge-wave-3/temporal/TEMPORAL_MATRIX.md | `72e8afd3cddd1dbbe5160354ded198ae13c428d47266de241b9a94e124f4d632` |
| knowledge-wave-3/temporal/HUMAN_REVIEW_REQUESTS.md | `16d487191a49594bb9c9cecc6c84d2c457f47ce7ce9a2514f00df11045cef2a7` |
| knowledge-wave-3-1/source-review/SOURCE_REVIEW_DOSSIERS.json | `5fc0fd517bf3bbbca7739681965762b6fed579f0a9779efe3d0be0ff2cfe739b` |
| knowledge-wave-3-1/source-review/EXAMPLE_PROPOSALS.json | `3d3a2b31985d43bd92b171d39cd3c6058a30d66962ac53440fe27b421b225557` |
| source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json | `f9a2f776180bd9abf2b9acd6e15af31fcf12c22ef33c370151aad72c65a16443` |
| source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt | `e280c5e4089e833561182123adb2e20ed7dfb1c70f7069d5db40f58b47d87875` |
| source-reproducibility-v3/qing-excerpts/LICENSE_AND_ATTRIBUTION.md | `6456a01482f38b4d846476cd5da90b22899bd55c3981e8542358679bccfe0aff` |
| source-reproducibility-v3/source-review-update/CANDIDATE_REASSESSMENT.json | `b7e2c87cb6780ffb0106cf5270e2877b28a5750e0d9096473daa5c451d97181c` |
| source-reproducibility-v3/HUMAN_VERIFICATION_QUEUE.md | `71ae50394f57c41cbe774df2402b3d55b545f95e53ac56c486684e31d17df8c7` |
| citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json | `144efdc1809b83f8d12f2530f82c304a0916105afa4d6914bfdbb01b0b1b1a4b` |
| citation-readiness-v1/RIGHTS_DECISION_REGISTER.md | `42335bc98e8b87baba252edc9fdb2b0767ba53d46f63b780d7a5e2d06541bdeb` |
| citation-readiness-v1/HUMAN_DECISION_PACKET.md | `f7d1fc9edcf6e0f286231474fc0969d0705ad8554de4290fb9059cba31b80f7f` |
| human-review-preparation-v1/human-review-protocol/PROCESS.md (R9) | `c5652825ca459dec9a96825bbde9a92081feff597381b0b09709fa4f914e365d` |
| human-review-preparation-v1/human-review-protocol/PROTOCOL.json (R9) | `c5efe8e7f79b598d49b169fb2283e58853573837e27bb83835b5c53fb2484fcd` |
| human-review-preparation-v1/human-review-protocol/templates/c7-panel-decision.template.json (R9) | `8118803e607e30e27e96943cb3342d84799521f88cdbade7959da9e608f4b3ed` |
| human-review-preparation-v1/human-review-protocol/templates/c9-case-design.template.json (R9) | `017c86f242a15ecc095ba651d5cc23f1fd23561c847f52bdc36a651c49f9b899` |
| backend/src/time/timeEngine.js (read-only) | `7ca8e2e705c0d44f8d07c095043736fd1fedf8cb4ffc595ff9a9c65a137e0d3c` |
| backend/src/time/modernMinor.js (read-only) | `b02aecf753c0df8ce8653d9def38f7a0fede3b2fd490811c210e65d032394d85` |
| backend/src/knowledge/modernMinorBinding.js (read-only) | `e3509065270dfd2f17e3c37e9929109a3862cdf87050a7616459e344a806d58d` |

Other files were consulted by line only and not relied on for hashes: `source-reproducibility-v1/README.md:53` (SC-06), `source-reproducibility-v3/source-review-update/README.md:32` (EC-07) and `fortune/ziwei-quanshu-juan2-limits.txt` (header lines only).

**Outputs:**

| File | sha256 |
| --- | --- |
| DOSSIER.json | `1b73e4cfd8af1d9b6fcfa281aa3be43b598dc6c2015b690faf2928761d8cf8d8` |
| DOSSIER.md | `b8da28dea57c884d4cf80f1727f6d46b6238173b69bc00a86b5b1c40d852b688` |
| counts.mjs | `6d44bd4c8b56e7dd796c908b56ae00f4ebe2a0d3b75659c23a6629d7c82bb6f3` |

README.md is not hashed because it contains this table. `counts.mjs` result: exit 0, `problems: []`, 9 scenario properties, gates `P P P P N N N P N N`.
