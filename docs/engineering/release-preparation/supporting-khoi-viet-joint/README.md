# Thiên Khôi and Thiên Việt — joint 魁鉞 general text (OD-SUP-KV-01)

This folder registers the general records `supporting-stars-v1.thien_khoi` and `supporting-stars-v1.thien_viet`. Both carry the same public text: what the 《紫微斗數全書》 says of the two stars together. The owner authorized this in [OD-SUP-KV-01](../../../planning/adoption/OD-SUP-KV-01.decision.md) (point 1).

- **Palace lines (point 2).** Lines whose subject is 魁鉞 in a function palace are not encoded. B3 never places the two stars in one palace, and the source does not say how such a line applies.
- **Pair identity (point 3).** No pair identity is added.
- **Ming/Qing variants (point 4).** Where the witnesses differ, nothing is presented as a reading until the Ming reading is read from the page image. The one such clause (J3:495, 痼疾) is only disclosed.

## Sources

| Id | Witness | Lines used |
| --- | --- | --- |
| `KV-J2` | Qing 全書 卷二, iztro pinned transcription (`derived-juan2.txt`) | 85–86 (吉星, not 正曜; 屬火), 449 (魁鉞 section) |
| `KV-J3` | Qing 全書 卷三, iztro pinned transcription (`derived-juan3.txt`) | 492–496 (formations; 495 disputed), 505 (左右魁鉞) |
| `KV-WS1` | Qing 全書 卷一, zh.wikisource oldid 7913704, 諸星問答論 (pinned excerpt) | answer on 天魁天鉞 |
| `KV-W1-GUSUI` | W1 Ming print (NAJ 子060-0001), 骨髓賦, single-pass AI transcription | 魁星臨命位列三台 with its interlinear note, which reads it with both 魁 and 鉞 (cited as identity evidence) |

Source authentication and rights stay `UNRESOLVED`.

## Review history

- **Editorial version `.1`** (digest `6058b4ef…`) was rejected by all four independent reviewers, two per record. None of these rejections was recorded in the ledger, because nothing had been merged. Every report is committed in full under [`supporting-release-audit/unrecorded-reviews/`](../supporting-release-audit/unrecorded-reviews/INDEX.json), with its full sha256. Their main findings were:
  - one HIGH finding: a women's-chart clause (加惡殺…不免私情淫佚) was applied to everyone;
  - dropped conditions: 坐貴向貴, 更迭相守, the Mệnh condition of J3:496, and the Mệnh/Thân-only condition of the 大抵 sentence;
  - softened strength: 必 rendered as "thường", 不免 as "khó tránh";
  - omitted favourable clauses;
  - an uncited claim about the Ming commentary;
  - image-check status stated in the public text.
- **Version `.2`** (digest `7e69b67b…`) addressed every HIGH and MEDIUM finding and most LOW ones. Four new reviewers returned two approvals (Thiên Việt) and two rejections (Thiên Khôi). The rejections were valid and apply to the shared text:
  - the J3:505 note's "three stars in Mệnh" had been rendered as four stars in Mệnh;
  - the hung tinh / Hóa Kỵ reading had lost its Mệnh/Thân condition.
  None of these v2 reports was recorded.
- **Version `.3`** (digest `94c47afb…`) fixed both of those findings and several LOW points. Four new reviewers returned one approval and three rejections, each on a valid condition defect in the shared text:
  - the conditions sentence generalised the "no hình sát" condition of one formation;
  - it did not say whether one star in Mệnh is enough;
  - two theme labels dropped their conditions.
  None of these v3 reports was recorded.
- **Version `.4`** (digest `bce228b6…`) fixed all three defects. All four new independent reviewers approved it, and the approvals were briefly recorded on the unmerged branch. An independent audit (Fable, advisory) then found two problems:
  - the disputed clause was still published as an *unfavourable* theme, which took a side the decision leaves open (point 4);
  - the earlier reports were not in the repository.
  The version `.4` approvals were therefore removed from the ledger before merge, and all reports moved to `unrecorded-reviews/`.
- **Version `.5`** (digest `f092382c…`) made the disputed theme neutral and fixed several LOW points. Two reviewers approved (Thiên Khôi) and two rejected (Thiên Việt). The rejections were valid: the note 如吉方論 had been rendered as an analogy instead of a condition. No version `.5` report was recorded.
- **Version `.6`** (digest `420916f4…`) fixes that and tightens the theme labels. All four new independent reviewers approved it, two per record, with no HIGH or MEDIUM findings. For each record the `.A` report is recorded in the ledger (`ai-reviews/<starId>-420916f4bbaf.json`) and the `.B` report is filed as its second review. Both records are RELEASED.

Every report that is not a ledger decision (versions `.1` to `.5`, 20 reports) is committed in full under [`supporting-release-audit/unrecorded-reviews/`](../supporting-release-audit/unrecorded-reviews/INDEX.json). The short tables below are kept for reference.

| Report (v1, all rejected) | sha256 (first 16) |
| --- | --- |
| `thien_khoi.kv1.A` | `49e0185d94bf82a7` |
| `thien_khoi.kv1.B` | `35ac42da9d3b47cc` |
| `thien_viet.kv1.A` | `1b1f7731c9044615` |
| `thien_viet.kv1.B` | `2af75dacc0ffde6a` |

| Report (v2) | Decision | sha256 (first 16) |
| --- | --- | --- |
| `thien_khoi.kv2.A` | rejected | `6a2bd07bfd0d90b7` |
| `thien_khoi.kv2.B` | rejected | `41b66159cfc0f761` |
| `thien_viet.kv2.A` | approved | `e2cabc51dbe2953b` |
| `thien_viet.kv2.B` | approved | `166acb213c2a0fe5` |

| Report (v3) | Decision | sha256 (first 16) |
| --- | --- | --- |
| `thien_khoi.kv3.A` | rejected | `700436dfe41c5665` |
| `thien_khoi.kv3.B` | rejected | `a2dbc95fb28d9b87` |
| `thien_viet.kv3.A` | approved | `6a7013ba1db982ae` |
| `thien_viet.kv3.B` | rejected | `6d5d13a855d56855` |

| Report (v4) | Decision | sha256 (first 16) |
| --- | --- | --- |
| `thien_khoi.kv4.A` | approved | `8c3388b45744b97f` |\n| `thien_khoi.kv4.B` | approved | `9d0efb2f6cadaee5` |\n| `thien_viet.kv4.A` | approved | `1b412254da4f3c72` |\n| `thien_viet.kv4.B` | approved | `524d6d618b4c0be1` |\n