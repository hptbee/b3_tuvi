# Supporting-star backlog: all 79 catalog identities

Current reconciliation: main `5c30b488e7f69c32c064ad45d3080801ae21603a` includes merged #398, so it has **23 canonical supporting records, zero released**. The immutable matrix below is the preceding `a21bd621` audit snapshot (21). The explicit overlay reconciles its rows with current canonical records and reports historical, tracked-main and working-branch counts separately; do not read the snapshot as a live release count.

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
node docs/engineering/release-preparation/supporting-backlog/build.mjs --overlay docs/engineering/release-preparation/supporting-cohort-c-canonical/intake.json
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


## Current unmerged implementation waves

- [#399](https://github.com/hptbee/b3_tuvi/pull/399): Hình, Diêu and Hỷ successor registration; three exact retained cores, all WITHHELD. The original private proposals stay unchanged.
- [#401](https://github.com/hptbee/b3_tuvi/pull/401), stacked after #399: Bác Sĩ, Lực Sĩ, Thanh Long and Tấu Thư; four bounded individual Qing cores, all WITHHELD. Thanh Long's source Mộc/Thủy dispute is explicit, not resolved through UI color.
- The next isolated wave registers Phi Liêm, Hỉ Thần, Phục Binh and Bệnh Phù only after source/domain and engineering checks. Tướng Quân remains SOURCE_LIMITED (欠合/欠和); Quan Phủ remains BLOCKED_IDENTITY against the T1 final Quan Phù spelling. Neither is automatically substituted or registered.

These are branch additions, not released or merged coverage. Apply every relevant explicit intake to validate a cumulative branch; incomplete coverage, duplicate identities, stale digest/revision, unrelated Git bases and publication promotion fail the inventory check. This read-only index is not a release evaluator or approval channel.

## Precise next source closures

Existing Thái Tuế (§3.58, parsed1431–1443), Thiếu Âm's explicitly OR-qualified clause (§3.59,1449–1451) and Quan Phù `quan_phu_f9` (§3.60,1452–1461) drafts already exist; their local original captures and line hashes remain missing. Do not restart them or claim that locator notes establish original-source verification. Thiếu Âm's Hóa Khoa operand remains source/profile-qualified and does not authorize a Tứ Hóa default.

Tử Phù/Trực Phù (§3.61) and Long Đức/Phúc Đức (§3.63) still lack independently allocated individual meanings; the source's grouped subject is retained. Cô/Quả and Khốc/Hư likewise remain individual-attribution gaps rather than two invented records. Khôi/Việt's pair contract remains separate.

Next small individually attributable T1 entries are Thiên Y (§3.49), Kiếp Sát (§3.53) and Phá Toái (§3.55). Thiên Y is not its colocated Riêu; “Địa Kiếp thứ hai” is a conditional comparison, not a Kiếp Sát alias; Phá Toái's later clause explicitly starts with Lưu and cannot become an unconditional Phá statement. Lưu Hà's source meaning is distinct from the existing Đinh/Canh/Tân placement-authority discrepancies: no engine correction is authorized here. Thiên Không/Địa Không, Văn Tinh versus Lưu Niên Văn Tinh and natal/annual identities require their existing source boundaries.

All source authentication, rights and genuine registered editorial reviews remain independent. No eligible registered reviewer was executed during these engineering waves; there are no new approvals or released supporting meanings. The matrix's bounded absence scan does not prove that unscanned sources do not exist. Remaining investigation and externally owned work are explicitly unfinished.
