import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { CONTRACTS } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { SECTION_SCOPE_NOTICES, J2_604_NOTICE } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';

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
  'MDC-P2SETS/1': 'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json'
};
const FIELDS = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];
const contractsOf = keys => [...new Set(keys.map(k => k.split('#')[0]))].sort();
const recordSourceId = k => 'DECISION-RECORD:' + CONTRACTS.find(x => x.id === k).adoptionName;

const starPresent = (target, starId) => ({ op: 'star_present', target, starId });
const opposite = (target, starId) => ({ op: 'opposite', target, starIds: [starId] });
const unresolvedForm = { op: 'unresolved', operand: 'formation' };
const SIX_MALEFICS = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const SUPPORT5 = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
const SUPPORT4_DT = ['van_xuong', 'van_khuc', 'ta_phu', 'loc_ton'];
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
  }
  walk('condition', '$', condition, []);
  if (exclusion) walk('exclusion', '$', exclusion, []);
  return out;
}

const ex1Arm = target => ({ op: 'or', items: SIX_MALEFICS.map(s => starPresent(target, s)) });
const oppArm = target => ({ op: 'and', items: [{ op: 'or', items: SIX_MALEFICS.map(s => opposite(target, s)) }, unresolvedForm] });
const co1Arm = (target, starIds) => ({ op: 'and', items: [{ op: 'or', items: starIds.map(s => starPresent(target, s)) }, unresolvedForm] });

function makeThreeArmPairUnit({
  unitId, starId, cohostStarId, palace, line, clause, gloss, valence, domains,
  co1Stars, ex1Lines, oppLines, co1Lines, ex1Rule, oppRule, co1Rule,
  ex1AltDesc, oppAltDesc, co1AltDesc, notes, engineObservedBranchIds, blockers
}) {
  const condition = {
    op: 'and',
    items: [
      starPresent(palace, starId),
      { op: 'same_palace', target: palace, starIds: [starId, cohostStarId] }
    ]
  };
  const arm0 = ex1Arm(palace);
  const arm1 = oppArm(palace);
  const arm2 = co1Arm(palace, co1Stars);
  const exclusion = { op: 'or', items: [arm0, arm1, arm2] };
  const conventions = [
    { id: 'EX-1', side: 'exclusion', path: '$.items[0]' },
    { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' },
    { id: 'CO-1', side: 'exclusion', path: '$.items[2]' }
  ];
  const alternatives = [
    {
      convention: 'EX-1',
      alternative: ex1AltDesc,
      path: '$.items[0]',
      exclusion: { op: 'or', items: [arm1, arm2] }
    },
    {
      convention: 'B3-ADJ-v1-016',
      alternative: oppAltDesc,
      path: '$.items[1]',
      exclusion: { op: 'or', items: [arm0, arm2] }
    },
    {
      convention: 'CO-1',
      alternative: co1AltDesc,
      path: '$.items[2]',
      exclusion: { op: 'or', items: [arm0, arm1] }
    }
  ];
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
    exclusionArms: [
      { path: '$.items[0]', lines: ex1Lines.map(armLine), rule: ex1Rule },
      { path: '$.items[1]', lines: oppLines.map(armLine), rule: oppRule },
      { path: '$.items[2]', lines: co1Lines.map(armLine), rule: co1Rule }
    ],
    notes,
    witnesses: [],
    encodeStatus: 'READY_PENDING_DECISION',
    blockers
  };
}

