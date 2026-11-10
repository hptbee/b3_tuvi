# General supporting-star backlog — current verification, 2026-11-10

Engineering audit at `9981fa310533f1e186a0d1620197efb79a1204e2`; no new source authentication, rights clearance, editorial review or release. This is an ordered 42-record queue, not a declaration that all independent campaign work is exhausted.

## Executed verification

- Existing fourteen-record metadata `--check`: PASS. It deliberately excludes the separately registered Lưu Hà; it is not a 15-record census.
- Existing context recovery against the privately available pinned Tân Biên PDF: PASS. Thiếu Âm and Tướng Quân original contexts remain unreproduced.
- All fifteen current canonical WITHHELD records attempted through existing `prepare-ai-review.mjs`: 13 exact-current bundles prepared; Thiếu Âm refuses `SOURCE_CONTEXT_UNAVAILABLE`; Tướng Quân refuses `RECORD_MALFORMED`. Every prepared digest equals the current inventory digest.
- Preparation writes only ignored private review inputs. `REVIEW_NOT_PERFORMED`; no provider was invoked, and no ledger or decision was written.

Reproduce source recovery with `python scripts/release/recover-supporting-held-context.py PRIVATE_PDF_PATH`, then run `node scripts/release/prepare-ai-review.mjs --library supporting --star STAR_ID`. Add `--complete-source-context` for Thiên Tài, Giải Thần, Thái Tuế, Quan Phù F9, Thiếu Âm, Tướng Quân, Đẩu Quân and Phá Toái. The exact private PDF is not committed.

## Queue: canonical records

| Priority | Identity | Current digest | Verified disposition / next action |
| --- | --- | --- | --- |
| 1 | `dao_hoa` | `edcd144aefe4d65375eb13881e2226436344fdaa7003298f2907abb0682f7e9e` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 2 | `dau_quan` | `c661ab6a10e6d56f9ff0e5c7403d698c8b067c4ace19952f8727d186c8a96024` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 3 | `giai_than` | `3ccf2906e169f2e1d1b89a6482c3acf08698fc16a7f5bdf475a336507f6119d2` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 4 | `long_tri` | `a4ecc44850b49416ea9764f08d4b91f0fdad5f0b493ea4eef57660aa6bee5ea9` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 5 | `luu_ha` | `6f3e7b51dffb4b699b38657329192d2cead5bdba5538e20b02ab6ff071249fdf` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 6 | `pha_toai` | `5a012f7c5a78b6b0d8631c33b9b22ca0233d416caa93c25945caa3b2fa99761d` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 7 | `phuong_cac` | `489db2653938589ae54ae8e587a60c5999fee8ea87768210e10940df991da3e4` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 8 | `quan_phu_f9` | `fea7fd49b7bdd57ce337a96f8a4777b451ad4305012348f87d0e2c1e2500a700` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 9 | `thai_tue` | `e2a8bacbd5101ce4dfd12bb0bed33d33e2c9fa3e3208b8dab4713e01cdbedc92` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 10 | `thien_khong` | `acb66276942ec2d406c685466072a91e6993045dae02646a0ce170cd1a7a619b` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 11 | `thien_phuc` | `0bfade47e6c7222aa73a53b5de5e959b4fff377907e36f5ea7e6673906606a73` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 12 | `thien_quan` | `94450cc3cf26615de08f392f5cbf2e28124626a561e1537ca75e2ab96a72c128` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 13 | `thien_tai` | `60812176966f56b1101b5a804fc31129dd12ebd3bc8df0024367c99bea06ac67` | Exact-current bundle prepared; eligible independent editorial review required. Rights/authentication remain unresolved. |
| 14 | `thieu_am` | `936037fcace44031b0803e53955f2858b90bc5f8a0e60c05c0e5201a10b3a9b5` | Recover exact historical complete context or a reviewed successor source proposal. |
| 15 | `tuong_quan` | `b382cd7ac2a630b57c7b1ec54d1c6c32ecfb2c05fbeb3bfd87856b9bbe4d1b08` | Resolve malformed public Han wording through an authorized revision motivation; recover complete context. Do not invent rejection. |

## Queue: unregistered identities

These are bounded existing-source dispositions, not proof that no alternative source exists. The quoted blockers are historical leads from the indexed triage and require new inspectable evidence before registration. Shared-source attribution must not be converted into individual meaning merely to fill a row.

