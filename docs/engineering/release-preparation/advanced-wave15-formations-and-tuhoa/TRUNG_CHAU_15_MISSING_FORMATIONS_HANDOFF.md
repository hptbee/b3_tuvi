# Wave 15 Workstream C — The 15 Missing Trung Châu Formations & Forensic Closure (Anti 3 Handoff)

> **Governance Lock (`PRIVATE` / `WITHHELD` — Zero Formation Activation):**
> - Machine-verified backing artifact: [`trung-chau-15-missing-formations-handoff.v1.json`](trung-chau-15-missing-formations-handoff.v1.json) (`packageSha256 = d2ad81582201f99b3efd21ca9955f06098559dbc56efe16c14d12655d00bac99`).
> - Consumes PR `#924` ([`formations-hardening-audit.v1.json`](../../research-wave14/trung-chau-formations-hardening/formations-hardening-audit.v1.json)) on `9c8bb9b14b79d2c9b988870e53ffe298eb4a8def`. Zero edits to `backend/src/**` or `backend/private/**`; `0` formations activated; `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.

---

## 1. Forensic Root-Cause Findings (`combo_41` & `kinh-duong-nhap-mieu.json`)

1. **`combo_41` Priority-List Omission (`36 + 26 = 62` vs `63`):**
   - [`combination-research.json`](../../../knowledge/combination-research.json) contains `63` entries: `14` `AI_ACCEPTED` (all in `formationsV3`), `9` `CONFLICT` (all in `catalogV2.js`), `39` `PASSAGE_NOT_LOCATED` (`13` in `formationsV3`, `26` unencoded), and **`1` `SOURCE_LOCATED` + `UNRESOLVED` (`combo_41`)**.
   - [`catalogV1.js`](../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js) (lines `9–10`) explicitly excluded `combo_41`, and PR `#725` built `priority1Unencoded26` exclusively from the `26` unencoded `PASSAGE_NOT_LOCATED` rows (`39 - 13 = 26`). Downstream validators (`validate-formation-predicates-v2.mjs`, `specCorpusAdapter.js`, `comparativeProfiles.js`) then hardcoded `priority1Unencoded26.length === 26`.
   - **Reconciliation:** Preserve frozen PR `#725` (`length === 26`), adopt this additive 15-formation handoff (`36 V3 + 12 Wave12 + 14 remaining P1U26 + 1 combo_41 = 63`), and split `combo_41` into non-synonymous **`combo_41a`** (*Kình Dương Nhập Miếu*, `Tứ Mộ`, `PS-A-32`) vs **`combo_41b`** (*Mã Đầu Đới Tiễn / Mã Đầu Đới Kiếm*, `Ngọ`, `PS-A-33`).
2. **`kinh-duong-nhap-mieu.json` Digest Discrepancy (`PASSAGE_DIGEST_MISMATCH_4e4678d3`):**
   - **Primary root cause:** In [`review-b.json`](../../../knowledge/reviews/kinh-duong-nhap-mieu/review-b.json) line `5`, reviewer B dropped **2 hex characters `"fd"` at 0-based index `25`** (`...9f5dc[fd]16b...` → `...9f5dc16b...`), emitting a malformed **62-char** `sourceDigest` instead of 64-char `4e4678d3...`. [`crossReview.js`](../../../../backend/src/knowledge/crossReview.js) (lines `76–78`) immediately short-circuited to `UNRESOLVED` before comparing verdicts (`review-a = CONFLICT`, `review-b = PARTIAL`).
   - **Secondary raw-vs-trimmed note:** [`span.txt`](../../../knowledge/passages/kinh-duong-nhap-mieu/span.txt) is `319` bytes LF ending with `\n` (`rawLfSha256 = 1eeb7f89...`), whereas canonical `normalizeSpan()` (`318` trimmed-LF bytes, matching **23/23** `docs/knowledge/decisions/*.json`) yields **`4e4678d385ab38aca3569f5dcfd16bada4fe5393b57da9b7ebfd741645154721`**, matching `decisions/kinh-duong-nhap-mieu.json`, `prompt-v1.txt`, and `review-a.json`.
   - **Remediation:** Keep frozen historical `decisions/kinh-duong-nhap-mieu.json` and `review-b.json` untouched; run a superseding v2 review under `b3-release-policy/3` (Antigravity Gemini reviewers per `OD-REV-DEFAULT-AGY-01` / `OD-REV-CARBON-01`) for split `combo_41a` (`phu-giai/111`) separately from `combo_41b` (`W1 C:108-109`, `W1 G:79-80`).

---

## 2. All `15` Missing Combinations (`64/64` Verified Spans, `60/60` Live Witnesses, `15` Impossibility Proofs)

- **Textual Authenticity Classification:** `10` `DISPUTED_MULTI_PROFILE`, `3` `CORRUPTED_TITLE_OR_NAME_MISMATCH` (`combo_31, 42, 52`), `1` `VERIFIED_TEXTUAL_EVIDENCE` (`combo_45`), `1` `UNATTESTED_MODERN_RULE` (`combo_51`).
- **Anti 3 Recommendation Breakdown:** `9` `ENCODE_DUAL_OR_GATED_PRIVATE_PROFILE`, `1` `ENCODE_SINGLE_GATED_PRIVATE_PROFILE` (`combo_45`), `1` `DEFER_AWAITING_OWNER_OR_TEMPORAL_CONTRACT` (`combo_21`), `4` `DEPRECATE_OR_REMAP_NAME_MISMATCH` (`combo_31, 42, 51, 52`).
- **Zero Invented Restorations:** Only `3` profiles have source-attested restoration conditions (`combo_23` `W1 G:77-78`, `combo_41a` `W1 F:163-164`/`E:128`, `combo_41b` `W1 E:132`/`C:109`); all others are explicitly `UNATTESTED_IN_SOURCE`.

