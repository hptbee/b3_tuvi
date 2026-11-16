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
  'MDC-P2SETS/1': 'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',
  'MDC-P2BR/1': 'docs/planning/adoption/v2/P2-BR.adoption.v2.json'
};
const ROLE = { 'MDC-P2BR/1': 'owner adoption record (b3.owner-adoption/1) at the AUTHORITY_V2 base' };
const FIELDS = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];
const contractsOf = keys => [...new Set(keys.map(k => k.split('#')[0]))].sort();
const recordSourceId = k => 'DECISION-RECORD:' + CONTRACTS.find(x => x.id === k).adoptionName;

// 1. M3:menh:that_sat:02 (D-8a cohort)
{
  const w2bPath = 'docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json';
  const d8aPath = 'docs/planning/adoption/M3-D8A.adoption.json';
  const ed = {
    paragraphs: [
      'Toàn Thư chép trong phần mở đầu mục sao Thất Sát ở cung Mệnh: “vi nhân mục đại tính cấp, hỉ nộ vô thường, tác sự tiến thoái trầm ngâm”. Nghĩa là người có dáng mắt to, tính nóng nảy, vui giận thất thường, khi làm việc thường hay tiến thoái đắn đo, trầm ngâm cân nhắc.'
    ],
    conditionVi: 'Lời này áp dụng khi Thất Sát ở cung Mệnh và là chính tinh duy nhất trong cung Mệnh. Khi cung Mệnh còn có chính tinh khác, sách không nói rõ lời mở đầu này còn áp dụng riêng hay không, nên lời này chưa được đưa ra.',
    exclusionVi: 'Câu này không nêu trường hợp loại trừ nào, cũng không kèm điều kiện về năm sinh, giới tính, độ sáng hay Tứ Hóa.',
    cautionVi: 'Đây là lời mô tả tính cách và tác phong theo cách nói truyền thống của sách cổ, không phải lời khẳng định chắc chắn cho mọi người có lá số. Việc chỉ đưa ra lời này khi Thất Sát đứng một mình ở Mệnh là cách đọc thống nhất của trang: khi ấy mọi cách hiểu về phạm vi của câu mở đầu đều cho cùng kết quả; khi có chính tinh khác cùng cung thì các cách hiểu cho kết quả khác nhau.',
    detailVi: 'Câu này nằm ở dòng mở đầu mục sao Thất Sát trong quyển 2. Sách không ghi rõ câu mở đầu tả tướng mạo và tính tình này chỉ áp dụng khi Thất Sát độc thủ hay cả khi đồng cung chính tinh khác; vì vậy ứng dụng chỉ hiển thị khi Thất Sát đứng một mình ở Mệnh.',
    relationNoticeVi: 'Trong mục sao Thất Sát, sách còn nhiều lời luận khác tùy theo cung vị, năm sinh, giới tính và các sao hội hợp; mỗi lời có điều kiện riêng và không được gộp hay cộng trừ với lời mở đầu này.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép điện tử (iztro) quyển 2, mục sao Thất Sát, phần mở đầu.',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  };
  const sources = [
    span(348, 'star-section heading (Thất Sát)'),
    span(349, 'opening prose of the Thất Sát section'),
    file('W2B-UNITS', w2bPath, 'frozen unit encoding and witnesses'),
    file('W2B-EVIDENCE', 'docs/knowledge/research/v3-m3-menh-wave2b-units/SOURCE_EVIDENCE.md', 'frozen source evidence'),
    file('EDITORIAL-POLICY', 'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md', 'current product policy'),
    file('D8A-ADOPTION', d8aPath, 'owner adoption record of D-8a (statements S1, S2), pinned in adoptionPins.json'),
    file('D8A-CONTRACT', 'docs/planning/M3_DECISION_CONTRACT_D8A.md', 'reviewed D-8a decision contract (SCOPE-1 on solo-host charts)')
  ];
  const srcIds = sources.map(s => s.id);
  const doc = {
    schema: 'b3.v3-wave-editorial-candidates/2',
    cohortId: 'menh-that-sat-02-d8a',
    about: 'Authored Vietnamese editorial content for M3:menh:that_sat:02 (D-8a SCOPE-1, owner-adopted in M3-D8A.adoption.json). WITHHELD until registered AI editorial review.',
    author: { kind: 'ai-agent', agent: 'claude-code', model: 'claude-opus-5-5' },
    unitsRef: { path: w2bPath, sha256: sha(lf(w2bPath)) },
    sources,
    candidates: [
      {
        unitId: 'M3:menh:that_sat:02',
        scope: 'STAR_PLACEMENT',
        anchors: { hostStarId: 'that_sat', functionPalaceId: 'menh', cohostStarIds: [], cohostMode: 'NAMED_IN_CONDITION' },
        editorialVersion: 'menh-that-sat-02-d8a-vi/1',
        servedUnder: { decisions: ['MDC-D8A/1#D8A-SOLO'], adoptionRecordSha256: sha(lf(d8aPath)) },
        editorial: ed,
        sentenceMap: FIELDS.map(field => ({ field, sha256: sha(canonicalJson(ed[field])), sourceIds: srcIds }))
      }
    ]
  };
  fs.mkdirSync('docs/engineering/release-preparation/menh-that-sat-02-d8a-cohort', { recursive: true });
  fs.writeFileSync('docs/engineering/release-preparation/menh-that-sat-02-d8a-cohort/candidates.authored.json', JSON.stringify(doc, null, 1) + '\n', 'utf8');
}

