# Wave H: solo units for three NO_OPEN_DOMAIN_DECISION cells (research packets)

**Scope.** Research and authoring only (`scope: RESEARCH_ONLY`, `releaseAuthority: NONE`). AI domain research by Claude (`claude-opus-5-5`). This is not a human, expert or owner decision, not an editorial review and not a release. The source transcription is not authenticated and no rights are cleared. Nothing here is registered: registration is serialized by the coordinator ([PROPOSED_PATCHES.md](PROPOSED_PATCHES.md)).

**Baseline.** `origin/main` `1120e1f4`: 114 / 168 major-star cells RELEASED; `MDC-P2BR/1` active on the AUTHORITY_V2 lane (`docs/planning/adoption/v2/P2-BR.adoption.v2.json`, sha256 `9311d01e…`).

## Units (3 units, 3 cells)

All three are authored directly in the cohort-registrable layout of the wave-G2 successor ([../v3-p2-wave-g2-br-successor/README.md](../v3-p2-wave-g2-br-successor/README.md)):

- the condition root is the solo gate `host_stars exact [host]`, or a root `or` whose first arm is that gate (the other arms are the pairs the entry does not name, each UNRESOLVED);
- for a grade-keyed clause, the grade requirement is exclusion arm `$.items[0] = not(grade)`, answered only by `MDC-P2BR/1#P2-BR`;
- `cohostStarId: null`; only registered convention ids (P1 `conventions.json`, P2 `p2-conventions.json`) appear in `notComputable`, nodes and alternatives; the tam hợp disclosure is a note.

