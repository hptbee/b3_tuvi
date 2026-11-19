# Wave 6 SA-10 — Classical Source Expansion & 9-Field Provenance Audit Report

> **Governance Lock (`b3-release-policy/3`, `OD-INTERP-01`, `OD-INTERP-02`, `OD-SRC-TB-01`, `#734` Identity & Class D IP Quarantines):**
> This report and its companion machine-readable artifact [`classical-source-expansion-leads.v1.json`](classical-source-expansion-leads.v1.json) (`schema: "b3.wave6-sa10-classical-source-expansion/1"`) constitute a **research and provenance registry only**. Every lead preserves `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`. No raw *Tử Vi Đẩu Số Tân Biên* prose is reproduced (`OD-SRC-TB-01`), all six `#734` identity and Class D IP quarantines (`GR-01`..`GR-05` + `GROUP-06`) remain strictly enforced, and no new V3 editorial approval or publication is claimed.

---

## 1. Executive Summary & Wave 14 Census Baseline

At the Wave 14 census baseline ([`census-wave14.generated.json`](../../../supporting-campaign/contextual-wave-14/census-wave14.generated.json) and [`wave14-blocker-and-exhaustion-audit.json`](../../../supporting-campaign/contextual-wave-14/wave14-blocker-and-exhaustion-audit.json)), the `79` canonical supporting stars (`phu_tinh`) across `12` functional palaces (`948` total cells) are partitioned as follows:

| Census Partition | Cell Count | Unit / Sub-Partition Detail |
| --- | ---: | --- |
| **Total Supporting Matrix (`79 × 12`)** | **`948`** | `473` `SOURCE_RESEARCHED` + `475` `NO_SOURCE` (`corpusExhaustedAtCurrentBaseline: true`) |
| **`SOURCE_RESEARCHED` Cells** | **`473`** | `15` registered in V3 + `99` `SOURCE_READY` + `359` `BLOCKED_WITH_EVIDENCE` (`15 + 99 + 359 = 473`) |
| — Registered in V3 (`RELEASED` + `WITHHELD`) | `15` | `16` registered units: `15` `RELEASED` units across `14` cells + `1` `WITHHELD` unit/cell (`loc_ton:dien_trach` / `P2:loc_ton:dien_trach:1`) |
| — `SOURCE_READY` (Unregistered) | `99` | `52` authored in Wave 1–3 bundles; `94` cells / `99` cohorts in Wave 5 [`dependency-queue.v1.json`](../../supporting-wave5-batches/dependency-queue.v1.json) (`100` cells / `105` cohorts including Batch N) |
| — `BLOCKED_WITH_EVIDENCE` | `359` | Classical evidence captured on disk, gated on domain rulings (`OD-SUP-THAN-01`, `OD-SUPBR-EXT-01`, `OD-SUP-VERB-HAO-01`, etc.) or multi-star formation scope |
| **`NO_SOURCE` Cells (Wave 14 Baseline)** | **`475`** | `475` cells with no committed classical locus after Wave 13 `#722` promotions (`475 - 12 Set A leads = 463` net remaining `NO_SOURCE` cells) |
| **Verified Ming NAJ `W1` Folios (`子060-0001`)** | **`16`** | `W1-W3-P01`..`W1-W3-P16` in [`naj-w1-wave3-supporting-audit.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/naj-w1-wave3-supporting-audit.json) and [`w1-wave3-folios-and-provenance-matrix.json`](../../../classical-source-research/w1-folios-provenance-and-handoffs-v3/w1-wave3-folios-and-provenance-matrix.json) (plus `4` Stream B plates `v2_f0007.jpg`, `v2_f0010.jpg`, `v2_f0012.jpg`, `v2_f0028.jpg`) |

---

## 2. Primary Classical Corpus & 9-Field Provenance Architecture

Every lead in [`classical-source-expansion-leads.v1.json`](classical-source-expansion-leads.v1.json) is anchored to committed repository transcript and collation artifacts:

1. **Qing *Tử Vi Đẩu Số Toàn Thư* `卷二〈十二宮諸星得地合格訣〉` collated with Ming NAJ `W1` `卷之四`:** [`derived-juan2.txt`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`fileLfSha256: b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`) and [`primary-passage-collations.json`](../../../classical-source-research/historical-editions-witness-v1/primary-passage-collations.json) (`fileLfSha256: 7f4811ea3897edcf72e0d5c529a29d8f6f81107e8b6db01f0c425b7d72c52ac2`).
2. **Ming NAJ `W1` (`子060-0001`) `冊2 卷之四` Primary Plate Restorations:** [`w1_juan4_restorations_wave13.txt`](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt) (`fileLfSha256: 4d738791342337298b8274f6cd97df3bf5dc1ddf929daabfd796f731ecc8d7cd`) and [`naj-w1-wave3-supporting-audit.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/naj-w1-wave3-supporting-audit.json) (`fileLfSha256: 8b46d0e35972ef24ba12eb83eb391cb7950d43871c2bd8a553dac2958c7556a5`).
3. **Qing/Ming *Tử Vi Đẩu Số Toàn Thư* `卷一〈諸星問答論〉` (`J1`):**
   - [`qing-ku-xu.txt`](../../../../knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt) (`fileLfSha256: 5b944e504295962041a721d271810a68728245e996f71e8020c61f00061d227b`)
   - [`qing-hinh.txt`](../../supporting-five-foundation/evidence/qing-hinh.txt) (`fileLfSha256: 2f81dddfa611714459b75ada1d99592fa3329d570c0171ac49cf3903332012f2`)
   - [`qing-dieu.txt`](../../supporting-five-foundation/evidence/qing-dieu.txt) (`fileLfSha256: f1e82bc1cf91e5300eff700fe23bb66b9719c5c5243295c5fb895326810ff525`)

