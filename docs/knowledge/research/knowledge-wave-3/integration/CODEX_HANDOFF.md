# Codex handoff (knowledge-wave-3, consolidated)

Claude owns research; Codex owns code, data, catalogs, formulas, schemas, validators and CI.

Every item is an observation for Codex to verify independently. Nothing is applied, and no item authorizes a runtime change. This file combines the three track proposal files and removes duplicates. The ID in brackets is the track item, where the full evidence is:

- `../formation/CODEX_PROPOSALS.md` (C-A*);
- `../supporting/CODEX_PROPOSALS.md` (CP-B*);
- `../temporal/CODEX_PROPOSALS.md` (CX3-C-*).

The following are already covered and not repeated:

- PR #85: research CI hardening.
- PR #86 (`FORMATION_REMEDIATION.md`):
  - combo_04 redundancy;
  - combo_24 non-equivalence;
  - combo_58 ≡ Lộc Tồn in Mệnh;
  - combo_56/62 descriptions;
  - Tả Phụ alias;
  - null ruleIds kept as historical mapping.
- Wave-2 items H-F1…F4, H-S1…S7, H-B1…B3, H-T1…T2 and H-TM1…TM2 still stand. The items below refine them where noted.

Column **Auth** says whether acting on the item changes runtime-visible behaviour and therefore needs separate authorization:

- **RUNTIME** — changes behaviour or a default;
- **META** — text, labels or provenance only;
- **DOC** — documentation only;
- **NONE** — nothing to change now.

## 1. Formation discrepancies

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W3-F1 | **Two formulaV1 default predicates can never match.** combo_30 `nhat_nguyet_tang_huy` (profile sprint9c-span) and combo_48 `hinh_tu_tan_bien_giap` (tan-bien) match 0 of 144 major-star cells. An independent sweep of 259,200 engine charts by the formation critic also found 0 matches. Mechanisms: Thái Âm and Cự Môn are always two palaces apart; Sun and Cự share a palace only at Dần/Thân; Liêm Trinh is z−8 and Thiên Tướng 8−z, so their gap is always even and never a flank. The non-default 108s same-palace variant of combo_48 is reachable. Proposal: confirm with an engine-level enumeration, then decide whether a default that can never match stays the default. | RUNTIME (any default change) | C-A1; `formation/counts.mjs` |
| W3-F2 | combo_17 title vs predicate. formulaV1 encodes the modern 雙祿朝垣, which matches the Ming 合祿拱祿 clause A (W1 G:94, AI only). Every witness that states a palace for 雙祿 puts both Lộc in Mệnh. Keep the MODERN_VARIANT label and add the lineage; a classical profile would be separate (PS-A-14). Waits on HW3-A-01. | META | C-A2 |
| W3-F3 | combo_49's basis is a single modern span that adds 空劫. The 全書 glosses 四殺 as 羊陀火鈴 (WS3:302; W1 D:23, AI). formulaV1's SAT set has 7 members, which matches no witness (register X-01). | META now; RUNTIME if the operand set changes | C-A3; CP-B (knob 24) |
| W3-F4 | A profile's own conditions are missing: combo_01 (T1 vô Sát); combo_16 (T1 p.120 Kỵ/Kình exclusion); combo_09/10, which are labelled tan-bien but omit T1's Quan Lộc alternative. Either encode the cited profile completely, or relabel the predicate as a narrowed variant. | RUNTIME or META | C-A4 |
| W3-F5 | Outdated formulaV1 text and metadata: combo_05 (the Sửu case now has a W1 AI root); combo_20 (朝垣 is the modern 108s/213 title, 朝元 the 全書 name, so record both); combo_44 ("historical name not established" is contradicted by WS1:45 帝遇凶徒); combo_51 (SOURCE_SCOPED rests on a website). | META | C-A5 (extends H-F2) |
| W3-F6 | Catalog conditions with no witness: combo_05 unreachable pairs (Sun+Moon index sum ≡ 2); combo_15, 29, 41, 44, 50, 53, 55, 57 and 63, as listed in the track file. The legacy matcher reads catalog labels, so every edit needs a compatibility review. | RUNTIME (catalog) | C-A6 (extends H-F3) |
| W3-F7 | The combo_15 grade rule (Tý only; no Khoa; Hóa required in Mệnh) contradicts every witness (WS1:663; WS3:495; W1 G f50 R). | RUNTIME | C-A7 |
| W3-F8 | Redundant clauses with identical behaviour on valid charts: combo_11, 21, 29, 40, 47. Simplifying them is optional. | NONE | C-A8 |
| W3-F9 | A majors-only reachability check is a possible regression aid. It reproduces PR #86's 36/144 for combo_04. | NONE (Codex's own tests) | C-A9 |
| W3-F10 | 45 source-scoped predicate specifications are PROPOSALS, each profile-scoped with exclusions. They are inputs for review, not authorizations. | NONE | `formation/PREDICATE_SPECIFICATIONS.json` |