| Unit | J2 | Clause | Polarity | Keys | APPLIES at (Juan 2 position lines) |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_co:phu_mau:1` | 820 | 天機廟旺無刑 | favourable | P2-BR, P2-SHA, P2-SISHA | Tý, Ngọ (子午宮入廟, J2:148). Sửu/Mùi 陷地 and Hợi 和平 EXCLUDED; Tỵ 閑 (J2:59) UNRESOLVED |
| `P2:thien_dong:tu_tuc:1` | 610 | 天同廟旺五子有貴 | favourable | P2-BR, P2-J2-604 | Tỵ, Hợi (巳亥宮入廟, J2:205). Mão/Dậu, Thìn/Tuất 和平 EXCLUDED |
| `P2:vu_khuc:tat_ach:1` | 668 | 武曲繈褓災迍手足頭面有傷 | unfavourable | P2-BR, P2-SISHA | Thìn, Tuất (the only solo seats; 辰戌宮入廟, J2:188); ungraded opening |

Exclusion arms (each unit's `exclusionArms` cites its lines):

- **thien_co:phu_mau:1.** `$.items[0]` not(廟 or 旺). `$.items[1]` the J2:821 limb 俱要無殺，加有殺，加也不免刑傷: whether 俱 reaches the opening is not stated, so the 四殺 (殺 under P2-SHA) and 地空 / 地劫 (the UNRESOLVED arm of P2-SHA), in the palace or only opposite, withhold (UNRESOLVED). `$.items[2]` CO-1 (J2:836-845, seven supporting stars). The P-D section notice (J2:818) is in the public text.
- **thien_dong:tu_tuc:1.** `$.items[0]` not(廟 or 旺). `$.items[1]` EX-1 end tail J2:611 加羊陀火鈴空劫見刑克，子少送終 (EXCLUDED). `$.items[2]` opposite-only six (UNRESOLVED). `$.items[3]` CO-1 (J2:623-630). The T-D (J2:601) and J2:604 notices are in the public text.
- **vu_khuc:tat_ach:1.** `$.items[0]` the limb 羊陀同一生常有災 (UNRESOLVED). `$.items[1]` the grade-keyed limb 陷地加四殺，眼手足疾痔疾瘋瘡 as EX-1 with a 陷 leaf: Juan 2 grades no Vũ Khúc seat 陷 (J2:184-189), so the leaf is NO_REFERENT and the arm withholds whenever a 四殺 member is in the palace or only opposite; it never excludes on a grade the table does not give. `$.items[2]` CO-1 (J2:678-682, 685; no 火星 entry exists in this section). Pair seats with Thiên Phủ and Phá Quân are not named in the entry: UNRESOLVED.

Each alternative (SCOPE-1 ADD, EX-1 PAIR_LEVEL, B3-ADJ-v1-016 HOST_ONLY, RU.READING_OPEN REPORT_BOTH, CO-1 REPORT_BOTH) is recorded as a full-tree replacement.

## Witnesses

`tools/search-witnesses.mjs --write` cast the 3456-chart P2_IMPACT grid (and, only for a seat without a positive there, a supplementary every-day grid) with the production palace hook under the synthetic in-memory approval of `simulation.js` (no record). One witness per (outcome, seat, deciding arm): 50 in total.

| Unit | APPLIES | UNRESOLVED | DOES_NOT_APPLY | EXCLUDED | Positive seats |
| --- | --: | --: | --: | --: | --- |
| `P2:thien_co:phu_mau:1` | 18 | 86 | 142 | 66 | 1, 7 |
| `P2:thien_dong:tu_tuc:1` | 6 | 25 | 150 | 131 | 12 (6 from the supplementary grid) |
| `P2:vu_khuc:tat_ach:1` | 14 | 126 | 150 | 0 | 5, 11 |

`expected` is the intrinsic result under that simulated approval. On the trusted runtime the units are not registered, so every role is UNRESOLVED today.

## Editorial drafts

Vietnamese drafts: [`../../../engineering/release-preparation/wave-h-br-units/editorials.mjs`](../../../engineering/release-preparation/wave-h-br-units/editorials.mjs) (`wave-h-br-vi/1`). The builder [`build-candidates.mjs`](../../../engineering/release-preparation/wave-h-br-units/build-candidates.mjs) writes one cohort per palace (`wave-h-br-phu-mau`, `wave-h-br-tu-tuc`, `wave-h-br-tat-ach`, schema `/2`) and a pre-registration bundle per unit (null digests; not a review). Every grade the text names is quoted from the cited Juan 2 position line, and each unit's sentenceMap cites only its own lines. There is no Tân Biên grade, no Q&A, no other-juan text and no peer-unit clause; adverse limbs are disclosed, not weakened; counts and the health reading are never certain; no status wording; no Han characters (the shared `lint` passes).

## Dry run (shared files restored)

With the patch in [PROPOSED_PATCHES.md](PROPOSED_PATCHES.md) applied in the working tree only: `compileP2Placement` valid, wave 5, for all three; `derivePreparedPalaceCohort` returned a record for each cohort (solo gate check and `palaceServedUnder` passed). The shared files were restored with `git checkout --` before committing.

## Cells considered and not authored

| Cell | Reason |
| --- | --- |
| `menh:thai_duong` | Mệnh M3 pipeline, not a P2 palace unit. `06a` 廟旺終身富貴 still has `exclusion: null`, but J2:164 carries the adverse limbs 加兇殺帶疾 (兇殺: OPEN:SHA-UNDEFINED) and 化忌目疾 (lexical HOST_CARRIER, UNRESOLVED). A correct exclusion needs an open operand, so the unit would never be servable: skipped. M3W2C-DN-GRADE: `MDC-D1-D6/1#DN-COMBINED` (active) decides Thái Dương grade leaves only where J2:164 and J2:165-170 agree (hour Tý / Ngọ, `d1Brightness.js` DN-AGREE/1). It does not obviously decide `04c` 第一廟所 or `04d` 次之, which are seat-rank claims, not grade leaves (escalation E1). The cell also keeps `MDC-D3/1#D3-HUA-AGREE`, `OPEN:D3-HOA-ZONE-NO-VERB` and `OPEN:SHA-UNDEFINED` open. |
| `phu_mau:tham_lang` | Cell dispute CSI-D-072 (textual_corruption) is not in the published closure. |
| `no_boc:tham_lang` | CSI-D-050 is not in the published closure. |
| `no_boc:cu_mon` | CSI-D-047 (hard) and CSI-D-051 are not in the published closure. |
| `quan_loc:thai_am` | CSI-D-052 is not in the published closure (also the research-only G2 successor `P2:thai_am:quan_loc:2`). |
| `phu_mau:cu_mon` | J2:830 巨門陷地… : Juan 2 grades no Cự Môn seat 陷 (J2:294-299, NO_REFERENT). The other clauses are pair clauses (太陽同, 天機同, 天同同) with reciprocal entries, so they need pair units, not solo units. |
| `quan_loc:cu_mon` | J2:748 巨門入廟 matches no solo seat (廟 only at Dần/Thân/Mão/Dậu, pair seats). 陷宮遭悔吝 is NO_REFERENT. 天機同在卯宮… is a pair clause. |
| `quan_loc:tham_lang` | J2:747 貪狼入廟遇火鈴: at solo seats Tham Lang is 旺 (Tý/Ngọ), 和平 (Dần/Thân, Dần 閑) or contested / 閑 (Thìn, Tuất), so 入廟 never decides; 陷宮 only at Tỵ/Hợi with Liêm Trinh (pair). |
| `tai_bach:liem_trinh` | J2:641 廉貞在申寅宮鬧中生財 is a clean solo clause, but the entry's adverse end limb J2:642 如耗劫天空常在官府中破財 has an undecided zone for 如 (recorded in `../v3-p2-tai-bach-units-d2`). 劫 could be 地劫 or 劫殺. The limb 見羊火極生橫進之財 has an open scope. Open operand: skipped. |
| `quan_loc:thien_co`, `no_boc:thai_duong`, `tai_bach:thai_duong`, `tai_bach:thien_luong`, `huynh_de:*`, `tu_tuc:tham_lang`, `thien_di:pha_quan`, `no_boc:thai_am`, `thien_di:thai_am`, `dien_trach:cu_mon` | Already covered by BR1 r2, G2 successor or G3 r2 packets (registered WITHHELD, or research-only because of a dispute or open operand). |
| `tat_ach:vu_khuc` 貪狼同廟旺無疾, `tu_tuc:thien_dong` 在午宮陷地減半, `phu_mau:thien_co` 陷地逢羊陀火鈴空劫… | Recorded in each packet's `notAuthored`: pair clauses, or a clause that needs malefic presence in the condition. |

