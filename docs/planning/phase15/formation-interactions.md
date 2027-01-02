# Phase 15 — Formation and star-interaction lane (B10/B11)

**Baseline:** accepted main `585f53ecf7625bd0a04be4ddea8ce9fc7e72b8a9` (including Phase 14A reconciliation). **Scope:** local formation predicate correctness and one withheld research proposal. No source/authority registration, official reviewer result, release mutation, new official interpretation ID, production deployment, or holdout access. Anti's active Phase 14D owns the five held Category-C research packages; this lane does not re-adjudicate them.

## B10.1 Canonical topology and existing formation inventory

The accepted chart engine assigns the twelve function identities from the branch occupied by Mệnh with successive +1 ring offsets. Thân is an overlay, not a thirteenth physical palace. See [caster](../../../backend/src/engine/tuviRules.mjs), [palace catalog](../../../backend/src/engine/palaceCatalog.js), [relation engine](../../../backend/src/engine/palaceRelation.js), [zone adapter](../../../backend/src/engine/ruleEngine.js). These are placement facts, not formation permission.

| Relation | Exact geometric meaning |
| --- | --- |
| target/đồng cung | same physical branch; the named function is the anchor |
| tam_hop | target plus the two branches at ±4 in the rule-zone API |
| tam_hop_partners | only ±4; target excluded |
| opposite/xung chiếu | +6 modulo 12 |
| tam_phuong_tu_chinh | target, ±4 and +6 |
| aspect | only ±4 and +6, no target |
| giáp/flanking | separate physical branches −1 and +1; target is not a flank |
| nhi_hop | one reciprocal partner; Tí/Sửu, Dần/Hợi, Mão/Tuất, Thìn/Dậu, Tỵ/Thân, Ngọ/Mùi |
| Thân | one overlay on a canonical function; two names cannot supply two distinct physical palaces |

The following accepted inventory was confirmed by decoding the canonical V3 artifact candidate IDs (only IDs/publication flags, no private prose): 37 released `P3:formation:*` units, 34 distinct definitions as recorded by [CURRENT_STATUS](../CURRENT_STATUS.md); 3 extra anchor-specific siblings, not 3 new ways to infer another palace. In particular `minh_chau_xuat_hai` / `nguyet_lang_thien_mon` have independent Mệnh and Quan Lộc anchor cards, and `nhat_nguyet_tat_ach` has a separate Mệnh sibling. Do not borrow or transfer prose on the basis of a shared definition. [Execution bindings](../../../backend/src/knowledge/v3Release/v3Execution.js) and [released synthesis](../../../backend/src/interpretation/releasedSynthesisSections.js) retain the exact unit and digest checks.

Scope-009's five held Category-C definitions are `FD-01` (Tử Phủ Đồng Cung), `FD-P3-27`, `W3-GATED-04-DINGGUI-01`, `FD-P3-25`, and `W3-DISP-24-DINGFU_02`; Phase 14D explicitly owns this backlog ([Master Plan](../PHASE_14_MASTER_IMPLEMENTATION_PLAN.md)). Geometry cannot resolve open source-size, polarity, breaker, school, or qualifying-set decisions. No change proposed to the five holds. Cơ Nguyệt Đồng Lương, Cự Nhật Đồng Cung, Tả Hữu Đồng Cung, Phụ Bật Giáp Mệnh, Xương Khúc Giáp Mệnh, Khôi Việt Giáp Mệnh, Nhật Nguyệt Chiếu Bích and related separately registered configurations already have released P3 IDs. Reusing a group label does not authorize a new unit. Tử Phủ Vũ Tướng and Sát Phá Tham as star group names are not, without a direct source, complete formation conditions.

## B10.2 Three concrete technical defects and targeted remediation

All repros on Node 22.24.0, exact baseline source; no broad CI, sealed replay, or benchmark. The local tests link existing cached dependencies only after confirming unchanged backend package and lockfile from the earlier accepted checkout; no dependency modification.