// 1. Huynh Đệ packet (3 units: pha_quan, vu_khuc, thien_dong)
const huynhDeUnits = [
  makeThreeArmPairUnit({
    unitId: 'P2:pha_quan:huynh_de:1',
    starId: 'pha_quan', cohostStarId: 'tu_vi', palace: 'huynh_de', line: 567,
    clause: '紫微同二人',
    gloss: 'With Tử Vi: two siblings.',
    valence: 'NEUTRAL', domains: ['KIN'],
    co1Stars: SUPPORT5,
    ex1Lines: [554, 567],
    oppLines: [554, 567],
    co1Lines: range(568, 574),
    ex1Rule: 'EX-1 six-malefic host-presence arm from J2:567 (破軍: 羊陀火鈴空劫孤單) and co-host J2:554 (紫微: 加羊陀火鈴空劫克害有則欠和).',
    oppRule: 'B3-ADJ-v1-016 opposite-palace six-malefic arm for J2:554, J2:567.',
    co1Rule: 'CO-1 supporting-star entries in Huynh Đệ (J2:568-574).',
    ex1AltDesc: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the J2:567 end tail 羊陀火鈴空劫孤單 and the co-host J2:554 tail 加羊陀火鈴空劫克害有則欠和 stay separate clauses rather than overriding 紫微同二人)',
    oppAltDesc: 'HOST_ONLY (opposite-palace six-malefics arm removed: a malefic only in the opposite palace is not evaluated)',
    co1AltDesc: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: supporting-star entries J2:568-574 are shown separately)',
    notes: 'Pair clause of the Phá Quân entry (J2:567). Co-host Tử Vi (J2:554) reads 破軍同亦有三人，或各胞生 (own unit P2:tu_vi:huynh_de:4, not netted). Entry opening 破軍入廟三人，陷地加殺孤單 is grade-keyed and not evaluated in this unit condition. Populates EX-1 PAIR_LEVEL, B3-ADJ-v1-016 HOST_ONLY, and CO-1 REPORT_BOTH alternatives.',
    engineObservedBranchIds: [2, 8],
    blockers: ['MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  }),
  makeThreeArmPairUnit({
    unitId: 'P2:vu_khuc:huynh_de:1',
    starId: 'vu_khuc', cohostStarId: 'thien_tuong', palace: 'huynh_de', line: 557,
    clause: '天相同二人',
    gloss: 'With Thiên Tướng: two siblings.',
    valence: 'NEUTRAL', domains: ['KIN'],
    co1Stars: SUPPORT5,
    ex1Lines: [557, 564],
    oppLines: [557, 564],
    co1Lines: range(568, 574),
    ex1Rule: 'EX-1 six-malefic host-presence arm from J2:557 (武曲: 見羊陀火鈴空劫孤單) and co-host J2:564 (天相: 見羊陀火鈴空劫孤單).',
    oppRule: 'B3-ADJ-v1-016 opposite-palace six-malefic arm for J2:557, J2:564.',
    co1Rule: 'CO-1 supporting-star entries in Huynh Đệ (J2:568-574).',
    ex1AltDesc: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the J2:557 end tail 見羊陀火鈴空劫孤單 and the co-host J2:564 tail 見羊陀火鈴空劫孤單 stay separate clauses rather than overriding 天相同二人)',
    oppAltDesc: 'HOST_ONLY (opposite-palace six-malefics arm removed: a malefic only in the opposite palace is not evaluated)',
    co1AltDesc: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: supporting-star entries J2:568-574 are shown separately)',
    notes: 'Pair clause of the Vũ Khúc entry (J2:557). Co-host Thiên Tướng (J2:564) reads 武曲同二人 (agreeing count, not netted). Entry opening 武曲廟旺有二人，不合，陷宮加殺只一人 is grade-keyed and not evaluated in this unit condition. Populates EX-1 PAIR_LEVEL, B3-ADJ-v1-016 HOST_ONLY, and CO-1 REPORT_BOTH alternatives.',
    engineObservedBranchIds: [3, 9],
    blockers: ['MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  }),
  makeThreeArmPairUnit({
    unitId: 'P2:thien_dong:huynh_de:1',
    starId: 'thien_dong', cohostStarId: 'thien_luong', palace: 'huynh_de', line: 558,
    clause: '天梁同二三人',
    gloss: 'With Thiên Lương: two or three siblings.',
    valence: 'NEUTRAL', domains: ['KIN'],
    co1Stars: SUPPORT5,
    ex1Lines: [558, 565],
    oppLines: [558, 565],
    co1Lines: range(568, 574),
    ex1Rule: 'EX-1 six-malefic host-presence arm from J2:558 (天同: 見羊陀火鈴空劫忌，少宜分居不和) and co-host J2:565 (天梁: 見羊陀火鈴空劫少).',
    oppRule: 'B3-ADJ-v1-016 opposite-palace six-malefic arm for J2:558, J2:565.',
    co1Rule: 'CO-1 supporting-star entries in Huynh Đệ (J2:568-574).',
    ex1AltDesc: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the J2:558 end tail 見羊陀火鈴空劫忌，少宜分居不和 and the co-host J2:565 tail 見羊陀火鈴空劫少 stay separate clauses rather than overriding 天梁同二三人)',
    oppAltDesc: 'HOST_ONLY (opposite-palace six-malefics arm removed: a malefic only in the opposite palace is not evaluated)',
    co1AltDesc: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: supporting-star entries J2:568-574 are shown separately)',
    notes: 'Pair clause of the Thiên Đồng entry (J2:558). Co-host Thiên Lương (J2:565) reads 天同同三人 (own unit P2:thien_luong:huynh_de:1, not netted). Entry opening 天同入廟四五人 and grade-keyed limb 陷地，只二人 are disclosed and not evaluated in this unit condition. Populates EX-1 PAIR_LEVEL, B3-ADJ-v1-016 HOST_ONLY, and CO-1 REPORT_BOTH alternatives.',
    engineObservedBranchIds: [3, 9],
    blockers: ['MDC-P2SETS/1#P2-KIAN', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  })
];

// 2. Quan Lộc packet (1 unit: vu_khuc)
const quanLocUnits = [
  makeThreeArmPairUnit({
    unitId: 'P2:vu_khuc:quan_loc:1',
    starId: 'vu_khuc', cohostStarId: 'pha_quan', palace: 'quan_loc', line: 741,
    clause: '破軍同軍旅內出身',
    gloss: 'With Phá Quân: career origin within military service.',
    valence: 'NEUTRAL', domains: ['OFFICE'],
    co1Stars: SUPPORT5,
    ex1Lines: [741, 742, 754],
    oppLines: [741, 742, 754],
    co1Lines: range(755, 763),
    ex1Rule: 'EX-1 six-malefic host-presence arm from J2:742 (武曲: 陷宮及陀鈴劫忌功名無分) and co-host J2:754 (破軍: 加羊陀火鈴平常).',
    oppRule: 'B3-ADJ-v1-016 opposite-palace six-malefic arm for J2:742, J2:754.',
    co1Rule: 'CO-1 supporting-star entries in Quan Lộc (J2:755-763).',
    ex1AltDesc: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the J2:742 end tail 陷宮及陀鈴劫忌功名無分 and the co-host J2:754 tail 加羊陀火鈴平常 stay separate clauses rather than overriding 破軍同軍旅內出身)',
    oppAltDesc: 'HOST_ONLY (opposite-palace six-malefics arm removed: a malefic only in the opposite palace is not evaluated)',
    co1AltDesc: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: supporting-star entries J2:755-763 are shown separately)',
    notes: 'Pair clause of the Vũ Khúc entry (J2:741). Co-host Phá Quân (J2:754) reads 武曲同加權祿，文昌文曲顯達 (separate conditional clause, not netted). Entry opening 武曲入廟與昌曲左右同宮，武職崢嶸，常人發福 is grade-keyed and not evaluated in this unit condition. Populates EX-1 PAIR_LEVEL, B3-ADJ-v1-016 HOST_ONLY, and CO-1 REPORT_BOTH alternatives.',
    engineObservedBranchIds: [6, 12],
    blockers: ['MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  })
];

// 3. Tử Tức packet (1 unit: thai_am)
const tuTucUnits = [
  makeThreeArmPairUnit({
    unitId: 'P2:thai_am:tu_tuc:1',
    starId: 'thai_am', cohostStarId: 'thien_co', palace: 'tu_tuc', line: 615,
    clause: '天機同二人',
    gloss: 'With Thiên Cơ: two children.',
    valence: 'NEUTRAL', domains: ['CHILDREN'],
    co1Stars: SUPPORT5,
    ex1Lines: [607, 615],
    oppLines: [607, 615],
    co1Lines: range(623, 630),
    ex1Rule: 'EX-1 six-malefic host-presence arm from J2:615 (太陰: 加羊陀火鈴空劫子少) and co-host J2:607 (天機: 加羊陀火鈴空劫全無子).',
    oppRule: 'B3-ADJ-v1-016 opposite-palace six-malefic arm for J2:607, J2:615.',
    co1Rule: 'CO-1 supporting-star entries in Tử Tức (J2:623-630).',
    ex1AltDesc: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the J2:615 end tail 加羊陀火鈴空劫子少 and the co-host J2:607 tail 加羊陀火鈴空劫全無子 stay separate clauses rather than overriding 天機同二人)',
    oppAltDesc: 'HOST_ONLY (opposite-palace six-malefics arm removed: a malefic only in the opposite palace is not evaluated)',
    co1AltDesc: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: supporting-star entries J2:623-630 are shown separately)',
    notes: 'Pair clause of the Thái Âm entry (J2:615). Co-host Thiên Cơ (J2:607) reads 太陰同二三人 (own unit P2:thien_co:tu_tuc:7, not netted). Entry opening 太陰女三男二先女後男，廟旺有貴子，陷地減半 (J2:614) and grade-keyed limb 廟地無克，陷宮有克 (J2:615) are disclosed and not evaluated in this unit condition. J2:601 and J2:604 section notices shown. Populates EX-1 PAIR_LEVEL, B3-ADJ-v1-016 HOST_ONLY, and CO-1 REPORT_BOTH alternatives.',
    engineObservedBranchIds: [3, 9],
    blockers: ['MDC-P2SETS/1#P2-J2-604', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  })
];

// 4. Điền Trạch packet (1 unit: thai_am)
const dienTrachUnits = [
  makeThreeArmPairUnit({
    unitId: 'P2:thai_am:dien_trach:1',
    starId: 'thai_am', cohostStarId: 'thien_co', palace: 'dien_trach', line: 774,
    clause: '天機同自創置',
    gloss: 'With Thiên Cơ: self-acquired property.',
    valence: 'FAVOURABLE', domains: ['PROPERTY'],
    co1Stars: SUPPORT4_DT,
    ex1Lines: [774],
    oppLines: [774],
    co1Lines: range(780, 787),
    ex1Rule: 'EX-1 six-malefic host-presence arm from J2:774 (太陰: 陷地加忌及羊陀火鈴空劫田全無). Co-host J2:767 (天機) has no malefic tail.',
    oppRule: 'B3-ADJ-v1-016 opposite-palace six-malefic arm for J2:774.',
    co1Rule: 'CO-1 supporting-star entries in Điền Trạch (J2:780-787; section has no 右弼 entry).',
    ex1AltDesc: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the J2:774 limb 陷地加忌及羊陀火鈴空劫田全無 stays a separate clause rather than overriding 天機同自創置)',
    oppAltDesc: 'HOST_ONLY (opposite-palace six-malefics arm removed: a malefic only in the opposite palace is not evaluated)',
    co1AltDesc: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: supporting-star entries J2:780-787 are shown separately)',
    notes: 'Pair clause of the Thái Âm entry (J2:774). Co-host Thiên Cơ (J2:767) reads 太陰同自置旺相 (own unit P2:thien_co:dien_trach:4, not netted). Entry opening 太陰入廟田多 and grade-keyed limb 陷地加忌及羊陀火鈴空劫田全無 are disclosed and not evaluated as brightness leaves in this unit condition. Populates EX-1 PAIR_LEVEL, B3-ADJ-v1-016 HOST_ONLY, and CO-1 REPORT_BOTH alternatives.',
    engineObservedBranchIds: [3, 9],
    blockers: ['MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  })
];

const writePacket = (name, units) => {
  const p = 'docs/engineering/release-preparation/nod-wave-units/' + name;
  const doc = {
    schema: 'b3.p2-palace-units/1',
    about: 'NOD wave 6 P2 units (' + name + '), authored under active AUTHORITY_V2 decisions.',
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

const pHuynhDe = writePacket('huynh-de-w6-nod.json', huynhDeUnits);
const pQuanLoc = writePacket('quan-loc-w6-nod.json', quanLocUnits);
const pTuTuc = writePacket('tu-tuc-w6-nod.json', tuTucUnits);
const pDienTrach = writePacket('dien-trach-w6-nod.json', dienTrachUnits);

const TT_NOTICE_601 = SECTION_SCOPE_NOTICES.tu_tuc.text;
const TT_NOTICE_604 = J2_604_NOTICE.required + ' Với cặp sao này Thái Âm luôn ở cung Tử Tức, nên vế về người sinh ban ngày (“nhật sinh tối phạ Thái Âm lâm”) có thể ứng với lá số có cặp sao này. Ứng dụng chưa xác định được điều kiện của câu này (“hình sát”, “chế hóa tương sinh”, ranh giới giữa sinh ban ngày và sinh ban đêm, phạm vi của chữ “chiếu” và sao mà chữ “thử tinh” chỉ tới), nên đây là một câu của sách cổ được nêu kèm, không loại bỏ hay thay đổi luận giải trên, và không phải là dự đoán chắc chắn.';

const EDITORIALS = {
  'P2:pha_quan:huynh_de:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Huynh Đệ, mục sao Phá Quân ghi câu “Tử Vi đồng nhị nhân”. Theo nghĩa chữ, Phá Quân đồng cung với Tử Vi tại cung Huynh Đệ thì sách luận là có hai anh chị em.'
    ],
    conditionVi: 'Phá Quân và Tử Vi cùng đồng cung tại cung Huynh Đệ (hai sao này chỉ đồng cung ở Sửu hoặc Mùi). Chỉ điều kiện đồng cung hai sao này được mã hóa ở vế áp dụng; độ sáng và vị trí chi cung không được thêm vào vế điều kiện.',
    exclusionVi: 'Bản đọc phân định rõ các quy ước dự án tách biệt với câu đồng cung J2:567: thứ nhất, theo quy ước EX-1, sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp từ vế cuối mục Phá Quân (J2:567 “Dương Đà Hỏa Linh Không Kiếp cô đơn”) và mục Tử Vi (J2:554 “gia Dương Đà Hỏa Linh Không Kiếp khắc hại hữu tắc khiếm hòa”) được xếp làm điều kiện loại trừ tại cung Huynh Đệ (phương án thay thế cấp từng vế giữ hai vế cuối mục độc lập, không tự động áp lên câu đồng cung); với chữ “Không” trong “Không Kiếp”, quy ước P2-KONG dùng cặp Địa Không – Địa Kiếp và công bố phương án KONG-B mở khả năng gộp Thiên Không; thứ hai, quy ước mở rộng cung đối diện giữ trạng thái chưa phân giải khi sáu sát tinh chỉ ở cung đối diện (phương án thay thế chỉ xét chính cung không xét đối cung); thứ ba, quy ước CO-1 giữ trạng thái chưa phân giải khi có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn trong cung Huynh Đệ theo các dòng phụ tinh J2:568-574 (phương án thay thế trình bày song song các câu phụ tinh).',
    cautionVi: 'Đây là con số truyền thống của sách cổ về cung Huynh Đệ, không phải lời khẳng định chắc chắn về số anh chị em thực tế.',
    detailVi: 'Câu “Tử Vi đồng nhị nhân” thuộc dòng J2:567 mục Phá Quân phần cung Huynh Đệ. Câu mở đầu tùy độ sáng của mục Phá Quân (“Phá Quân nhập miếu tam nhân, hãm địa gia sát cô đơn”) và vế hội Xương Khúc Tả Hữu (“gia Xương Khúc Tả Hữu hữu tam nhân hòa mục”) được công bố minh bạch và không gộp vào điều kiện của vế đồng cung Tử Vi này.',
    relationNoticeVi: 'Mục Tử Vi (J2:554) trong phần cung Huynh Đệ cũng có câu riêng cho cặp Tử Vi – Phá Quân (“Phá Quân đồng diệc hữu tam nhân, hoặc các bào sinh”); mỗi mục giữ văn cảnh riêng và không cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Huynh Đệ, mục Phá Quân J2:567, mục Tử Vi J2:554 và các mục phụ tinh J2:568-574).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:vu_khuc:huynh_de:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Huynh Đệ, mục sao Vũ Khúc ghi câu “Thiên Tướng đồng nhị nhân”. Theo nghĩa chữ, Vũ Khúc đồng cung với Thiên Tướng tại cung Huynh Đệ thì sách luận là có hai anh chị em.'
    ],
    conditionVi: 'Vũ Khúc và Thiên Tướng cùng đồng cung tại cung Huynh Đệ (hai sao này chỉ đồng cung ở Dần hoặc Thân). Chỉ điều kiện đồng cung hai sao này được mã hóa ở vế áp dụng; độ sáng và vị trí chi cung không được thêm vào vế điều kiện.',
    exclusionVi: 'Bản đọc phân định rõ các quy ước dự án tách biệt với câu đồng cung J2:557: thứ nhất, theo quy ước EX-1 và P2-KIAN (chữ “kiến” ở vế cuối chỉ sự hiện diện tại chính cung), sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp từ vế cuối mục Vũ Khúc (J2:557 “kiến Dương Đà Hỏa Linh Không Kiếp cô đơn”) và mục Thiên Tướng (J2:564 “kiến Dương Đà Hỏa Linh Không Kiếp cô đơn”) được xếp làm điều kiện loại trừ tại cung Huynh Đệ (phương án thay thế cấp từng vế giữ hai vế cuối mục độc lập, không tự động áp lên câu đồng cung); với chữ “Không” trong “Không Kiếp”, quy ước P2-KONG dùng cặp Địa Không – Địa Kiếp và công bố phương án KONG-B; thứ hai, quy ước mở rộng cung đối diện giữ trạng thái chưa phân giải khi sáu sát tinh chỉ ở cung đối diện (phương án thay thế chỉ xét chính cung không xét đối cung); thứ ba, quy ước CO-1 giữ trạng thái chưa phân giải khi có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn trong cung Huynh Đệ theo các dòng phụ tinh J2:568-574 (phương án thay thế trình bày song song các câu phụ tinh).',
    cautionVi: 'Đây là con số truyền thống của sách cổ về cung Huynh Đệ, không phải lời khẳng định chắc chắn về số anh chị em thực tế.',
    detailVi: 'Câu “Thiên Tướng đồng nhị nhân” thuộc dòng J2:557 mục Vũ Khúc phần cung Huynh Đệ. Câu mở đầu tùy độ sáng của mục Vũ Khúc (“Vũ Khúc miếu vượng hữu nhị nhân, bất hợp, hãm cung gia sát chỉ nhất nhân”) và vế hội Xương Khúc Tả Hữu (“gia Xương Khúc Tả Hữu hữu tam nhân”) được công bố minh bạch và không gộp vào điều kiện của vế đồng cung Thiên Tướng này.',
    relationNoticeVi: 'Mục Thiên Tướng (J2:564) trong phần cung Huynh Đệ cũng có câu riêng cho cặp Thiên Tướng – Vũ Khúc (“Vũ Khúc đồng nhị nhân”); mỗi mục giữ văn cảnh riêng và không cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Huynh Đệ, mục Vũ Khúc J2:557, mục Thiên Tướng J2:564 và các mục phụ tinh J2:568-574).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:thien_dong:huynh_de:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Huynh Đệ, mục sao Thiên Đồng ghi câu “Thiên Lương đồng nhị tam nhân”. Theo nghĩa chữ, Thiên Đồng đồng cung với Thiên Lương tại cung Huynh Đệ thì sách luận là có hai hoặc ba anh chị em.'
    ],
    conditionVi: 'Thiên Đồng và Thiên Lương cùng đồng cung tại cung Huynh Đệ (hai sao này chỉ đồng cung ở Dần hoặc Thân). Chỉ điều kiện đồng cung hai sao này được mã hóa ở vế áp dụng; độ sáng và vị trí chi cung không được thêm vào vế điều kiện.',
    exclusionVi: 'Bản đọc phân định rõ các quy ước dự án tách biệt với câu đồng cung J2:558: thứ nhất, theo quy ước EX-1 và P2-KIAN (chữ “kiến” ở vế cuối chỉ sự hiện diện tại chính cung), sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp từ vế cuối mục Thiên Đồng (J2:558 “kiến Dương Đà Hỏa Linh Không Kiếp Kỵ, thiểu nghi phân cư bất hòa”) và mục Thiên Lương (J2:565 “kiến Dương Đà Hỏa Linh Không Kiếp thiểu”) được xếp làm điều kiện loại trừ tại cung Huynh Đệ (phương án thay thế cấp từng vế giữ hai vế cuối mục độc lập, không tự động áp lên câu đồng cung); chữ “Kỵ” trong vế cuối J2:558 thuộc phạm vi quy ước Tứ Hóa chưa kích hoạt nên được công bố minh bạch không mã hóa thành lá loại trừ; với chữ “Không” trong “Không Kiếp”, quy ước P2-KONG dùng cặp Địa Không – Địa Kiếp và công bố phương án KONG-B; thứ hai, quy ước mở rộng cung đối diện giữ trạng thái chưa phân giải khi sáu sát tinh chỉ ở cung đối diện (phương án thay thế chỉ xét chính cung không xét đối cung); thứ ba, quy ước CO-1 giữ trạng thái chưa phân giải khi có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn trong cung Huynh Đệ theo các dòng phụ tinh J2:568-574 (phương án thay thế trình bày song song các câu phụ tinh).',
    cautionVi: 'Đây là con số truyền thống của sách cổ về cung Huynh Đệ, không phải lời khẳng định chắc chắn về số anh chị em thực tế.',
    detailVi: 'Câu “Thiên Lương đồng nhị tam nhân” thuộc dòng J2:558 mục Thiên Đồng phần cung Huynh Đệ. Câu mở đầu tùy độ sáng của mục Thiên Đồng (“Thiên Đồng nhập miếu tứ ngũ nhân”) cùng vế “hãm địa, chỉ nhị nhân” và vế “hanh cung toàn vô” của mục Thiên Lương (J2:565) là các vế tùy độ sáng được công bố minh bạch và không mã hóa thành lá độ sáng trong vế đồng cung này.',
    relationNoticeVi: 'Mục Thiên Lương (J2:565) trong phần cung Huynh Đệ cũng có câu riêng cho cặp Thiên Lương – Thiên Đồng (“Thiên Đồng đồng tam nhân”); mỗi mục giữ văn cảnh riêng và không cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Huynh Đệ, mục Thiên Đồng J2:558, mục Thiên Lương J2:565 và các mục phụ tinh J2:568-574).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:vu_khuc:quan_loc:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Quan Lộc, mục sao Vũ Khúc ghi câu “Phá Quân đồng quân lữ nội xuất thân”. Theo nghĩa chữ, Vũ Khúc đồng cung với Phá Quân tại cung Quan Lộc chủ về xuất thân, lập nghiệp từ trong hàng ngũ quân lữ.'
    ],
    conditionVi: 'Vũ Khúc và Phá Quân cùng đồng cung tại cung Quan Lộc (hai sao này chỉ đồng cung ở Tị hoặc Hợi). Chỉ điều kiện đồng cung hai sao này được mã hóa ở vế áp dụng; độ sáng và vị trí chi cung không được thêm vào vế điều kiện.',
    exclusionVi: 'Bản đọc phân định rõ các quy ước dự án tách biệt với câu đồng cung J2:741: thứ nhất, theo quy ước EX-1, sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp kết hợp từ vế cuối mục Vũ Khúc (J2:742 “hãm cung cập Đà Linh Kiếp Kỵ công danh vô phận”) và mục Phá Quân (J2:754 “gia Dương Đà Hỏa Linh bình thường”) được xếp làm điều kiện loại trừ tại cung Quan Lộc (phương án thay thế cấp từng vế giữ hai vế cuối mục độc lập, không tự động áp lên câu đồng cung); chữ “Kỵ” và vế “hãm cung” ở J2:742 thuộc phạm vi Tứ Hóa và độ sáng chưa kích hoạt nên được công bố minh bạch không mã hóa thành lá điều kiện; với cặp Không – Kiếp, quy ước P2-KONG dùng cặp Địa Không – Địa Kiếp và công bố phương án KONG-B; thứ hai, quy ước mở rộng cung đối diện giữ trạng thái chưa phân giải khi sáu sát tinh chỉ ở cung đối diện (phương án thay thế chỉ xét chính cung không xét đối cung); thứ ba, quy ước CO-1 giữ trạng thái chưa phân giải khi có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn trong cung Quan Lộc theo các dòng phụ tinh J2:755-763 (phương án thay thế trình bày song song các câu phụ tinh).',
    cautionVi: 'Đây là nhận định truyền thống về khuynh hướng nghề nghiệp và đường quan lộc theo sách cổ, không phải dự đoán hay khẳng định chắc chắn về nghề nghiệp thực tế.',
    detailVi: 'Câu “Phá Quân đồng quân lữ nội xuất thân” thuộc dòng J2:741 mục Vũ Khúc phần cung Quan Lộc. Câu mở đầu tùy độ sáng của mục Vũ Khúc (“Vũ Khúc nhập miếu dữ Xương Khúc Tả Hữu đồng cung, võ chức tranh vinh, thường nhân phát phúc”) và các vế đồng cung Tham Lang, Thất Sát trong cùng mục J2:741-742 được công bố minh bạch và không gộp vào điều kiện của câu đồng cung Phá Quân này.',
    relationNoticeVi: 'Mục Phá Quân (J2:754) trong phần cung Quan Lộc có lời luận riêng cho cặp Phá Quân – Vũ Khúc khi hội thêm Quyền Lộc, Văn Xương, Văn Khúc (“Vũ Khúc đồng gia Quyền Lộc, Văn Xương Văn Khúc hiển đạt”); mỗi mục giữ văn cảnh riêng và không cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Quan Lộc, mục Vũ Khúc J2:741-742, mục Phá Quân J2:754 và các mục phụ tinh J2:755-763).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:thai_am:tu_tuc:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Tử Tức, mục sao Thái Âm ghi câu “Thiên Cơ đồng nhị nhân”. Theo nghĩa chữ, Thái Âm đồng cung với Thiên Cơ tại cung Tử Tức thì sách luận là có hai người con.'
    ],
    conditionVi: 'Thái Âm và Thiên Cơ cùng đồng cung tại cung Tử Tức (hai sao này chỉ đồng cung ở Dần hoặc Thân). Chỉ điều kiện đồng cung hai sao này được mã hóa ở vế áp dụng; độ sáng và vị trí chi cung không được thêm vào vế điều kiện.',
    exclusionVi: 'Bản đọc phân định rõ các quy ước dự án tách biệt với câu đồng cung J2:615: thứ nhất, theo quy ước EX-1, sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp từ vế cuối mục Thái Âm (J2:615 “gia Dương Đà Hỏa Linh Không Kiếp tử thiểu”) và mục Thiên Cơ (J2:607 “gia Dương Đà Hỏa Linh Không Kiếp toàn vô tử”) được xếp làm điều kiện loại trừ tại cung Tử Tức (phương án thay thế cấp từng vế giữ hai vế cuối mục độc lập, không tự động áp lên câu đồng cung); với chữ “Không” trong “Không Kiếp”, quy ước P2-KONG dùng cặp Địa Không – Địa Kiếp và công bố phương án KONG-B; thứ hai, quy ước mở rộng cung đối diện giữ trạng thái chưa phân giải khi sáu sát tinh chỉ ở cung đối diện (phương án thay thế chỉ xét chính cung không xét đối cung); thứ ba, quy ước CO-1 giữ trạng thái chưa phân giải khi có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn trong cung Tử Tức theo các dòng phụ tinh J2:623-630 (phương án thay thế trình bày song song các câu phụ tinh).',
    cautionVi: 'Đây là con số truyền thống của sách cổ về cung Tử Tức, không phải lời đoán chắc chắn về đường con cái thực tế.',
    detailVi: 'Câu “Thiên Cơ đồng nhị nhân” thuộc dòng J2:615 mục Thái Âm phần cung Tử Tức. Câu mở đầu tùy độ sáng của mục Thái Âm (J2:614 “Thái Âm nữ tam nam nhị tiên nữ hậu nam, miếu vượng hữu quý tử, hãm địa giảm bán, chiêu nhuyễn nhược chi tử, hoặc hư hoa bất thành khí”) và vế tùy độ sáng “miếu địa vô khắc, hãm cung hữu khắc” ở J2:615 được công bố minh bạch và không mã hóa thành lá độ sáng trong vế đồng cung Thiên Cơ này.',
    relationNoticeVi: 'Mục Thiên Cơ (J2:607) trong phần cung Tử Tức cũng có câu riêng cho cặp Thiên Cơ – Thái Âm (“Thái Âm đồng nhị tam nhân”); mỗi mục giữ văn cảnh riêng và không cộng trừ với nhau. ' + TT_NOTICE_601 + ' ' + TT_NOTICE_604,
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tử Tức, lời tổng luận J2:601, J2:604, mục Thái Âm J2:614-615, mục Thiên Cơ J2:607 và các mục phụ tinh J2:623-630).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:thai_am:dien_trach:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Điền Trạch, mục sao Thái Âm ghi câu “Thiên Cơ đồng tự sáng trí”. Theo nghĩa chữ, Thái Âm đồng cung với Thiên Cơ tại cung Điền Trạch chủ về tự mình gây dựng, tạo lập điền sản.'
    ],
    conditionVi: 'Thái Âm và Thiên Cơ cùng đồng cung tại cung Điền Trạch (hai sao này chỉ đồng cung ở Dần hoặc Thân). Chỉ điều kiện đồng cung hai sao này được mã hóa ở vế áp dụng; độ sáng và vị trí chi cung không được thêm vào vế điều kiện.',
    exclusionVi: 'Bản đọc phân định rõ các quy ước dự án tách biệt với câu đồng cung J2:774: thứ nhất, theo quy ước EX-1, sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp từ vế bất lợi trong mục Thái Âm (J2:774 “hãm địa gia Kỵ cập Dương Đà Hỏa Linh Không Kiếp điền toàn vô”) được xếp làm điều kiện loại trừ tại cung Điền Trạch (phương án thay thế cấp từng vế giữ vế bất lợi ấy tách biệt với câu đồng cung Thiên Cơ); chữ “Kỵ” và vế “hãm địa” trong J2:774 thuộc phạm vi Tứ Hóa và độ sáng chưa kích hoạt nên được công bố minh bạch không mã hóa thành lá điều kiện; với chữ “Không” trong “Không Kiếp”, quy ước P2-KONG dùng cặp Địa Không – Địa Kiếp và công bố phương án KONG-B; thứ hai, quy ước mở rộng cung đối diện giữ trạng thái chưa phân giải khi sáu sát tinh chỉ ở cung đối diện (phương án thay thế chỉ xét chính cung không xét đối cung); thứ ba, quy ước CO-1 giữ trạng thái chưa phân giải khi có Văn Xương, Văn Khúc, Tả Phù hoặc Lộc Tồn trong cung Điền Trạch theo các dòng phụ tinh J2:780-787 (phần Điền Trạch không có mục Hữu Bật riêng; phương án thay thế trình bày song song các câu phụ tinh).',
    cautionVi: 'Đây là nhận định truyền thống về khuynh hướng tự lập điền sản theo sách cổ, không phải lời khẳng định hay bảo đảm chắc chắn về tài sản thực tế.',
    detailVi: 'Câu “Thiên Cơ đồng tự sáng trí” thuộc dòng J2:774 mục Thái Âm phần cung Điền Trạch. Câu mở đầu tùy độ sáng của mục Thái Âm (“Thái Âm nhập miếu điền đa”) và vế hội Tả Hữu Quyền Lộc, Lộc Tồn (“đồng Tả Hữu Quyền Lộc cập Lộc Tồn chủ đa điền sản”) được công bố minh bạch và không gộp vào điều kiện của vế đồng cung Thiên Cơ này.',
    relationNoticeVi: 'Mục Thiên Cơ (J2:767) trong phần cung Điền Trạch cũng có câu riêng cho cặp Thiên Cơ – Thái Âm (“Thái Âm đồng tự trí vượng tướng”); mỗi mục giữ văn cảnh riêng và không cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Điền Trạch, mục Thái Âm J2:774, mục Thiên Cơ J2:767 và các mục phụ tinh J2:780-787).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  }
};

