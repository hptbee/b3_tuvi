# Erratum E-4 to domain-expansion-v1

The research packet `docs/knowledge/research/domain-expansion-v1/` and its [ERRATA.md](../../../../knowledge/research/domain-expansion-v1/ERRATA.md) are historical and frozen on `main`. Research CI forbids extending them in place, so this correction lives with the board record that produced it ([DECISIONS](DECISIONS.md)). It is a research correction only: not an approval, and it changes no claim, binding or runtime entry.

## E-4: the DE-P2-09 flank reading is rejected (corrects E-2)

- **What E-2 said.** The tail of J2:783 that names Kình Dương and Đà La could be read "as flanking or tam phương". On that reading it fires on every positive chart (90 of 90).
- **Correction.** "Flanking" and "tam phương" are not equivalent. Kình Dương and Đà La always flank the Lộc Tồn palace and are never in its tam phương; that follows from how they are placed (Lộc Tồn ±1), so the cohort counts (0 of 90, 90 of 90) only illustrate it. Only an explicit flank reading would fire them, and the edition gives none:
  - **Wording:** the edition has its own word for flanking (J2:477), and J2:783 does not use it.
  - **Lộc Tồn essays:** J2:442 and J2:447 leave Kình and Đà out of what Lộc Tồn fears (but see E-5 on J2:436 and J2:439). The Hóa Lộc essay includes them (J2:521), and there they can actually co-occur.
  - **Stock formula:** the same tail recurs in 8 of the 11 Lộc Tồn palace entries and in the Ming L656.
- **Status.** The flank reading is rejected by both board members. Confidence is LOW-MEDIUM after E-5 below. DE-P2-09 remains ABSTAIN_INSUFFICIENT_EVIDENCE for a different reason. The board found host plus opposite palace (J2:436 沖照; Ming W1E:185) the better-supported zone. It still lacks a CO-1 coding of the Điền Trạch co-host clauses by two independent coders.
- **Effect on E-2's headline.** The "flank" row (DE-P2-09 contributes nothing; max safe gain 74) no longer describes a live reading. Under host plus opposite, DE-P2-09 alone is net 34 and gain 20, before CO-1. These are hypothetical figures; no entry exists.

## Evidence receipt

The findings come from board members E1 and E2 (`claude-opus-5-5`, separate contexts). E2's reading of the Ming print (NAJ 子060-0001) is a single-pass AI visual read, not human-verified. The figures were computed with the production engine, read-only.

## E-5: counter-evidence to E-4 (independent domain review)

E-4 cited the evidence selectively. Two lines of the same edition cut against the flank rejection:
- **J2:439**, the Lộc Tồn Mệnh verse between the cited 436 and 442, reads 陀火交加. It uses 加 with Đà in a Lộc Tồn configuration, where Đà can only be in a flanking palace. E1 had noted this line as a co-factor, but E-4 and the synthesis dropped it.
- **J2:436** has 逢諸殺, a generic list of malefics that conventionally includes Kình and Đà. So 436 does not cleanly "leave them out".
- The verbs in the eight stock-formula lines vary (加, 見, 會), so the absence of 夾 is weak evidence.

The stock-formula argument (8 of the 11 Lộc Tồn entries, plus the Ming L656) remains the strongest reason for the rejection.

**Consequences:**
1. Confidence in the rejection is lowered to LOW-MEDIUM.
2. Rejecting the flank reading can only add matches to a future DE-P2-09 entry, so that entry must carry a fail-closed flank co-factor placeholder: Đà La or Kình Dương flanking together with Hỏa Tinh or Linh Tinh gives UNRESOLVED (J2:439).
3. No entry exists, so there is no runtime effect today.