// Helper for P2 exclusion nodes
const starPresent = (target, starId) => ({ op: 'star_present', target, starId });
const opposite = (target, starId) => ({ op: 'opposite', target, starIds: [starId] });
const unresolvedForm = { op: 'unresolved', operand: 'formation' };
const SIX_MALEFICS = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const FOUR_MALEFICS = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
const armLine = n => ({ line: n, lfLineSha256: lineSha(n) });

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

function makePairUnit({ unitId, starId, cohostStarId, palace, line, clause, gloss, valence, domains, extraCondition, exclusionItems, exclusionArms, conventions, alternatives, blockers }) {
  const condItems = [
    starPresent(palace, starId),
    { op: 'same_palace', target: palace, starIds: [starId, cohostStarId] },
    ...(extraCondition ? [extraCondition] : [])
  ];
  const hasBlockers = blockers && blockers.length > 0;
  const condition = { op: 'and', items: condItems };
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
    engineObservedBranchIds: [],
    exclusionArms,
    notes: 'Authored in nod-wave-units under active AUTHORITY_V2 decisions.',
    witnesses: [],
    encodeStatus: hasBlockers ? 'READY_PENDING_DECISION' : 'READY',
    blockers: blockers ?? []
  };
}

function makeSoloUnit({ unitId, starId, palace, line, clause, gloss, valence, domains, extraCondition, exclusionItems, exclusionArms, conventions, alternatives, blockers }) {
  const condItems = [
    { op: 'host_stars', target: palace, stars: [starId], mode: 'exact' },
    ...(extraCondition ? [extraCondition] : [])
  ];
  const hasBlockers = blockers && blockers.length > 0;
  const condition = { op: 'and', items: condItems };
  const exclusion = exclusionItems.length ? { op: 'or', items: exclusionItems } : null;
  return {
    unitId,
    source: 'P2_AUTHORED',
    coverage: 'RESEARCH_ONLY',
    starId,
    palace,
    supporting: false,
    kind: 'SOLO_VARIANT',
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
    cohostStarId: null,
    engineObservedBranchIds: [],
    exclusionArms,
    notes: 'Authored in nod-wave-units under active AUTHORITY_V2 decisions.',
    witnesses: [],
    encodeStatus: hasBlockers ? 'READY_PENDING_DECISION' : 'READY',
    blockers: blockers ?? []
  };
}