## Quan Lộc units WITHHELD on main (not review-only)

All five have `AI_NO_DECISION` and are deliberately held. `scripts/release/validate-quan-loc-cohort.mjs` fails if any of them leaves WITHHELD. They were registered with `exclusion: null`, which silently takes the CO-1 / EX-1 / R-GRADE alternative. Now that P2-BR, P2-HAO and L-10 are active they could be re-encoded with the implied exclusion, but each needs a **successor encoding and a fresh review**, not only a review:

| Record (candidate id) | Unit | What blocks a review-only release |
| --- | --- | --- |
| `v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6MQ` | `P2:that_sat:quan_loc:1` | co-host Vũ Khúc tail J2:742 陷宮及陀鈴劫忌功名無分 (grade + 忌) is not encoded; cell already RELEASED |
| `v3u-UDI6bGllbV90cmluaDpxdWFuX2xvYzox` | `P2:liem_trinh:quan_loc:1` | co-host Tham Lang J2:747 陷宮貪汙之官, 加羊陀空劫平常 not encoded; cell already RELEASED |
| `v3u-UDI6dGhhaV9hbTpxdWFuX2xvYzox` | `P2:thai_am:quan_loc:1` | host J2:746 陷地… and co-host J2:743 陷宮胥更論 not encoded; CSI-D-052 |
| `v3u-UDI6dGhhaV9kdW9uZzpxdWFuX2xvYzox` | `P2:thai_duong:quan_loc:1` | co-host Thái Âm J2:746 陷地 arm not encoded (W2 gives Thái Âm 廟 at Sửu and 利益 at Mùi, so under P2-BR that arm would decide NO_MATCH). The J2:740 opening 太陽入廟 / 不見羊陀火鈴吉 scope and the Quan Lộc Thái Dương grade (OPEN:TD-DN-GRADE-P2) are open; CSI-D-056 is not in the palace closure. |
| `v3u-UDI6dHVfdmk6cXVhbl9sb2M6MQ` | `P2:tu_vi:quan_loc:1` | co-host Thiên Phủ J2:745 無羊陀火鈴空耗全美 / 見空劫平常 and its 入廟 grade not encoded; cell already RELEASED |

