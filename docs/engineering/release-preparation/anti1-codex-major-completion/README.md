# Anti 1 Major-Star integration handoff

Verified against `origin/main` at `73987577ff4114292cc592b8d6624bc162c22b69` (post PR `#1044` rebase). The canonical artifact has 281 V3 contextual candidates, with 270 released and 11 withheld (`67/68` supporting units across `57/948` cells + Major-Star subtotal `213` registered, `203` released and `10` withheld). Major-Star coverage is 155/168 contextual cells, including all 14 Mệnh cells and 141/154 non-Mệnh cells. The general library has 14/14 Major Stars released. The existing coverage extractor reports 203 runtime-authorized Major-Star units across 155 cells (`270` total V3 units across `212` cells with `57/948` supporting cells). The live V2 authority base is `84b94e339e3cecacdf661e5ed07ff06caca3804c` and its Supporting-Star keys leave the Major-Star domain restrictions in effect. No release or served-coverage delta is claimed by this handoff.

## A1–A5 editorial corrections

The existing Wave 24 and 25 inputs contain 75 staged corrections, including 65 trine-only and 10 dual-relation disclosures. Each correction edits only `exclusionVi`. The current predecessor AST and source revision, source attribution, sentence-map bindings, `servedUnder` declarations and all four cumulative J2-604 refs were verified. A1, A2, A3 and A5 each have 15 prepared revisions. A4 has 14 prepared revisions and one blocked unit. [Wave 24 evidence](../editorial-wave24-75-baseline-remediation/README.md) · [Wave 25 allocation history](../editorial-wave25-75-cohorts-plan/README.md)

From the root of an isolated checkout with full Git history:

```sh
node docs/engineering/release-preparation/anti1-codex-major-completion/prepare-editorial.mjs --check
node docs/engineering/release-preparation/anti1-codex-major-completion/prepare-editorial.mjs --write
```

The second command emits five revision proposals, 74 predecessor QA inputs, 74 successor previews, and `manifest.json` under the printed Git-ignored, digest-named directory. The manifest contains full old and new digests and byte hashes. Its default uses historical finding IDs for preview parity. Append the first QA number assigned by Anti 1 to generate new digests using that numbering. The script rejects numbers at or below the live registry high-water mark and lists path conflicts. The default checks the complete Wave 24 baseline and reproduces the original QA manifest. Use targeted continuation after an Anti 1 handback or an incremental landing:

```sh
node docs/engineering/release-preparation/anti1-codex-major-completion/prepare-editorial.mjs --check --resume
node docs/engineering/release-preparation/anti1-codex-major-completion/prepare-editorial.mjs --write --resume --cohort=A2
node docs/engineering/release-preparation/anti1-codex-major-completion/prepare-editorial.mjs --bundles --cohort=A2
```

Resume validates each current record against the two pinned packages. It skips a completed correction only when its exact source, text, sentence map and QA-bound successor match, lists exact successors awaiting editorial review, and blocks unrelated predecessor drift without stopping other units. With a single-cohort selector, an optional Anti 1-assigned first QA number starts at that cohort's first manifest position. Positions remain stable for blocked and already-staged records. The number is a preview until the matching official finding and revision are present. Use the clean exact integration checkout to generate canonical bundles. Bundle mode runs the existing writer only for verified staged corrections, and reports any source-context prerequisite.