const co1Arm = (target, starIds) => ({ op: 'and', items: [{ op: 'or', items: starIds.map(s => starPresent(target, s)) }, unresolvedForm] });
const oppArm = (target, starIds) => ({ op: 'and', items: [{ op: 'or', items: starIds.map(s => opposite(target, s)) }, unresolvedForm] });

// 2. Build 4 P2 palace packets
const phuMauUnits = [
  makePairUnit({
    unitId: 'P2:tham_lang:phu_mau:1',
    starId: 'tham_lang', cohostStarId: 'liem_trinh', palace: 'phu_mau', line: 829,
    clause: '廉貞同早刑主孤單',
    gloss: 'With Liêm Trinh: early harm/separation from parents, lonely.',
    valence: 'UNFAVOURABLE', domains: ['KIN'],
    exclusionItems: [
      co1Arm('phu_mau', ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', ...FOUR_MALEFICS]),
      oppArm('phu_mau', SIX_MALEFICS)
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [836,837,838,839,840,841,842,843,844,845].map(armLine), rule: 'CO-1 supporting-star entries in Phụ Mẫu (J2:836-845).' },
      { path: '$.items[1]', lines: [armLine(826)], rule: 'P2-KIAN opposite-palace arm for co-host Liêm Trinh tail 加羊陀火鈴空劫 (J2:826).' }
    ],
    conventions: [
      { id: 'CO-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' }
    ],
    alternatives: [],
    blockers: ['MDC-P2SETS/1#P2-KIAN']
  }),
  makePairUnit({
    unitId: 'P2:cu_mon:phu_mau:1',
    starId: 'cu_mon', cohostStarId: 'thai_duong', palace: 'phu_mau', line: 830,
    clause: '太陽同少和',
    gloss: 'With Thái Dương: little harmony with parents.',
    valence: 'UNFAVOURABLE', domains: ['KIN'],
    exclusionItems: [
      co1Arm('phu_mau', ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', ...FOUR_MALEFICS]),
      oppArm('phu_mau', SIX_MALEFICS)
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [836,837,838,839,840,841,842,843,844,845].map(armLine), rule: 'CO-1 supporting-star entries in Phụ Mẫu (J2:836-845).' },
      { path: '$.items[1]', lines: [armLine(822), armLine(830)], rule: 'P2-KIAN opposite-palace arm for tails 加羊陀火鈴空劫 (J2:822, J2:830).' }
    ],
    conventions: [
      { id: 'CO-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' }
    ],
    alternatives: [],
    blockers: ['MDC-P2SETS/1#P2-KIAN']
  })
];

