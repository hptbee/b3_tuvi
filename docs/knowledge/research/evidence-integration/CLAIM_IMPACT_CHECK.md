# Fourteen-claim impact check

Machine-readable: [claim-impact-check.json](claim-impact-check.json).

- `interpretation-claims.json` is byte-identical (LF) to the Batch 34 pin.
- All 14 claims are faithful to their pinned span and decision files: `approvedForInterpretation: true`, `releasePermission: withheld`, `expertVerified: false`.
- No wording, predicate, approval, binding hash or claim identity was changed.

| Claim | Variant in another witness (W1, AI-only) | Clause used by approved wording? | Predicate evaluated | Predicate affected? | Future re-review |
| --- | --- | --- | --- | --- | --- |
| interp-quanshu-phu-the-thien-tuong-host | 也尅 for anchor 刑克 | No (unevaluated tail) | `star_present(phu_the, Thiên Tướng)` | No | Not required; note it |
| interp-quanshu-phu-the-thien-luong-host | 天同〻(〻)氣 for 天同同和氣; 終 for 朵 | No | `star_present(phu_the, Thiên Lương)` | No | Not required; record 終 as an alternative |
| interp-quanshu-dien-trach-thien-co-host | 田園 for 田莊 | No | `star_present(dien_trach, Thiên Cơ)` | No | Not required |
| interp-quanshu-phuc-co-cu-host | 天機 entry: 巨門勞力欠安 without 同. 巨門 entry: 天機同心忙不安 agrees. Tail: 多憂 without 生平. | Yes (勞力欠安, 心忙不安) | `same_palace(phuc_duc, [Thiên Cơ, Cự Môn])` | No: the relation stays explicit through the reciprocal 天機同 | **Recommended, low priority**: record both anchor variants after human glyph confirmation |
| interp-quanshu-quan-loc-co-cu-dau-host, interp-quanshu-quan-co-cu-mao-host | 退官卸職 for 退宮卸職 (W1-R34, single AI read; Batch 34 had listed it as reported/unverified) | No (adverse tail) | as approved | No | Not required; note it |
| interp-tu-phu-dong-cung-giap-menh | W1 not applicable (Tân Biên Phú Giải 57) | — | — | No | — |
| The other 7 claims | Agreement reported by PR #78 from an overview read; **not re-verified** in this run | — | — | No | — |

None of these is a proven risk. Every variant rests on AI readings of one copy, and no human glyph confirmation exists.