function writeCohort(cohortId, pkt, units, j2Lines) {
  const used = contractsOf(units.flatMap(u => u.blockers));
  const sources = [
    ...j2Lines.map(n => span(n)),
    file('P2-PACKET', pkt, 'NOD wave 6 authored unit packet'),
    file('P1-RELATIONS', 'docs/knowledge/research/v3-domain-rulings-p1/relations.json', 'runtime relations and separate cell-dispute signals'),
    file('P1-CONVENTIONS', 'docs/knowledge/research/v3-domain-rulings-p1/conventions.json', 'source convention registry'),
    file('P2-CONVENTIONS', 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json', 'frozen P2 alternatives'),
    file('EDITORIAL-POLICY', 'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md', 'editorial qualifications'),
    file('P6-PRESENTATION', 'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json', 'presentation contract'),
    ...used.map(k => file(recordSourceId(k), RECORDS[k], 'AI_DELEGATED_DOMAIN_DECISION record at AUTHORITY_V2 base'))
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

writeCohort('huynh-de-w6-nod-cohort', pHuynhDe, huynhDeUnits, [554, 557, 558, 564, 565, 567, ...range(568, 574)]);
writeCohort('quan-loc-w6-nod-cohort', pQuanLoc, quanLocUnits, [741, 742, 754, ...range(755, 763)]);
writeCohort('tu-tuc-w6-nod-cohort', pTuTuc, tuTucUnits, [601, 604, 607, 614, 615, ...range(623, 630)]);
writeCohort('dien-trach-w6-nod-cohort', pDienTrach, dienTrachUnits, [767, 774, ...range(780, 787)]);

console.log('Generated all 4 Wave 6 NOD packets and 4 cohorts cleanly.');
