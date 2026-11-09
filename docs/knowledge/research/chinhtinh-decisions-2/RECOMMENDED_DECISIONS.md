# Recommended decisions (AI-delegated, not activated)

> **Status: RECOMMENDED, NOT ACTIVATED.** The Lead relayed a chat delegation from the owner, dated 2026-11-09, authorising AI agents to make evidence-based domain decisions. This file records AI recommendations made under that delegation. It activates nothing. No unit, pin, artifact or release changes in this PR.
>
> **Format pending.** The `AI_DELEGATED_DOMAIN_DECISION` contract is being added on branch `chinhtinh/d1-resolution`, which was not published when this was written, so it could not be read. Each entry below must be re-cut into that format before activation; this file deliberately does not define its own contract.
>
> No human reviewer or approval is claimed. The source is not authenticated, and no rights are cleared.

Each recommendation comes from the packet's evidence plus one independent, adversarial review by a separate fresh Claude Opus subagent. Each reviewer was given only its packet, J2, the cell data and the policy. All nine reviewers returned **AGREE_WITH_CHANGES**, and every change they asked for is adopted below. Reviewer agent ids:

| Decision | Reviewer agent id |
| --- | --- |
| JI / GUI | `a5acbb8d21a4278f2` |
| SISHA | `a1829d345b0b953fd` |
| SHA | `a7166739fcd3c989a` |
| SHENGZHI | `a464638c47be58753` |
| HAO / KONG | `ab48ff528f4bb66f3` |
| D3 | `a5fe9c63e4f3dc5b9` |
| KIAN | `a3efad290b1e2b198` |
| H5 | `a1e653c93bfa9b0d1` |
| RC | `a56f128fbc90242ee` |

## JI: 吉 / 吉星 (recommended option JI-B′)
- **Members that give MATCH:** 左輔, 右弼, 文昌, 文曲, 天魁, 天鉞, 天馬 (J2:85, 449, 620, 637).
- **Wider arm, disclosed and UNRESOLVED:** 祿存, and the main stars named in a 諸吉星 list (J2:593, 623).
- **Excluded:**
  - The host and any co-host never count as their own 吉.
  - 化祿, 化權 and 化科 stay under D-3 (J2:530, 542).
- **Zone:** taken from each clause's verb, following the KIAN ruling.
- **無吉:** NO_MATCH when a member is present, UNRESOLVED when only a wider-arm star is present, MATCH only when neither is present.
- **Scope:** all palace sections.
- Verdict uses of 吉 are not operands.

## GUI: 貴 — UNRESOLVED
The recommendation is to defer (GUI-B). No remaining cell depends on 貴, and reading it as 魁鉞 only would omit carriers the edition names: 祿存 (J2:436) and 太陽化貴 (J2:164).

## SISHA: 四殺 (SISHA-A, with presence scope)
- **Members:** 擎羊, 陀羅, 火星, 鈴星 (J2:580, 640, 823, 833).
- **加四殺:** MATCH when at least one member is present.
- **無四殺:** MATCH only when all four are absent.
- **Presence:** a member must sit in the palace itself. A member that reaches the palace only from the opposite palace or the 三方 gives UNRESOLVED.
- **Not members:** 空劫, 忌 and 諸殺. Where a clause names 空劫 separately, it is evaluated as its own term.
- J2:506 grades the reading by how many members are present; that gradation must not be collapsed.

## SHA: bare 殺 (SHA-A, narrowed)
- **Scope:** bare 殺 directly after 加, 見, 無, 有 or 逢, with no star list.
- **MATCH:** the 四殺 members (J2:580, 833).
- **UNRESOLVED:** 七殺, 地空, 地劫 and 劫殺 (J2:601).
- **Inside a star list:** 殺 = 七殺 (J2:573, 596, 623).
- **Stay UNRESOLVED (out of scope):** 兇殺, 惡殺, 諸殺 and 耗殺.
- **J2:564 見殺全無:** attaches to the Thiên Tướng clause only, because the clause boundary is uncertain.

## SHENGZHI: 相生 / 製 (SZ-A′ + SZ-C′)
- **相生** (J2:571, 574, 584, 593, 594, 622, 838) means the palace branch's element generates the element of the star sitting there (J2:62-63).
  - The edition states only one branch element: 寅 = 木.
  - So 相生 is decidable only at 寅. Every other branch is UNRESOLVED unless the external branch table is separately approved.
  - Stars with two elements are UNRESOLVED.
- **有製 at J2:622** (破軍 in 子女): MATCH when a restraining star (紫微, 天府 or 天梁) is present (J2:127, 367).
  - **無製** stays UNRESOLVED, because J2 never says this list of restrainers is complete.
  - The adverse branch 少子 stays encoded.
- **Rejected:** reading 有製 as the J2:64 受製, because it reverses the polarity.

## HAO: 耗 (HAO-A, list-member scope)
- **MATCH:** a bare 耗 in a malefic star list matches 大耗 or 小耗, read disjunctively (J2:103).
- **Not 耗:** 破軍 (J2:769, 80, 367).
- **J2:385 防破耗** is a verb ("loss"), not a star.
- **J2:769** is the literal star 大耗.
- **Disclosure:** each result says which member matched, and that the alternative reading HAO-B (大耗 only) exists.

