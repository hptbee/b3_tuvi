# G1 — Original scan access and conditional arithmetic

Original source: 紫微斗數全書, Ming print, NAJ 內閣文庫 子060-0001, 冊2 viewer `https://www.digital.archives.go.jp/img/4469314`. Exact upstream reference is the pinned [Classical V1 spec](../../../engineering/time/classical-dai-han-spec.json) `/sources/0` and `/witnessCharts/rows`. The current task attempted the viewer and six IIIF frame images by direct HTTPS GET. All returned HTTP403 HTML error documents, never images. No browser tool is configured here. [image-access.json](evidence/image-access.json) records URLs/status/content types/byte counts/response hashes. An error document's hash is not a scan hash.

The image URL pattern is inherited from the study, expanded mechanically by frame number. Because viewer/metadata/image access failed, resource IDs and page alignment could not be newly confirmed. HTTP403 does not prove a particular denial cause, that an image exists at the expanded URL, or that the inherited reading is wrong. No alternate edition is silently substituted.

| Requested half-frame | Inherited chart label / age | Current image verification |
|---|---|---|
| 103R | 石崇 /43 | BLOCKED; inherited entry-age quotation 四十三歲 not newly read |
| 103L | 范丹 /75 entry | BLOCKED; inherited 七十五歲 not newly read |
| 100R | 司馬遷 /26 | BLOCKED |
| 100L | title unclear /53 | BLOCKED; title remains unclear |
| 102R | 張溫 /31 | BLOCKED |
| 102L | 杭寬 /51 | BLOCKED |
| 105R | 和尚 /43 | BLOCKED |
| 118L | 呂太后 /68 | BLOCKED |
| 101R | 項濟川 /61 | BLOCKED; anomaly retained |

Each [image-findings.authored.json](image-findings.authored.json) entry pins the exact inherited JSON record and explicitly sets fresh character readings to null. The original scan characters, birth details, Mệnh, Cục, sex/year polarity, physical palace markers and title cannot be independently re-established from the inaccessible images. Unresolved characters stay unresolved; no OCR is invented.

Conditional arithmetic in [research-evidence.json](research-evidence.json) recomputes from those **inherited, unverified inputs**:

```text
k = floor((nominalAge - Cục)/10)
d = +1 for 陽男/陰女, otherwise -1
classical branch = mod(Mệnh + d*(k+1), 12)
modern branch = mod(Mệnh + d*k, 12)
range = [Cục+10k, Cục+10k+9]
```

Eight inherited printed-palace labels agree with the adjacent-anchor calculation; none with the Mệnh-anchor calculation. 項濟川's inherited 陰男/Cục6/Mệnh酉/age61 gives classical 卯, modern 辰, versus inherited printed 寅. These counts are conditional consistency checks, **not independent re-verification** of nine source charts or proof that the modern school is invalid.

范丹: the earlier study reports death-year 甲子 versus printed death-age77, while entry75 and 小限77 are mutually consistent. No birth/death chronology is reconstructed here because the scan cannot be reread; do not choose a typo or silently repair the age/year. 項濟川: do not reverse polarity/direction simply to force a fit. Required evidence is a new legible image reading of year pillar, sex, Cục, Mệnh, death/entry-age prose and each marker.

The Quanshu adjacent anchor and Qing direction words have separate direct text evidence. Start age=Cục and nominal-age interpretation remain **CLASSICAL_IMPLIED**, inherited from example-chart inference; no located general rule sentence is added by this task. G1 stays BLOCKED, with an exact reacquisition checklist rather than a passing verification claim.
