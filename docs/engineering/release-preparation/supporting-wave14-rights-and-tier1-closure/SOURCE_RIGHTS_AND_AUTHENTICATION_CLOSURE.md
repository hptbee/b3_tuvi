# Wave 14 Source Authentication & Rights Closure Brief (`GATE-RIGHTS-IZTRO-01`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-PLATE-NAJ-03`)

> **Governance Lock (`RELEASE_GOVERNANCE_V2.md`):**
> - Machine-verified backing artifact: [`source-rights-authentication-closure.v1.json`](source-rights-authentication-closure.v1.json) (`packageSha256 = 1025bb1fe79eca16167cf4dcc8c0702b1f7b8f004e72ff978900f810626adcd2`).
> - **Five-Way Status Separation (All Gates):**
>   1. **Reproducible Transcription:** VERIFIED ON DISK (`15/15` pinned SHA-256 hashes checked).
>   2. **Verified Textual Evidence:** Cross-collated across independent editions where available (see [`TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md`](TIER1_EVIDENCE_CLOSURE_AND_ANTI1_HANDOFF.md)).
>   3. **Historical Source Authentication:** **`UNRESOLVED`** (`0` physical exemplars human-authenticated; Luo Hongxian 1550 attribution analyzed as pseudepigraphic commercial Ming attribution per [`luo-attribution-scholarship-v1`](../luo-attribution-scholarship-v1/source.json)).
>   4. **License / Rights Clearance:** **`UNRESOLVED`** (`0` legal clearances claimed; repository is public/unlicensed per `EV-GH-REPO` `cd43d70c...2cf9f`).
>   5. **Editorial Approval:** **`0`** new editorial approvals claimed here.

---

## 1. Exact Repo Baseline & Impacted Cohorts

- `v3-release.v1.json` (`lfSha256 = ffb83a08f4e4ca2b9db0a52c1266c396d0444137a5ce2ac8276f2763b3485421`): `237/248` released (`33/948` Phụ Tinh cells / `34` released supporting units; `226` J2-lineage units across major + supporting; `248/248` ledger entries have `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`).
- Note on precedent count: PR `#909` cited `"~222"` existing J2 V3 units; programmatic census against `v3-release.v1.json` on `289fc22d` confirms exactly **`226`** released J2-lineage V3 units (`+ 1` NAJ + `10` T1 = `237`).

---

## 2. Gate-by-Gate Evidence & Draft Owner Options (`DRAFT — NOT YET AUTHORIZED BY OWNER`)

### 2.1 `GATE-RIGHTS-IZTRO-01` (`IZ-TRANSCRIPTION` -> `33 -> 57` Pure-J2 Tier-1 + `11` W13 Hao + `226` V3 Precedent)

- **Observed Conflict:** Root MIT `LICENSE` (`sha256: e6c7b6e313cbda3135b41bccc66c98be132cb8319d0d465903d17e669e748b36`) vs `docs/zh_TW/learn/ancientBook-2.html` (`sha256: 438d8a20c62e9e27168f5b7e2f969d6ea196ce2b83732b8679ab14644118443a`) footer `"© 2025 iztro.com All rights reserved."`; `derived-juan2.txt` (`b824c61e...d4a7`) & `derived-juan3.txt` (`bc1a8d8f...e35b`) verified on disk.
- **Draft Options:**
  - **`IZTRO-OPT-A` (Fastest for `33 -> 57`, risk-documented):** Continue existing 226-unit J2 precedent (`rights: "UNRESOLVED"`, `PROVENANCE_NOTE_VI`) with dual MIT + iztro attribution disclosure while awaiting legal/upstream resolution.
  - **`IZTRO-OPT-B1/B2`:** Seek upstream `SylarLong/iztro` clarification (`B1`) or migrate long-term to `NAJ W1` (`B2`, see §3 below).
  - **`IZTRO-OPT-C`:** Locator+hash-only redaction forward-only (cannot erase existing public Git history `OPTIONS.md` `D10`).

### 2.2 `GATE-RIGHTS-WIKISOURCE-02` (`WS-CONTRIB` -> `57 -> 61` Batch K1 Khốc–Hư + `43` W12 + `8` W13)

