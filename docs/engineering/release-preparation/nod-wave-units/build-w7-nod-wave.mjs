import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { CONTRACTS } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { SECTION_SCOPE_NOTICES } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';

const lf = p => fs.readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const J2 = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const j2Lf = lf(J2);
const j2FullSha = sha(j2Lf);
const lines = j2Lf.split('\n');
const lineSha = n => sha(lines[n - 1]);
const span = (n, role) => ({
  id: 'J2-' + n, path: J2, startLine: n, endLine: n, sha256: lineSha(n),
  fullFileSha256: j2FullSha, hashMethod: 'LF_SPAN_NO_TERMINAL_LF',
  original: lines[n - 1], ...(role ? { role } : {}),
  sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED'
});
const file = (id, path, role) => ({ id, path, sha256: sha(lf(path)), hashMethod: 'FULL_FILE_BYTES', role });

const RECORDS = {
  'MDC-P2SETS/1': 'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',
  'MDC-P2BR/1': 'docs/planning/adoption/v2/P2-BR.adoption.v2.json'
};
const ROLE = {
  'MDC-P2SETS/1': 'AI_DELEGATED_DOMAIN_DECISION record at AUTHORITY_V2 base',
  'MDC-P2BR/1': 'owner adoption record (b3.owner-adoption/1) at AUTHORITY_V2 base'
};
const FIELDS = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];
const contractsOf = keys => [...new Set(keys.map(k => k.split('#')[0]))].sort();
const recordSourceId = k => 'DECISION-RECORD:' + CONTRACTS.find(x => x.id === k).adoptionName;

const starPresent = (target, starId) => ({ op: 'star_present', target, starId });
const opposite = (target, starId) => ({ op: 'opposite', target, starIds: [starId] });
const unresolvedForm = { op: 'unresolved', operand: 'formation' };
const SIX_MALEFICS = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const FOUR_MALEFICS = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const SUPPORT5 = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
const SUPPORT7_PM_PT = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet'];
const TAT_ACH_CO1_STARS = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', 'kinh_duong', 'da_la', 'linh_tinh'];
const armLine = n => ({ line: n, lfLineSha256: lineSha(n) });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

function buildNodes(condition, exclusion, conventions) {
  const convByPath = new Map(conventions.map(c => [`${c.side}:${c.path}`, c.id]));
  const out = [];
  function walk(side, path, node, activeConvs) {
    if (!node || typeof node !== 'object') return;
    const key = `${side}:${path}`;
    const conv = convByPath.get(key);
    const nodeConvs = conv ? [conv] : [];
    const nextActive = conv ? [...activeConvs, conv] : activeConvs;
    let origin = 'SOURCE_STATED';
    if (conv) origin = 'PROJECT_CONVENTION';
    else if (node.op === 'unresolved') origin = 'RESEARCH_UNRESOLVED';
    const entry = { side, path, op: node.op, origin, conventions: nodeConvs };
    if (!conv && activeConvs.length) entry.withinConventions = activeConvs;
    out.push(entry);
    if (Array.isArray(node.items)) {
      node.items.forEach((child, i) => walk(side, `${path}.items[${i}]`, child, nextActive));
    }
    if (node.item) {
      walk(side, `${path}.item`, node.item, nextActive);
    }
  }
  walk('condition', '$', condition, []);
  if (exclusion) walk('exclusion', '$', exclusion, []);
  return out;
}

const ex1Arm = target => ({ op: 'or', items: SIX_MALEFICS.map(s => starPresent(target, s)) });
const oppArm = target => ({ op: 'and', items: [{ op: 'or', items: SIX_MALEFICS.map(s => opposite(target, s)) }, unresolvedForm] });
const co1Arm = (target, starIds) => ({ op: 'and', items: [{ op: 'or', items: starIds.map(s => starPresent(target, s)) }, unresolvedForm] });

function makePairUnit({
  unitId, starId, cohostStarId, palace, line, clause, gloss, valence, domains,
  extraConditions = [], exclusionItems, exclusionArms, conventions, alternatives,
  notes, engineObservedBranchIds, blockers
}) {
  const condition = {
    op: 'and',
    items: [
      starPresent(palace, starId),
      { op: 'same_palace', target: palace, starIds: [starId, cohostStarId] },
      ...extraConditions
    ]
  };
  const exclusion = exclusionItems.length ? { op: 'or', items: exclusionItems } : null;
  return {
    unitId,
    source: 'P2_AUTHORED',
    coverage: 'RESEARCH_ONLY',
    starId,
    palace,
    supporting: false,
    kind: 'CO_HOST_VARIANT',
    locator: { source: 'J2', path: J2, line, lfLineSha256: lineSha(line) },
    clause,
    gloss,
    valence,
    domains,
    timing: 'NATAL',
    condition,
    exclusion,
    conventions,
    alternatives,
    notComputable: [],
    nodes: buildNodes(condition, exclusion, conventions),
    cohostStarId,
    engineObservedBranchIds,
    exclusionArms,
    notes,
    witnesses: [],
    encodeStatus: 'READY_PENDING_DECISION',
    blockers
  };
}

