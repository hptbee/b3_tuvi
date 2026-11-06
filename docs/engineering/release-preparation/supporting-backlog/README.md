# Supporting-star backlog: all 79 catalog identities

Repository snapshot at main `a21bd621` (2026-11-06), with task ownership reservations recorded separately from repository facts. [The machine-readable matrix](matrix.generated.json) enumerates **79 supporting identities** from the actual engine catalog: 99 total minus 14 main stars, four transformations and two markers. It preserves the two different Quan Phù/Quan Phủ IDs. No interpretation, registration, editorial approval or release is added here.

The committed artifact and actual runtime both confirm **21 canonical records, all WITHHELD; zero released**. The remaining 58 catalog identities are unregistered. Historical proposal metadata can still say NOT_REGISTERED for a star subsequently registered: `canonical` and `publicRuntime` are the current snapshot; `packetReferences.recordedFields` retain the dated source claims without silently rewriting them.

| Current inventory disposition | Identities | Concrete next step |
| --- | ---: | --- |
| Canonical, withheld | 21 | Eligible exact-current-digest editorial review, with existing source/profile limits |
| Five-star bounded local drafts | 5 | Hình, Diêu and Hỷ are registration candidates; Đào/Hồng remain source limited in their packet |
| Cohort C source-ready drafts | 2 | Đường Phù and Hoa Cái stay with existing [PR #398](https://github.com/hptbee/b3_tuvi/pull/398) ownership |
| Authored, locator only | 3 | Thái Tuế, Quan Phù and Thiếu Âm need exact local captures and span hashes |
| Authored, remote hash locators | 1 | Thiên Tài needs canonical UTF-8 review spans; cohort A owns continuation |
| Authored, source limited | 1 | Tiểu Hao needs its terse individual predicate resolved |
| Pair-only contract gap | 2 | Khôi/Việt cannot be split into independent individual meanings |
| Identity deferred | 1 | Thiên Không retains classical 天空 versus engine year-based identity boundary |
| Existing source limitations | 21 | Resolve the cited individual attribution/source/identity blockers |
| No individual draft in scanned packets | 22 | Locate and inspect individual general-meaning sources before authoring |

The last category comprises Bác Sĩ, Lực Sĩ, Thanh Long, Tướng Quân, Tấu Thư, Phi Liêm, Hỉ Thần, Bệnh Phù, Phục Binh, Quan Phủ, Thiên Y, Thiên Khốc, Thiên Hư, Cô Thần, Quả Tú, Thiên La, Địa Võng, Lưu Hà, Kiếp Sát, Phá Toái, Đẩu Quân and Văn Tinh. This is a bounded absence claim over the matrix's explicit `scanScope`, not proof that no research or external source exists.

Ownership reserves ten cohort A identities (Trù, Thọ, Quan, Phúc, Tam Thai, Bát Tọa, Giải Thần, Tài, Ân Quang, Quý) and all ten cohort C identities (Long Trì, Phượng Các, Thai Phụ, Phong Cáo, Đường Phù, Hoa Cái, Địa Giải, Thiên Giải, Thiên Đức, Nguyệt Đức). These are task coordination assignments, not source authorship or review authority. No active remote PR status is inferred by the offline builder. The other 59 identities form the remaining ownership scope; that number includes already canonical records.

Each row includes exact JSON pointers to its status evidence, packet references with their recorded states, and existing REF001 placement rows/profile classifications from three F01 audit arrays. The source manifest hashes every scanned JSON file and the catalog/runtime definition inputs. Source files referenced inside those packets remain available through their original evidence bindings; this index does not reacquire or reauthenticate them. Empty placement evidence means no REF001 row in those selected arrays, not a failed placement audit. Thiên Quý retains ambiguous placement classifications; no universal 79/79 placement claim is made. No source or interpretation test is rerun by reading existing audit results.

From repository root:

```sh
node docs/engineering/release-preparation/supporting-backlog/build.mjs
npm run docs:links:test
npm run docs:links
```

The deterministic check reconstructs the matrix, verifies exact catalog partitions, canonical/artifact ID agreement, runtime withholding and all recorded file hashes, then rejects any stale matrix bytes. `--write` explicitly refreshes the snapshot after inspecting upstream changes. Its PASS means repository inventory consistency only. Source authentication, rights, source-profile adoption and exact-current editorial approval remain separate. No browser, full backend suite, hosted CI or deployment claim is made for this documentation-only inventory.

On a branch with additive registration, keep this historical main snapshot unchanged and check the branch separately:

```sh
node docs/engineering/release-preparation/supporting-backlog/build.mjs --overlay docs/engineering/release-preparation/supporting-five-canonical/intake.json
```

That example applies only to a branch whose sole additions are Hình/Diêu/Hỷ. After other registrations land, supply every intake needed to cover the union of additions since the historical snapshot:

```sh
node docs/engineering/release-preparation/supporting-backlog/build.mjs --overlay docs/engineering/release-preparation/supporting-cohort-c-canonical/intake.json --overlay docs/engineering/release-preparation/supporting-five-canonical/intake.json --overlay docs/engineering/release-preparation/supporting-loc-ring-1/intake.json
```

The explicit overlay verifies the pinned historical matrix, unchanged catalog identities, all 21 baseline content digests by identity, current composed canonical IDs, exact intake-union coverage and intake content/source/editorial bindings. Each intake base SHA must resolve to an actual ancestor of branch HEAD; the cohort C handoff's historical `baseMain` field and its review-state spelling are supported explicitly. Missing, duplicate or stale coverage fails. Both actual artifact and runtime must still withhold every record. Output separates historical `baselineCanonical:21`, local tracking-ref `trackedMain` (including commit and ancestry), and `branchCanonical` (30 for C's two, five-star three and ring four additions). Tracking-ref observations are not a fresh remote fetch or deployment claim. Further additive cohorts require their own additional intake arguments.

Overlay mode never rewrites the matrix and does not verify unrelated baseline file hashes against changed branch files. Added IDs in the report supersede their historical unregistered states for this branch only. The baseline's five-draft category does not make Đào/Hồng source ready; their underlying packet limitations remain authoritative. Without additions, `--overlay` alone checks baseline identities and actual withholding. A publication or revision to an existing baseline digest requires a separate reviewed protocol rather than this additive overlay. The original command remains the strict baseline reconstruction check.