- **Observed Terms:** Pinned revisions `oldid=7913704` (`sha1: b13e1db3...e206`), `1963110` (`sha1: 0e567caa...b400`, pre-2023 ToU), `2268626` (pre-2023 ToU). Contributions licensed under **CC BY-SA 4.0 (pre-2023 edits 3.0) + GFDL** (`EV-WMF-TOU` `c96ef93b...8832`; `EV-WS-COPYRIGHT` `03342144...ffd0`).
- **Observed Repo Gaps:** `LICENSE_AND_ATTRIBUTION.md` (`6456a014...0aff`) omits full license notice and license URLs; [`sources.json`](../../../knowledge/sources.json) L21 (`15749672...3671`) still states `"Không chép nguyên văn."` on `ziwei-quanshu-tradition`.
- **Draft Options:**
  - **`WS-OPT-A` (Recommended for `57 -> 61`):** Add segregated full CC BY-SA 3.0/4.0 + GFDL attribution notice for bounded excerpts and amend `sources.json` L21 to distinguish bounded pinned Wikisource excerpts from public Vietnamese paraphrases (legal question on share-alike scope remains explicit).
  - **`WS-OPT-B`:** Dual-mark WS-backed Vietnamese interpretation units under CC BY-SA 4.0.
  - **`WS-OPT-C`:** Hash-only references (eliminates committed wikitext in new files).

### 2.3 `GATE-PLATE-NAJ-03` (`NAJ-OBJECT / IMAGES / METADATA` -> `61 -> 63` `HW-02`/`HW-06` + `6` W13 W1)

- **Observed Terms (Cleanest Rights Posture):** `NAJ-METADATA` is **CC0 1.0** (`EV-NAJ-ITEM-1078787` `79445143...ba3b`); NAJ secondary-use terms (`EV-NAJ-SECONDARY-USE` `ad98ef4a...dd1e`) expressly permit commercial and non-commercial reproduction/redistribution without application (recommending credit `「国立公文書館所蔵」`, no share-alike).
- **Actual Remaining Blockers:** Human paleographer inspection (`expertVerified: false` on `v2_f0025.jpg` `63a473e8936c6ead`, `v2_f0006.jpg` `470fa0ebc8bfa336`, `w1_juan4_restorations_wave13.txt` `4d738791...d7cd`, and 6 W13 W1 cells), non-J2 locator scope ruling, and Owner addendum correcting frozen `source-identity.json` (`f5e64b48...666`, `imageReuseTermsChecked: false`).

---

## 3. Source-Alternative Substitution Matrix (Replacing `derived-juan2.txt`)

| Alternative | Rights Tradeoff | Coverage & Technical Reality | Recommendation |
| :--- | :--- | :--- | :--- |
| **`ALT-A`: Wikisource `WS2` (`1963110`)** | Drops iztro footer conflict but shifts to CC BY-SA 3.0/4.0 + GFDL share-alike | Committed `ws2-1963110.txt` covers **`0/24`** Tier-1 J2 clauses; `DC-W2-WS2` has `4` material `地空/天空` divergences; re-hashing V3 digests triggers fresh Gemini reviews | **Not recommended** as near-term drop-in replacement for `33 -> 57` |
| **`ALT-B`: Ming NAJ `W1` (`子060-0001`)** | Cleanest rights (CC0 + NAJ free secondary use, no share-alike) & scholarly authority | Only `44` lines of `卷之四` committed (`0/24` Tier-1 J2 clauses and `0/4` Batch K1 clauses on disk); requires ~26-folio transcription + human `expertVerified=true` + edition-split re-audits | **Best long-term scholarly target**, not a near-term blocker remover for `33 -> 57` |
| **`ALT-C`: Locator+Hash-Only + Original VI Prose** | Removes raw transcription strings from new files | `v3-release.v1.json` already omits raw transcriptions; retroactively redacting existing files breaks `OPTIONS.md` `D1-D8`, leaves Git history public (`D10`), and leaves paraphrase legality open | Apply **forward-only** where desired; do not break frozen verification anchors |