1. Anti 1 assigns the final free revision slots after fetching the integration target (`REVISIONS-32` through `REVISIONS-35` already exist on `73987577`; free slots start at `REVISIONS-36` and `V3-QA-104`). Keep the original packages as historical evidence.
2. Send each digest-bound predecessor input for independent registered QA. Place the actual finding at its manifest `qaReportPath` and pin its actual report digest in `backend/src/knowledge/v3Release/v3Revisions.js`. The QA input carries the allegation and sources for evaluation.
3. In the integration checkout, stage each eligible proposed revision in its allocated file under `docs/knowledge/releases/v3-interpretation-units/revisions/`. Compare affected record IDs and digests with the final manifest. The four inherited J2-604 refs belong to the predecessor chain and flow into the successor automatically.
4. Run each preview's `canonicalBundleCommand` on the staged QA and revision checkout to generate the canonical review input. Resolve any required original-source context, then obtain an independent registered Gemini editorial review. Use the repository's `record-ai-review.mjs --library v3` and `buildV3Release.mjs --sync-ledger` / `--write` / `--check` flow with the actual reports. The private previews carry no editorial decision.
5. Integrate after checking the exact release and runtime delta. Keep the Thất Sát–Quan Lộc `:2` and Liêm Trinh–Quan Lộc `:2` release pair coherent. The Liêm Trinh digest is outside this batch. Withholding the Thất Sát successor while it awaits approval also withholds its unchanged peer in an isolated policy run. Shrink the historical trine fixture only for fully governed corrections.

A4's `P2:cu_mon:tu_tuc:1` predecessor `bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289` already owns the immutable `-qa1` report path for a distinct J2:604 finding. The proposed trine-only successor also fails `J2_604_NOTICE_MISSING` because the predecessor exemption is digest-specific. Use the existing governed source/definition path for the J2:617 undefined `吉星` arm and the line-reference errors, then rebind the trine finding to the new predecessor. A combined correction at the same predecessor would require a tracked QA-path and definition mechanism plus genuine QA and editorial evidence. [Round 2 J2:604 evidence](../j2-604-tu-tuc-correction/round-2/README.md)

## The 10 withheld units

- **Phá Quân Mệnh `04a`, `05`, `07`, `12`, `14`**. These remain `AI_REJECTED`. The frozen successor packet carries conservative conditional repairs and witness controls. Units 04a, 05 and 07 still depend on J2:379 Thân and J2:367 opening or adverse scope. Unit 04a also depends on DSP-61/64 and its SCOPE-1 peers. Unit 07 additionally needs the :08 attachment and Thủy Hương disposition. Unit 12 retains the J2:381 :23 contest with :19/:20. Unit 14 retains D3 and brightness conditions for J2:378 and peer scope at J2:367. [Phá Quân successor packet](../../../knowledge/research/v3-m3-menh-pp1-successors/)
- **Quan Lộc batch 1 `P2:{that_sat,liem_trinh,thai_am,tu_vi}:quan_loc:1`**. These remain `AI_NO_DECISION`. Reuse the seven-unit preflight and its exact classical scope. Thất Sát :1 needs the Vũ Khúc brightness and Hóa Kỵ scope at J2:742. Liêm Trinh :1 needs the reciprocal Tham Lang tail at J2:747. Thái Âm :1 needs the Thiên Đồng brightness and section conditions at J2:746/743. Tử Vi :1 needs the Thiên Phủ and Hao contradiction at J2:738/745. Preserve CO-1 and mandatory atomic peers. The existing released pair is Thất Sát :2 with Liêm Trinh :2. [Quan Lộc batch 1](../quan-loc-batch1-cohort/README.md)
- **Thất Sát Mệnh `M3:menh:that_sat:19`**. The current state is `AI_REJECTED` at predecessor `cc85b099…`. The existing isolated successor keeps the `CONJUNCTIVE_ZONE` and peer interaction separate from immutable Wave 2. A scoped Owner activation ruling, free revision slot, final successor digest and fresh registered Round 2 review are pending. The Liêm Trinh Mệnh `:09` release digest must remain `18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b`. A successful promotion adds one unit to an already covered cell. Use the existing activation blueprint with a newly assigned revision number. [Isolated successor handoff](../chinhtinh-wave16-isolated-loader/OWNER_AND_EDITORIAL_HANDOFF.md)

The isolated H-P2-1 proof evaluates body-palace and lunar-year-branch facts in fresh engine casts with matching, nonmatching, uncertain and invalid-input controls. It supplies the narrow engineering premise for a future reviewed source-unit and grammar change. The relationship scope and terminal release decisions remain open. [H-P2-1 proof and test command](./h-p2-1/README.md)

Exact current withheld predecessors, in the same order as the roster above:

