# Handoff to Codex — reproducible verification and proposed (unapplied) updates

Nothing here has been applied. Each update needs independent verification and the separately authorised integration process.

## 1. Re-acquire the witness

1. Open the catalogue search `https://www.digital.archives.go.jp/search?kw=紫微斗數`. Expect 3 hits: 新鋟希夷陳先生紫微斗数全書, 請求番号 子060-0001, 2冊, 刊本:明, 旧蔵者 紅葉山文庫.
2. Viewer pages: 冊1 `https://www.digital.archives.go.jp/img/4468520`, 冊2 `https://www.digital.archives.go.jp/img/4469314`. Each viewer HTML embeds the frame list (`"contentName":"M…_NNNN.jp2"` with a `C…` content id).
3. IIIF Image API base: `https://www.digital.archives.go.jp/content/item/da12/<contentId>/iiif/<contentName>/<region>/<size>/0/default.jpg` (Image API 2, level 1; `info.json` available). The old `das/meta/F1000000000000101426` URL now returns 404.
4. [witness-image-manifest.json](witness-image-manifest.json) lists 31 regions with the exact URL, byte size and SHA-256 observed on 2026-10-18. Repeated fetches returned identical sizes. A hash mismatch later means the server output changed, not necessarily the evidence.

If the cloud proxy still denies this host (Batch 21 saw CONNECT 403), verification needs a local session or another permitted route. Do not mark the witness unavailable from a proxy error.

## 2. Independent re-reading checklist

| # | Region(s) | Verify exactly |
| --- | --- | --- |
| V1 | `W1-R13`, `W1-R14` | 天同 官祿 full string; especially 太陰同加, 天梁, 胥吏 and the 後太/大 glyph |
| V2 | `W1-R15` against `W1-R16`, `W1-R17` | 吏 versus 更 morphology |
| V3 | `W1-R19` | 天機 官祿 為良不見 |
| V4 | `W1-R02`–`W1-R04` | Q&A 喜壬乙生人 (no 丙); 不宜六庚生人 / 居酉地 across the page break |
| V5 | `W1-R06`–`W1-R08` | prose 若在亥地庚生人下局; 更使羊陀鈴忌 (no 火; 使 or 便); 丑未 row with 丙 |
| V6 | `W1-R09`, `W1-R10` | 天府 妻妾 …遲娶免刑紫微同 / 諧老; that the two pages are consecutive (folio numbers in the 版心) |
| V7 | `W1-R20` | 貪狼 田宅 including 但恐火焚屋宅 |
| V8 | `W1-R21`, `W1-R27`, `W1-R28` | claim-span variants 也尅, 終不和順, 天同〻氣, 田園, 巨門勞力欠安 |
| V9 | `W1-R01`, `W1-R31` | 卷首 attribution; the unread two-character publisher name |

Also needed: (a) folio numbers for each cited half-leaf, which this packet gives only as viewer frames; (b) a check of the archive's image-reuse terms before storing any image.

## 3. Proposed updates (do not apply without verification and authorisation)

| Target | Proposal |
| --- | --- |
| `docs/knowledge/sources.json` | Add an *edition* record for W1 under the existing Quanshu work identity: holding 內閣文庫 子060-0001, title as on the 卷首, 刊本:明, locators above. Keep the iztro transcription as a separate edition. Do not mark either edition "authenticated archetype". |
| B19D20 (latest in Batch 24 `dispositions.json`) | Add an observation: W1 wording, glyph-control evidence and H4 as a *hypothesis*. Keep the status unresolved unless an authored gloss settles 太陰同 and the scope of 陷宮. Keep the retained iztro string untouched. |
| B19D19 | Add an observation: 亥/酉 both attested in W1 across 卷三/卷一; the copying-error-after-W1 explanation is falsified; list the new 丙/火/使 variants. Status stays unresolved. |
| KRB19-PT-PHU | Add a witness-variant note: W1 紫微同諧老 against 晚娶得諧老. Review any statement that relies on 晚娶 as an independent clause. |
| KRB14-DT-THAM | Add a witness-agreement note: the terminal 火焚 exception is attested in W1. |
| 14 approved claims | **No change.** Optionally attach a separate review-only note listing the four span variants, so a future Source Review sees them. Approval, binding and release state stay as they are. |
| Daozang DZ1485 | Record as an inspected non-applicable witness so it is not re-proposed. |

## 4. Required validation for any integration

- Re-read V1–V9 with a reviewer independent of this packet. Record agreements and disagreements; do not treat this packet's reading as the second reviewer.
- Run the existing batch validators, `node scripts/check-doc-links.mjs`, and history/index continuity checks. No runtime tests are needed unless runtime data changes, which nothing here proposes.
- Keep W1 counted as **one** witness. It must not raise the authored-comparison count, which needs a named independent author.
