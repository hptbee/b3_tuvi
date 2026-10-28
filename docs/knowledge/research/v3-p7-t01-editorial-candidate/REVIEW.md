# Review and verification evidence

Review target: the first P7-T01 editorial candidate packet at fetched-main baseline `cfa89f81744ed61d996e18bd614cb58d85dc9994`. This record reports actual research review and local verification. It is not a registered publication review, canonical adoption, source authentication, human/expert validation or owner D-7 decision. D-7 remains OPEN; execution NONE, interpretation null, method NONE and publication WITHHELD.

## Independent research review

The separate read-only session `/root/x_independent_review` was configured as **gpt-6.1-sol, medium**. It authored none of the reviewed packet. This is the orchestration configuration and session independence available in this run, not an external API identity attestation or registered reviewer approval.

The reviewer inspected all 14 packet files then present (seven documents and seven data/code files), the actual retained sources and the current public DTO implementation. It verified the four source records' retained text, file pins and LF span hashes against actual inputs. The reviewer then completed a separate final inspection at initial packet commit `1b4b0f0`, including this REVIEW.md, README reproduction commands, the explicit source-AST/private-origin mapping and the current validator. The final manifest/provenance check found 1,160 prior entries unchanged, 15 matching new-file hashes and 1,175 total manifest entries; the baseline diff contained 16 changed paths and passed whitespace checking. No HIGH or MEDIUM findings remained, and X-R01 remained CLOSED. These final checks extend the earlier 14-file inspection; they do not recast it as registered publication review.

| Finding | Observed problem | Fix and independent verification |
| --- | --- | --- |
| MEDIUM X-R01 | A coherently refreshed local hash could allow a changed predicate (`different_branch`) or a SOURCE_STATED → PROJECT_CONVENTION origin mutation through the packet validator. Integrity checking alone did not anchor semantics to frozen T01 acceptance. | Validator now compares complete predicate, exclusion, binding and meaning against the pinned frozen #245 T01 record, and verifies retained source qualifications/attachment reading. The previously accepted coherent mutations now reject. Independent fresh run: seven test groups PASS; finding CLOSED. |

The reviewer also confirmed required-input precedence, invalid-binding rejection and known-NO_MATCH masking of semantic uncertainty through narrow attack probes. No HIGH or MEDIUM findings remained in that completed review. This does not establish runtime temporal applicability or general scientific predictive validity.

## Actual local verification

Results below were reported by the implementing/root session or the named independent reviewer. Historical checks in previous packets are not relabelled as current runs.

| Check | Observed result and scope |
| --- | --- |
| Packet validation and mutation suite | Independent fresh seven test groups PASS after X-R01 fix. Covers source/predicate/origin/qualification mutations, independent controls and narrow binding/uncertainty attacks. |
| Research input inventory | Two `build.mjs` outputs were byte-identical. Inventory hashes are reproducibility checks, not canonical/release digests. |
| Existing temporal preparation/readiness tests | Five tests PASS after dependency installation from the existing lockfile. Initial attempt failed because Ajv was unavailable; that failed run is not counted as a pass. Dependency installation introduced no tracked changes. |
| Three current release builders (`--check`) | PASS. Four governed V3 records remain WITHHELD. The pre-existing general Tử Vi release is a distinct release family and remains RELEASED; no T01 release is created. |
| Documentation checker unit tests and links | Root-run PASS, including 1,207 Markdown documents after REVIEW.md was added. |
| Shared research suite | Root-run PASS: 79 tests, zero failures, zero skipped; duration 105,934.919515 ms. This is the broader research suite, not a registered release-policy review. |
| Base-anchored research integrity | Root-run PASS: `frozenFiles: 2767`, `records: 187`, `comparisons: 182`, `changedPaths: 16`, `packetChecks: 2`, `policyChanges: []`, `problems: 0`. These metrics belong to the research integrity report and are distinct from manifest entry counts. |
| Append-only freeze check | Root-run PASS: `wouldAdd: 0`, `changedExisting: 0` after adding this packet. |
| Base-anchored release-ledger check | Root-run PASS; no release authorization or ledger change introduced. |
| Full baseline diff whitespace | Root-run PASS across the actual committed packet/manifest diff; not an empty check against untracked files. |

No backend/frontend runtime change or browser-only risk is introduced by this packet; no browser E2E result is claimed. Synthetic probes remain research acceptance checks rather than a second canonical evaluator. No registered reviewer invocation, reviewer registration or release-ledger modification occurred.

## Verification boundary

The initial packet commit `1b4b0f0` contains 15 new packet files and the append-only manifest update, totaling 16 changed paths. The root session ran the broader repository checks above; the independent reviewer separately ran seven focused groups and checked source fidelity, current validator, manifest and provenance. Neither role's results are attributed to the other.

This review record was updated after those completed checks to report their actual results. Its final documentation hash refresh/check is owned by the root session; no result for a later revision is implied by the initial-commit evidence. Hosted CI and final PR status are separate and are not asserted here.