~~~text
P2M3:pha_quan:menh:04a    8ec29412cff1c290aee7189d229b2008d151a41bfb5d050f3c7d2a6c8ffdba0e
P2M3:pha_quan:menh:05     c478a9b4c5ad13cbb856b121dcd23e7036a0c1a7986109558e5e35b083fb4fdb
P2M3:pha_quan:menh:07     7ad7ffc4f2be81e64c8715d53b5c4bdeab4d28f7d025f28b45708a8749f2f227
P2M3:pha_quan:menh:12     5511c317d1a7c90bbaa029d0f0ced750d3f080a71a80d56b2aec7789c61f1cb5
P2M3:pha_quan:menh:14     f71de84a6bcd708e56e9f8b3db2094d82a4eaa5219e20c1ae0534d95e1a56ff0
P2:that_sat:quan_loc:1    4a3caea1364c9c8b9cd7fc5a239731699a4207fbbea5e162de7bca0557276b6b
P2:liem_trinh:quan_loc:1  4442dcc34a0e71119f8edfe8dd76ab85097bc7a61a1f3f2d609069b23a31cb5d
P2:thai_am:quan_loc:1     a3ae38b3f116f3067b9edcab2eed7187f43900f3e5ef7513d25e527f51c06928
P2:tu_vi:quan_loc:1       a85f37ecb6bc9070a24a8ba9cf4f9dddc2897283134911f05f8a0247ef2f07d6
M3:menh:that_sat:19       cc85b0998da8b498b01246377c51e2530836478a7da28531ef550eb53dd7453e
~~~

## The 13 open contextual cells and domain gates

The existing packages establish eight cells with an own-entry passage in J2 and five with no own entry in the checked J2 and W1 sections. The five Tier A contextualizations are research progress. They include leads whose source scope still needs ruling or verification. Two Tier B text repairs have the shortest documented route to candidate authoring after human plate verification. [Existing Owner decision package and digests](../../../planning/adoption/pending/CHINHTINH-FINAL-13/OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md) · [Source and contradiction handoffs](../synthesis-wave22-ct13-contradictions-handoffs/README.md)

- **OD-CT13-01**. Thái Dương–Huynh Đệ (J2:556) needs the bounded day/night grade extension. Thái Dương–Tử Tức (J2:608 and 604) also needs the unresolved section and zone scope. Thái Dương–Tật Ách (J2:667 versus 673) also needs the D3 agreement and W1 plate review for punctuation and co-host scope. Keep other birth hours unresolved under the existing Tý/Ngọ-only method.
- **OD-CT13-02**. Thái Âm–Phu Thê (J2:585) needs the `耗忌` and D3 disposition, plus human W1 verification of the `夫同同`/ `天同同` variant. A distinct Level B lead names Thái Âm and Văn Khúc in the spouse palace in W1 Đồng Viên D:122, H:86 and Qing J3:330. The imperial-examination idiom remains specific to that source. A positive chart, host-only control, Văn Xương substitution control and uncertain-calendar control are executable below.
- **OD-CT13-03**. Thiên Phủ–Phu Thê (J2:584) needs the `相生` scope ruling. Under the adopted Dần-only rule the opening cannot match. Human review of W1 R09–R10 may support a separately bounded Tử Vi co-host clause with visible edition differences.
- **OD-CT13-04**. Liêm Trinh–Thiên Di (J2:693) needs the trine geometry and `兇殺` operand ruling plus a W1 plate check. W1 and J3 variants with Phá Quân and Thất Sát carry distinct conditions. Preserve the historical adverse polarity and the prohibition on a certain mortality prediction.
- **OD-CT13-05**. Thiên Đồng–Quan Lộc needs W1 `v2_f0019` / HQ-01 and the repeated Thái Âm clause boundary (J2:743 and 752, CSI-D-055). Thiên Phủ–Thiên Di needs W1 `v2_f0015`, `OD-TEXT-J2-694-FUCHI` and visible punctuation differences. The two corrected source readings are the first candidates to pursue once their human and Owner gates clear.
- **OD-CT13-06**. Thất Sát–Tài Bạch has reciprocal J2:635, 639 and 642. Thiên Lương–Phúc Đức has reciprocal J2:791, 792 and 796. Thất Sát–Điền Trạch has reciprocal J2:770 and 772, plus a J1 lead with `刑囚` and `會` still to define. Tham Lang–Tật Ách has reciprocal J2:668 and 670 with a J1 lead depending on `暗殺` and `交並`. Thiên Lương–Tật Ách has reciprocal J2:666 and 669 plus the Vol. 1 Q&A lead, whose mitigation and palace scope need reconciliation. Use the existing option for bounded J1 research or the neutral unavailable state.

