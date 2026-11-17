# Phụ Tinh Wave 6 — `W1`/NAJ Source Expansion & Authentication (2026-11-17)

> **Status:** Research index & source authentication (`NO_ADOPTION`, `NO_RELEASE`). Expands `SOURCE_RESEARCHED` from **223** to **225** (+2 verified `W1` cells) and authenticates NAJ `子060-0001` locators and cross-witness conflicts.

## 1. Newly Researched `NO_SOURCE` Cells (+2 from `W1` NAJ Ming Print `子060-0001`)
1. **`luc_si:menh`** (`w1_tongyuan_E.txt:133`, 冊2 `4469314` frame 58R col 3, 卷五 `擎羊`; corroborated by `derived-juan3.txt:472`):
   - `擎羊逢力士李廣難封〔甲生人命卯丙人命午庚人命酉壬人命子方論吉多平常加殺凶〕`
   - Attribution: `GROUP` (`COSTAR`: `kinh_duong` + `luc_si` in `menh`). Blockers: `COSTAR_RELATION_SCOPE`, `SINGLE_PASS_AI_TRANSCRIPTION_NOT_HUMAN_VERIFIED`, `AUSPICIOUS_SET_UNDEFINED`, `SHA_SET_UNDEFINED`.
2. **`quan_phu_f9:menh`** (`w1_gusui_G.txt:28`, 冊1 `4468520` frame 46L col 5, 卷二 `斗數骨髓賦註解`):
   - `官符太歲公冶有縲絏之憂 〔身命宮二星坐守及二限又遇官符等殺依此断〕`
   - Attribution: `GROUP` (`COSTAR`: `quan_phu_f9` + `thai_tue` in `menh`/`than` + `二限`). Blockers: `COSTAR_RELATION_SCOPE`, `THAN_SCOPE_MENH_COMMA_THAN`, `LIMITED_TEMPORAL`, `SINGLE_PASS_AI_TRANSCRIPTION_NOT_HUMAN_VERIFIED`.

## 2. `W1`/NAJ (`子060-0001`) Source Authentication & Conflicts
- **Witness:** National Archives of Japan (国立公文書館), Call No. **`子060-0001`** (`漢15856`), Catalogue `https://www.digital.archives.go.jp/file/1078787`, 冊1 (`4468520`, 129 frames), 冊2 (`4469314`, 137 frames).
- **Rights:** NAJ `secondary-use` allows free reproduction/modification/redistribution with attribution (`国立公文書館所蔵`), but `RELEASE_AUTHORIZED` remains `NO` (`imageReuseTermsChecked: false`, AI visual transcriptions not human-verified).
- **Authenticated Conflicts:**
  - `quan_phu_1ee7:thien_di`: `W1` (`w1_gusui_G.txt:226`, 冊1 `7R` col 5) prints **`官府`** (`官府加刑殺於遷移離鄉遭配`), conflicting with `WS1` (`WS1_ROW_VERIFICATION.json:124`: **`官符`**).
  - `quan_phu_f9:thien_di`: `W1` (`w1_tongyuan_H.txt:77`, 冊2 `63L` col 7) prints **`羊刄`** (`七殺羊刄二官符離鄉遭配〔當生及流年官符是也又行 / 歲限在遷移宮〕`), diverging from `J3:453` (`流羊`).
  - `bach_ho:menh`: `W1` (`w1_gusui_G.txt:228` 冊1 `7R` col 7–8; `w1_tongyuan_E.txt:135` 冊2 `58R` col 5) agrees verbatim with `J3:474` (`羊鈴坐命流年白虎災傷`).
  - `loc_ton:thien_di` (`w1_shisi_A.txt:74`, `w1_tongyuan_E.txt:182`, `w1_tongyuan_H.txt:74`) and `thien_ma:phu_the` (`w1_tongyuan_E.txt:192`, `w1_tongyuan_H.txt:87`) agree verbatim with `J3:510` and `J3:518`.