Each of the `24` lead records (`12` Set A + `8` Set B + `4` *Toàn Thư* `J1`) populates all **9 mandatory provenance fields**:
1. `bibliographicMetadata` — full classical title, edition/shelfmark (`子060-0001`), holding institution (National Archives of Japan / Naikaku Bunko), and volume/folio.
2. `pageFolioSectionLocator` — exact section heading, folio/column locator, line range, and committed repo path.
3. `exactQuoteOrScopedTranscript` — verbatim classical Han quote and collation transcript note, with `rawTanBienProseReproduced: false` and `odSrcTb01Compliant: true`.
4. `sha256Digest` — exact LF-normalized file SHA-256 (`fileLfSha256`) and line-range passage SHA-256 (`passageLfSha256`) plus secondary audit digest.
5. `rightsAndAuthenticationClassification` — explicit `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"` with source family and epistemic class.
6. `starIdentityMapping` — canonical `starId`, Vietnamese name, traditional Han token, and `#734` 6-group quarantine verification.
7. `palaceMapping` — canonical `palaceId`, Vietnamese name, and traditional Han palace heading.
8. `conditionAndPredicateRequirements` — required `MDC-SUP*` contracts, decision keys, co-host/group/brightness/set predicates, and unresolved blocker tags.
9. `quarantineOrEligibilityStatus` — explicit status (`ELIGIBLE_FOR_CANDIDATE_PACKAGING`, `ALREADY_PACKAGED_IN_BATCH_E_K_O`, or `BLOCKED_PENDING_PLATE_OR_DECISION`), Wave 5/6 batch reference, and confirmation that all 6 `#734` quarantined sources/collisions are excluded.

---

## 3. Set A — 12 `NO_SOURCE -> SOURCE_RESEARCHED` Classical W1 Promotion Leads