| Priority | Identity | Existing precise blocker |
| --- | --- | --- |
| 16 | `tieu_hao` | Terse QianCai fragment lacks a resolved individual predicate; cannot infer financial loss or benefit. |
| 17 | `tang_mon` | Shared general attribution unresolved; retain complete pair passages and favourable exceptions. Individual palace/co-star tails remain private contextual evidence, not unconditional L1. |
| 18 | `tu_phu` | Shared Tu/Truc or Long/Phuc general subject and conditional TuDuc group; no individual allocation. |
| 19 | `long_duc` | Shared Tu/Truc or Long/Phuc general subject and conditional TuDuc group; no individual allocation. |
| 20 | `bach_ho` | Shared general attribution unresolved; retain complete pair passages and favourable exceptions. Individual palace/co-star tails remain private contextual evidence, not unconditional L1. |
| 21 | `phuc_duc` | Shared Tu/Truc or Long/Phuc general subject and conditional TuDuc group; no individual allocation. |
| 22 | `truc_phu` | Shared Tu/Truc or Long/Phuc general subject and conditional TuDuc group; no individual allocation. |
| 23 | `quan_phu_1ee7` | Qing GuanFu/GuanFu gloss and T1 repeated QuanPhu roster name do not justify transfer from quan_phu_f9 or a catalog alias. |
| 24 | `thien_khoi` | Pair-scoped general/contextual text, source-defined Menh/Than two-star condition and school placement variants unresolved; no pair-to-individual duplication. |
| 25 | `thien_viet` | Pair-scoped general/contextual text, source-defined Menh/Than two-star condition and school placement variants unresolved; no pair-to-individual duplication. |
| 26 | `hong_loan` | Existing private drafts retain unmaterialized/shared general scope; do not derive independent meanings or Han identity from the names. |
| 27 | `thien_khoc` | Shared general attribution unresolved; retain complete pair passages and favourable exceptions. Individual palace/co-star tails remain private contextual evidence, not unconditional L1. |
| 28 | `thien_hu` | Shared general attribution unresolved; retain complete pair passages and favourable exceptions. Individual palace/co-star tails remain private contextual evidence, not unconditional L1. |
| 29 | `co_than` | Shared general attribution unresolved; retain complete pair passages and favourable exceptions. Individual palace/co-star tails remain private contextual evidence, not unconditional L1. |
| 30 | `qua_tu` | Shared general attribution unresolved; retain complete pair passages and favourable exceptions. Individual palace/co-star tails remain private contextual evidence, not unconditional L1. |
| 31 | `tam_thai` | Individual general-meaning attribution remains unresolved in shared T1 sections3.34/3.35/3.46. Placement/header/element evidence alone does not allocate meaning. Thiên Quý also retains its placement ambiguity. |
| 32 | `bat_toa` | Individual general-meaning attribution remains unresolved in shared T1 sections3.34/3.35/3.46. Placement/header/element evidence alone does not allocate meaning. Thiên Quý also retains its placement ambiguity. |
| 33 | `an_quang` | Individual general-meaning attribution remains unresolved in shared T1 sections3.34/3.35/3.46. Placement/header/element evidence alone does not allocate meaning. Thiên Quý also retains its placement ambiguity. |
| 34 | `thien_quy` | Individual general-meaning attribution remains unresolved in shared T1 sections3.34/3.35/3.46. Placement/header/element evidence alone does not allocate meaning. Thiên Quý also retains its placement ambiguity. |
| 35 | `thien_la` | Shared La/Vong T1 section3.57 cannot be silently split into two individual general meanings. |
| 36 | `dia_vong` | Shared La/Vong T1 section3.57 cannot be silently split into two individual general meanings. |
| 37 | `dia_giai` | Shared pair/group general scope; no individually named general core established. Giải Thần’s individual tail cannot be transferred to Thiên/Địa Giải. Preserve natal/annual Đức distinction. |
| 38 | `thien_giai` | Shared pair/group general scope; no individually named general core established. Giải Thần’s individual tail cannot be transferred to Thiên/Địa Giải. Preserve natal/annual Đức distinction. |
| 39 | `thai_phu` | Shared pair/group general scope; no individually named general core established. Giải Thần’s individual tail cannot be transferred to Thiên/Địa Giải. Preserve natal/annual Đức distinction. |
| 40 | `phong_cao` | Shared pair/group general scope; no individually named general core established. Giải Thần’s individual tail cannot be transferred to Thiên/Địa Giải. Preserve natal/annual Đức distinction. |
| 41 | `nguyet_duc` | Shared pair/group general scope; no individually named general core established. Giải Thần’s individual tail cannot be transferred to Thiên/Địa Giải. Preserve natal/annual Đức distinction. |
| 42 | `thien_duc` | Shared pair/group general scope; no individually named general core established. Giải Thần’s individual tail cannot be transferred to Thiên/Địa Giải. Preserve natal/annual Đức distinction. |

## Evidence and next executable work

The input is [the canonical campaign inventory](inventory.generated.json), with actual governed release reasons kept separate from its historical `priorTriage` leads. Current source/review metadata is [the existing held handoff](held-review/handoff.generated.json), and Lưu Hà has [its separate canonical handoff](../../engineering/release-preparation/supporting-luu-ha-1/handoff.json). All existing 37 general releases remain unchanged.

The next preparation task is eligible registered review of any of the thirteen prepared exact digests when that workflow is available. Independent engineering, current-head QA, contextual source scope and immutable-input validation remain separate actionable workstreams; this audit does not block them or authorize publication.
