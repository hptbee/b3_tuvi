# V3 multi-unit Sprint T engineering handoff

This handoff records the working integration of the three candidates from [the editorial cohort](../knowledge/research/v3-p6-editorial-cohort/GOVERNANCE_HANDOFF.md) and the existing Tham Lang / Phúc Đức pilot. Canonical registration and governance, including the values below, merged in #246. Technical verification of the recovered runtime integration is complete; PR and human review remain pending. Sprint T2 recovers the runtime patch on the latest main baseline `7f72285e62a7324d5ead0dbb9c872a0ed0ee1d20`; it does not reimplement that registry. Recompute the current canonical inputs before using a review bundle. Registration and test execution are not editorial approval. All four records currently have empty AI decision histories, unresolved source authentication and rights, and remain WITHHELD / AI_NO_DECISION. No public release is authorized by this handoff.

The record key is `v3-interpretation-units.` plus the token shown below. The source revision, editorial version and content digest are separate hashes, in that order:

| P2 unit | Token | Source revision | Editorial version | Content digest |
|---|---|---|---|---|
| `P2:tham_lang:phuc_duc:2` (existing pilot) | `v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI` | `1e9cacedb12d34c63a2699390c4ac4ff977f9b0e451db06a628f432302b64ca7` | `92a7bf4a18b902e3dac64992cded796442bce64cd58e2d3df34b02c2a7e3e001` | `f3bf3757c36c71177fbd1beffa4f08765afa95b034e8ab42e6f9834c87831dc1` |
| `P2:vu_khuc:thien_di:2` | `v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy` | `a7b064d6f1bb33b1e121fdc4429a7803a004ba8229f372233cef63d5b3dcf64d` | `c872314b1bedd72c6bbe14af403ea191967e024bf4d0c25fa7b69f4269ca9efe` | `8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538` |
| `P2:thien_luong:no_boc:2` | `v3u-UDI6dGhpZW5fbHVvbmc6bm9fYm9jOjI` | `b1bfcc2d2c9ac7cd962f9d83df2be7abe167095f06da0003d147d29d2f20f1c9` | `9637411288cabe917c746a606c28cf6a63d918703d2dd516ebd7b40530305158` | `898a8e2111d2b4475d9a792e2ca6c4d47b55c9f2870d3a9e8c094fea870d2682` |
| `P2:thien_tuong:quan_loc:5` | `v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ` | `57e0a72171a958cbe2dc2fcd2ffc5b53a610068e04b2cead9836281429e0d03e` | `fe64bb5a447dc4084a7dd9dc76ef4b346e55ee5a2c1228905cfff6d174dc293d` | `0059c1c1787ed516d746da7e3daf01f7994a9b544cf044a1c3f9a95566e30812` |

The new editorial definitions adopt the `cohort-vi/1` proposal and bind its Vietnamese fields and statement mappings; the hash above is the canonical editorial version, not the proposal label. The pilot digest is unchanged. Vũ Khúc requires Thất Sát **or** Phá Quân; preserve the disjunction and source polarity. The cohort's independent positive and negative witnesses are distinct from the inherited Phá Quân engine comparison, which is not a new independent natal witness. See the cohort's [source fidelity](../knowledge/research/v3-p6-editorial-cohort/SOURCE_FIDELITY.md), [Vietnamese editorial](../knowledge/research/v3-p6-editorial-cohort/VIETNAMESE_EDITORIAL.md), and [witnesses](../knowledge/research/v3-p6-editorial-cohort/INDEPENDENT_WITNESSES.md).

The existing policy is `b3-release-policy/3`. Source authentication and rights have separate owner-controlled evidence requirements; their unresolved status must not be represented as clearance. Claude Opus, the registered default reviewer, and Claude Fable, the registered escalation reviewer, were unavailable for this work. There is no registered review or decision for these records; a Codex/GPT research or engineering review is not a substitute. Synthetic approvals and reports used in tests are fixtures only and must never be copied into the real ledger or presented as actual reviews.

The recovered eight-file runtime change has received independent engineering and security review with no high, medium or low findings. Review and merge of this change, editorial review, and publication are separate actions. No real approval, report, reviewer profile or policy was changed.

