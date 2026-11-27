# C06: Major-Star Residuals Audit (`13` Missing Cells + `M3:menh:that_sat:19`)

> **GOVERNANCE LOCK (FAIL-CLOSED / `INERT` / `WITHHELD`):**
> `status: "INERT"` | `publication: "WITHHELD"` | `registeredInV3Release: false` | `interpretationAllowed: false` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `claimedReleasedDelta: 0` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `expertVerified: false`.
> Canonical machine-verified artifact: [`wave24-tier1-and-decisions.v1.json`](./wave24-tier1-and-decisions.v1.json) (`packageSha256 = 13f276f9f8cd5bc10d5dbb87c4d1f879f36ccb7d61f81c97d4678ce49ce0e47b`).

---

## 1. Distinct-Cell Baseline vs Extra Unit Separation (`155/168` Unchanged)

- **Released Major-Star distinct cells on `28f083d3`:** **`155 / 168` (`92.26%`)** (`14/14` Mệnh + `141/154` non-Mệnh, across `203` released Major-Star units in [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json)).
- **Missing Major-Star distinct cells:** **`13 / 168`** (`8` `NON_ABSENT_J2_WITHHELD_SUCCESSOR` under `OD-CT13-01..05` + `5` `ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4` under `OD-CT13-06`). **`0/13`** are actionable without Owner rulings or human paleographic `HW-*` plate verification ([`wave14-chinhtinh-disposition.v1.json`](../chinhtinh-wave14-remediation/wave14-chinhtinh-disposition.v1.json), [`chinh-tinh-final-13-evidence.v1.json`](../../../planning/adoption/pending/CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json)).
- **Strict Separation of `M3:menh:that_sat:19`:** `menh:that_sat` is **already released** via `M3:menh:that_sat:02` (Mệnh is already `14/14` stars). `M3:menh:that_sat:19` is an **additional unit (`+1` unit / `+0` distinct cells)** kept strictly separate from the `155/168` distinct-cell denominator.

---

## 2. `8` Cells Lacking New Primary Passages vs `5` Newly Contextualized Cells (PR `#971` & PR `#981`)

### 2.1 Group A — `8` Cells Lacking New Primary Passages (`NO_NEW_PRIMARY_EVIDENCE_FOUND` in `#971`)

In [`wave21-domain-94-and-ct13-evidence.v1.json`](../domain-evidence-wave21-clusters-and-ct13/wave21-domain-94-and-ct13-evidence.v1.json) (`#971`) and deepened cross-references in [`wave22-ct13-synthesis-contradictions-handoffs.v1.json`](../synthesis-wave22-ct13-contradictions-handoffs/wave22-ct13-synthesis-contradictions-handoffs.v1.json) (`#981` `groupA_noNewPrimaryEvidence8`), these **`8`** cells yielded **no new primary palace passages**:

| Cell | Category | Decision | Preserved Human / Owner Blockers |
| --- | --- | :---: | --- |
| `phu_the:thai_am` | `NON_ABSENT_J2_WITHHELD_SUCCESSOR` | `OD-CT13-02` | `OPEN:HAOJI-COMPOUND`, `D3-HUA-AGREE`, `NAJ_W1_FRAME_5_6_TYPO_CHECK` |
| `phu_the:thien_phu` | `NON_ABSENT_J2_WITHHELD_SUCCESSOR` | `OD-CT13-03` | `OPEN:XIANGSHENG-LEFT`, `W1-R09/R10` (`v2_f0005.jpg`) vs B3 conflict |
| `thien_di:liem_trinh` | `NON_ABSENT_J2_WITHHELD_SUCCESSOR` | `OD-CT13-04` | `OPEN:SET-OUTSIDE-PALACE`, `OPEN:SHA-UNDEFINED`, `OD-INTERP-01` mortality guard, `NAJ_W1_v2_f0015` |
| `quan_loc:thien_dong` | `NON_ABSENT_J2_WITHHELD_SUCCESSOR` | `OD-CT13-05` | `HQ-01` human sign-off (`v2_f0019.jpg`), `CSI-D-055`, `MDC-P2BR/1`, `P2-SISHA` |
| `thien_di:thien_phu` | `NON_ABSENT_J2_WITHHELD_SUCCESSOR` | `OD-CT13-05` | `W1-J4-THIENDI-HUYNHDE` human sign-off (`v2_f0015.jpg`), `OD-TEXT-J2-694-FUCHI` |
| `tai_bach:that_sat` | `ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4` | `OD-CT13-06` | `SOURCE:NO_ENTRY_IN_J2_AND_W1_J4`, `OD-UX-01` (`0` entry in J1/J2/J3/1607) |
| `dien_trach:that_sat` | `ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4` | `OD-CT13-06` | `SOURCE:NO_ENTRY_IN_J2_AND_W1_J4`, `OD-UX-01`, `NAJ_W1_VOL1_QA_THAT_SAT_PLATE` if Opt B |
| `tat_ach:tham_lang` | `ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4` | `OD-CT13-06` | `SOURCE:NO_ENTRY_IN_J2_AND_W1_J4`, `OD-UX-01`, `NAJ_W1_VOL1_QA_THAM_LANG_PLATE` if Opt B |