| Lead ID | Cell (`starId:palaceId`) | Primary Locator & W1 Folio | Exact Classical Han Quote | Passage LF SHA-256 (`passageLfSha256`) | Contracts / Blockers | Eligibility Status |
| --- | --- | --- | --- | --- | --- | --- |
| `SA10-SETA-01` | `kinh_duong:huynh_de` | [`derived-juan2.txt:572`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0004.jpg` R col 10 | `羊玲克害入廟一人，眾吉星加有二三人，陷地全無。` (W1: `羊陀尅害入廟一人眾吉星加有二三人陷地全無`) | `a8341c01bcb7955cc69f92ce932961990e6507797dcbdc778bdb2c785247bf87` | `MDC-SUPGRP/1`, `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPCTX/1`; `SUPGRP_NEVER_COHOST_PAIRS` single-host split rule | `BLOCKED_PENDING_PLATE_OR_DECISION` |
| `SA10-SETA-02` | `da_la:huynh_de` | [`derived-juan2.txt:572`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0004.jpg` R col 10 | `羊玲克害入廟一人，眾吉星加有二三人，陷地全無。` (W1: `羊陀尅害入廟一人眾吉星加有二三人陷地全無`) | `a8341c01bcb7955cc69f92ce932961990e6507797dcbdc778bdb2c785247bf87` | `MDC-SUPGRP/1`, `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPCTX/1`; `SUPGRP_NEVER_COHOST_PAIRS` single-host split rule | `BLOCKED_PENDING_PLATE_OR_DECISION` |
| `SA10-SETA-03` | `hoa_tinh:phu_the` | [`derived-juan2.txt:597`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0006.jpg` L | `火星鈴星入廟加吉無刑，陷地刑克。` | `ef4785fb06668932302a374ca89f06606ad4d96d9e13ba9ffa6933828f184811` | `MDC-SUPGRP/1`, `MDC-SUPSET/1`, `MDC-SUPCTX/1`, `OD-SUPBR-EXT-01` (`hoa_tinh` brightness) | `BLOCKED_PENDING_PLATE_OR_DECISION` |
| `SA10-SETA-04` | `linh_tinh:phu_the` | [`derived-juan2.txt:597`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0006.jpg` L | `火星鈴星入廟加吉無刑，陷地刑克。` | `ef4785fb06668932302a374ca89f06606ad4d96d9e13ba9ffa6933828f184811` | `MDC-SUPGRP/1`, `MDC-SUPSET/1`, `MDC-SUPCTX/1`, `OD-SUPBR-EXT-01` (`linh_tinh` brightness) | `BLOCKED_PENDING_PLATE_OR_DECISION` |
| `SA10-SETA-05` | `ta_phu:no_boc` | [`derived-juan2.txt:729`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0017`–`0018` | `左輔獨守旺相一呼百諾，加羊陀火鈴空劫耗忌背主難招。` | `af43c364ee2709702478f918ae9da375d53d94b13acce8c08d81d9acc3dfe307` | `MDC-SUPCTX/1`, `OD-SUPBR-EXT-01` (`旺相`), `OD-SUP-VERB-HAO-01` (`耗忌`); Batch F `P2:ta_phu:no_boc:1` | `BLOCKED_PENDING_PLATE_OR_DECISION` |
| `SA10-SETA-06` | `huu_bat:no_boc` | [`derived-juan2.txt:730`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0018.jpg` | `右弼獨守成行，加羊陀火鈴空劫耗忌，背主盜財而走。` | `7c0e005758fad98243e33dba7164fbbaad8bcd90319a0d9c4e05dba8be338125` | `MDC-SUPCTX/1`, `OD-SUP-VERB-HAO-01` (`耗忌`); Batch F `P2:huu_bat:no_boc:1` | `BLOCKED_PENDING_PLATE_OR_DECISION` |
| `SA10-SETA-07` | `van_xuong:no_boc` | [`derived-juan2.txt:727`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0017.jpg` | `文昌入廟獨守得力助主，加羊陀火鈴空劫雖有背主。` | `99b21f879e3563a11e19e13f50ebcbcb9e05acd84688ab2a244ce7fd5f0fec57` | `MDC-SUPCTX/1`, `OD-SUPBR-EXT-01` (`文昌入廟`); Batch F `P2:van_xuong:no_boc:1` | `BLOCKED_PENDING_PLATE_OR_DECISION` |
| `SA10-SETA-08` | `van_khuc:no_boc` | [`derived-juan2.txt:728`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0017.jpg` | `文曲入廟得力，陷宮無分，加羊陀火鈴空劫怨主逃走。` | `faae2f547e00b791e7c342c75e5bda3efd547451a34f534fe4bd2c9b38fcffc3` | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-EX1`; clean Tier-1 Batch C `P2:van_khuc:no_boc:1` | `ELIGIBLE_FOR_CANDIDATE_PACKAGING` |
| `SA10-SETA-09` | `loc_ton:tat_ach` | [`derived-juan2.txt:682`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0013`–`0014` | `祿存少年多災，加吉星災少，見羊陀火鈴四肢必傷殘，加空劫玫暗疾延生。` | `07530b69ff978a732dddbdbbe8f91b9eaf46013ed96253ed4c38122dc002df04` | `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-JI`; clean Tier-1 Batch D `P2:loc_ton:tat_ach:1` | `ELIGIBLE_FOR_CANDIDATE_PACKAGING` |
| `SA10-SETA-10` | `kinh_duong:tat_ach` | [`derived-juan2.txt:684`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0014`, `W1-W3-P08`, `W1-W3-P15` | `擎羊有頭瘋之癥，或四肢欠力，頭面破相延壽，加吉星災少。` | `c0c385b451733b33967ec3fbc2356cb1eed69bc515173a132a802bd907f5eb49` | `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-JI`; clean Tier-1 Batch D `P2:kinh_duong:tat_ach:1` | `ELIGIBLE_FOR_CANDIDATE_PACKAGING` |
| `SA10-SETA-11` | `da_la:tat_ach` | [`derived-juan2.txt:683`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0014`, `W1-W3-P08`, `W1-W3-P15` | `陀羅幼年災，磨唇齒頭面，有傷破方可延壽。` | `3df0d82dbdeace5c170a8e1aa6b4558bd4bd6653ad048eede37c39f47fad5dc6` | Host-only unconditional (`RELEASED` in `#728` as `P2:da_la:tat_ach:1`) | `ELIGIBLE_FOR_CANDIDATE_PACKAGING` |
| `SA10-SETA-12` | `hoa_tinh:phu_mau` | [`derived-juan2.txt:843`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0029` R col 1 (`W1-W3-P12`) | `火星獨守孤克，二姓延生，加吉星平和。` | `65dd16a6e8adcb32ced19566a24818580e919d28dc897a646dcd5d706b0c2b13` | `MDC-SUPCTX/1#SUP-SOLO`, `MDC-SUPSET/1#SUP-JI`; clean Tier-1 Batch D `P2:hoa_tinh:phu_mau:1` | `ELIGIBLE_FOR_CANDIDATE_PACKAGING` |

---

## 4. Set B — 8 `BLOCKED_WITH_EVIDENCE` Classical W1 Multi-Source Enrichment Leads

| Lead ID | Cell (`starId:palaceId`) | Primary Locator & W1 Folio | Exact Classical Han Quote | Passage LF SHA-256 (`passageLfSha256`) | Contracts / Blockers | Eligibility Status |
| --- | --- | --- | --- | --- | --- | --- |
| `SA10-SETB-01` | `van_khuc:phuc_duc` | [`w1_juan4_restorations_wave13.txt:13`](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt) / NAJ W1 `v2_f0025` L cols 4–5 | `1 文曲廟旺享福一世安逸加吉星福壽雙全見羊陀火鈴空劫心身也不寧靜` | `a8918f257e514c12984dea7be533d2f22c9293a0adbaaf1f9416c797ca45bbf7` | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1`; restored in Batch K ([`batch-k-supgrp-cohost-ready`](../../supporting-wave5-batches/batch-k-supgrp-cohost-ready)) | `ALREADY_PACKAGED_IN_BATCH_E_K_O` |
| `SA10-SETB-02` | `thien_ma:phu_the` | [`w1_juan4_restorations_wave13.txt:35`](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt) / NAJ W1 `v2_f0006` L col 6 & `W1-W3-P13` | `6 天馬坐妻宮必主得妻才加吉星同主貴美夫婦` | `849eea2f566c8805e2534dffefea69ca5fa4d072d752e47ba021b90397720613` | `MDC-SUPCTX/1`, `MDC-SUPSET/1`; packaged in Batch E ([`batch-e-supset-and-trio-ready`](../../supporting-wave5-batches/batch-e-supset-and-trio-ready)) as `P2:thien_ma:phu_the:1` & `:2` | `ALREADY_PACKAGED_IN_BATCH_E_K_O` |
| `SA10-SETB-03` | `van_xuong:phuc_duc` | [`derived-juan2.txt:806`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0025` L col 3, `W1-W3-P09`, `W1-W3-P10` | `文昌加吉星入廟享福快樂，陷地遇羊陀火鈴空劫，心身俱不得安靜。` | `577e8bcb6ccf0c93d7ad007c8eeac8128bcab2f088559fa08957f200a2c72119` | `MDC-SUPCTX/1`, `MDC-SUPSET/1`, `OD-SUPBR-EXT-01` (`文昌入廟`); Batch J `P2:van_xuong:phuc_duc:1` | `BLOCKED_PENDING_PLATE_OR_DECISION` |
| `SA10-SETB-04` | `ta_phu:phuc_duc` | [`derived-juan2.txt:807`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0025` L col 5 | `左輔加吉星享福獨守，晚年安寧，加羊陀火鈴空劫辛勤。` | `89a5e37c54e26002da67427c5f4bfca510e8a1c127e81488cd29a1dbc1365246` | `MDC-SUPCTX/1`, `MDC-SUPSET/1`, `OPEN_PUNCTUATION_SOLO_ATTACHMENT`; Batch I `P2:ta_phu:phuc_duc:1` | `BLOCKED_PENDING_PLATE_OR_DECISION` |
| `SA10-SETB-05` | `huu_bat:phuc_duc` | [`derived-juan2.txt:808`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0025` L col 6 | `右弼生平福祿全美，加吉星一生少憂，見羊陀火鈴空劫，湊勞心欠安。` | `4498813a4e9f833cf42bb382c7ebb89426634c2a13b835df062ee919f6596daf` | `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPSET/1#SUP-JI`; clean Tier-1 Batch A `P2:huu_bat:phuc_duc:1` | `ELIGIBLE_FOR_CANDIDATE_PACKAGING` |
| `SA10-SETB-06` | `kinh_duong:dien_trach` | [`derived-juan2.txt:784`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0023.jpg` | `擎羊入廟先破後成陷地加空劫退祖業。` | `d6070a1c0f87834ae1c5c5de92fbd9a4c4ef89cd1d52c62f4c2e2b24e0672e43` | `MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-ZONE` (resolved by `SUPBR-BUG-01`); Batch C `P2:kinh_duong:dien_trach:1` | `ELIGIBLE_FOR_CANDIDATE_PACKAGING` |
| `SA10-SETB-07` | `da_la:dien_trach` | [`derived-juan2.txt:785`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0023.jpg` | `陀羅退祖辛勤度日，加吉星先無後有，加空劫全無。` | `e1c49993be2b533778ebb5a4c2d06cb15a4246f0d9c437fff584b2b751f57966` | `MDC-SUPSET/1#SUP-JI`, `MDC-SUPCTX/1#SUP-ZONE` (resolved by `SUPSET-BUG-05`); Batch D `P2:da_la:dien_trach:1` | `ELIGIBLE_FOR_CANDIDATE_PACKAGING` |
| `SA10-SETB-08` | `linh_tinh:phu_mau` | [`derived-juan2.txt:844`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) / NAJ W1 `v2_f0029` R col 2 (`W1-W3-P12`) | `鈴星刑克孤單，二姓安居，重拜父母，入贅過房。` | `7d419175bb91a753baa9d9b99d7f7b4a06cec65d2f54774a93ee927b672be527` | Host-only unconditional (`RELEASED` in V3 as `P2:linh_tinh:phu_mau:1`, witness-enriched by `W1-W3-P11`/`P12`) | `ELIGIBLE_FOR_CANDIDATE_PACKAGING` |

---

## 5. *Toàn Thư* `卷一〈諸星問答論〉` (`J1`) — 4 Classical Mệnh Leads

| Lead ID | Cell (`starId:palaceId`) | Primary Locator | Exact Classical Han Quote | Passage LF SHA-256 (`passageLfSha256`) | Contracts / Blockers | Eligibility Status |
| --- | --- | --- | --- | --- | --- | --- |
| `SA10-J1-01` | `thien_khoc:menh` | [`qing-ku-xu.txt:3`](../../../../knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt) (`J1:KHOC_HU#L3`) | `哭虛為惡曜，臨命最非常。加臨父母內，破蕩賣田莊。若教身命陷，窮獨帶刑傷。` | `4068c3e1083b2777a04b6987bcf95008060571b4c288241c8dc4a62ccd43a928` | `MDC-SUPGRP/1#SUP-GRP` (`CO_HOST_ONLY` pair `thien_khoc` + `thien_hu`); packaged in Batch K as `P2:thien_khoc:menh:1` | `ALREADY_PACKAGED_IN_BATCH_E_K_O` |
| `SA10-J1-02` | `thien_hu:menh` | [`qing-ku-xu.txt:3`](../../../../knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt) (`J1:KHOC_HU#L3`) | `哭虛為惡曜，臨命最非常。加臨父母內，破蕩賣田莊。若教身命陷，窮獨帶刑傷。` | `4068c3e1083b2777a04b6987bcf95008060571b4c288241c8dc4a62ccd43a928` | `MDC-SUPGRP/1#SUP-GRP` (`CO_HOST_ONLY` pair `thien_hu` + `thien_khoc`); packaged in Batch K as `P2:thien_hu:menh:1` | `ALREADY_PACKAGED_IN_BATCH_E_K_O` |
| `SA10-J1-03` | `thien_hinh:menh` | [`qing-hinh.txt:3`](../../supporting-five-foundation/evidence/qing-hinh.txt) (`J1:THIEN_HINH#L3`) | `天刑守命身，不為僧道定主孤刑，不夭則貧。父母兄弟不得全，二限逢之主出家，官事牢獄失財，入廟則吉。` | `5038ef9cbaa6454ed7c639838fd9dbe71d60ca967cf65009d04de53c5ffc9e69` | `OD-SUP-THAN-01#Q1b` (`守命身`), `OD-SUPBR-EXT-01` (`入廟則吉`); Wave 2 bundle [`thien_hinh__menh__TT-QA.json`](../../../supporting-campaign/contextual-wave-2/review-bundles/thien_hinh__menh__TT-QA.json) | `BLOCKED_PENDING_PLATE_OR_DECISION` |
| `SA10-J1-04` | `thien_dieu:menh` | [`qing-dieu.txt:3-6`](../../supporting-five-foundation/evidence/qing-dieu.txt) (`J1:THIEN_DIEU#L3-L6`) | `天姚守身命，心性陰毒，多疑恐、善顏色、風流多婢、主淫。\n入廟旺主富貴多奴，居亥有學識。會惡星破家敗產，因色犯刑。\n六合重逢，少年夭折。若臨限不用媒妁，招手成婚。或紫微吉星加，\n剛柔相濟，主風騷，加紅鸞愈淫，加刑刃主夭。` | `4efec789d5baa3e27e8e761263ce1f45b27dcf3d00332df986d620b596ee97a3` | `OD-SUP-THAN-01#Q1b` (`守身命`), `OD-SUPBR-EXT-01` (`入廟旺`), `MDC-SUPSET/1#SUP-EXING`; Wave 2 bundle [`thien_dieu__menh__TT-QA.json`](../../../supporting-campaign/contextual-wave-2/review-bundles/thien_dieu__menh__TT-QA.json) | `BLOCKED_PENDING_PLATE_OR_DECISION` |

---

## 6. Enforcement of the 6 `#734` Identity & Class D IP Quarantines

Per [`identity-placement-audit.json`](../../../supporting-campaign/supporting-identity-placement-audit-v1/identity-placement-audit.json), all `24` leads pass `#734` quarantine verification with zero identity collisions:

1. **`GR-01` (`GR-01_THIEN_KHONG_VS_DIA_KHONG`):** Every `空劫` reference in `J2` / `W1` `卷之四` (`loc_ton:tat_ach`, `van_khuc:no_boc`, `van_khuc:phuc_duc`, `kinh_duong:dien_trach`, `da_la:dien_trach`, etc.) is mapped exclusively to the hour-branch `Địa Không` (`dia_khong`) + `Địa Kiếp` (`dia_kiep`) pair, never to year-branch `Thiên Không` (`thien_khong`, `駕前天空`).
2. **`GR-02` (`GR-02_LIANGCHONG_HUAGAI`):** Excludes the `太微賦` court metaphor `兩重華蓋` (`w1_taiwei_B.txt:153`) from supporting star `hoa_cai`.
3. **`GR-03` (`GR-03_WUQU_GUASU`):** Excludes `武曲之星為寡宿` (`w1_taiwei_B.txt:81`, `w1_nvming_J.txt:13`) from seasonal star `qua_tu`.
4. **`GR-04` (`GR-04_TAIFU_SANTAI_BAZUO_HOMONYMS`):** Excludes ministerial honorifics `台輔`/`三台`/`八座` in `W1` (`w1_taiwei_B.txt:26`, `w1_tongyuan_D.txt:17`) from `thai_phu`, `tam_thai`, and `bat_toa`.
5. **`GR-05` (`GR-05_AN_QUANG_THIEN_QUY_SILENCE`):** Preserves the Ming `NAJ W1` silence boundary (`v1_f0074`–`v1_f0083`) for `an_quang` and `thien_quy`.
6. **`GROUP-06` (`GROUP-06_XIAOER_ID_HAO_RETRACTIONS_DZ1485_CLASS_D_IP`):** Excludes the 6 retracted `論小兒命` Bác Sĩ misattributions (`XIAOER-ID-01..06`), bare `耗` Song Hao conflations (`HAO-01..03`, `OD-SUP-VERB-HAO-01`), out-of-domain Daozang `DZ1485` ritual texts (`OD-CLASSICAL-SCOPE-DZ1485-01`), and Class D modern copyrighted *Tân Biên* prose (`OD-SRC-TB-01`).

---

## 7. Star-Group Breakdown of the Remaining `463` (`475 - 12`) `NO_SOURCE` Cells

At the Wave 14 census baseline ([`census-wave14.generated.json`](../../../supporting-campaign/contextual-wave-14/census-wave14.generated.json)), `noSourceCells` equals `475` (`948 - 473 = 475`). Subtracting the `12` Set A `NO_SOURCE -> SOURCE_RESEARCHED` classical W1 promotion leads leaves **`463` net remaining `NO_SOURCE` cells** (`475 - 12 = 463`).

### Why Classical *Đẩu Số Toàn Thư* `J1`–`J4` and *Đẩu Số Chí* `W1` Lack Individual 12-Palace Sections for These Groups

Both Ming *Tử Vi Đẩu Số Toàn Thư* (`NAJ W1` `卷之四` `十二宮諸星得地合格訣`, `v2_f0001`–`v2_f0030`) and Qing *Đẩu Số Toàn Thư* (`卷二` `十二宮諸星得地合格訣`, [`derived-juan2.txt:553–846`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt)) organize every non-Mệnh palace chapter around a fixed two-tier template:
1. The **14 Chính Tinh** (`紫微`..`破軍`), followed by
2. The **core 8–10 Lục Cát / Lục Sát / Lộc Mã stars** (`文昌`, `文曲`, `左輔`, `右弼`, `祿存`, `擎羊`, `陀羅`, `火星`, `鈴星`, plus selective `天魁天鉞` / `天馬` and closing temporal `鬥君`).

Neither edition contains 12-palace prose subsections for the Ring-3 Bác Sĩ cycle, the Thái Tuế cycle, the Trường Sinh cycle, or the minor month/hour/seasonal stars:

| Star Group / Ring | Catalog Stars | Possible Cells (`×12`) | Wave 14 `SOURCE_RESEARCHED` | Wave 14 `NO_SOURCE` | Set A Promotion Leads | Net Remaining `NO_SOURCE` (`475 - 12 = 463`) | Structural Reason for Classical 12-Palace Absence |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **1. Ring-3 Vòng Bác Sĩ (`博士十二神`)** | `12` (`bac_si`..`quan_phu_1ee7`) | `144` | `73` | `71` | `0` | `71` | Introduced in `W1 卷之三` (`○安博士十二神訣`) purely as a `祿存`-anchored 12-star placement ring plus pediatric/annual verses (`論小兒命`, `安飛天三殺訣`); zero entries in `卷之四` (`J2:553–846`). |
| **2. Vòng Thái Tuế (`太歲十二神`)** | `12` (`thai_tue`..`truc_phu`) | `144` | `46` | `98` | `0` | `98` | Defined in `W1 卷之三` (`○安太歲十二神訣`) as an annual transit (`流年太歲`) ring; apart from `太歲`/`喪門`/`白虎`/`弔客`/`官符` in `太微賦`/`骨髓賦` verses, minor members (`龍德` `0/12`, `死符` `1/12`, `福德` `1/12`, `直符` `1/12`) have no 12-palace prose. |
| **3. Vòng Trường Sinh (`長生十二神`)** | `12` stages (Layer-1 `boxes[i].trangSinh`, non-catalog) | `0` (in `79`-star matrix) | `0` | `0` | `0` | `0` | Computed in Layer-1 (`tuviRules.mjs:137`, `tsArray.json`) from Five-Element Bureau (`cucId`) on `boxes[i].trangSinh`; in `W1 卷之三` (`○安長生十二神訣`) and `骨髓賦註解` (`本宮生旺死絕`) they act as palace-vitality modifiers rather than star headings. |
| **4. Core-14 Lục Cát / Lục Sát / Lộc Mã** | `14` (`van_xuong`..`thien_ma`) | `168` | `166` | `2` (`thien_ma:no_boc`, `thien_ma:tat_ach`) | `12` | `-10` (10 of 12 Set A leads already promoted in Wave 14 `473` baseline) | All `12` Set A promotion leads belong to Core-14 (`10` promoted in Wave 13 `#722` + `2` W1 `v2_f0004` `kinh_duong/da_la:huynh_de` repairs); only `thien_ma:no_boc` and `thien_ma:tat_ach` lack dedicated `J2`/`W1` palace lines. |
| **5. Minor Month/Hour/Stem/Branch/Seasonal & Fixed-Seat Stars** | `41` (`72` zero-coverage + `44` `#734` silence/homonym + `43` fixed-seat/net + `145` selective-verse) | `492` | `188` | `304` | `0` | `304` | Placed via `安諸星訣` tables (`天德`, `月德`, `天解`, `地解`, `天廚`, `天才`, `天壽`, `流年文星`, `唐符`, `國印`, `破碎`, `解神`, `天官`, `天福`, `劫殺`, `流霞`, etc.) or fixed at `Nô Bộc`/`Tật Ách` (`天傷`/`天使`) and `Thìn`/`Tuất` (`天羅`/`地網`); never given 12-palace tables in `J2` or `W1 卷之四`. |
| **Total (`79` Catalog Supporting Stars)** | **`79`** | **`948`** | **`473`** | **`475`** | **`12`** | **`463`** | **`473 + 475 = 948`; `71 + 98 + 2 + 304 = 475`; `475 - 12 = 463`** |

---

## 8. Verification & Test Suite

All requirements for SA-10 are verified by [`supportingWave6Sa10ClassicalSourceExpansion.test.mjs`](../../../../../backend/test/supportingWave6Sa10ClassicalSourceExpansion.test.mjs):
- Schema and governance locks (`b3.wave6-sa10-classical-source-expansion/1`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `odSrcTb01RawTanBienProseExcluded: true`).
- Exact Wave 14 census arithmetic (`473 + 475 = 948`, `15 + 99 + 359 = 473`, `14 + 1 = 15`, `475 - 12 = 463`, `71 + 98 + 2 + 304 = 475`) verified directly against [`census-wave14.generated.json`](../../../supporting-campaign/contextual-wave-14/census-wave14.generated.json).
- Presence and structure of all **9 mandatory fields** across all `24` leads (`12` Set A + `8` Set B + `4` *Toàn Thư* `J1`).
- Live cryptographic verification of every `fileLfSha256`, `passageLfSha256`, and `secondaryAuditFileLfSha256` against the actual repository source files on disk.
- `#734` 6-group quarantine enforcement and link validation via `checkMarkdownFile`.