| `combo_*` | Legacy Name | Authenticity Class | Anti 3 Handoff Action | Key Gates / Mathematical Proofs |
| :--- | :--- | :--- | :--- | :--- |
| `combo_17` | Song Lộc Triều Viên | `DISPUTED_MULTI_PROFILE` | `ENCODE_DUAL_OR_GATED_PRIVATE_PROFILE` | `D-3` (`Hóa Lộc`); `PS-A-14 ∩ PS-A-15A = ∅` (dual profiles) |
| `combo_21` | Linh Xương Đà Vũ | `DISPUTED_MULTI_PROFILE` | `DEFER_AWAITING_OWNER_OR_TEMPORAL_CONTRACT` | `D-7` (`W1 G:72 限至`); `Vũ@Thìn/Tuất` sole-major + `Tham` opp invariant |
| `combo_23` | Mệnh Lý Phùng Không | `DISPUTED_MULTI_PROFILE` | `ENCODE_DUAL_OR_GATED_PRIVATE_PROFILE` | `HW3-B-02` (`天空` vs `地空`), `V1` Tuần/Triệt; `W1 G:77-78` mitigation |
| `combo_31` | Bán Không Chiết Xỉ | `CORRUPTED_TITLE_OR_NAME_MISMATCH` | `DEPRECATE_OR_REMAP_NAME_MISMATCH` | `半天折翅` (`翅`→`齒`); `Không+Kiếp` at `Dần/Thân` = `0/518,400` |
| `combo_35` | Thiên Ất Củng Mệnh | `DISPUTED_MULTI_PROFILE` | `ENCODE_DUAL_OR_GATED_PRIVATE_PROFILE` | `D-6` (`Khôi/Việt` stem bounds), `than` anchor; `坐貴向貴` vs `TPTC` |
| `combo_37` | Văn Tinh Củng Mệnh | `DISPUTED_MULTI_PROFILE` | `ENCODE_DUAL_OR_GATED_PRIVATE_PROFILE` | `D-3` (`WS3:412 文科` Hóa Khoa); `PS-A-44` vs `V1` vs `T1` |
| `combo_41` | Kình Dương Nhập Miếu (Mã Đầu Đới Tiễn) | `DISPUTED_MULTI_PROFILE` | `ENCODE_DUAL_OR_GATED_PRIVATE_PROFILE` | Split `41a` (`Tứ Mộ`) vs `41b` (`Ngọ`); `4` impossibility proofs (`Mã+Kình`, `Đà@Ngọ`, `Đồng+Tham`, `Dương+Hỏa@Tứ Mộ` forced lateral `Không/Kiếp`) |
| `combo_42` | Tài Ấn Giao Trì | `CORRUPTED_TITLE_OR_NAME_MISMATCH` | `DEPRECATE_OR_REMAP_NAME_MISMATCH` | `W1 C:38 財印夾祿` & `W1 C:29 財蔭夾印` both `0/518,400`; `T1 §19.2.27` flanks `Lộc Tồn` |
| `combo_45` | Nhật Nguyệt Tật Ách | `VERIFIED_TEXTUAL_EVIDENCE` | `ENCODE_SINGLE_GATED_PRIVATE_PROFILE` | `SP-01` & `D-2` (`W1 D:152 逢空亡`); single gated private profile |
| `combo_46` | Khúc Ám Đồng Cung | `DISPUTED_MULTI_PROFILE` | `ENCODE_DUAL_OR_GATED_PRIVATE_PROFILE` | `WS1:365`/`IZ2:403` any-palace (`8.33%`) vs `formulaV1` Mệnh-only (`0.69%`) |
| `combo_47` | Thiên Cơ Tỵ Hợi | `DISPUTED_MULTI_PROFILE` | `ENCODE_DUAL_OR_GATED_PRIVATE_PROFILE` | No classical title; `Cơ@Tỵ/Hợi` sole-major + `Âm` opp invariant (`W1 D:104`, `W2:147`) |
| `combo_50` | Lộ Bàng Mai Thi | `DISPUTED_MULTI_PROFILE` | `ENCODE_DUAL_OR_GATED_PRIVATE_PROFILE` | `PS-A-45 路上埋屍` vs unattested `"Lộ Bàng"`; `W1 F:42 貞居未殺居午 = 0/518,400`; `combo_20` peer overlap |
| `combo_51` | Hoa Cái Cư Phu Thê | `UNATTESTED_MODERN_RULE` | `DEPRECATE_OR_REMAP_NAME_MISMATCH` | `0` classical witnesses; `Hoa Cái + Cô/Quả` same-palace = `0/518,400` |
| `combo_52` | Lưỡng Trùng Thiên Mã | `CORRUPTED_TITLE_OR_NAME_MISMATCH` | `DEPRECATE_OR_REMAP_NAME_MISMATCH` | Dual natal `Thiên Mã` = `0/518,400`; classical `W1 G:50` is `兩重天祿天馬` (remap to `combo_17`) |
| `combo_62` | Đồng Lương Tỵ Hợi | `DISPUTED_MULTI_PROFILE` | `ENCODE_DUAL_OR_GATED_PRIVATE_PROFILE` | `Đồng+Lương` co-occupying `Tỵ/Hợi` = `0/518,400`; `PS-A-43` is opposite-axis (`D-2` `V1 梁月`/gender) |