| ID | Root cause; minimal reproduction (development fixture) | Correction and boundaries |
| --- | --- | --- |
| P15-FORM-TOPO | `prepareFormationChart` verified uniqueness of non-null function IDs but not their offset from Mệnh. Actual engine cast from fixture `prepEngine(1984,4,18,1)` has Mệnh branch 8, Quan branch 12, Tài branch 4 with Thiên Cơ/Cự Môn. `stars_in_zone(quan_loc,thien_co,target)` is NO_MATCH. Permuting only Quan/Tài function IDs and labels preserves uniqueness and every star placement; old validator accepted it, and shared extended leaf falsely MATCHed at branch 4. | `chartFacts.js` verifies each present role against `PALACE_FUNCTION_ORDER[((branch - menh) % 12 + 12) % 12]`. Contradiction now FACT_CONFLICT, extended leaf UNRESOLVED and V1 full batch NOT_EVALUABLE; never converted to a negative. Missing synthetic role remains unknown rather than being rejected or filled. Validation does not modify the chart or domain rules. |
| P15-FORM-PEER | Public V3 plus mirrored private ext `sideDecided` compared a result object directly to status strings. A synthetic positive Mệnh branch unit has a LIVE_PEER that structurally MATCHes an absolute star/branch without a function anchor but has INCOMPLETE evidence. Peer status UNRESOLVED, no matched anchors; old code mislabeled DISJOINT and left positive unit APPLIES in both evaluators. | Both mirrored evaluators now check `side.result.intrinsicResult` for the existing NOT_EVALUABLE / anchorless UNRESOLVED guards. The live unresolved peer is UNKNOWN and contests; explicit NOT_EVALUABLE remains UNKNOWN but **not live** under established Rule E, SHOWN_TOGETHER/NONE remain quiet, proven disjoint negative stays quiet. No new peer, selection preference, school netting or actual source decision. |
| P15-FORM-ONEPER | Shared `catalogW1Ext.js` backtracking assigned distinct star rows without first requiring distinct physical target branches. Actual `prepEngine(1994,2,0,1)` has Mệnh=Thân at Dần, Tử Vi and Thiên Phủ both there. `one_per_palace([menh,than],[tu_vi,thien_phu])` wrongly returned MATCH when the technical EXT-01 fact probe was enabled, unlike existing private/Scope006 readiness evaluators. | After gate and placement checks, reject repeated target branches with NO_MATCH. Mệnh/Thân co-residence and duplicate literal targets are negative; distinct real Mệnh/Quan placements still MATCH. Missing star remains UNRESOLVED; no permission to use disabled Thân/Tứ Hóa gates. Existing strict Mệnh/Tài/Quan configuration has distinct physical branches, so no published coverage lift claimed. |

### Reproduction / actual verification

Use the same Node version and ordinary repository dependencies; commands run from root. For each new test a pre-fix actual failure was captured (TOPO 0/2 with old validator returning valid=true; PEER old DISJOINT instead of UNKNOWN; ONEPER old MATCH instead of NO_MATCH). After changes:

```bash
node --test --test-concurrency=1 --test-name-pattern '^(P15:|F[123]:|a valid synthetic|prepareFormationChartV3Ext: V1 structural corruption parity)' backend/test/formationsV3Boundary.test.mjs backend/test/formationsV3ExtBasicOps.test.mjs
node --test --test-concurrency=1 backend/test/formationsV3Peers.test.mjs
node --test --test-concurrency=1 --test-name-pattern '^100% V1/V2 backward-compatibility parity' backend/test/formationsV3ExtEvaluator.test.mjs
node --test --test-concurrency=1 --test-name-pattern '^(P15:|one_per_palace leaf:)' backend/test/formationsV3Boundary.test.mjs backend/test/formationsV3ExtEvaluator.test.mjs
```

* First command before ONEPER addition: **7/7** actual PASS (4.135s): F1/F2 duplicates and other corruption, F3 incomplete engine/unknown fields, partial synthetic, 12 synthetic rotations × 12 function offsets + ring relations and real 12 even-hour casts covering every Mệnh branch, wrong-identity permutation, and private/public preparation parity.
* Second **10/10** actual PASS (2.856s), includes unchanged 108 Rule E status/effect matrix and new negative/nonlive/unknown anchors in both evaluators.
* Third **1/1** actual PASS (7.489s), existing seven development witnesses and all trusted formation definitions across V1/V2 public/private parity, not authority or editorial verification.
* Fourth **4/4** actual PASS (3.039s), three P15 boundary tests plus existing private one-per-palace parity. First two P15 boundary cases overlap the first command; do not double-count them as distinct tests.
* `git diff --check` PASS. No catalog definition arrays, source pin, authority/registry, release artifact or ledger changes. Exact current main artifact remains unchanged. These are changes to handling contradictory/unknown facts and conservative structural evidence, not improvements measured on immutable normal ENGINE_CAST inputs. Actual newly served gain NOT_MEASURED (no new release, no new activated predicate).

