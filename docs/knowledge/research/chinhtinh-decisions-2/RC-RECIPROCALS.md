# RC: reciprocal contradictions between co-host entries (CO-1 beyond Tài Bạch)

> **Status: AWAITING OWNER.** AI-prepared research packet (Claude, claude-opus-5-5). This is not an owner decision, adoption, editorial verification or release. An "AI-preferred" option is a research preference only and must not be cited as a decision. Source: 紫微斗數全書 Juan 2, `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` (J2; its sha256 is in `occurrences.generated.json`). The transcription is not authenticated, and no rights are cleared. Cell counts come from `unlocks.generated.json` under the [counting rule](README.md#counting-rule). "Ready" means fully source-ready. It never means released.

## Question
Two stars can share a palace, and each star's entry can describe that pair. When the two entries give different counts or opposite polarity for the same pair, what is served when the user selects the star? [CO-1](../v3-p2-tai-bach-decisions/CO-1-OPPOSITE-RECIPROCALS.md) asks this for Tài Bạch. CO-1 is routed to D-8a and is not adopted.

## J2 occurrences (the four remaining contradictions)
| Cell | Clause in this star's entry | Reciprocal clause in the co-host's entry | Kind |
| --- | --- | --- | --- |
| huynh_de:pha_quan | J2:567 武曲同二人; 紫微同二人 | J2:557 破軍七殺同有一人 (Vũ Khúc entry); J2:554 破軍同亦有三人 (Tử Vi entry) | Count (2 against 1; 2 against 3) |
| no_boc:vu_khuc | J2:716 天相同得力 | J2:723 武曲同怨主 (Thiên Tướng entry) | Polarity |
| phu_mau:thai_duong | J2:823 天梁同無刑 | J2:833 太陽同克遲 (Thiên Lương entry) | Polarity |
| tat_ach:liem_trinh | J2:670 七殺破軍天府同災少 | J2:676 廉貞同主目疾 (Thất Sát entry) | Polarity (health) |

## How the Quanshu itself uses reciprocals
- The edition does not reconcile its reciprocals. It writes each star's entry from that star's point of view.
- In J2:557 the Vũ Khúc entry names 破軍七殺同 as a single compound. That pair-and-third-star case is not the 武曲 + 破軍 pair as such. The count conflict on 武曲 + 破軍 may therefore be partly an artefact of how the clause is cut. Disclose this.
- J2:818 (Phụ Mẫu method) gives a reconciliation principle for one palace: 先有本宮某星主刑克，又加惡殺的以刑克斷之. It favours the adverse reading when a further adverse star is present. It is not a general reciprocal rule.

## Options
| Option | Reading | Effect | Policy |
| --- | --- | --- | --- |
| RC-A | CO-1 withholds the pair (status quo) | Nothing unlocks. | — |
| RC-B (AI-preferred) | REPORT_BOTH: both clauses are shown together as CONTESTED, each attributed to its entry | The four cells lose this blocker. | Keeps the adverse reading visible (OD-INTERP-02). Both counts are shown and never netted (domain contract: no net polarity). |
| RC-C | Specific over general: each star's own entry governs its selection | The four cells lose this blocker. | On selection of the favourable star, the adverse reciprocal is hidden. Audit J H3 flags this for polarity pairs. |

RC-C is the AI preference in the Tài Bạch CO-1 packet. RC-B is preferred here because three of the four conflicts are polarity conflicts, and one of those concerns health. The owner should rule the two packets consistently.

## Cells
- **Need RC (4):** huynh_de:pha_quan, no_boc:vu_khuc, phu_mau:thai_duong, tat_ach:liem_trinh.
- **Ready with RC alone:** none.
- **Ready with RC + D1-B (6):** no_boc:vu_khuc and the five D1-B-only cells.
- **The other three need more:**

| Cell | Also needs |
| --- | --- |
| huynh_de:pha_quan | SHA, and D-1 rows that D1-B does not fully determine |
| phu_mau:thai_duong | SISHA, and D-1 rows that D1-B does not fully determine |
| tat_ach:liem_trinh | JI, SHA and KONG, and D-1 rows that D1-B does not fully determine |