// 1. Huynh Đệ Wave 7 packet (1 unit: P2:thai_am:huynh_de:1)
const huynhDeUnits = [(() => {
  const arm0 = ex1Arm('huynh_de');
  const arm1 = oppArm('huynh_de');
  const arm2 = co1Arm('huynh_de', SUPPORT5);
  return makePairUnit({
    unitId: 'P2:thai_am:huynh_de:1',
    starId: 'thai_am', cohostStarId: 'thien_co', palace: 'huynh_de', line: 561,
    clause: '天機同二人',
    gloss: 'With Thiên Cơ: two siblings.',
    valence: 'NEUTRAL', domains: ['KIN'],
    exclusionItems: [arm0, arm1, arm2],
    conventions: [
      { id: 'EX-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' },
      { id: 'CO-1', side: 'exclusion', path: '$.items[2]' }
    ],
    alternatives: [
      {
        convention: 'EX-1',
        alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the J2:561 end tail 見羊陀火鈴空劫減半，且克宜分居相背 and co-host J2:555 tail 見羊陀火鈴雖有而克害 stay separate clauses rather than overriding 天機同二人)',
        path: '$.items[0]',
        exclusion: { op: 'or', items: [arm1, arm2] }
      },
      {
        convention: 'B3-ADJ-v1-016',
        alternative: 'HOST_ONLY (opposite-palace six-malefics arm removed: a malefic only in the opposite palace is not evaluated)',
        path: '$.items[1]',
        exclusion: { op: 'or', items: [arm0, arm2] }
      },
      {
        convention: 'CO-1',
        alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: supporting-star entries J2:568-574 are shown separately)',
        path: '$.items[2]',
        exclusion: { op: 'or', items: [arm0, arm1] }
      }
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [555, 561].map(armLine), rule: 'EX-1 six-malefic host-presence arm from J2:561 (太陰: 見羊陀火鈴空劫減半，且克宜分居相背) and co-host J2:555 (天機: 見羊陀火鈴雖有而克害).' },
      { path: '$.items[1]', lines: [555, 561].map(armLine), rule: 'B3-ADJ-v1-016 opposite-palace six-malefic arm for J2:555, J2:561.' },
      { path: '$.items[2]', lines: range(568, 574).map(armLine), rule: 'CO-1 supporting-star entries in Huynh Đệ (J2:568-574).' }
    ],
    notes: 'Pair clause of the Thái Âm entry (J2:561). Co-host Thiên Cơ (J2:555) reads 太陰同二三人 (agreeing count variant, separate unit not netted). J2:561 opener 太陰入廟兄弟五人, 太陽同亦五六人, and 科權同四五人 are disclosed and not evaluated in this condition.',
    engineObservedBranchIds: [3, 9],
    blockers: ['MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  });
})()];

// 2. Phu Thê Wave 7 packet (1 unit: P2:vu_khuc:phu_the:1)
const phuTheUnits = [(() => {
  // J2:581 and reciprocal J2:590 tails (加羊陀火鈴空劫更克 / 克三妻) are aggravating (same adverse polarity), not contrary exclusions.
  // Separate CO-1 covers all named Phu Thê supporting-star entries J2:592-598 (auspicious + Four Malefics), and B3-ADJ-v1-016 covers opposite six malefics.
  const arm0 = co1Arm('phu_the', [...SUPPORT7_PM_PT, ...FOUR_MALEFICS]);
  const arm1 = oppArm('phu_the');
  return makePairUnit({
    unitId: 'P2:vu_khuc:phu_the:1',
    starId: 'vu_khuc', cohostStarId: 'that_sat', palace: 'phu_the', line: 581,
    clause: '七殺同克二三妻',
    gloss: 'With Thất Sát: harms/loses two or three spouses.',
    valence: 'UNFAVOURABLE', domains: ['MARRIAGE'],
    exclusionItems: [arm0, arm1],
    conventions: [
      { id: 'CO-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' }
    ],
    alternatives: [
      {
        convention: 'CO-1',
        alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: co-present Phu Thê supporting-star entries J2:592-598 are reported separately instead of suppressing this clause)',
        path: '$.items[0]',
        exclusion: arm1
      },
      {
        convention: 'B3-ADJ-v1-016',
        alternative: 'HOST_ONLY (opposite-palace six-malefics arm removed: only the host-palace supporting-star arm applies)',
        path: '$.items[1]',
        exclusion: arm0
      }
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: range(592, 598).map(armLine), rule: 'CO-1 supporting-star entries in Phu Thê (J2:592-598: Xương, Khúc, Lộc, Tả Hữu, Dương Đà, Hỏa Linh, Khôi Việt).' },
      { path: '$.items[1]', lines: [581, 590].map(armLine), rule: 'B3-ADJ-v1-016 / P2-KIAN opposite-palace arm for tails 加羊陀火鈴空劫更克 (J2:581) and 克三妻 (J2:590).' }
    ],
    notes: 'Pair clause of the Vũ Khúc entry (J2:581). Same-polarity aggravating tails 加羊陀火鈴空劫更克 (J2:581) and reciprocal J2:590 (武曲同亦克，或遲娶免刑...加羊陀火鈴空劫克三妻) preserve adverse polarity and are disclosed verbatim without netting. Opener 加吉星因妻得財 (J2:581) is disclosed separately (and CO-1 withholds co-present auspicious supporting stars J2:592-595, 598).',
    engineObservedBranchIds: [4, 10],
    blockers: ['MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-KONG']
  });
})()];