## KONG: 空亡 / bare 空 (KONG-A, narrowed)
- **Bare 空 in a 羊陀火鈴 list** = 地空 (J2:506; lists at J2:653, 745, 771).
- **空亡 = 地空** only at J2:639.
- **天空 (J2:642):** Thiên Không or 地空, with the alternative disclosed (J2:92, 506, 511).
- **Separate refused markers:** 截路空亡 and 旬空 (J2:536).
- **UNRESOLVED:**
  - J2:349 落空亡 (a palace condition);
  - J2:671 劫殺空亡;
  - J2:714 陷空.
- **Disclosure:** the Tuần/Triệt alternative (KONG-B) is disclosed.

## D3: Tứ Hóa operands (D3-B, modified)
- **Operands:** 化忌, 化祿, 化權 and 化科, plus 科權祿 / 權祿 / 科祿權.
- **Table:** the M3-D3 agreement table only. The set of registered tables must be pinned and digested.
- **Disputed stems:** 庚 Khoa, 庚 Kỵ, 辛 Quyền and 壬 Khoa stay UNRESOLVED, and the disagreement between schools is shown.
- **Bare 忌 = 化忌:** J2:97, 467 and the tails that list 陀 separately support this. The 陀羅 reading is disclosed as a minority alternative.
- **化吉 is excluded:** J2 uses it as a general word meaning "turns auspicious" (J2:147, 183, 308), not as a Hóa operand.
- **Natal Hóa only.**
- The table is external to Juan 2, and this must be disclosed.

## KIAN: 見 zone (KIAN-A, modified)
- **Bare 見 as a tail verb:** presence in the host palace, like 加 (J2:601-603, 628, 745, 795).
- **見 as a result verb:** excluded (J2:611, 647, 779).
- **Named zones keep their scope:** explicit 三方, 對宮, 照, 沖, 拱, 守照 and 三合.
- **Change from the packet:** a listed adverse star that sits only in the opposite palace or the 三方 is never silently dropped. The reading is disclosed as not applied, with the alternative HOST_PLUS_OPPOSITE named, or it stays UNRESOLVED. Favourable releases on those charts carry the same disclosure.

## H5: J2:604 (H5-A, modified)
- **Predicate 1** is an attributed notice on every Tử Tức reading.
  - 必然絕祀 is quoted verbatim, keeping the source's contrast between 必然 and 恐.
  - Its conditions are UNRESOLVED.
  - It never excludes a reading and is never dropped.
  - It is framed as a classical statement, not a prediction about the user.
- **The luminary arms** attach only to tu_tuc:thai_am and tu_tuc:thai_duong, by occupancy.
  - Day or night birth is not computed.
  - Two readings stay open: 照 as the 三方 or opposite palace, and the antecedent of 此星.

## RC: reciprocal contradictions (RC-B, REPORT_BOTH, marked CONTESTED)
- **Scope:** exactly five pair conflicts:
  - 破軍 + 武曲, huynh_de (J2:567 against 557);
  - 破軍 + 紫微, huynh_de (J2:567 against 554);
  - 武曲 + 天相, no_boc (J2:716 against 723);
  - 太陽 + 天梁, phu_mau (J2:823 against 833);
  - 廉貞 + 七殺, tat_ach (J2:670 against 676).
- **All five are real conflicts.** 破軍七殺同 and 七殺破軍天府同 are lists, not compounds. This corrects the packet's note that the first conflict is partly an artefact.
- **Display:** both clauses are shown together, each attributed to its entry, in no polarity order.
  - Counts are shown exactly as stated; they are never averaged.
  - Polarity is never netted.
  - The health reading is shown as a tendency, not a certainty.
- **Rejected:** RC-C, because it hides adverse readings (OD-INTERP-02).

## Cell gains (fully source-ready, not released)
The counts follow the [counting rule](README.md#counting-rule), narrowed further as these recommendations require:
- KONG does not cover tat_ach:liem_trinh, no_boc:thien_co or menh:that_sat.
- D3 does not cover tai_bach:vu_khuc (化吉).
- SHENGZHI cells are not counted, because 相生 is decidable only at 寅.
- GUI and H5 add no cells.

| Set | Total | Gain |
| --- | --- | --- |
| Recommended decisions, without D-1 | **86 / 168** | +9: dien_trach:pha_quan, dien_trach:thien_dong, huynh_de:thien_tuong, phu_the:thien_dong, phuc_duc:thai_duong, phuc_duc:thien_phu, tai_bach:thien_tuong, tat_ach:cu_mon, tu_tuc:thien_tuong |
| Recommended decisions + D1-B | **97 / 168 (57.7%)** | +20: the nine above, plus dien_trach:cu_mon, dien_trach:thai_duong, huynh_de:thai_duong, no_boc:cu_mon, no_boc:thai_duong, no_boc:vu_khuc, phuc_duc:vu_khuc, quan_loc:cu_mon, quan_loc:thien_co, tat_ach:thai_duong, tat_ach:thien_dong |

The 85% and 90% targets stay unreachable. D-1 coverage remains the bottleneck (see the [README](README.md#sensitivity)).
