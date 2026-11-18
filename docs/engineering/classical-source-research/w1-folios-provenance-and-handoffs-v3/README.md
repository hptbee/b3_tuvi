# NAJ `W1` Unread Folios, Toyo Bunko / *Tiệp Lãm* / VN Provenance, `518,400` Invariants & Post-`#730` Handoffs (`v3`, `d45c4f60`)

> **Governance Lock:** `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `editorialRelease: "WITHHELD"` · `expertVerified: false` · `modernCopyrightedTextExcluded: true` · `sourceFidelity: "NOT_REVIEWED"` · `traditionalValidation: "NONE"`.
> This Wave-3 consolidating research package records direct visual inspection of **16 newly acquired National Archives of Japan (`NAJ` `子060-0001` `W1`) plates** plus **4 existing `stream-b/naj_w1` plates**, promotes the 1581 *Tiệp Lãm* `ncc_preview` plate `12865_P_1655225484638.jpg` (`10×22`) alongside full Chen (2021) / Toyo Bunko `VII-3-157` / post-`#727` Vietnamese school provenance & `Class A/B/C/D` rights reconciliation, establishes `518,400`-state invariants (`Mệnh–Thân–Cục`, `H-HOUR-01` lunar-month parity theorem, `Phúc–Tài–Quan`, `Tứ Đại Không Vong`, `SP-01`), audits the live post-`#729`/`#730` `193/213` V3 & `473/948` Wave-14 exhausted supporting census (`38` unreleased Chính Tinh cells + `99` `SOURCE_READY` + `49` cohorts across `47` cells + `supporting-identity-placement-audit-v1`), surfaces `DRIFT-01..06` plus `DRIFT-S14-01..02` (recording `RESOLVED_IN_PR_730` for `DRIFT-02`, `DRIFT-03`, `REC-TB-01..03`, `REC-README-01`, and the broken Wave-4 link), and delivers Wave-3 handoffs for **Anti 1** and **Anti 2**. It adopts no domain contract, authenticates no edition, clears no rights, closes no human `HW-*` gate, and authorizes no publication.

---

## 1. Package Contents & Verification Scripts