// 3. Phụ Mẫu Wave 7 packet (1 unit: P2:thien_luong:phu_mau:1)
const phuMauUnits = [(() => {
  const arm0 = ex1Arm('phu_mau');
  const arm1 = oppArm('phu_mau');
  const arm2 = co1Arm('phu_mau', SUPPORT7_PM_PT);
  return makePairUnit({
    unitId: 'P2:thien_luong:phu_mau:1',
    starId: 'thien_luong', cohostStarId: 'thien_co', palace: 'phu_mau', line: 833,
    clause: '天機同無刑',
    gloss: 'With Thiên Cơ: no harm/separation from parents.',
    valence: 'FAVOURABLE', domains: ['KIN'],
    exclusionItems: [arm0, arm1, arm2],
    conventions: [
      { id: 'EX-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' },
      { id: 'CO-1', side: 'exclusion', path: '$.items[2]' }
    ],
    alternatives: [
      {
        convention: 'EX-1',
        alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: J2:832 天梁陷地加羊陀火鈴孤克 stays attached to 陷地 and J2:833 加四殺空劫亦克早 stays attached to 太陽同 rather than reaching 天機同無刑; note P2-SETS leftUnresolved records the scope of 加四殺空劫亦克早 as unsettled)',
        path: '$.items[0]',
        exclusion: { op: 'or', items: [arm1, arm2] }
      },
      {
        convention: 'B3-ADJ-v1-016',
        alternative: 'HOST_ONLY (opposite-palace six-malefics arm removed: a malefic only in the opposite palace is not evaluated)',
        path: '$.items[1]',
        exclusion: { op: 'or', items: [arm0, arm2] }
      },
      {
        convention: 'CO-1',
        alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: supporting-star entries J2:836-840, 845 are shown separately)',
        path: '$.items[2]',
        exclusion: { op: 'or', items: [arm0, arm1] }
      }
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [821, 832, 833].map(armLine), rule: 'EX-1 six-malefic host-presence arm from co-host J2:821 (俱要無殺，加有殺，加也不免刑傷), J2:832 (加羊陀火鈴孤克), and J2:833 (加四殺空劫亦克早).' },
      { path: '$.items[1]', lines: [821, 832, 833].map(armLine), rule: 'B3-ADJ-v1-016 opposite-palace six-malefic arm for J2:821, J2:832, J2:833.' },
      { path: '$.items[2]', lines: range(836, 845).map(armLine), rule: 'CO-1 supporting-star entries in Phụ Mẫu (J2:836-845).' }
    ],
    notes: 'Pair clause of the Thiên Lương entry (J2:833). Reciprocal Thiên Cơ (J2:821) reads 天梁同無刑，俱要無殺 (agrees). At shared branches Thìn/Tuất, Thiên Lương is 入廟 in W2. Carries mandatory OD-H5-SCOPE-01 P-D section notice (J2:818) and pre-registered CSI-D-071 cell-dispute closure (covering separate 太陽同 clause in J2:833). Note P2-SETS leftUnresolved discloses the unsettled scope of 加四殺空劫亦克早 at J2:833.',
    engineObservedBranchIds: [5, 11],
    blockers: ['MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SHA', 'MDC-P2SETS/1#P2-SISHA']
  });
})()];