## Other WITHHELD-on-main units

The units below have no AI decision on their current digest and no recorded blocker other than the review. **They need only a fresh registered review** (owned by the G2 / G3 / BR1 cohorts):

| Record (candidate id) | Unit |
| --- | --- |
| `v3u-UDI6Y3VfbW9uOmh1eW5oX2RlOjE` | `P2:cu_mon:huynh_de:1` (G2 successor, editorial `/3`) |
| `v3u-UDI6dGhhbV9sYW5nOmh1eW5oX2RlOjE` | `P2:tham_lang:huynh_de:1` (G2 successor) |
| `v3u-UDI6dGhhbV9sYW5nOnR1X3R1Yzox` | `P2:tham_lang:tu_tuc:1` (G2 successor) |
| `v3u-UDI6cGhhX3F1YW46dGhpZW5fZGk6MQ` | `P2:pha_quan:thien_di:1` (G3 r2) |
| `v3u-UDI6dGhpZW5fY286aHV5bmhfZGU6MQ` | `P2:thien_co:huynh_de:1` (BR1 r2) |

These are **not review-only**:

- `P2:thien_dong:no_boc:2` was rejected twice, so it needs a revision.
- `P2M3:pha_quan:menh:04a`, `05`, `07`, `12`, `14` and `M3:menh:that_sat:19` each have one approval and one rejection on the current digest. They need a revision or adjudication. `that_sat:19` also needs R-PP1.

## ESCALATIONS

- **E1 (menh:thai_duong 04c / 04d).** Question: does the active `MDC-D1-D6/1#DN-COMBINED` decide the M3W2C-DN-GRADE question for `04c` 六庚生人命坐卯宮，第一廟所 and `04d` 次之? Those clauses rank seats; they are not grade leaves.
  - Evidence: `source-dispositions.json` (both list `OWNER_DECISION_REQUIRED (M3W2C-DN-GRADE)`); `d1Brightness.js` `combinedThaiDuongLeaf` (leaves only); J2:164-170.
  - Reading A: the encoded conditions (stem + branch) have no grade leaf, so DN-COMBINED is irrelevant and the claim is only editorial (state "the book calls Mão the foremost temple seat").
  - Reading B: the 第一廟所 claim asserts a grade at Mão that J2:166 卯宮廟 gives by seat but J2:164 makes birth-time dependent, so the text needs DN-COMBINED agreement. Not decided here.
- **E2 (menh:thai_duong 06a).** The `exclusion: null` defect stands. A successor needs 兇殺 (J2:164 加兇殺帶疾) defined, or an accepted fail-closed superset, and the 化忌目疾 carrier reading. Both are open operands.

## Commands

```
node docs/knowledge/research/v3-p2-wave-h-br-units/tools/search-witnesses.mjs [--summary]   # checks witness-inputs.json reproduces
node docs/knowledge/research/v3-p2-wave-h-br-units/build-units.mjs --check
node docs/engineering/release-preparation/wave-h-br-units/build-candidates.mjs --check
node docs/knowledge/research/v3-p2-wave-h-br-units/validate-wave-h.mjs
node docs/knowledge/research/v3-p2-wave-h-br-units/tools/print-patch.mjs
node docs/knowledge/research/v3-p2-wave-h-br-units/tools/dry-run.mjs [--prepare]            # needs the patch in the working tree
node --test docs/knowledge/research/v3-p2-wave-h-br-units/validate-wave-h.test.mjs          # not run by the author
```

The generated files are frozen add-only in [FROZEN.sha256.json](FROZEN.sha256.json) (`tools/freeze.mjs`; a changed packet or witness file needs a new successor directory). TESTS: NOT_RUN — OWNER-DIRECTED DEVELOPMENT MODE.