| Artifact | Purpose |
|---|---|
| [w1-wave3-folios-and-provenance-matrix.json](./w1-wave3-folios-and-provenance-matrix.json) | Machine-verified Wave-3 consolidating payload covering `16` new `NAJ W1` JPGs (`v1_f0048–0051, 0056, 0061–0063, 0065, 0071–0072` & `v2_f0029, 0043–0046`), `4` `stream-b/naj_w1` follow-up plates (`v2_f0007, 0010, 0012, 0028`), `12865_P_1655225484638.jpg` + `6` secondary `ncc_preview` controls, `14`-row `Class A/B/C/D` rights matrix, `518,400`-state invariants, post-`#729`/`#730` `38`-cell Chính Tinh & Wave-14 `473`/`475` exhaustion + `99`/`49` supporting decompositions, and `DRIFT-01..06` + `DRIFT-S14-01..02`. |
| [HANDOFF_ANTI_1_WAVE3.md](./HANDOFF_ANTI_1_WAVE3.md) | Wave-3 handoff for **Anti 1**: immediate `DRIFT-01`/`DRIFT-04`/`DRIFT-S14-01`/`DRIFT-S14-02` fixes (`build-chinhtinh-coverage.mjs:132`, `COVERAGE_MATRIX.md`, `MASTER_ROADMAP.md:14,22`, `p2Palaces.js:61-66,82-84`), `38` unreleased Chính Tinh cells (`9` `WITHHELD`-only + `29` unregistered) routing the `8` `#728`-rejected `nod-wave` units via `V3_PALACE_SOURCE_SUCCESSORS` (`palace-successor-pins.v1.json`) and `quan_loc:thai_duong` via `V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS`, Layer-2 `MDC-D2/1` + `catalogV2.js` `9` conflict adjudications + `definitions.js` `'than'` omission, Layer-1 `MDC-SUPCTX/1` & `MDC-SUPBR/1` Lead selection readiness vs `MDC-SUPGRP/1` & `MDC-SUPSET/1` (`DRIFT-05`), and Layer-3/4 alignment (`518,400` proofs, `#728` `releasedSynthesis.js`, `SP-01`). |
| [HANDOFF_ANTI_2_WAVE3.md](./HANDOFF_ANTI_2_WAVE3.md) | Wave-3 handoff for **Anti 2** (reconciled on `#730`): records `RESOLVED_IN_PR_730` for `DRIFT-02`, `DRIFT-03`, `REC-TB-01..03`, `REC-README-01`, and the broken Wave-4 link; integrates Wave-14 `473/948` ceiling & `475/948` exhaustion disproof ledger (`27`/`12`/`48`/`27`/`20`, `13` scope-gated/temporal leads) and `supporting-identity-placement-audit-v1` (`79/79`, `33` discrepancies, `49` `ENGINE_CAST` controls); carries forward `49` prepared cohorts (`47` cells) & `99` `SOURCE_READY` (`58` unprepared, `5` triple-actionable), `#727` `3/10` `schoolProfile.js` wiring, and homonym/IP quarantines. |
| [verify-w1-wave3-and-handoffs.mjs](../../../../scripts/research/verify-w1-wave3-and-handoffs.mjs) | Deterministic offline + optional `--external-root` verifier checking schema, governance locks, zero hits across all `24` evaluative key tokens and `11` quarantine patterns, live `d45c4f60`-baseline invariants (`193/213`, `130/168`, `38` unreleased major cells, Wave-14 `473/948` & `475` exhausted, `49/47` cohorts across `7` files, `0` ID collisions, `79`/`33` identity audit, `#730` `DRIFT-02`/`DRIFT-03`/`REC-TB-01`/`REC-README-01` resolutions + open `DRIFT-01/04/05/S14-01/S14-02`), pure LF, packet-scoped link integrity, and (`--external-root`) exact byte counts + SHA-256 of all `16` `stream-w3-w1/*.jpg` plates and `stream-b/ncc_preview/12865_P_1655225484638.jpg`. |
| [verify-w1-wave3-and-handoffs.test.mjs](../../../../scripts/research/verify-w1-wave3-and-handoffs.test.mjs) | Automated `node --test` suite covering clean-checkout verification, `--external-root` verification (live or temp fixture), and negative rejection fixtures (governance mutation, tampered math/Wave-14 exhaustion/S14 fields, all `24` evaluative key tokens, all `11` quarantine patterns, CRLF, trailing whitespace, broken links, `file` URI rejection, disallowed text-only revision bypass rejection). |

---

## 2. Companion Research Packages (`d45c4f60` Merged & Wave-3 Siblings)

- **Merged Companion Packages (present on `d45c4f60`):**
  - [historical-editions-witness-v1](../historical-editions-witness-v1/README.md) (`#718`)
  - [cross-school-comparative-v1](../cross-school-comparative-v1/README.md) (`#720`)
  - [external-ziwei-deep-comparison-v2](../external-ziwei-deep-comparison-v2/README.md) (`#721`)
  - [evidence-candidates-and-handoffs-v1](../evidence-candidates-and-handoffs-v1/README.md) (`#722`, reconciled by `#730`)
  - [trung-chau-star-systems-v1](../trung-chau-star-systems-v1/README.md) (`#723`)
  - [tu-hoa-phi-tinh-temporal-v1](../tu-hoa-phi-tinh-temporal-v1/README.md) (`#724`)
  - [classical-formations-predicates-v2](../classical-formations-predicates-v2/README.md) (`#725`)
  - [w1-folios-and-layer23-handoffs-v2](../w1-folios-and-layer23-handoffs-v2/README.md) (`#726`)
  - [supporting-identity-placement-audit-v1](../../supporting-campaign/supporting-identity-placement-audit-v1/README.md) (`#730`)
  - [contextual-wave-14](../../supporting-campaign/contextual-wave-14/README.md) (`#730`)
