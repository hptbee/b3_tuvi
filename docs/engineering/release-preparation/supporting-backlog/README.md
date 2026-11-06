# Supporting-star backlog: all 79 catalog identities

Current reconciliation: main `47e502fa8d5396bc55e036b4bbf71f8c86a1f6d3` includes merged #398/#399/#401/#403/#404, so it has **36 canonical supporting records, zero released**. The immutable matrix below is the preceding `a21bd621` audit snapshot (21). The explicit overlay reconciles its rows with current canonical records and reports historical, tracked-main and working-branch counts separately; do not read the snapshot as a live release count.

Repository snapshot at main `a21bd621` (2026-11-06), with task ownership reservations recorded separately from repository facts. [The machine-readable matrix](matrix.generated.json) enumerates **79 supporting identities** from the actual engine catalog: 99 total minus 14 main stars, four transformations and two markers. It preserves the two different Quan Phù/Quan Phủ IDs. No interpretation, registration, editorial approval or release is added here.

At that historical snapshot, the committed artifact and runtime confirmed **21 canonical records, all WITHHELD; zero released**. The remaining 58 catalog identities are unregistered. Historical proposal metadata can still say NOT_REGISTERED for a star subsequently registered: `canonical` and `publicRuntime` are the current snapshot; `packetReferences.recordedFields` retain the dated source claims without silently rewriting them.

| Historical a21bd621 disposition | Identities | Snapshot next step |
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
node docs/engineering/release-preparation/supporting-backlog/build.mjs \
  --overlay docs/engineering/release-preparation/supporting-cohort-c-canonical/intake.json \
  --overlay docs/engineering/release-preparation/supporting-five-canonical/intake.json \
  --overlay docs/engineering/release-preparation/supporting-loc-ring-1/intake.json \
  --overlay docs/engineering/release-preparation/supporting-loc-ring-3/intake.json \
  --overlay docs/engineering/release-preparation/supporting-y-kiep-1/intake.json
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


## Merged implementation waves and current follow-up