const quanLocUnits = [
  makePairUnit({
    unitId: 'P2:tham_lang:quan_loc:1',
    starId: 'tham_lang', cohostStarId: 'tu_vi', palace: 'quan_loc', line: 747,
    clause: '紫微同文武之職權貴非小',
    gloss: 'With Tử Vi: civil and military office, considerable authority and rank.',
    valence: 'FAVOURABLE', domains: ['OFFICE'],
    exclusionItems: [
      { op: 'or', items: FOUR_MALEFICS.concat(['dia_khong', 'dia_kiep']).map(s => starPresent('quan_loc', s)) },
      oppArm('quan_loc', SIX_MALEFICS),
      co1Arm('quan_loc', ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'])
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [armLine(747), armLine(738)], rule: 'EX-1 tails: J2:747 加羊陀空劫平常 and co-host Tử Vi J2:738 加羊陀火鈴平常.' },
      { path: '$.items[1]', lines: [armLine(747), armLine(738)], rule: 'P2-KIAN opposite-palace arm for six malefics.' },
      { path: '$.items[2]', lines: [755,756,757,758,759,760,761,762,763].map(armLine), rule: 'CO-1 supporting-star entries in Quan Lộc (J2:755-763).' }
    ],
    conventions: [
      { id: 'EX-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' },
      { id: 'CO-1', side: 'exclusion', path: '$.items[2]' }
    ],
    alternatives: [],
    blockers: ['MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  }),
  makePairUnit({
    unitId: 'P2:cu_mon:quan_loc:1',
    starId: 'cu_mon', cohostStarId: 'thien_co', palace: 'quan_loc', line: 748,
    clause: '天機同在卯宮吉美',
    gloss: 'With Thiên Cơ at Mão: auspicious and fine career.',
    valence: 'FAVOURABLE', domains: ['OFFICE'],
    extraCondition: { op: 'branch', target: 'quan_loc', branchIds: [4] },
    exclusionItems: [
      { op: 'or', items: SIX_MALEFICS.map(s => starPresent('quan_loc', s)) },
      oppArm('quan_loc', SIX_MALEFICS),
      co1Arm('quan_loc', ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'])
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [armLine(749)], rule: 'EX-1 entry tail J2:749 加羊陀火鈴空劫更不美，退宮卸職.' },
      { path: '$.items[1]', lines: [armLine(749)], rule: 'P2-KIAN opposite-palace arm for six malefics.' },
      { path: '$.items[2]', lines: [755,756,757,758,759,760,761,762,763].map(armLine), rule: 'CO-1 supporting-star entries in Quan Lộc (J2:755-763).' }
    ],
    conventions: [
      { id: 'EX-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' },
      { id: 'CO-1', side: 'exclusion', path: '$.items[2]' }
    ],
    alternatives: [],
    blockers: ['MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  })
];

const noBocUnits = [
  makePairUnit({
    unitId: 'P2:liem_trinh:no_boc:1',
    starId: 'liem_trinh', cohostStarId: 'tham_lang', palace: 'no_boc', line: 718,
    clause: '貪狼同欠力',
    gloss: 'With Tham Lang: servants lack strength/helpfulness.',
    valence: 'UNFAVOURABLE', domains: ['SERVANTS'],
    exclusionItems: [
      co1Arm('no_boc', ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', ...SIX_MALEFICS]),
      oppArm('no_boc', SIX_MALEFICS)
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [727,728,729,730,731,732,733,734,735].map(armLine), rule: 'CO-1 supporting-star entries in Nô Bộc (J2:727-735).' },
      { path: '$.items[1]', lines: [armLine(718), armLine(721)], rule: 'P2-KIAN opposite-palace arm for tails (J2:718, J2:721).' }
    ],
    conventions: [
      { id: 'CO-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' }
    ],
    alternatives: [],
    blockers: ['MDC-P2SETS/1#P2-KIAN']
  })
];

const taiBachUnits = [
  makeSoloUnit({
    unitId: 'P2:liem_trinh:tai_bach:1',
    starId: 'liem_trinh', palace: 'tai_bach', line: 641,
    clause: '廉貞在申寅宮鬧中生財',
    gloss: 'Liêm Trinh solo at Dần or Thân: generates wealth amid bustle/activity.',
    valence: 'FAVOURABLE', domains: ['WEALTH'],
    extraCondition: { op: 'branch', target: 'tai_bach', branchIds: [3, 9] },
    exclusionItems: [
      { op: 'or', items: ['dai_hao', 'tieu_hao', 'dia_kiep', 'thien_khong'].map(s => starPresent('tai_bach', s)) },
      oppArm('tai_bach', ['dai_hao', 'tieu_hao', 'dia_kiep', 'thien_khong']),
      co1Arm('tai_bach', ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', ...FOUR_MALEFICS])
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [armLine(642)], rule: 'EX-1 entry tail J2:642 如耗劫天空常在官府中破財 (P2-HAO, P2-KONG).' },
      { path: '$.items[1]', lines: [armLine(642)], rule: 'P2-KIAN opposite-palace arm.' },
      { path: '$.items[2]', lines: [653,654,655,656,657,658,659,660,661].map(armLine), rule: 'CO-1 supporting-star entries in Tài Bạch (J2:653-661).' }
    ],
    conventions: [
      { id: 'EX-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' },
      { id: 'CO-1', side: 'exclusion', path: '$.items[2]' }
    ],
    alternatives: [],
    blockers: ['MDC-P2SETS/1#P2-HAO', 'MDC-P2SETS/1#P2-KONG']
  }),
  makeSoloUnit({
    unitId: 'P2:thien_luong:tai_bach:1',
    starId: 'thien_luong', palace: 'tai_bach', line: 649,
    clause: '天梁富足入廟上等富貴',
    gloss: 'Thiên Lương in temple/prosperous seat: upper-grade wealth and nobility.',
    valence: 'FAVOURABLE', domains: ['WEALTH'],
    extraCondition: { op: 'brightness', target: 'tai_bach', star: 'thien_luong', grades: ['M', 'V'] },
    exclusionItems: [
      { op: 'or', items: SIX_MALEFICS.map(s => starPresent('tai_bach', s)) },
      oppArm('tai_bach', SIX_MALEFICS),
      co1Arm('tai_bach', ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'])
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [armLine(650)], rule: 'EX-1 entry tail J2:650 加羊陀火鈴空劫，先難後易僅足度日.' },
      { path: '$.items[1]', lines: [armLine(650)], rule: 'P2-KIAN opposite-palace arm for six malefics.' },
      { path: '$.items[2]', lines: [653,654,655,656,657,658,659,660,661].map(armLine), rule: 'CO-1 supporting-star entries in Tài Bạch (J2:653-661).' }
    ],
    conventions: [
      { id: 'EX-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' },
      { id: 'CO-1', side: 'exclusion', path: '$.items[2]' }
    ],
    alternatives: [],
    blockers: ['MDC-P2BR/1#P2-BR']
  })
];

fs.mkdirSync('docs/engineering/release-preparation/nod-wave-units', { recursive: true });
const writePacket = (name, units) => {
  const p = 'docs/engineering/release-preparation/nod-wave-units/' + name;
  const doc = {
    schema: 'b3.p2-palace-units/1',
    about: 'NOD wave P2 units (' + name + '), authored under active AUTHORITY_V2 decisions.',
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

const pPhuMau = writePacket('phu-mau-units-nod.json', phuMauUnits);
const pQuanLoc = writePacket('quan-loc-units-nod.json', quanLocUnits);
const pNoBoc = writePacket('no-boc-units-nod.json', noBocUnits);
const pTaiBach = writePacket('tai-bach-units-nod.json', taiBachUnits);

// Helper to write candidates.authored.json for each cohort
const PM_NOTICE = SECTION_SCOPE_NOTICES.phu_mau.text;
const EDITORIALS = {
  'P2:tham_lang:phu_mau:1': {
    paragraphs: ['Toàn Thư luận Tham Lang ở cung Phụ Mẫu: “Liêm Trinh đồng tảo hình chủ cô đơn”, tức Tham Lang đồng cung Liêm Trinh tại Phụ Mẫu thì sớm hình khắc cha mẹ, chủ về cảnh cô đơn.'],
    conditionVi: 'Tham Lang và Liêm Trinh phải cùng ở cung Phụ Mẫu (hai sao này chỉ đồng cung ở Tị hoặc Hợi).',
    exclusionVi: 'Khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh ở ngay cung Phụ Mẫu, hoặc sáu sát tinh chỉ ở cung đối diện, lời luận chưa được đưa ra vì các mục riêng hoặc cách đọc đối cung còn quy ước chưa gộp.',
    cautionVi: 'Đây là lời luận bất lợi của sách cổ, không phải lời khẳng định chắc chắn về cha mẹ hay cuộc sống thực tế.',
    detailVi: 'Câu này nằm trong mục Tham Lang ở phần cung Phụ Mẫu, quyển 2. Các câu khác trong cùng mục không được gộp vào lời luận này.',
    relationNoticeVi: 'Mục Liêm Trinh trong phần Phụ Mẫu cũng có câu riêng cho cặp sao này. Mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau. ' + PM_NOTICE,
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tham Lang trong phần cung Phụ Mẫu.',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phụ Mẫu), dựa trên bản chép iztro.'
  },
  'P2:cu_mon:phu_mau:1': {
    paragraphs: ['Toàn Thư luận Cự Môn ở cung Phụ Mẫu: “Thái Dương đồng thiểu hòa”, tức Cự Môn đồng cung Thái Dương tại Phụ Mẫu thì ít hòa thuận với cha mẹ.'],
    conditionVi: 'Cự Môn và Thái Dương phải cùng ở cung Phụ Mẫu (hai sao này chỉ đồng cung ở Dần hoặc Thân).',
    exclusionVi: 'Khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh ở ngay cung Phụ Mẫu, hoặc sáu sát tinh chỉ ở cung đối diện, lời luận chưa được đưa ra.',
    cautionVi: 'Đây là lời luận bất lợi của sách cổ, không phải lời khẳng định chắc chắn về quan hệ gia đình thực tế.',
    detailVi: 'Câu này nằm trong mục Cự Môn ở phần cung Phụ Mẫu, quyển 2. Các câu khác trong cùng mục không được gộp vào lời luận này.',
    relationNoticeVi: 'Mục Thái Dương trong phần Phụ Mẫu có lời luận chung của mục ấy; các câu không được gộp hay cộng trừ với nhau. ' + PM_NOTICE,
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Cự Môn trong phần cung Phụ Mẫu.',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phụ Mẫu), dựa trên bản chép iztro.'
  },
  'P2:tham_lang:quan_loc:1': {
    paragraphs: ['Toàn Thư luận Tham Lang ở cung Quan Lộc: “Tử Vi đồng văn võ chi chức quyền quý phi tiểu”, tức Tham Lang đồng cung Tử Vi tại Quan Lộc thì đảm nhiệm chức vụ văn võ, quyền quý không nhỏ.'],
    conditionVi: 'Tham Lang và Tử Vi phải cùng ở cung Quan Lộc (hai sao này chỉ đồng cung ở Mão hoặc Dậu).',
    exclusionVi: 'Khi Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp ở ngay cung Quan Lộc, lời luận không áp dụng theo vế sát tinh của mục. Khi các sao này chỉ ở cung đối diện, hoặc khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn ở ngay cung Quan Lộc, lời luận chưa được đưa ra.',
    cautionVi: 'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm chắc chắn về công danh thực tế.',
    detailVi: 'Câu này nằm trong mục Tham Lang ở phần cung Quan Lộc, quyển 2.',
    relationNoticeVi: 'Mục Tử Vi trong phần Quan Lộc có lời luận riêng; mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Tham Lang trong phần cung Quan Lộc.',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Quan Lộc), dựa trên bản chép iztro.'
  },
  'P2:cu_mon:quan_loc:1': {
    paragraphs: ['Toàn Thư luận Cự Môn ở cung Quan Lộc: “Thiên Cơ đồng tại Mão cung cát mỹ”, tức Cự Môn đồng cung Thiên Cơ tại cung Mão ở Quan Lộc thì tốt đẹp, thuận lợi về công danh.'],
    conditionVi: 'Cự Môn và Thiên Cơ phải cùng ở cung Quan Lộc và cung Quan Lộc ở vị trí Mão.',
    exclusionVi: 'Khi Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp ở ngay cung Quan Lộc, lời luận không áp dụng theo vế cuối mục. Khi các sao này chỉ ở cung đối diện, hoặc khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn ở ngay cung Quan Lộc, lời luận chưa được đưa ra.',
    cautionVi: 'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm chắc chắn về công danh thực tế.',
    detailVi: 'Câu này nằm trong mục Cự Môn ở phần cung Quan Lộc, quyển 2, nói riêng cho cung Mão (khác với cung Dậu).',
    relationNoticeVi: 'Mục Thiên Cơ trong phần Quan Lộc có lời luận riêng; mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Cự Môn trong phần cung Quan Lộc.',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Quan Lộc), dựa trên bản chép iztro.'
  },
  'P2:liem_trinh:no_boc:1': {
    paragraphs: ['Toàn Thư luận Liêm Trinh ở cung Nô Bộc: “Tham Lang đồng khiếm lực”, tức Liêm Trinh đồng cung Tham Lang tại Nô Bộc thì người giúp việc, cấp dưới kém đắc lực.'],
    conditionVi: 'Liêm Trinh và Tham Lang phải cùng ở cung Nô Bộc (hai sao này chỉ đồng cung ở Tị hoặc Hợi).',
    exclusionVi: 'Khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn hoặc sáu sát tinh ở ngay cung Nô Bộc, hoặc sáu sát tinh chỉ ở cung đối diện, lời luận chưa được đưa ra.',
    cautionVi: 'Đây là lời luận bất lợi của sách cổ, không phải lời khẳng định chắc chắn về người giúp việc hay bạn bè thực tế.',
    detailVi: 'Câu này nằm trong mục Liêm Trinh ở phần cung Nô Bộc, quyển 2.',
    relationNoticeVi: 'Mục Tham Lang trong phần Nô Bộc cũng có câu riêng cho cặp sao này; mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Liêm Trinh trong phần cung Nô Bộc.',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Nô Bộc), dựa trên bản chép iztro.'
  },
  'P2:liem_trinh:tai_bach:1': {
    paragraphs: ['Toàn Thư luận Liêm Trinh ở cung Tài Bạch: “Liêm Trinh tại Thân Dần cung náo trung sinh tài”, tức Liêm Trinh đứng một mình ở hai cung Dần hoặc Thân tại Tài Bạch thì sinh tài trong chốn náo nhiệt.'],
    conditionVi: 'Liêm Trinh ở cung Tài Bạch, đứng một mình không có chính tinh khác, và cung Tài Bạch ở vị trí Dần hoặc Thân.',
    exclusionVi: 'Khi Đại Hao, Tiểu Hao, Địa Kiếp hoặc Thiên Không ở ngay cung Tài Bạch, lời luận không áp dụng theo vế cuối mục (“như Hao Kiếp Thiên Không thường tại quan phủ trung phá tài”). Khi các sao này chỉ ở cung đối diện, hoặc khi các sao phụ tinh có mục riêng ở ngay cung Tài Bạch, lời luận chưa được đưa ra.',
    cautionVi: 'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm chắc chắn về tiền bạc thực tế.',
    detailVi: 'Câu này là câu mở đầu mục Liêm Trinh ở phần cung Tài Bạch, quyển 2.',
    relationNoticeVi: 'Các câu khác trong mục Liêm Trinh phần Tài Bạch được xét riêng và không gộp hay cộng trừ với lời luận này.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Liêm Trinh trong phần cung Tài Bạch.',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tài Bạch), dựa trên bản chép iztro.'
  },
  'P2:thien_luong:tai_bach:1': {
    paragraphs: ['Toàn Thư luận Thiên Lương ở cung Tài Bạch: “Thiên Lương phú túc nhập miếu thượng đẳng phú quý”, tức Thiên Lương đứng một mình ở đất miếu hoặc vượng tại Tài Bạch thì tiền bạc sung túc, thuộc bậc phú quý thượng đẳng.'],
    conditionVi: 'Thiên Lương ở cung Tài Bạch, đứng một mình không có chính tinh khác, và ở đất miếu hoặc vượng theo bảng độ sáng của quyển 2.',
    exclusionVi: 'Khi Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp ở ngay cung Tài Bạch, lời luận không áp dụng theo vế cuối mục (“tiên nan hậu dị cận túc độ nhật”). Khi các sao này chỉ ở cung đối diện, hoặc khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn ở ngay cung Tài Bạch, lời luận chưa được đưa ra.',
    cautionVi: 'Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm chắc chắn về tiền bạc thực tế.',
    detailVi: 'Câu này là câu mở đầu mục Thiên Lương ở phần cung Tài Bạch, quyển 2.',
    relationNoticeVi: 'Các câu khác trong mục Thiên Lương phần Tài Bạch (kể cả câu đồng cung Thiên Đồng hoặc Thiên Cơ) được xét riêng và không gộp hay cộng trừ với lời luận này.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Thiên Lương trong phần cung Tài Bạch.',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Tài Bạch), dựa trên bản chép iztro.'
  }
};

function writeCohort(cohortId, pkt, units, j2Lines) {
  const used = contractsOf(units.flatMap(u => u.blockers));
  const sources = [
    ...j2Lines.map(n => span(n)),
    file('P2-PACKET', pkt, 'NOD wave authored unit packet'),
    file('P1-RELATIONS', 'docs/knowledge/research/v3-domain-rulings-p1/relations.json', 'runtime relations and separate cell-dispute signals'),
    file('P1-CONVENTIONS', 'docs/knowledge/research/v3-domain-rulings-p1/conventions.json', 'source convention registry'),
    file('P2-CONVENTIONS', 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json', 'frozen P2 alternatives'),
    file('EDITORIAL-POLICY', 'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md', 'editorial qualifications'),
    file('P6-PRESENTATION', 'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json', 'presentation contract'),
    ...used.map(k => file(recordSourceId(k), RECORDS[k], ROLE[k] ?? 'AI_DELEGATED_DOMAIN_DECISION record at the AUTHORITY_V2 base'))
  ];
  const ALL = sources.map(s => s.id);
  const doc = {
    schema: 'b3.v3-wave-editorial-candidates/2',
    cohortId,
    about: 'Editorial preparation for ' + cohortId + ' (' + pkt + '). WITHHELD until registered Claude Opus editorial review.',
    author: { kind: 'ai-agent', agent: 'claude', model: 'claude-opus-5-5', role: 'editorial-preparation', registeredEditorialReview: false },
    unitsRef: { path: pkt, sha256: sha(lf(pkt)) },
    sources,
    candidates: units.map(u => {
      const ed = EDITORIALS[u.unitId];
      const isSolo = u.cohostStarId === null;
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
          cohostStarIds: isSolo ? [] : [u.cohostStarId],
          cohostMode: isSolo ? 'NAMED_IN_CONDITION' : 'ALL_OF'
        },
        sentenceMap: FIELDS.map(field => ({ field, sha256: sha(canonicalJson(ed[field])), sourceIds: ALL }))
      };
    })
  };
  fs.mkdirSync('docs/engineering/release-preparation/' + cohortId, { recursive: true });
  fs.writeFileSync('docs/engineering/release-preparation/' + cohortId + '/candidates.authored.json', JSON.stringify(doc, null, 1) + '\n', 'utf8');
}

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
writeCohort('phu-mau-nod-cohort', pPhuMau, phuMauUnits, [818, 822, 826, 829, 830, ...range(836, 845)]);
writeCohort('quan-loc-nod-cohort', pQuanLoc, quanLocUnits, [738, 747, 748, 749, ...range(755, 763)]);
writeCohort('no-boc-nod-cohort', pNoBoc, noBocUnits, [718, 721, ...range(727, 735)]);
writeCohort('tai-bach-nod-cohort', pTaiBach, taiBachUnits, [641, 642, 649, 650, ...range(653, 661)]);

console.log('Generated all 5 cohorts + 4 P2 packets cleanly.');