## 2. Supporting-star identity and aliases

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W3-S1 | **天空 identity.** In the 全書, 天空 is the hour-placed star at the runtime Địa Không position: WS2 L86–90; W1 K:60–63 (AI); runtime `tuviRules.mjs:163`. The runtime Thiên Không (Thái Tuế + 1, `:226`) has no 全書 placement. Map 全書 clauses that name 天空 to the Địa Không position; keep Thiên Không predicates (combo_63) in the T1 profile. Rely on the Ming half only after HW3-B-02; the mapping policy is HW3-B-09. | META (mapping) | CP-B4 (extends H-S3) |
| W3-S2 | Source citations missing from `docs/tuvi/TU_VI_SCHOOL_VARIANTS.md`: Khôi/Việt 庚 = 丑/未 (**Qing WS2 L52 only**); Hỏa start for 亥卯未 = 酉 (Ming K:50, AI, and Qing WS2 L74); Triệt/Tuần (K:71–76 AI; WS2 L164–171). WS2 L52 prints 丙丁 = 亥/戌, against the runtime 亥/酉, which is probably a Qing copy error. | DOC | CP-B3 |
| W3-S3 | Undocumented profile knobs: Tràng Sinh direction; Phong Cáo direction; 祿馬交馳 geometry (same palace in the 全書, opposite in T1); 空亡 identity for 馬. Document them; do not add a switch unless the product asks for one. | DOC | CP-B5 |
| W3-S4 | 劫空夾命: the 卷五 example (空 at 亥) contradicts the same work's placement example (WS2 L90). Use the placement verse when combo_57 is reviewed. | NONE (review guidance) | CP-B6 (extends H-F4) |

## 3. Brightness provenance

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W3-B1 | `tuviRules.mjs:28` names "Toàn Thư" for a 22-row table. The 14 major rows equal T1 §3 in 168/168 cells, and the critic re-parsed T1 to confirm it. Label that part T1 Tân Biên §3, and give each of the 8 supporting rows its own provenance tag. No values change. | META | CP-B1 (extends H-B1/H-S5) |
| W3-B2 | The runtime Hóa Lộc, Quyền and Khoa rows match no witness table. Their conflicts split three ways: 17 hard conflicts against a 全書 or T1 witness, across all supporting rows; 3 text-claim cells; and 13 cells conflicting only with V1/H1. 4 Lộc Tồn marks sit at branches where the star can never stand. Tag the rows as unsourced. Research proposes no replacement values. | META | CP-B2 (extends H-B2) |
| W3-B3 | No default brightness table is chosen (H-B3 stands). | NONE | — |

## 4. Tứ Hóa source variants

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W3-T1 | H-T1 stands unchanged. 4 of 40 cells differ by profile (庚科, 庚忌, 辛權, 壬科), and the runtime equals iztro in 40/40. 庚 is open pending HW-01. For 壬, both 全書 editions read 天府化科, while T1, iztro and the runtime read 左輔. No profile switch is proposed. | NONE | CP-B8; `supporting/TU_HOA_VARIANT_MATRIX.json` |
| W3-T2 | Decadal and annual 四化 remain unsupported by any witness read (H-T2 stands). 流祿/流羊/流陀 is a 祿存 transform, not 四化. | NONE | X-18 |

## 5. Temporal profile differences

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W3-M1 | `timeEngine.js` L61 lists `yin_yang_definition` as a missing đại hạn parameter. Stem parity equals branch parity in every valid pillar, but the year boundary is still open. After HW3-C-08 and HW3-C-10, consider adding `year_boundary_convention`. Behaviour is unchanged. | META | CX3-C-01, CX3-C-07 |
| W3-M2 | `annualStarReasons.tang_mon`: the direction (forward) is an interpretive hypothesis, and the count (+1/+2) is open (wave-2 C26 records the reviewers' disagreement). A rewording is optional; keep it blocked. | META | CX3-C-02 |
| W3-M3 | Thiên Đức / Nguyệt Đức decisions: if they are ever revised through the decision process, add the Ming frame-79 locator as AI-only supporting evidence. Research does not edit decisions. | NONE | CX3-C-03 |
| W3-M4 | Flowing-year keying. The 全書 keys 喪門/白虎/吊客/官符, 斗君 and 天德/月德 to the flowing-year 太歲, while the runtime places them natally. A 全書-sourced reading must not be satisfied by the natal placement. For 斗君, if it is ever built, use two named profiles: the 全書 太歲-palace anchor and the T1 tiểu-hạn anchor. A leap-month birth returns `not_applied` until a rule is sourced (HW3-C-05). | RUNTIME (if built) | CP-B7, CX3-C-04 (extends H-TM2) |
| W3-M5 | A classical anchor-only đại hạn profile is possible only after HW3-C-03 and a review decision. It would output the first palace and the direction, with no ages, and must not change `iztro-pinned-menh-cuc-decadal`. | RUNTIME (if built) | CX3-C-05 (extends H-TM1) |
| W3-M6 | No witness defines day/night hours (TC-51), so the day/night conditions of combo_09, 10, 61 and 38 cannot be evaluated from the sources read (HW3-C-11). Whatever the runtime uses is a convention, and it should be labelled as one. | META | register X-19 |

## 6. Schema and index proposals

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W3-X1 | Supporting-star coverage model: star identity × palace/relationship context × source profile × governing passage × conditions × exclusions × review status × unknowns × completeness. Never mix two profiles in one unit. It is separate from the 168-cell index, and supporting stars must not be added to that metric. | NONE until adopted | `supporting/COVERAGE_MODEL.md` (refines H-S1) |
| W3-X2 | Per-clause operand mapping. Bare 空, 空亡, 刑, 忌 and 祿 map to star IDs per clause, never globally. | META | register X-10, X-11 |

## 7. Validation requirements

| ID | Item | Auth | Track ref |
| --- | --- | --- | --- |
| W3-V1 | **This packet needs a validator and tests.** CI requires them for a new packet that contains JSON or MJS, and it does not skip the packet. The exact checks are in [CODEX_VALIDATOR_REQUEST.md](CODEX_VALIDATOR_REQUEST.md). Wave 2's H-C1 is still open on `main`, because PR #87 merged without a validator. | CI (Codex) | C-A10, CP-B9, CX3-C-06 |

## 8. Runtime changes that need separate authorization

These are W3-F1, F3 (operand set), F4, F6, F7, M4 and M5. None is requested by research. Each needs a product decision, and some also need human review first (see `HUMAN_REVIEW_QUEUE.md`).