- [#399](https://github.com/hptbee/b3_tuvi/pull/399): Hình, Diêu and Hỷ successor registration; three exact retained cores, all WITHHELD. The original private proposals stay unchanged.
- [#401](https://github.com/hptbee/b3_tuvi/pull/401), stacked after #399: Bác Sĩ, Lực Sĩ, Thanh Long and Tấu Thư; four bounded individual Qing cores, all WITHHELD. Thanh Long's source Mộc/Thủy dispute is explicit, not resolved through UI color.
- [#403](https://github.com/hptbee/b3_tuvi/pull/403) merged Phi Liêm, Hỉ Thần, Phục Binh and Bệnh Phù after source/domain and engineering checks. Tướng Quân remains SOURCE_LIMITED (欠合/欠和); Quan Phủ remains BLOCKED_IDENTITY against the T1 final Quan Phù spelling. Neither is automatically substituted or registered.

These four implementation waves are now merged, while publication remains WITHHELD. The subsequent [Văn Tinh follow-up #408](https://github.com/hptbee/b3_tuvi/pull/408) is still a branch addition, not merged coverage. Apply every relevant explicit intake to validate a cumulative branch; incomplete coverage, duplicate identities, stale digest/revision, unrelated Git bases and publication promotion fail the inventory check. This read-only index is not a release evaluator or approval channel.

## Precise next source closures

Existing Thái Tuế (§3.58, parsed1431–1443), Thiếu Âm's explicitly OR-qualified clause (§3.59,1449–1451) and Quan Phù `quan_phu_f9` (§3.60,1452–1461) drafts already exist; their local original captures and line hashes remain missing. Do not restart them or claim that locator notes establish original-source verification. Thiếu Âm's Hóa Khoa operand remains source/profile-qualified and does not authorize a Tứ Hóa default.

Tử Phù/Trực Phù (§3.61) and Long Đức/Phúc Đức (§3.63) still lack independently allocated individual meanings; the source's grouped subject is retained. Cô/Quả and Khốc/Hư likewise remain individual-attribution gaps rather than two invented records. Khôi/Việt's pair contract remains separate.

Next small individually attributable T1 entries are Thiên Y (§3.49), Kiếp Sát (§3.53) and Phá Toái (§3.55). Thiên Y is not its colocated Riêu; “Địa Kiếp thứ hai” is a conditional comparison, not a Kiếp Sát alias; Phá Toái's later clause explicitly starts with Lưu and cannot become an unconditional Phá statement. Lưu Hà's source meaning is distinct from the existing Đinh/Canh/Tân placement-authority discrepancies: no engine correction is authorized here. Thiên Không/Địa Không retains its identity boundary. Existing F01 already maps Văn Tinh to the T1 Lưu Niên Văn Tinh name using the birth-year stem (§8.33); reuse that mapping and never infer a viewing-year driver from its name.

All source authentication, rights and genuine registered editorial reviews remain independent. No eligible registered reviewer was executed during these engineering waves; there are no new approvals or released supporting meanings. The matrix's bounded absence scan does not prove that unscanned sources do not exist. Remaining investigation and externally owned work are explicitly unfinished.

## Post-wave reconciliation and resumable queue

Implementation stack: **[#399](https://github.com/hptbee/b3_tuvi/pull/399) → [#401](https://github.com/hptbee/b3_tuvi/pull/401) → [#403](https://github.com/hptbee/b3_tuvi/pull/403) → [#404](https://github.com/hptbee/b3_tuvi/pull/404)**. This adds 13 canonical registrations, including three existing authored cores and ten newly authored cores. One further authored record, Tướng Quân, deliberately stays SOURCE_LIMITED and unregistered. There are zero new editorial approvals and zero releases. No placement formula was added or corrected.

The earlier independently checked tree `dcdcaa94370a2e0764bfc1941c6430d5273cbb67` has now merged: main `3e543071` contains 36 canonical supporting records, all WITHHELD, with 36 empty AI decision arrays. All 13 exact current private bundles were actually generated and matched their intake hashes; none was committed or executed by a registered reviewer.

Use all five explicit intakes when validating that cumulative tree:

```sh
node docs/engineering/release-preparation/supporting-backlog/build.mjs \
  --overlay docs/engineering/release-preparation/supporting-cohort-c-canonical/intake.json \
  --overlay docs/engineering/release-preparation/supporting-five-canonical/intake.json \
  --overlay docs/engineering/release-preparation/supporting-loc-ring-1/intake.json \
  --overlay docs/engineering/release-preparation/supporting-loc-ring-3/intake.json \
  --overlay docs/engineering/release-preparation/supporting-y-kiep-1/intake.json
```

The five intake files are now on main. Add `--overlay docs/engineering/release-preparation/supporting-van-tinh-1/intake.json` when validating the Văn Tinh follow-up branch (37 records); that intake does not authorize publication. Independent execution in a read-only mirror passed: historical21, tracked-main23, branch36, exact15 additions (two merged C records plus thirteen pending registrations), released0. The historical matrix's old no-draft entries for Tướng Quân and Quan Phủ are superseded by the explicit blocked records in #403; they are no longer uninvestigated absences.

On merged main, 43 identities remain noncanonical; the Văn Tinh follow-up reduces this to 42 on its branch. Sixteen retain external reservations (eight cohort A, eight cohort C). The other 27 have the following concrete continuation boundaries; these are research dispositions, not proof of publication readiness:

| Remaining IDs | Current boundary / evidence | Next action |
| --- | --- | --- |
| `dao_hoa`, `hong_loan` | Existing five-star proposal: shared source scope and original-material/Han gaps | Close exact individual scope before registration; preserve OR and severe qualified branches |
| `tieu_hao` | Existing Hao proposal: terse individual predicate still unresolved | Verify the complete reading rather than infer a generic loss meaning |
| `tang_mon`, `bach_ho` | Existing Hao/B follow-up captures: attributes are not sufficient individual meanings | Find an individually attributable meaning; preserve favourable exceptions |
| `tu_phu`, `truc_phu`, `long_duc`, `phuc_duc` | D packets and T1 §3.61/3.63: shared subjects | Retain source-limited individual disposition; do not split group claims |
| `thien_khoc`, `thien_hu`, `co_than`, `qua_tu` | Existing C2 blocked records and shared passages | Resolve individual attribution without dropping pair-level qualifications |
| `thien_la`, `dia_vong` | Located T1 §3.57: shared heading/subject | Capture and resolve individual scope; do not infer from names |
| `thai_tue`, `thieu_am`, `quan_phu_f9` | Existing authored D follow-up, local original captures still missing | Materialize exact bounded spans; preserve source-specific OR/Khoa scope |
| `thien_khoi`, `thien_viet` | Existing private pair, BLOCKED_PAIR_CONTRACT | Obtain the required narrow domain representation decision; no fabricated individual split |
| `thien_khong` | Existing classical-versus-engine identity deferral | Resolve profile identity separately from Địa Không |
| `tuong_quan` | #403 has full source-backed private draft; 欠合/欠和 unresolved | Independent textual verification; do not activate the favourable fragment alone |
| `quan_phu_1ee7` | #403 has BLOCKED_IDENTITY/null meaning | Resolve the printed final ring-name discrepancy without borrowing `quan_phu_f9` |
| `luu_ha` | Located T1 §3.54; existing source-authority findings for Đinh/Canh/Tân | Keep placement authority open; capture meaning separately without changing defaults |
| `pha_toai` | Located T1 §3.55; later contextual subject explicitly starts with Lưu | Materialize complete original scope, preserving the subject uncertainty |
| `dau_quan` | Located individual T1 §3.51, not yet authored in this work | Capture and hash the original entry, preserving its qualifications |
| `van_tinh` | Individual T1 §3.43; F01 already binds the source name to birth-year stem under §8.33 | Reuse the existing identity/placement verification; materialize the general-meaning source rather than reopen the resolved mapping |

No eligible registered editorial reviewer was available/executed. Existing Thiên Thương also retains its known regression-blocked disclaimer; its current digest was deliberately preserved. A future change must use the existing revision/review lifecycle, not a global detector exemption. Full supporting-star completion remains unfinished; these queued source/identity/contract tasks and the externally owned work must not be reported as 79 verified or released meanings.


### Văn Tinh follow-up

The previously missing individual meaning has now been authored and prepared for canonical registration. The existing F01 name binding to T1 §8.33 was already valid and is reused; no natal/annual identity decision is reopened. Exact individual §3.43 source spans and current-content intake are under `supporting-van-tinh-1/`. The branch adds one WITHHELD record, preserving all prior 36 record digests and decisions. No new formula, annual capability, alias or editorial approval is introduced. This makes 14 added registrations across the completed engineering waves, eleven newly authored eligible cores plus the three existing Hình/Diêu/Hỷ drafts; Tướng Quân remains a separate authored/source-limited draft.

The historical matrix remains a point-in-time source/ownership index. Use the explicit intakes for current registration state; its older no-draft entry for Văn Tinh is superseded by this source-backed follow-up. Remaining 42 branch identities comprise 16 externally reserved stars and 26 remaining-backlog stars. No 79/79 verified or released claim is made.