```sh
node docs/engineering/release-preparation/anti1-codex-major-completion/verify-conditional-witnesses.mjs
```

The witness check establishes observable placement and calendar certainty. No new direct passage or released conditional unit was added. The Level C pilot is inert and restricted to the Supporting-Star contract. A future Major-Star assessment would need released, digest-pinned star inputs, source-backed palace semantics, explicit interactions and contradiction precedence, and an abstention result for disputes or uncertain inputs. Reciprocal prose from another host and absent evidence do not establish target applicability. The release artifact supplies no complete direct-versus-conditional census of the 155 cells.

## Edition leads checked

- The National Archives of Japan lists `子060-0001`. Shandong University's facsimile notice names the same Cabinet Library Ming witness as its source. These routes refer to the existing W1 lineage. [NAJ catalog](https://www.digital.archives.go.jp/file/1078787) · [Shandong University facsimile catalog](https://zhyhb.sdu.edu.cn/info/1116/2247.htm)
- The National Diet Library record `025581126` is a 1982 paper edition (call number HR511-C72); no plates for the 13 target cells were available through that record. [NDL catalog](https://ndlsearch.ndl.go.jp/books/R100000002-I025581126)
- The Academy of Korean Studies catalogs the Toyo Bunko manuscript `VII-3-157`, `RIKS+CRMA+KSM-WZ.0000.0000-20140423.TOYO_1646`. Its catalog thumbnail returned a 160×160 JPEG. The Korea University viewer lists 105 frames from 0001 through 0105, with the single-volume heading indexed at frame 5. The viewer's HTTPS endpoint timed out, and the available browser blocked the archive's HTTP viewer, so target plates remain uninspected. The separate Qing six-volume Korea University holding remains a bibliographic lead. [Korean Studies catalog](https://kostma.aks.ac.kr/inspection/insDirView.aspx?dataUCI=RIKS%2BCRMA%2BKSM-WZ.0000.0000-20140423.TOYO_1646) · [Korea University viewer](http://kostma.korea.ac.kr/viewer/viewerDes?uci=RIKS%2BCRMA%2BKSM-WZ.0000.0000-20140423.TOYO_1646) · [Korean bibliography](https://files-scs.pstatic.net/2025/09/25/WxS4FR5Fwy/%EC%A1%B0%EC%84%A0%EC%8B%9C%EB%8C%80%20%EC%9D%8C%EC%96%91%EA%B3%BC%EC%97%90%20%EA%B4%80%ED%95%9C%20%EC%97%B0%EA%B5%AC.pdf#page=192)
- The Wanli 1607 corpus remains a separate school lineage. This investigation supplied no new primary passage, human plate verification, rights clearance or basis for enrollment. [Existing editions and rights reconciliation](../archives-wave24-editions-and-reconciliation/README.md)
- Toyo Bunko's official Chinese Classics database provides digitized images for selected titles. The title and shelfmark search did not establish a public IIIF manifest for VII-3-157. Request section identification for the spouse-palace heading and the Thái Âm–Văn Khúc clause, citing shelfmark VII-3-157, Korea University record TOYO_1646 and the single-volume heading at frame 5. The library's rare-material reproduction and image-use procedures apply if reproductions are needed. No exact clause frame has been verified. [Chinese Classics database announcement](https://toyo-bunko.or.jp/en/information/2289/) · [Toyo Bunko library services](https://toyo-bunko.or.jp/en/library/guidelines/)