- **Unmerged Wave-3 Sibling Packages (plain repository path strings only; never relative links until merged):**
  - `docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/` (W3-PR1)
  - `docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/` (W3-PR2)
  - `docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/` (W3-PR3)

---

## 3. Executive Findings Summary

1. **`16` New `NAJ W1` Plates (`stream-w3-w1`) & Visual Paleography (`expertVerified: false`):**
   - `16/16` HTTP `200` with `0` overlap against `stream-b/naj_w1`, `stream-w2-d`, and `witness-image-manifest.json` (`v2_f0007..0028` already in `stream-b/naj_w1` were visually inspected directly without re-downloading).
   - **`v2_f0044.jpg` (`HW-01` / `HW31-B-03`, `卷之五` `戌`):** Visually confirms `44 R c5` literally carves **`天同庚生人不宜`** (alongside `貪狼癸`, `天機戊`, `巨門丁`, `太陽甲`, `廉貞丙`, `武曲壬`), proving an internal `NAJ W1` contradiction against `卷之三` (`v1_f0076 L c10`: `庚日武同相為首`) and `卷之六` charts. Also narrows `44 L c2` to water radical `氵` (`[減/氵+臧]半論之`).
   - **`v2_f0029.jpg` (`HW-07` & `卷之四` closing folio `27`):** `29 L c3–4` directly confirms `第一看 / 命主吉凶...` (vs `WS3:8` `命宫`) and exposes `WS3:7` `看身安命` (vs `W1` `先看身命`). On `29 R c3`, exposes a **newly surfaced woodblock carving typo `魁鈴主父母榮貴`** (`金+令` instead of `魁鉞`, compare `魁鉞` at `v2_f0010 R c2` and `鈴星` immediately preceding at `29 R c2`).
   - **`v2_f0045.jpg` & `v2_f0046.jpg`:** Resolves `使斷` misreading in [w1_tongyuan_D.txt](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt#L12-L13) back to carved **`便斷`**, resolves `太陰` (`46 R c3`) and `胥` (`46 R c4`), and documents `43 L c5` `大歲` variant.
   - **`v1_f0048–0051, 0056, 0061–0063, 0065, 0071–0072` (`卷之二`):** Visually verifies both distinct `W1` `刑囚夾印` loci (`v1_f0056 L c6–7` = `C:110–111` flanking `羊貞` around `天相`, vs `v1_f0072 R c9` = `C:42` co-resident `天刑廉貞`), `C:29` `日月夾財` (`71 L c8`), `C:41` `明珠出海` (`72 R c8`), `HW3-B-12` `反背` (`51 R c1`), `HW31-B-06` `武曲閑宮` (`49 L c4–5`), `補遺骨髓賦註解` -> `○定富貴貧賤一十四等訣` (`61 R c8`), `WS1:641` splice at `對面朝斗格` (`63 L c1`), resolves `嫌` (`61 L c7`) & `周勃` (`63 L c5`), and corrects [w1_gusui_G.txt](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt#L138) `義論` -> carved **`議論`**.
2. **1581 *Tiệp Lãm*, Chen (2021), Toyo Bunko `VII-3-157`, VN Schools & `Class A/B/C/D` Rights:**
   - Visually upgrades `12865_P_1655225484638.jpg` (`91,096` bytes, `sha256`: `fb6a1a08911c2ce37b376ea5ac87aaecd7eabc93590ecfbc0be19495ba5f385`, cross-verified against disk and `#718` `edition-witness-matrix.json` — correcting a 1-digit typo in `w3-s11.json`) to **Class A preview-plate verified** (`10×22` layout + `〈北〉〈斗〉〈星〉〈主〉` diagram), alongside re-examined `4096` right half-leaf TOC (`○安恩光天貴訣`, `○安天才天壽台輔封誥訣`) and `4853` back cover confirming zero Anhui Museum/Library custody attribution.
   - Reconciles Chen (2021) `7502.pdf` internal tension (`p. 36 fn. 7` vs `Table 1 Rows 3 & 4 pp. 60–61` `無〈序〉` & `p. 62`), confirms `唐謙` via `NLK 51899613` / `TB 103020863`, confirms Toyo Bunko `VII-3-157` (`106001887`) `鈔本` (`hasImage: false`, `0` Tagawa 1970 citations in `7502`), strictly distinguishes **Nguyễn Phát Lộc** (*Tử Vi Hàm Số* & *Tử Vi Tổng Hợp*) from **Nguyễn Mạnh Bảo** (*Tử-vi bổ-túc* 1958, LoC `LCCN 90147980`, HathiTrust `rightsCode: "ic"`), and enforces the `14`-row `Class A/B/C/D` rights matrix (`modernCopyrightedTextExcluded: true`).
3. **`518,400`-State Combinatorial Proofs & `#728` Synthesis Verification:**
   - Proves `(than - menh) mod 12 = 2*(hour - 1) mod 12` (`86,400` each on `6` even offsets; `259,200` Yang vs `259,200` Yin triads), non-uniform `cucKhacMenh` (`109,440 / 103,680 / 103,680 / 100,800 / 100,800`), Qing `H-HOUR-01` **Lunar-Month Parity Theorem** (odd `anSaoMonth`, `259,200` agree / `259,200` disagree), `Tuần+Triệt` `0 Kim` (`10/60` years), `Tuần+Thiên Không` `Quý`-only (`6/60` years: `0 Hỏa/Thổ`), unique `Quý Hợi` same-palace `Tứ Đại Không Vong` (`60` all / `4` VCD `Kim tứ cục`), `#728` `releasedSynthesis.js` `GEOMETRY_ONLY` / `NOT_ASSERTED` / `WITHHELD` locks, and `SP-01` `64/64` marker rejections (`0` leaks).
4. **Live Post-`#729`/`#730` Census (`d45c4f60`), `38` Unreleased Major Cells, Wave-14 (`99` / `49` / `475`), `DRIFT-01..06` & `DRIFT-S14-01..02`:**
   - Reconciles `193/213` V3 `RELEASED` (`130/168` major cells, `14/14` Mệnh; `38` unreleased = `9` `WITHHELD`-only [`7 NOD + 2 BOD`] + `29` unregistered [`4 BD1 + 3 BD3 + 2 NOD + 13 BOD + 3 SL + 4 NS`]), flags `MASTER_ROADMAP.md#L22` arithmetic sum (`30` vs `29`) and `DRIFT-01` (`build-chinhtinh-coverage.mjs:132`), routes the `8` `#728`-rejected `nod-wave` units (`alternatives: []` + `4` AST/locator defects) via `V3_PALACE_SOURCE_SUCCESSORS` instead of text-only `REVISIONS-*` (`DRIFT-S14-01`), flags `p2Palaces.js:61-66,82-84` missing `6` `CSI-D-*` IDs & `'witness_wording_variant'` (`DRIFT-S14-02`, blocking `8` cells + `quan_loc:thai_duong` `V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS`), incorporates `#730` Wave-14 exhaustion (`473/948` verified ceiling, `475/948` `NO_SOURCE` disproof ledger across `27`/`12`/`48`/`27`/`20`, `79/79` `supporting-identity-placement-audit-v1`, `RESOLVED_IN_PR_730` for `DRIFT-02`, `DRIFT-03`, `REC-TB-01..03`, `REC-README-01`, and the broken Wave-4 link), decomposes `99` `SOURCE_READY` (`41` prepared [`36` clean + `5` fail-closed] + `58` unprepared [`5` triple-actionable]), and preserves `6` mandatory quarantines.

---

## 4. Verification Commands

Run from repository root:

```sh
node scripts/research/verify-w1-wave3-and-handoffs.mjs
node scripts/research/verify-w1-wave3-and-handoffs.mjs --external-root "<scratch-external-dir>"
node scripts/research/verify-w1-wave2-and-handoffs.mjs
node --test scripts/research/verify-w1-wave3-and-handoffs.test.mjs scripts/research/verify-w1-wave2-and-handoffs.test.mjs
node scripts/research/validate-research.mjs
node scripts/research/freeze-research.mjs --check
node scripts/check-doc-links.mjs
```