## B11.1 Tứ Hóa and modifier boundaries

The immutable five B3 profiles in [profile registry](../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js) were enumerated by stem and slot; actual 36/40 unanimous cells, four disputed slots: Canh/Hóa Khoa, Canh/Hóa Kỵ, Tân/Hóa Quyền, Nhâm/Hóa Khoa. The shared public research runtime also reports its distinct extended comparison boundary; the five-profile set is the formation L-10 consensus, **not** permission to choose a secondary school or fill Khâm Thiên's 19 unknown cells. Hóa Kỵ on Thái Dương for Giáp, Thái Âm for Ất, Liêm Trinh for Bính, Cự Môn for Đinh is unanimous in the five pinned profiles. Tứ Hóa casting remains the runtime-only fixed table. [Scope005 accepted decision evidence](../adoption/records-2026-12-07/PHASE3-SCOPE005.primary-analysis.md) limits `OD-D3-TUHOA-AB` to natal structural consensus/general-library/static Song Lộc and topology-only Phi Tinh; it is not a blanket contextual interpretation grant. The four general essays are explicitly WITHHELD, not public interpretation. `D3_PROFILE_DISAGREEMENT` stays UNRESOLVED. Hóa labels denote carrier relations, not independent occupying bodies to be counted twice. Do not combine natal with temporal layers or treat a Hóa marker occurrence as evidence of any school-specific carrier.

Current [V3 formation leaves](../../../backend/src/knowledge/semantics/formationsV3/leaves.js) keep brightness, marker and Tứ Hóa behind their own contract gates; extended scopes allow only the particular admitted family clauses, e.g. S6-D1-MENH + S6-D3-NATAL, source/spans and digest binding. A structural hit through the existing helper under a test flag has `interpretationAllowed:false`, no activated authority or publication effect. For Tả/Hữu, Xương/Khúc, Khôi/Việt, Lộc/Mã, Kình/Đà, Hỏa/Linh, Không/Kiếp, retain actual source topology (same, trine, opposite, flanking) and non-netted favourable/adverse limbs; do not treat all auspicious/malefic labels as an inferred closed set. No generic fallback, no numeric weighing.

