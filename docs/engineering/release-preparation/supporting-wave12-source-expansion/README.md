# Wave 12 Supporting-Star Classical Source Expansion & Rights Triage (Track A)

> **Status:** `INERT_SOURCE_DISCOVERY_AND_TRIAGE_ONLY` — `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `releaseAuthorized: false`.
>
> **Scope Isolation:** Exclusive Track A package under `docs/engineering/release-preparation/supporting-wave12-source-expansion/`. Zero mutations to `v3-release.v1.json`, `CURRENT_STATUS.md`, `runTests.mjs`, or `docs/knowledge/**`.

## 1. Deliverables & Canonical Digests

| File | Role | `packageSha256` (Canonical JSON) | File `lfSha256` |
| --- | --- | --- | --- |
| [`build-and-verify.mjs`](./build-and-verify.mjs) | Deterministic `--write` / `--check` builder, live `ENGINE_CAST` witness verifier, editorial/policy precheck, and LF-only guard | n/a | Verified LF-only |
| [`wave12-supporting-source-discoveries.v1.json`](./wave12-supporting-source-discoveries.v1.json) | **43** distinct net-new Supporting-Star × functional-palace classical source discoveries strictly outside the 178-cell pipeline | `7d143dfdfa1677de8547ce9cb691fb2217434d3c163d89e5d7f76ffc6a2c692f` | `827907358858eb59a53a6e0a0e2b4093844b1b885ccd8e3546ef4142013563f5` |
| [`wave12-source-rights-triage.v1.json`](./wave12-source-rights-triage.v1.json) | Evidence-driven Source Authentication & Rights Triage across **28** Clean Tier-1 cells, **3** Stage 4 (`HW-02`/`HW-06`) plate-gated units (**2** cells), **43** Wave 12 discovered cells, and **6** boundary/quarantined sources (**73** distinct cells triaged) | `bf8ff318d00f1835ca658b7cabf677d1236f25af3ff1f29e2b9d52691d961bdb` | `d729c3262139405ae1efa03f8727e7830ea606760123b2c4fbf5087145c2de01` |
| [`SOURCE_PROVENANCE_AND_RIGHTS_TRIAGE.md`](./SOURCE_PROVENANCE_AND_RIGHTS_TRIAGE.md) | Detailed edition-transmission chains, bibliographic witnesses, textual variants, rights layers, and human/Owner decision gates | Pins both `packageSha256` digests | Verified LF-only |

## 2. P0 Classical Source Expansion Summary (`43` Net-New Cells)

Checked programmatically against [`ownership-and-948-cell-partition.v1.json`](../supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json) (`lfSha256: 8a134bd6a244b0a2250da764c6c98e289c3944ddd5e1c5f0a004bb37b0997ddf`):

- **Total distinct net-new cells sourced:** **`43`** (across **`19`** supporting stars and **`9`** functional palaces)
  - Lifted from `CAT7A_TAN_BIEN_OR_PDF_BARRED_274` (previously lacking non-*Tân Biên* primary classical locators): **`36` cells**
  - Lifted from `CAT7F_EXHAUSTED_NO_SOURCE_473` (outside exhausted `derived-juan2.txt` `J2:553-847`): **`7` cells** (`bach_ho:phu_the`, `bach_ho:thien_di`, `dai_hao:phu_mau`, `dieu_khach:phu_the`, `tang_mon:phu_the`, `thien_hinh:phu_the`, `tieu_hao:phu_mau`)
  - Overlap with existing `178`-cell pipeline (`CAT1..CAT5`): **`0`**
  - Overlap with hard-barred / quarantined `23` cells (`CAT7B` `OD-SUP-KV-01#Point2` 12, `CAT7C` retracted 5, `CAT7D` *Tiểu Nhi* 4, `CAT7E` fixed-seat unreachable 2): **`0`**
  - Excluded classical false friends / court-rank homonyms / contaminated leads: **`8` entries** (including `EX-FF-05` `GR-04` court-rank outcome idiom `則三台八座矣` excluding `bat_toa:quan_loc`)
- **By primary classical source stream (retrieved via `search_web`):**
  - `TOAN_THU_WIKISOURCE_J1` (`紫微斗數全書/卷一`, `oldid=7913704` — 〈太微賦〉, 〈形性賦〉, 〈斗數骨髓賦〉, 〈重補斗數彀率〉, 〈斗數準繩〉, 〈斗數發微論〉, 〈定富貴貧賤十等論〉, 〈諸星問答論〉): **`29` cells**
  - `TOAN_THU_WIKISOURCE_J2_ANXING` (`紫微斗數全書/卷二`, `oldid=1963110` — 〈安紅鸞天喜訣〉 & 〈安十二宮太歲殺祿訣〉 pre-palace section outside `J2:553-847`): **`8` cells**
  - `TOAN_THU_WIKISOURCE_J3` (`紫微斗數全書/卷三`, `oldid=2268626` — 〈論男女命同異〉 cross-collated against Ming NAJ `W1` 卷五 & Qing `J3`): **`6` cells**
- **By classical polarity ([`INTERPRETATION_EDITORIAL_POLICY.md`](../../../tuvi/INTERPRETATION_EDITORIAL_POLICY.md) `OD-INTERP-01` / `OD-INTERP-02`):**
  - `UNFAVOURABLE`: **`24`** | `DISPUTED` (explicit Ming vs Qing or internal textual crux): **`10`** | `FAVOURABLE`: **`7`** | `MIXED`: **`2`**
- **Corroborated on disk by Ming NAJ `W1` (`子060-0001`) or Qing `J3` spans:** **`21 / 43`**
- **Live-verified HTTP-valid `ENGINE_CAST` natal reachability witnesses (`gender: 1 | -1`):** **`43 / 43`**

### Complete 43-Cell Index

| ID | Cell (`starId:palaceId`) | Partition Category | Source Stream | Chapter | Polarity | Witness (`Y-M-D H, G -> Branch`) |
| --- | --- | --- | --- | --- | --- | --- |
| `W12-SRC-01` | `bach_ho:phu_the` | `CAT7F` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問太陰 | `UNFAVOURABLE` | `1984-01-01 06h, +1 -> Mùi(8)` |
| `W12-SRC-02` | `bach_ho:thien_di` | `CAT7F` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問巨門 | `UNFAVOURABLE` | `1984-01-01 22h, +1 -> Mùi(8)` |
| `W12-SRC-03` | `bat_toa:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 定富貴貧賤十等論 | `FAVOURABLE` | `1984-01-01 08h, +1 -> Thân(9)` |
| `W12-SRC-04` | `benh_phu:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J2_ANXING` | 安十二宮太歲殺祿訣 | `UNFAVOURABLE` | `1984-01-01 08h, -1 -> Thân(9)` |
| `W12-SRC-05` | `dai_hao:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J2_ANXING` | 安十二宮太歲殺祿訣 | `UNFAVOURABLE` | `1984-01-01 06h, -1 -> Dậu(10)` |
| `W12-SRC-06` | `dai_hao:phu_mau` | `CAT7F` | `TOAN_THU_WIKISOURCE_J1` | 形性賦 | `UNFAVOURABLE` | `1984-01-01 08h, -1 -> Dậu(10)` |
| `W12-SRC-07` | `dai_hao:phu_the` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 斗數準繩 | `DISPUTED` | `1984-01-01 02h, -1 -> Dậu(10)` |
| `W12-SRC-08` | `dai_hao:quan_loc` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 重補斗數彀率 | `UNFAVOURABLE` | `1984-01-01 02h, +1 -> Mão(4)` |
| `W12-SRC-09` | `dai_hao:thien_di` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問七殺 | `UNFAVOURABLE` | `1984-01-01 06h, +1 -> Mão(4)` |
| `W12-SRC-10` | `dai_hao:tu_tuc` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 形性賦 | `DISPUTED` | `1984-01-01 00h, -1 -> Dậu(10)` |
| `W12-SRC-11` | `dao_hoa:dien_trach` | `CAT7A` | `TOAN_THU_WIKISOURCE_J3` | 論男女命同異 | `DISPUTED` | `1984-01-01 06h, +1 -> Tí(1)` |
| `W12-SRC-12` | `dao_hoa:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 太微賦 | `UNFAVOURABLE` | `1984-01-01 00h, +1 -> Tí(1)` |
| `W12-SRC-13` | `dao_hoa:phu_the` | `CAT7A` | `TOAN_THU_WIKISOURCE_J3` | 論男女命同異 | `DISPUTED` | `1984-01-01 20h, +1 -> Tí(1)` |
| `W12-SRC-14` | `dao_hoa:tai_bach` | `CAT7A` | `TOAN_THU_WIKISOURCE_J3` | 論男女命同異 | `DISPUTED` | `1984-01-01 16h, +1 -> Tí(1)` |
| `W12-SRC-15` | `dao_hoa:tu_tuc` | `CAT7A` | `TOAN_THU_WIKISOURCE_J3` | 論男女命同異 | `DISPUTED` | `1984-01-01 18h, +1 -> Tí(1)` |
| `W12-SRC-16` | `dieu_khach:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 斗數骨髓賦 | `UNFAVOURABLE` | `1984-01-01 06h, +1 -> Dậu(10)` |
| `W12-SRC-17` | `dieu_khach:phu_the` | `CAT7F` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問太陰 | `UNFAVOURABLE` | `1984-01-01 02h, +1 -> Dậu(10)` |
| `W12-SRC-18` | `hi_than:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J2_ANXING` | 安十二宮太歲殺祿訣 | `FAVOURABLE` | `1984-01-01 10h, -1 -> Mùi(8)` |
| `W12-SRC-19` | `hong_loan:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問天姚 | `MIXED` | `1984-01-01 16h, +1 -> Thìn(5)` |
| `W12-SRC-20` | `phi_liem:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J2_ANXING` | 安十二宮太歲殺祿訣 | `UNFAVOURABLE` | `1984-01-01 12h, +1 -> Ngọ(7)` |
| `W12-SRC-21` | `phuc_binh:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J2_ANXING` | 安十二宮太歲殺祿訣 | `UNFAVOURABLE` | `1984-01-01 04h, -1 -> Tuất(11)` |
| `W12-SRC-22` | `tam_thai:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 定富貴貧賤十等論 | `FAVOURABLE` | `1984-01-01 12h, +1 -> Ngọ(7)` |
| `W12-SRC-23` | `tam_thai:quan_loc` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問紫微 | `FAVOURABLE` | `1984-01-01 20h, +1 -> Ngọ(7)` |
| `W12-SRC-24` | `tang_mon:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 斗數骨髓賦 | `UNFAVOURABLE` | `1984-01-01 22h, +1 -> Sửu(2)` |
| `W12-SRC-25` | `tang_mon:phu_the` | `CAT7F` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問太陰 | `UNFAVOURABLE` | `1984-01-01 18h, +1 -> Sửu(2)` |
| `W12-SRC-26` | `tau_thu:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J2_ANXING` | 安十二宮太歲殺祿訣 | `FAVOURABLE` | `1984-01-01 10h, +1 -> Mùi(8)` |
| `W12-SRC-27` | `thai_tue:phu_mau` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問太陰 | `UNFAVOURABLE` | `1984-01-01 04h, +1 -> Hợi(12)` |
| `W12-SRC-28` | `thien_dieu:phu_the` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 斗數發微論 | `UNFAVOURABLE` | `1984-01-01 22h, +1 -> Hợi(12)` |
| `W12-SRC-29` | `thien_hinh:dien_trach` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問七殺 | `UNFAVOURABLE` | `1984-01-01 16h, +1 -> Mùi(8)` |
| `W12-SRC-30` | `thien_hinh:phu_the` | `CAT7F` | `TOAN_THU_WIKISOURCE_J3` | 論男女命同異 | `DISPUTED` | `1984-01-01 06h, +1 -> Mùi(8)` |
| `W12-SRC-31` | `thien_hinh:quan_loc` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 太微賦 | `UNFAVOURABLE` | `1984-01-01 18h, +1 -> Mùi(8)` |
| `W12-SRC-32` | `thien_hinh:tai_bach` | `CAT7A` | `TOAN_THU_WIKISOURCE_J3` | 論男女命同異 | `DISPUTED` | `1984-01-01 02h, +1 -> Mùi(8)` |
| `W12-SRC-33` | `thien_hinh:tat_ach` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問七殺 | `UNFAVOURABLE` | `1984-01-01 00h, +1 -> Mùi(8)` |
| `W12-SRC-34` | `thien_hinh:thien_di` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 太微賦 | `UNFAVOURABLE` | `1984-01-01 22h, +1 -> Mùi(8)` |
| `W12-SRC-35` | `thien_hy:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J2_ANXING` | 安紅鸞天喜訣 | `MIXED` | `1984-01-01 04h, +1 -> Tuất(11)` |
| `W12-SRC-36` | `thien_ma:quan_loc` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問紫微 | `FAVOURABLE` | `1984-01-01 22h, +1 -> Tị(6)` |
| `W12-SRC-37` | `thien_ma:tai_bach` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問武曲 | `FAVOURABLE` | `1984-01-01 06h, +1 -> Tị(6)` |
| `W12-SRC-38` | `tieu_hao:menh` | `CAT7A` | `TOAN_THU_WIKISOURCE_J2_ANXING` | 安十二宮太歲殺祿訣 | `UNFAVOURABLE` | `1984-01-01 06h, +1 -> Dậu(10)` |
| `W12-SRC-39` | `tieu_hao:phu_mau` | `CAT7F` | `TOAN_THU_WIKISOURCE_J1` | 形性賦 | `UNFAVOURABLE` | `1984-01-01 08h, +1 -> Dậu(10)` |
| `W12-SRC-40` | `tieu_hao:phu_the` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 斗數準繩 | `DISPUTED` | `1984-01-01 02h, +1 -> Dậu(10)` |
| `W12-SRC-41` | `tieu_hao:quan_loc` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 太微賦 | `UNFAVOURABLE` | `1984-01-01 02h, -1 -> Mão(4)` |
| `W12-SRC-42` | `tieu_hao:thien_di` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 諸星問答論·問七殺 | `UNFAVOURABLE` | `1984-01-01 06h, -1 -> Mão(4)` |
| `W12-SRC-43` | `tieu_hao:tu_tuc` | `CAT7A` | `TOAN_THU_WIKISOURCE_J1` | 形性賦 | `DISPUTED` | `1984-01-01 00h, +1 -> Dậu(10)` |

## 3. Verification Commands

Run inside `d:\Project\b3_tuvi\.worktrees\w12-a`:

```bash
node docs/engineering/release-preparation/supporting-wave12-source-expansion/build-and-verify.mjs --check
node scripts/check-doc-links.mjs
```

See [`SOURCE_PROVENANCE_AND_RIGHTS_TRIAGE.md`](./SOURCE_PROVENANCE_AND_RIGHTS_TRIAGE.md) for the full multi-cohort provenance, edition-transmission, false-friend exclusion, and licensing/rights triage.