// 4. Tật Ách Wave 7 packet (1 unit: P2:liem_trinh:tat_ach:1)
const tatAchUnits = [(() => {
  const arm0 = co1Arm('tat_ach', TAT_ACH_CO1_STARS);
  return makePairUnit({
    unitId: 'P2:liem_trinh:tat_ach:1',
    starId: 'liem_trinh', cohostStarId: 'tham_lang', palace: 'tat_ach', line: 670,
    clause: '遇貪狼同，陷地眼疾災多',
    gloss: 'When meeting Tham Lang in the same palace at a fallen (陷地) seat: eye ailments and many troubles.',
    valence: 'UNFAVOURABLE', domains: ['HEALTH'],
    extraConditions: [{ op: 'brightness', target: 'tat_ach', star: 'liem_trinh', grades: ['H'] }],
    exclusionItems: [arm0],
    conventions: [
      { id: 'CO-1', side: 'exclusion', path: '$.items[0]' }
    ],
    alternatives: [
      {
        convention: 'CO-1',
        alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: co-present Tật Ách supporting-star entries J2:678-685 are shown separately rather than suppressing this clause)',
        path: '$.items[0]',
        exclusion: null
      }
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: range(678, 685).map(armLine), rule: 'CO-1 supporting-star entries in Tật Ách (J2:678-685: Xương, Khúc, Tả, Hữu, Lộc, Đà, Dương, Dương-Linh).' }
    ],
    notes: 'Pair + brightness clause of the Liêm Trinh entry (J2:670). Liêm Trinh and Tham Lang only co-host at Tị/Hợi, where Liêm Trinh is 陷地 in bound W2 (w2-iztro-juan2). Tật Ách has no separate Tham Lang entry in J2:664-685. Pre-registered CSI-D-040 cell-dispute closure applies to the separate Thất Sát limb in J2:670/676.',
    engineObservedBranchIds: [6, 12],
    blockers: ['MDC-P2BR/1#P2-BR']
  });
})()];

// 5. Thiên Di Wave 7 packet (1 unit: P2:tham_lang:thien_di:1)
const thienDiUnits = [(() => {
  const arm0 = co1Arm('thien_di', SUPPORT5);
  return makePairUnit({
    unitId: 'P2:tham_lang:thien_di:1',
    starId: 'tham_lang', cohostStarId: 'liem_trinh', palace: 'thien_di', line: 696,
    clause: '廉貞同加四殺，在外艱難',
    gloss: 'With Liêm Trinh and any of the Four Malefics (Tứ Sát) in Thiên Di: hardship while away from home.',
    valence: 'UNFAVOURABLE', domains: ['TRAVEL'],
    extraConditions: [{ op: 'or', items: FOUR_MALEFICS.map(s => starPresent('thien_di', s)) }],
    exclusionItems: [arm0],
    conventions: [
      { id: 'CO-1', side: 'exclusion', path: '$.items[0]' }
    ],
    alternatives: [
      {
        convention: 'CO-1',
        alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: co-present auspicious Thiên Di supporting-star entries J2:702-706 are shown separately)',
        path: '$.items[0]',
        exclusion: null
      }
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: range(702, 706).map(armLine), rule: 'CO-1 auspicious supporting-star entries in Thiên Di (J2:702-706: Xương, Khúc, Tả, Hữu, Lộc).' }
    ],
    notes: 'Pair + Four Malefics clause of the Tham Lang entry (J2:696). Tứ Sát (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) in the host palace follows MDC-P2SETS/1#P2-SISHA (opposite/trine Tứ Sát and aggravating temporal tail 加羊陀火鈴空劫耗殺流年遭兵劫掠 remain outside scope and are disclosed). Reciprocal J2:693 Liêm Trinh (貪狼同鬧中立腳) is disclosed without netting.',
    engineObservedBranchIds: [6, 12],
    blockers: ['MDC-P2SETS/1#P2-SISHA']
  });
})()];