### 2.2 Group B — `5` Newly Contextualized Cells (`NEW_EXTERNAL_PRIMARY_CONTEXT_CAPTURED`, Zero Overclaimed Palace Support)

| Cell | Category | Decision | Exact Scope & Why Standalone Palace-Specific Support Is NOT Overclaimed |
| --- | --- | :---: | --- |
| `huynh_de:thai_duong` | `NON_ABSENT_J2_WITHHELD_SUCCESSOR` | `OD-CT13-01` | Vol. 1 `問太陽` supplies global luminosity/gender baseline only — **zero** standalone Huynh Đệ override of `J2:556`; blocked on `OD-CT13-01` (`P2-BR-DN` beyond `no_boc/tai_bach`). |
| `tu_tuc:thai_duong` | `NON_ABSENT_J2_WITHHELD_SUCCESSOR` | `OD-CT13-01` | Vol. 1 `問太陽` corroborates `J2:608` favourable Miao/Wang limb (`男女宮得八座...`), while `J2:604`, `OPEN:J2-604-LEFT`, and `OPEN:SET-OUTSIDE-PALACE` stay unresolved. |
| `tat_ach:thai_duong` | `NON_ABSENT_J2_WITHHELD_SUCCESSOR` | `OD-CT13-01` | Vol. 1 `問太陽` corroborates ocular theme (`目下有憂`), still blocked on `OD-CT13-01`, `D3-HUA-AGREE`, and human `W1` plate `v2_f0012.jpg` punctuation. |
| `phuc_duc:thien_luong` | `ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4` | `OD-CT13-06` | Vol. 1 `問天梁` mentions trine `逢太陽於福德三合` only — **zero standalone Phúc Đức own-entry** in J1/J2/W1/1607 (`2/3` reciprocal pairs already released on hosts). |
| `tat_ach:thien_luong` | `ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4` | `OD-CT13-06` | Vol. 1 `問天梁` (`居奴僕、疾厄、相貌作豐餘之論`) clarifies protective role at `疾厄`, yet conflicts directly with `J2:666`/`J2:669` and lacks J2/W1/1607 own-entry. |

---

## 3. `M3:menh:that_sat:19` & `REVISIONS-32` Lineage Preservation

- **Frozen `wave2-*` & `0/237` Invariance:** Direct mutation of `wave2-relation-successors.v1.json` (`c9a4583c...`) drifts already-released `M3:menh:liem_trinh:09` (`v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5`, `contentDigest = 18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b`). Therefore `wave2-*` stays untouched (`0/237` drift).
- **Isolated Channel & `REVISIONS-32` Candidate:**
  - Wave 12 rejected digest (`gemini-4-carbon-high`, `2026-11-24`): `768ed7dfca1549eafc7af3335622dc5f247bde11d2a723d819a4ffa6cac0b529`.
  - Wave 15 [`that-sat-19-revisions-32-candidate.v1.json`](../chinhtinh-wave15-that-sat-19/that-sat-19-revisions-32-candidate.v1.json) (`stagedInRevisionsDir: false`, `eligibleForRound2ReviewNow: false`): addresses all `5` LOW findings, `baseDigest = cc85b0998da8b498b01246377c51e2530836478a7da28531ef550eb53dd7453e`, `candidateEditorialVersion = e4553217d4b540908d23514945c5bca47ad489c63a50883b469cb8831ac9923f`, **`candidateContentDigest = 2fff637ebaad0e170834cdc7e5b3f2f9d83a97766d3490ae8ee3b1e5900b6616`**.
  - Wave 16 [`wave16-that-sat-19-isolated-handoff.v1.json`](../chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json): awaits explicit Owner opt-in of `wave2ThatSat19IsolatedSuccessor.js` + fresh Round-2 `gemini-4-carbon-high` editorial review.
