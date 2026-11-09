# KIAN-ZONE: the zone of 見 (and 三方) in palace tails

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. An "AI-preferred" option is a research preference only and must not be cited as a decision. Source: 紫微斗數全書 Juan 2, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (J2; its sha256 is in `occurrences.generated.json`). The transcription is not authenticated, and no rights are cleared. Cell counts come from `unlocks.generated.json` under the [counting rule](README.md#counting-rule). "Ready" means fully source-ready. It never means released.

## Question
When a palace clause says 見羊陀火鈴空劫… ("seeing 羊陀火鈴空劫…"), is the test made on the host palace only, or also on the opposite palace or the tam phương tứ chính?

Three adopted D8-REG conventions bear on this:
- **EX-2:** for meeting verbs, the host palace EXCLUDES, and elsewhere in tam phương tứ chính the result is UNRESOLVED.
- **B3-ADJ-v1-016:** for bare 加 / 見 tails, the host palace is a sufficient gate.
- **DSP-11 / DSP-64:** the zone itself is unruled.

Because EX-2 leaves the zone arm UNRESOLVED, a 見 tail that is an exclusion keeps every unit in the cell withheld on charts where a listed star sits in the zone but not in the host. This is the KIAN_ZONE blocker.

## J2 occurrences
`terms.KIAN` lists all 68 occurrences of 見, 55 of them in the palace sections. In the palace sections 見 has three uses:
1. **A tail verb, in parallel with 加.** Examples: J2:557 見羊陀火鈴空劫孤單, J2:584, 619, 621, 643, 645, 681, 717, 731, 745, 787, 795, 808, 809.
2. **A plain verb meaning "results in".** Examples: J2:611 加羊陀火鈴空劫見刑克, J2:647 見成家計, J2:779 但見有進退.
3. **An explicit zone.** J2:116 空亡惡曜三方見 and J2:693 並三方有兇殺.

Tail occurrences in the blocked cells:

| J2 | Window | Cell |
| --- | --- | --- |
| 584 | 天府相生寵愛夫主貴，見羊陀火鈴空劫遲娶免刑 | phu_the:thien_phu |
| 619 | 見羊陀火鈴空劫必克 | tu_tuc:thien_tuong |
| 621 | 見羊陀火鈴空劫全無 | tu_tuc:that_sat |
| 622 | 見羊陀相生有製，無製見空劫火陀少子 | tu_tuc:pha_quan, tu_tuc:tu_vi |
| 693 | 加羊陀並三方有兇殺死於外道 | thien_di:liem_trinh |
| 717 | 若見空劫怨主會走 | no_boc:thien_dong |
| 745 | 見空劫平常 | quan_loc:thien_phu |
| 795 | 見火鈴星安逸，加羊陀操心得力 | phuc_duc:vu_khuc |

## How the Quanshu itself uses the term
- **J2:601-603 is the Tử Tức method passage.** It separates the palaces explicitly:
  - 若加羊陀火玲空劫殺忌 → the host palace;
  - 次看對宮有沖刑否 → the opposite palace, named;
  - 又看三方四正 → the wider zone, named.
  - When the edition means a zone beyond the host, it names it.
- **J2:628** 如對宮有吉星多無殺沖 also names 對宮 explicitly.
- **J2:795** 見火鈴星安逸，加羊陀操心得力 uses 見 and 加 in parallel for stars of the same class. The two verbs work as synonyms for presence.
- **J2:664 (疾厄 method)** 加羊陀火鈴空劫化忌守照 uses 守照 ("held or illuminated") where both the host and the opposite are intended.

## Options
| Option | Reading | Source support |
| --- | --- | --- |
| KIAN-A (AI-preferred) | In a palace-section tail, 見 = presence in the host palace, as with 加 (EX-2 alternative NO_ZONE, "ZONE_TO_HOST"). An explicit 三方 / 對宮 / 照 keeps its named zone. | J2:601-603, 628, 795 |
| KIAN-B | 見 = host + opposite palace (B3-ADJ-v1-016 alternative HOST_PLUS_OPPOSITE) | 見 means "to see"; J2:664 守照 |
| KIAN-C | 見 = the whole tam phương tứ chính (DSP-64 ZONE_TAM_HOP) | J2:116 三方見 |
| KIAN-D | Status quo (EX-2: the zone arm stays UNRESOLVED) | — |

- Under KIAN-A, a 見 exclusion arm is NO_MATCH when no listed star is in the host palace. An adverse 見 tail as its own unit applies on host presence.
- Under B and C, the arm needs the zone predicate, which the engine can compute: opposite palace and tam hợp. The cells would unlock, but each would serve fewer charts.
- No option drops the adverse tail.

## Cells
- **Need KIAN (9):** no_boc:thien_dong, phu_the:thien_phu, phuc_duc:vu_khuc, quan_loc:thien_phu, thien_di:liem_trinh, tu_tuc:pha_quan, tu_tuc:that_sat, tu_tuc:thien_tuong, tu_tuc:tu_vi.
- **Ready with KIAN alone:** none.
- **Ready with KIAN + D1-B (6):** phuc_duc:vu_khuc and the five D1-B-only cells.
- **Ready with KIAN + SHA (+ D1-B):** tu_tuc:thien_tuong. D1B + SHA + KIAN gives 86 cells, tied with the frontier's 3-decision set D1B + SISHA + D3.
- **Other cells need more:**

| Cell | Also needs |
| --- | --- |
| phu_the:thien_phu | SHENGZHI |
| tu_tuc:that_sat | JI + H5, and an unmapped contradiction (never ready here) |
| thien_di:liem_trinh | 兇殺, which no option here decides (counted as never ready) |
| quan_loc:thien_phu | HAO and D-1 rows that D1-B does not fully determine |
| no_boc:thien_dong | D-1 rows that D1-B does not fully determine |