fs.mkdirSync('docs/engineering/release-preparation/nod-wave-units', { recursive: true });
const writePacket = (name, units) => {
  const p = 'docs/engineering/release-preparation/nod-wave-units/' + name;
  const doc = {
    schema: 'b3.p2-palace-units/1',
    about: 'NOD wave 7 P2 units (' + name + '), authored under active AUTHORITY_V2 decisions.',
    method: 'NONE',
    releaseAuthority: 'NONE',
    scope: 'RESEARCH_ONLY',
    inputs: { source: { path: J2, fileLfSha256: j2FullSha }, witnessInputs: 'witness-inputs.json' },
    counts: { units: units.length, witnesses: 0, notAuthored: 0 },
    units
  };
  fs.writeFileSync(p, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  return p;
};

const pHuynhDe = writePacket('huynh-de-w7-nod.json', huynhDeUnits);
const pPhuThe = writePacket('phu-the-w7-nod.json', phuTheUnits);
const pPhuMau = writePacket('phu-mau-w7-nod.json', phuMauUnits);
const pTatAch = writePacket('tat-ach-w7-nod.json', tatAchUnits);
const pThienDi = writePacket('thien-di-w7-nod.json', thienDiUnits);

const PM_NOTICE = SECTION_SCOPE_NOTICES.phu_mau.text;

const EDITORIALS = {
  'P2:thai_am:huynh_de:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Huynh Đệ, mục sao Thái Âm ghi câu “Thiên Cơ đồng nhị nhân”. Theo nghĩa chữ, Thái Âm đồng cung với Thiên Cơ tại cung Huynh Đệ thì sách luận là có hai anh chị em.'
    ],
    conditionVi: 'Thái Âm và Thiên Cơ cùng đồng cung tại cung Huynh Đệ (hai sao này chỉ đồng cung ở Dần hoặc Thân). Chỉ điều kiện đồng cung hai sao này được mã hóa ở vế áp dụng; độ sáng và vị trí chi cung không được thêm vào vế điều kiện.',
    exclusionVi: 'Bản đọc phân định rõ các quy ước dự án tách biệt với câu đồng cung J2:561: thứ nhất, theo quy ước EX-1 và P2-KIAN (chữ “kiến” ở vế cuối chỉ sự hiện diện tại chính cung), sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp từ vế cuối mục Thái Âm (J2:561 “kiến Dương Đà Hỏa Linh Không Kiếp giảm bán, thả khắc nghi phân cư tương bối”) và mục Thiên Cơ (J2:555 “kiến Dương Đà Hỏa Linh tuy hữu nhi khắc hại”) được xếp làm điều kiện loại trừ tại cung Huynh Đệ (phương án thay thế cấp từng vế giữ hai vế cuối mục độc lập, không tự động áp lên câu đồng cung); với chữ “Không” trong “Không Kiếp”, quy ước P2-KONG dùng cặp Địa Không – Địa Kiếp và công bố phương án KONG-B mở khả năng gộp Thiên Không; thứ hai, quy ước mở rộng cung đối diện giữ trạng thái chưa phân giải khi sáu sát tinh chỉ ở cung đối diện (phương án thay thế chỉ xét chính cung không xét đối cung); thứ ba, quy ước CO-1 giữ trạng thái chưa phân giải khi có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn trong cung Huynh Đệ theo các dòng phụ tinh J2:568-574 (phương án thay thế trình bày song song các câu phụ tinh).',
    cautionVi: 'Đây là con số truyền thống của sách cổ về cung Huynh Đệ, không phải lời khẳng định chắc chắn về số anh chị em thực tế.',
    detailVi: 'Câu “Thiên Cơ đồng nhị nhân” thuộc dòng J2:561 mục Thái Âm phần cung Huynh Đệ. Câu mở đầu tùy độ sáng và hội sao của mục Thái Âm (“Thái Âm nhập miếu huynh đệ ngũ nhân, Thái Dương đồng diệc ngũ lục nhân, Khoa Quyền đồng tứ ngũ nhân”) được công bố minh bạch và không gộp vào điều kiện của vế đồng cung Thiên Cơ này.',
    relationNoticeVi: 'Mục Thiên Cơ (J2:555) trong phần cung Huynh Đệ cũng có câu riêng cho cặp Thiên Cơ – Thái Âm (“Thái Âm đồng nhị tam nhân”); mỗi mục giữ văn cảnh riêng và không cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Huynh Đệ, mục Thái Âm J2:561, mục Thiên Cơ J2:555 và các mục phụ tinh J2:568-574).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:vu_khuc:phu_the:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Phu Thê, mục sao Vũ Khúc ghi câu “Thất Sát đồng khắc nhị tam thê”. Theo nghĩa chữ, Vũ Khúc đồng cung với Thất Sát tại cung Phu Thê thì sách luận là hình khắc hai đến ba đời vợ.'
    ],
    conditionVi: 'Vũ Khúc và Thất Sát cùng đồng cung tại cung Phu Thê (hai sao này chỉ đồng cung ở Mão hoặc Dậu). Chỉ điều kiện đồng cung hai sao này được mã hóa ở vế áp dụng; độ sáng và vị trí chi cung không được thêm vào vế điều kiện.',
    exclusionVi: 'Bản đọc phân định rõ hai quy ước đang mở tách biệt với câu đồng cung J2:581: thứ nhất, quy ước CO-1 giữ trạng thái chưa phân giải khi có các phụ tinh có mục riêng trong phần cung Phu Thê (J2:592-598: Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Thiên Khôi, Thiên Việt, Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) ở ngay cung Phu Thê (phương án thay thế trình bày song song các câu phụ tinh); thứ hai, quy ước mở rộng cung đối diện và P2-KIAN giữ trạng thái chưa phân giải khi sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp chỉ ở cung đối diện theo vế gia tăng “gia Dương Đà Hỏa Linh Không Kiếp cánh khắc” (J2:581) và “khắc tam thê” ở mục Thất Sát (J2:590; với cặp Không – Kiếp dùng Địa Không, Địa Kiếp và công bố phương án KONG-B mở khả năng gộp Thiên Không; phương án thay thế chỉ xét chính cung không xét đối cung). Riêng hai vế sát tinh cùng chiều bất lợi nêu trên và câu mở đầu mục Vũ Khúc (“Vũ Khúc bối khắc nghi trì thú, đồng niên phu phụ dã tương đương, gia cát tinh nhân thê đắc tài, hung thú nhân thê khứ sản, Tham Lang đồng chiêu trì vô hình”) được công bố nguyên vẹn, không làm mất hay nhẹ đi cực tính bất lợi của lời cổ văn.',
    cautionVi: 'Đây là lời luận bất lợi truyền thống của sách cổ về cung Phu Thê, được giữ nguyên nghĩa để tra cứu trung thực, tuyệt đối không phải lời khẳng định hay dự đoán chắc chắn về hôn nhân thực tế.',
    detailVi: 'Câu “Thất Sát đồng khắc nhị tam thê” thuộc dòng J2:581 mục Vũ Khúc phần cung Phu Thê. Lời mở đầu trước các vế đồng cung và vế gia tăng sát tinh (“gia Dương Đà Hỏa Linh Không Kiếp cánh khắc”) ở J2:581 được giữ nguyên văn cảnh, không gộp hay cộng trừ với câu đồng cung này.',
    relationNoticeVi: 'Mục Thất Sát (J2:590) trong phần cung Phu Thê cũng có câu riêng cho cặp Thất Sát – Vũ Khúc (“Vũ Khúc đồng diệc khắc, hoặc trì thú miễn hình, Liêm Trinh chủ sinh ly, gia Dương Đà Hỏa Linh Không Kiếp khắc tam thê”). Hai mục có lời luận độc lập và không được gộp hay cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phu Thê, mục Vũ Khúc J2:581, mục Thất Sát J2:590 và các mục phụ tinh J2:592-598).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:thien_luong:phu_mau:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Phụ Mẫu, mục sao Thiên Lương ghi câu “Thiên Cơ đồng vô hình”. Theo nghĩa chữ, Thiên Lương đồng cung với Thiên Cơ tại cung Phụ Mẫu thì sách luận là không có hình khắc cha mẹ.'
    ],
    conditionVi: 'Thiên Lương và Thiên Cơ cùng đồng cung tại cung Phụ Mẫu (hai sao này chỉ đồng cung ở Thìn hoặc Tuất; trong bảng độ sáng quyển 2 cả hai vị trí này Thiên Lương đều nhập miếu). Chỉ điều kiện đồng cung hai sao này được mã hóa ở vế áp dụng.',
    exclusionVi: 'Bản đọc phân định rõ ba quy ước tách biệt với câu đồng cung J2:833: thứ nhất, theo quy ước EX-1 và P2-SISHA / P2-SHA (Tứ Sát / chữ “sát” chỉ bốn sao Kình Dương, Đà La, Hỏa Tinh, Linh Tinh tại chính cung; chữ “Không Kiếp” theo P2-KONG chỉ Địa Không – Địa Kiếp và công bố phương án KONG-B), sáu sát tinh từ vế mục Thiên Cơ (J2:821 “câu yếu vô sát, gia hữu sát, gia dã bất miễn hình thương”), vế J2:832 (“gia Dương Đà Hỏa Linh cô khắc”) và vế cuối J2:833 (“gia Tứ Sát Không Kiếp diệc khắc tảo”, đồng thời công bố rõ ràng phạm vi áp dụng câu cuối J2:833 vẫn còn bỏ ngỏ theo quy ước dự án) được xếp làm điều kiện loại trừ tại cung Phụ Mẫu (phương án thay thế cấp từng vế giữ các vế sát tinh gắn với từng câu riêng); thứ hai, quy ước mở rộng cung đối diện giữ trạng thái chưa phân giải khi sáu sát tinh chỉ ở cung đối diện (phương án thay thế chỉ xét chính cung); thứ ba, quy ước CO-1 giữ trạng thái chưa phân giải khi có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Thiên Khôi hoặc Thiên Việt trong cung Phụ Mẫu theo J2:836-845 (phương án thay thế trình bày song song các câu phụ tinh).',
    cautionVi: 'Đây là lời luận cát lợi truyền thống của sách cổ về cung Phụ Mẫu, không phải lời khẳng định chắc chắn về cha mẹ hay hoàn cảnh gia đình thực tế.',
    detailVi: 'Câu “Thiên Cơ đồng vô hình” thuộc dòng J2:833 mục Thiên Lương phần cung Phụ Mẫu. Vế mở đầu tùy độ sáng J2:832 (“Thiên Lương hãm địa...”) và các vế đồng cung Thiên Đồng, Thái Dương trong cùng đoạn J2:833 được công bố minh bạch, không gộp vào điều kiện đồng cung Thiên Cơ này.',
    relationNoticeVi: 'Mục Thiên Cơ (J2:821) trong phần cung Phụ Mẫu có câu đối ứng cho cặp Thiên Cơ – Thiên Lương (“Thiên Lương đồng vô hình, câu yếu vô sát”), phù hợp với lời này nhưng vẫn giữ văn cảnh riêng và không gộp. Trong cùng mục J2:833 còn có câu đồng cung Thái Dương thuộc hai câu có tranh chấp giữa các mục trong sách cổ, được giữ tách biệt hoàn toàn với câu đồng cung Thiên Cơ này. ' + PM_NOTICE,
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phụ Mẫu, lời tổng luận J2:818, mục Thiên Lương J2:832-833, mục Thiên Cơ J2:820-821 và các mục phụ tinh J2:836-845).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:liem_trinh:tat_ach:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Tật Ách, mục sao Liêm Trinh ghi câu “ngộ Tham Lang đồng, hãm địa nhãn tật tai đa”. Theo nghĩa chữ, Liêm Trinh đồng cung với Tham Lang tại cung Tật Ách ở thế hãm địa thì sách luận là dễ có tật ở mắt và nhiều tai ách.'
    ],
    conditionVi: 'Liêm Trinh và Tham Lang cùng đồng cung tại cung Tật Ách (hai sao này chỉ đồng cung ở Tị hoặc Hợi) và Liêm Trinh ở mức độ sáng hãm địa theo bảng độ sáng quyển 2 (tại cả Tị và Hợi bảng quyển 2 đều ghi Liêm Trinh hãm địa). Mức độ sáng hiển thị trên lá số theo Tân Biên chỉ dùng để chú thích đối chiếu, không dùng để xét điều kiện.',
    exclusionVi: 'Bản đọc phân định rõ quy ước CO-1 tách biệt với câu đồng cung J2:670: khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Kình Dương, Đà La hoặc Linh Tinh (các phụ tinh có mục riêng ở phần cung Tật Ách J2:678-685) cùng ở cung Tật Ách thì lời luận giữ trạng thái chưa phân giải vì mỗi phụ tinh có lời luận riêng chưa được quy ước gộp (phương án thay thế trình bày song song các câu phụ tinh độc lập).',
    cautionVi: 'Đây là hình ảnh truyền thống của sách cổ về tai ách, bệnh tật ở mắt, chỉ một khuynh hướng, không phải chẩn đoán y khoa và không dùng để đoán định sức khỏe thực tế của một người; mọi vấn đề sức khỏe cần hỏi ý kiến người có chuyên môn y tế. Câu này không xóa bỏ các lời luận khác trong lá số.',
    detailVi: 'Câu “ngộ Tham Lang đồng, hãm địa nhãn tật tai đa” thuộc dòng J2:670 mục Liêm Trinh phần cung Tật Ách. Các vế khác trong cùng mục (“cưỡng bảo tai sang yêu túc chi tật”, “nhập miếu gia cát hòa bình”, “Thất Sát Phá Quân Thiên Phủ đồng tai thiểu”) thuộc những điều kiện khác nên được công bố minh bạch và không gộp vào câu đồng cung Tham Lang hãm địa này.',
    relationNoticeVi: 'Phần cung Tật Ách trong quyển 2 không có mục sao Tham Lang riêng nên không có câu đối ứng từ mục Tham Lang. Riêng vế “Thất Sát Phá Quân Thiên Phủ đồng tai thiểu” trong cùng dòng J2:670 có tranh chấp đối chiếu với mục Thất Sát (J2:676) ở một tổ hợp khác và được tách riêng khỏi lời luận đồng cung Tham Lang này.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tật Ách, mục Liêm Trinh J2:670 và các mục phụ tinh J2:678-685; độ sáng hãm địa theo bảng độ sáng quyển 2).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:tham_lang:thien_di:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Thiên Di, mục sao Tham Lang ghi câu “Liêm Trinh đồng gia Tứ Sát, tại ngoại gian nan”. Theo nghĩa chữ, Tham Lang đồng cung với Liêm Trinh tại cung Thiên Di mà có thêm Tứ Sát thì khi ra ngoài gặp nhiều gian nan, vất vả.'
    ],
    conditionVi: 'Tham Lang và Liêm Trinh cùng đồng cung tại cung Thiên Di (hai sao này chỉ đồng cung ở Tị hoặc Hợi) và trong cung Thiên Di có ít nhất một sao trong Tứ Sát (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) theo quy ước hiện diện tại chính cung (trường hợp Tứ Sát chỉ ở cung đối diện hoặc tam hợp không thuộc điều kiện áp dụng này).',
    exclusionVi: 'Bản đọc phân định rõ quy ước CO-1 tách biệt với câu J2:696: khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn (các cát tinh phụ có mục riêng ở J2:702-706) có mặt tại cung Thiên Di thì lời luận giữ trạng thái chưa phân giải vì các mục phụ tinh ấy được xét tách biệt (phương án thay thế trình bày song song các câu phụ tinh). Các mục riêng của Kình Dương, Đà La, Hỏa Tinh, Linh Tinh (J2:707-710) được công bố minh bạch và không đưa vào nhánh loại trừ vì điều kiện chính của câu này đã đòi hỏi sự có mặt của Tứ Sát tại cung Thiên Di.',
    cautionVi: 'Đây là lời luận bất lợi truyền thống của sách cổ về hoàn cảnh đi xa hay giao thiệp bên ngoài, không phải lời khẳng định hay dự đoán chắc chắn về cuộc sống thực tế.',
    detailVi: 'Câu “Liêm Trinh đồng gia Tứ Sát, tại ngoại gian nan” thuộc dòng J2:696 mục Tham Lang phần cung Thiên Di. Các vế khác trong cùng dòng (“Tham Lang độc thủ tại ngoại lao lục, náo trung hoành tiến tài”, “Vũ Khúc đồng tác cự thương”) và vế gia tăng hạn vận (“gia Dương Đà Hỏa Linh Không Kiếp Hao Sát lưu niên tao binh kiếp lược” liên quan tới lưu niên và Hao Sát ngoài phạm vi kích hoạt) được công bố minh bạch và không gộp vào điều kiện của câu này.',
    relationNoticeVi: 'Mục Liêm Trinh (J2:693) trong phần cung Thiên Di có câu riêng cho cặp Liêm Trinh – Tham Lang (“Tham Lang đồng náo trung lập cước”); mỗi mục xét theo điều kiện riêng và không được gộp hay cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Thiên Di, mục Tham Lang J2:696, mục Liêm Trinh J2:693 và các mục phụ tinh J2:702-710).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  }
};