The exact accepted DJ2 general Hóa corpus is source `ziwei-quanshu-iztro-transcription`, edition `iztro-juan2-2f00e2ab0c80`, [source identity](../../knowledge/research/juan2-palace/foundational-family-packet/source-identity.json), [working source](../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt), LF SHA-256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`. Span hashes below are SHA-256 of the existing exact LF-terminated line(s); source bytes are not redistributed. This is a pinned working transcription, not authenticated original or rights clearance. Keep source authentication/rights UNRESOLVED; no human sign-off claimed.

| Source span | Narrow proposition / current disposition |
| --- | --- |
| J2:528, line sha `1b93a57fef5f3c5ac847460c9b406629c51d10cad024d8d4c5a1056c770c3491` | Hóa Quyền with Cự Môn/Vũ Khúc relates to responsibility, but meeting zone, conjunction/alternatives, whether carrier coincides with operand, and adverse Hao/Sứ identities must be resolved independently; no authoring beyond current general profile. |
| J2:536–537, span sha `ebfe44b89e2f86fe371707fb3ae39e33fed6b9e9a012d086eee5230ded1aa07d`; J2:540 line sha `78b20577a79260e2dbbad9e43d04ec2b1ae48a661ffe5375b14c4f53c13b4205` | Hóa Khoa with Khôi/Việt and separately Xương/Khúc, Khoa–Quyền–Lộc; host/meeting semantics, list quorum, male heading on 540 versus 537 female source must stay separate. No reciprocal or gender extrapolation, no new operator. |
| J2:546, line sha `55bdccfadad220b9a04c5f63441e6bdcc8324a617009466dbe686e30fb9e655f` | Hóa Kỵ co-resident Quyền/Lộc plus adverse stars is not a combined score; exact list/qualifier and Không identity open. Explicit branch exceptions for luminaries are separate from fallen-luminary adverse limb and disputed adjacent Thiên Đồng/Đinh, Cự Môn/Tân statements. Do not silently select another Tứ Hóa table. |

## B11.2 One narrow contextual interpretation proposal (not registered)

**Local research key:** `P15-INT-AM-KY-SEAT` (not an official unit ID).
**Status:** SOURCE-SUPPORTED conditional DRAFT; **block contextual activation** pending exact scope/brightness/adjudication and independent digest-bound reviewer. No new production data. Direct branch-specific source J2:546 allows a favourable reading for Thái Âm Hóa Kỵ at Dậu, Tuất, Hợi, Tí; a following different limb says fallen luminaries carrying Kỵ have an adverse reading. J2:254–258 (span sha `6a044ded1e2644643e367ff08ebd301974b6ee69771e8a54893ac52766d278ef`) supplies adjacent Thái Âm meaning and source grades but must not be conflated with chart display brightness. The favorable branch condition is not a universal positivity rule, mitigation by invented support, or numerical cancellation of adverse readings.

**Scope/duplicate check:** the accepted artifact has three released Mệnh Thái Âm units `M3:menh:thai_am:05a` (`672855511358e0bc01f33021f5ada3b75e1888d3a7ace039030852e8704b411a`), `:05b` (`10078ba5e4c703cc97c2d8c43627fed924593f2ca8106f579ae7d2ab545eb922`), `:02` (`6ddc3f77d4a3cdb58fe6270446aa34354eded60b09d84fd69686b80ac1226113`). Their public content has no Hóa Kỵ phrase on exact baseline; zero artifact IDs for contextual Hóa-Lộc/Quyền/Khoa/Kỵ as separately occupying P2 stars. Existing general Hóa Kỵ research cites the same source proposition, so this is **not new source discovery or new general prose**; added semantic value would be precisely scoped contextual eligibility and coexistence disclosure, not mere paraphrase. J2 preceding text starts with Mệnh/Thân but it is not yet established that the later branch exception is restricted to, or generalized beyond, those anchors. Pending decision: bind an exact Mệnh-only reading if justified, preserve Thân-specific semantics separately; do not create other palace versions.

**Proposed Vietnamese contextual draft, contingent on legitimate adjudication:**

> Theo đoạn bàn riêng về Hóa Kỵ trong Toàn Thư, khi Thái Âm thực sự mang Hóa Kỵ tại Dậu, Tuất, Hợi hoặc Tí, văn bản ghi nhận một ngoại lệ thuận so với nhận định bất lợi thường gặp khi luận Kỵ. Điều này khiến cách xét lá số cần chú ý đến chính sao mang biến hóa và vị trí của sao, thay vì mặc định cứ thấy chữ Kỵ là cùng một kết quả. Nguồn vẫn giữ riêng lời luận bất lợi khi Nhật hoặc Nguyệt ở thế hãm mang Hóa Kỵ. Vì vậy, ngoại lệ này không phải lời bảo đảm mọi khó khăn đều biến mất; nó chỉ xác định rằng điều kiện thuận đang được văn bản xét theo một nhánh riêng. Nếu có điều kiện bất lợi khác cùng tồn tại, cần đọc từng nhận định theo căn cứ và phạm vi của nó, không lấy một nhận định để triệt tiêu nhận định kia. Đây là cách diễn giải thư tịch có điều kiện, không phải dự báo chắc chắn về đời sống.

The recorded branch clause is gender-neutral in this clause; do not copy male/female neighboring headings or assign gender predicates without deciding scope. No assurance of medical, wealth, fertility, career or life-event outcomes. This text cannot be served before approval; exact semantic extension will require reviewing the existing general proposition and other relevant contextual unit(s), source authentication/rights rules and formal scope authority. The companion Thái Dương limb at Dần–Ngọ has a potential conditioned conflict with J2:164 (sha `7f3d57cd03792810313858fd0f8770cb872daa84b82dd08be6a071e40979cdde`) and male-heading J2:174 (sha `223802ea49acdb9dede9f8c237693307929cdaf7c94b9d8cbad58a3ae82c458d`) about adverse Hóa Kỵ/brightness; actual overlap is not established, and neither clause is erased; leave as separate research, no new prose. Same-source reproduction and nearby source variants are not independent witnesses. No attempt to fix adjacent disputed Thiên Đồng/Đinh or Cự Môn/Tân carrier assignments: the pinned tables contradict them as described by existing [Tứ Hóa research](../../knowledge/research/knowledge-wave-2/TU_HOA_RESEARCH.md).

### Actual bounded technical witnesses; existing AST helper, not activated semantic rule

A test-only Mệnh candidate shape uses the existing `branch` AND `tu_hoa_on_star` operand with exact carrier, target and natal table. This shape deliberately excludes unknown source brightness rules and additional peer effects rather than inferring them; no production data imported it. The primary direct-source branch and same-carrier check is structural only. For the source companion Thái Dương, a bounded search of 48 valid casts from four months × 12 even hours in synthetic Giáp year 1984 found no structural positive; that is not impossibility. Thái Âm search 44 early-stop valid cases in Ất 1985 produced one structural positive and branch/host negatives. Both are synthetic development grids, not customer data, not performance benchmarks, not actual coverage gains. A later explicit Canh negative-control fixture is separate.

```js
// Run from repository root, Node 22, no source/authority checks bypassed in production.
import assert from 'node:assert/strict';
import { prepEngine } from './backend/test/fixtures/formationsV3Charts.mjs';
import { evaluateExtAstTree } from './backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js';
const ast = { op: 'and', items: [
  { op: 'branch', target: 'menh', branches: ['Dậu','Tuất','Hợi','Tí'] },
  { op: 'tu_hoa_on_star', target: 'menh', sourceStarId: 'thai_am', huaId: 'hoa_ky', at: 'target' }
]};
for (const [year, month, hour, outcome, reason] of [
  [1985,8,14,'MATCH',null],
  [1985,6,20,'NO_MATCH',null],
  [1985,2,4,'NO_MATCH',null],
  [1990,8,14,'UNRESOLVED','D3_PROFILE_DISAGREEMENT']
]) {
  const { prepared } = prepEngine(year, month, hour, 1); // synthetic fixed day15
  assert.ok(prepared.valid);
  const technical = evaluateExtAstTree(ast, prepared.handle, { d3AllTuHoaUnanimousActive: true });
  assert.equal(technical.status, outcome); assert.equal(technical.reasonCode, reason);
  assert.equal(technical.interpretationAllowed, false);
}
const pos = prepEngine(1985,8,14,1);
const closed = evaluateExtAstTree(ast, pos.prepared.handle);
assert.equal(closed.status, 'UNRESOLVED');
assert.equal(closed.reasonCode, 'BLOCKED_OPERAND:tu_hoa');
assert.equal(closed.interpretationAllowed, false);
```

Observed exact fixture outcomes: Ất, Tí Mệnh and Thái Âm co-resident = technical MATCH; Ất, Mùi seat with Thái Âm = near miss NO_MATCH; Ất, Tí Mệnh without Thái Âm = wrong host NO_MATCH; Canh, Tí = UNRESOLVED due disputed table; closed technical gate = UNRESOLVED. Source/adoption and serving NOT_RUN. Source phrase alone does not authorize scope or overwrite existing grade/peer decisions. No new implementation-ready/eligible/released/served units. No new official source discovery.

## Handoff / measurable result

- Three discrete engineering defects reproduced red and corrected green; 20 distinct named scoped test checks across four commands (7 + 10 + 1 + 4 minus 2 repeated cases), with the existing matrix/rotation assertions nested inside; no full suite. Existing accepted records untouched. Independent review of exact patch required, not self-certification.
- No actual production chart coverage lift claimed; all three fixes prevent false evidence or false positives on corrupt, incomplete, anchor-conflicting states. Do not count corrected negative as new content.
- One narrowly scoped conditional interpretation draft, no official ID, no new source admission. Tứ Hóa source bounded to exact cited spans/current five-profile facts; source-authentication and rights status unchanged. No new official authority, editorial receipt, eligible/released/served unit, or actual chart outcomes.
- Residual: adjudicate the Mệnh/Thân scope and opposite favorable/adverse brightness limbs at J2:546 with accepted source evidence and independent authority; compare exact existing contextual digests/semantic relations, preserve source conflicts, implement through scoped existing engine only if authorized, then run the retained 4 development fixtures + gate-off + independent review + digest/selection/serving tests. Do not widen the fixture search or broaden predicates solely to force a positive.
- Anti's five held Category-C formation inquiry remains under its Phase14D work; owner asked this lane to remain independent, so no competing approvals or speculative new formation packages. Full applicable release verification remains pending release authorization, not a Phase15 draft claim.