## Verification on the Sprint T2 baseline

| Check | Result |
|---|---|
| Backend `node --test test/v3PublicGateway.test.mjs` | 8/8 passed, including isolated and mixed synthetic approvals and canonical withholding. |
| Backend `npm run test:ci` | Passed: 222 registered files (176 unit, 46 integration), Node 24.19.0; coverage 97.40% lines, 92.09% branches, 97.92% functions. Log: `/tmp/t2-backend-ci.log`. |
| Frontend `npm run test:ci`, `npm run lint`, `npm run build` | Tests: 65 files, 1,149 passed in 201.71 s, exit 0; lint and build passed. Logs: `/tmp/t2-frontend-ci.log`, `/tmp/t2-frontend-checks.exit`. |
| Frozen cohort suite at current baseline | 41/42: historical governance pin predates merged registration. Source integrity: 2,735 frozen checksum files, 187 records, 182 comparisons, zero policy changes or problems; freeze: zero additions or changed existing files. `checkWitnesses` passed. Log: `/tmp/t2-integrity.log`. Historical exact baseline `86c9fdd32a453d2ea5c13a493be2e6423e5b763b`: 42/42 passed in 0.930 s. |
| Release builders and ledger consistency checks | All three builders `--check` and ledger consistency passed on the current baseline. Log: `/tmp/t2-release-checks.log`. |
| Production/private isolation checks | 6 passed in 7.395 s. Log: `/tmp/t2-production-isolation.log`. |
| Backend Docker build and deployment smoke | Image `e84fad92ea71d0e243ea1cff6fa2b8c59685b15dc866943dd16b6b05a015107a`, Node 22.23.2, UID 1000, read-only root and tmpfs: healthy; backend-only deployment smoke 54 passed, SPA checks skipped. Build and smoke logs: `/tmp/t2-docker-build.log`, `/tmp/t2-deploy-smoke.log`. |
| Image V3 HTTP and direct executor smoke | 20 HTTP cases checked withholding, flags, invalid inputs, private paths and log leakage; four positive and four negative executor cases, inherited Phá Quân and unknown unit checked. All four remained withheld and runtime released count was zero; runtime and execution source hashes matched the image. Logs: `/tmp/t2-v3-smoke.log`, `/tmp/t2-image-executor.log`, `/tmp/t2-image-release-check.log`. |

Hosted CI remains unknown until the PR is created and checked. No browser E2E was run; no new browser-only risk was identified.

The inherited Phá Quân comparison is an `ENGINE_CAST` comparison, not a new independent natal golden. Its frozen P2 witness records `cast.hour: 8` as the civil input; the cohort research handoff calls this `hourIndex 8`. Runtime acceptance uses the literal frozen cast field without changing engine formulas or research sources.

For a later publication attempt:

1. On the final reviewed canonical commit, run `node backend/scripts/buildV3Release.mjs --check`, verify each current digest and create each private bundle with `node scripts/release/prepare-ai-review.mjs --library v3 --star <token>`. Bundles under `.b3/ai-review/` are local review inputs, not decisions.
2. Obtain a real, independent review in a separate session from an available registered default-tier Opus reviewer, with truthful provenance and every required rubric dimension; use registered Fable only on a documented escalation criterion. If neither is available, an explicitly owner-reviewed alternative must be proposed and authorized separately before use. Any content or input change requires a new current-digest bundle and review.
3. If an authorized review is obtained, validate and record its actual report through `node scripts/release/record-ai-review.mjs --library v3 <report.json>` in the appropriate later change. Do not manufacture a report, reviewer, owner action or approval.
4. Follow the current [release governance](../tuvi/RELEASE_GOVERNANCE_V2.md): build with `node backend/scripts/buildV3Release.mjs --write`, check with `--check`, inspect release warnings and artifact state, then complete the normal review and deployment process after separate authorization. Policy determines release eligibility; unresolved source authentication and rights must retain their truthful status. Validate the deployed selected-star and function-palace behavior and restart the backend snapshot when canonical inputs change.