function writeCohort(cohortId, pkt, units, j2Lines) {
  const used = contractsOf(units.flatMap(u => u.blockers));
  const sources = [
    ...j2Lines.map(n => span(n)),
    file('P2-PACKET', pkt, 'NOD wave 7 authored unit packet'),
    file('P1-RELATIONS', 'docs/knowledge/research/v3-domain-rulings-p1/relations.json', 'runtime relations and separate cell-dispute signals'),
    file('P1-CONVENTIONS', 'docs/knowledge/research/v3-domain-rulings-p1/conventions.json', 'source convention registry'),
    file('P2-CONVENTIONS', 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json', 'frozen P2 alternatives'),
    file('EDITORIAL-POLICY', 'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md', 'editorial qualifications'),
    file('P6-PRESENTATION', 'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json', 'presentation contract'),
    ...used.map(k => file(recordSourceId(k), RECORDS[k], ROLE[k]))
  ];
  const ALL = sources.map(s => s.id);
  const doc = {
    schema: 'b3.v3-wave-editorial-candidates/2',
    cohortId,
    about: 'Editorial preparation for ' + cohortId + ' (' + pkt + '). WITHHELD pending independent registered AI editorial review.',
    author: { kind: 'ai-agent', agent: 'antigravity-argon', role: 'editorial-preparation', registeredEditorialReview: false },
    unitsRef: { path: pkt, sha256: sha(lf(pkt)) },
    sources,
    candidates: units.map(u => {
      const ed = EDITORIALS[u.unitId];
      return {
        unitId: u.unitId,
        editorialVersion: cohortId + '-vi/1',
        servedUnder: {
          decisions: [...u.blockers].sort(),
          adoptionRecordSha256s: CONTRACTS.filter(x => contractsOf(u.blockers).includes(x.id)).map(x => sha(lf(RECORDS[x.id])))
        },
        editorial: ed,
        scope: 'STAR_PLACEMENT',
        anchors: {
          hostStarId: u.starId,
          functionPalaceId: u.palace,
          cohostStarIds: [u.cohostStarId],
          cohostMode: 'ALL_OF'
        },
        sentenceMap: FIELDS.map(field => ({ field, sha256: sha(canonicalJson(ed[field])), sourceIds: ALL }))
      };
    })
  };
  fs.mkdirSync('docs/engineering/release-preparation/' + cohortId, { recursive: true });
  fs.writeFileSync('docs/engineering/release-preparation/' + cohortId + '/candidates.authored.json', JSON.stringify(doc, null, 2) + '\n', 'utf8');
}

writeCohort('huynh-de-w7-nod-cohort', pHuynhDe, huynhDeUnits, [555, 561, ...range(568, 574)]);
writeCohort('phu-the-w7-nod-cohort', pPhuThe, phuTheUnits, [581, 590, ...range(592, 598)]);
writeCohort('phu-mau-w7-nod-cohort', pPhuMau, phuMauUnits, [818, 820, 821, 832, 833, ...range(836, 845)]);
writeCohort('tat-ach-w7-nod-cohort', pTatAch, tatAchUnits, [670, ...range(678, 685)]);
writeCohort('thien-di-w7-nod-cohort', pThienDi, thienDiUnits, [693, 696, ...range(702, 710)]);

console.log('Generated all 5 Wave 7 NOD packets and 5 cohorts cleanly.');
