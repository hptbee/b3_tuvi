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
  'MDC-P2SETS/1': 'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json'
};
const ROLE = {
  'MDC-P2SETS/1': 'AI_DELEGATED_DOMAIN_DECISION record at AUTHORITY_V2 base'
};
const FIELDS = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];
const contractsOf = keys => [...new Set(keys.map(k => k.split('#')[0]))].sort();
const recordSourceId = k => 'DECISION-RECORD:' + CONTRACTS.find(x => x.id === k).adoptionName;

const starPresent = (target, starId) => ({ op: 'star_present', target, starId });
const opposite = (target, starId) => ({ op: 'opposite', target, starIds: [starId] });
const unresolvedForm = { op: 'unresolved', operand: 'formation' };
const SIX_MALEFICS = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const HAO_STARS = ['dai_hao', 'tieu_hao'];
const SUPPORT7_PM_PT = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet'];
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
    if (node.item) {
      walk(side, `${path}.item`, node.item, nextActive);
    }
  }
  walk('condition', '$', condition, []);
  if (exclusion) walk('exclusion', '$', exclusion, []);
  return out;
}

const ex1Arm = target => ({ op: 'or', items: SIX_MALEFICS.map(s => starPresent(target, s)) });
const haoArm = target => ({ op: 'or', items: HAO_STARS.map(s => starPresent(target, s)) });
const oppArm = target => ({ op: 'and', items: [{ op: 'or', items: SIX_MALEFICS.map(s => opposite(target, s)) }, unresolvedForm] });
const co1Arm = (target, starIds) => ({ op: 'and', items: [{ op: 'or', items: starIds.map(s => starPresent(target, s)) }, unresolvedForm] });

function makePairUnit({
  unitId, starId, cohostStarId, palace, line, clause, gloss, valence, domains,
  extraConditions = [], exclusionItems, conventions, alternatives, exclusionArms,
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
  const exclusion = exclusionItems.length === 1
    ? exclusionItems[0]
    : exclusionItems.length > 1
      ? { op: 'or', items: exclusionItems }
      : null;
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

// 1. Phu Thê: Thái Dương + Cự Môn (P2:thai_duong:phu_the:1)
const phuTheTdUnits = [(() => {
  const arm0 = ex1Arm('phu_the');
  const arm1 = haoArm('phu_the');
  const arm2 = oppArm('phu_the');
  const arm3 = co1Arm('phu_the', SUPPORT7_PM_PT);
  return makePairUnit({
    unitId: 'P2:thai_duong:phu_the:1',
    starId: 'thai_duong', cohostStarId: 'cu_mon', palace: 'phu_the', line: 580,
    clause: '巨門同無羊陀火鈴空劫不克',
    gloss: 'With Cự Môn and without the six malefics in Phu Thê: avoids marital harm/conflict.',
    valence: 'FAVOURABLE', domains: ['MARRIAGE'],
    exclusionItems: [arm0, arm1, arm2, arm3],
    conventions: [
      { id: 'EX-1', side: 'exclusion', path: '$.items[1]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[2]' },
      { id: 'CO-1', side: 'exclusion', path: '$.items[3]' }
    ],
    alternatives: [
      {
        convention: 'EX-1',
        alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail 遇耗非禮成婚 stays a separate entry tail rather than binding 巨門同無羊陀火鈴空劫不克; note P2-HAO resolves 耗 as Đại Hao / Tiểu Hao, disclosing HAO-B Đại Hao only)',
        path: '$.items[1]',
        exclusion: { op: 'or', items: [arm0, arm2, arm3] }
      },
      {
        convention: 'B3-ADJ-v1-016',
        alternative: 'HOST_ONLY (opposite-palace six-malefics arm removed: a malefic only in the opposite palace does not count against 無羊陀火鈴空劫)',
        path: '$.items[2]',
        exclusion: { op: 'or', items: [arm0, arm1, arm3] }
      },
      {
        convention: 'CO-1',
        alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: co-present auspicious Phu Thê supporting-star entries J2:592-595, 598 are shown separately)',
        path: '$.items[3]',
        exclusion: { op: 'or', items: [arm0, arm1, arm2] }
      }
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [580, 587].map(armLine), rule: 'SOURCE_STATED six-malefic host exclusion directly from J2:580 (巨門同無羊陀火鈴空劫不克，有此四殺，反空劫定克) and reciprocal J2:587 (太陽同無四殺加諧老，加羊陀火鈴空劫定克二妻或主生離), with P2-KONG (KONG-B disclosed) / P2-SISHA defining Địa Không / Địa Kiếp / Tứ Sát membership.' },
      { path: '$.items[1]', lines: [580].map(armLine), rule: 'EX-1 end tail 遇耗非禮成婚 at J2:580 using MDC-P2SETS/1#P2-HAO (HAO-A: Đại Hao or Tiểu Hao; HAO-B disclosed: Đại Hao only).' },
      { path: '$.items[2]', lines: [580, 587].map(armLine), rule: 'B3-ADJ-v1-016 opposite-palace six-malefic arm for J2:580, J2:587.' },
      { path: '$.items[3]', lines: range(592, 598).map(armLine), rule: 'CO-1 supporting-star entries in Phu Thê (J2:592-595, 598: Xương, Khúc, Lộc, Tả Hữu, Khôi Việt; J2:596-597 Four Malefics already sit in source arm0).' }
    ],
    notes: 'Pair clause of the Thái Dương entry (J2:580). Reciprocal Cự Môn (J2:587) reads 太陽同無四殺加諧老...加羊陀火鈴空劫定克二妻或主生離 (agrees on absence of malefics). Opener 太陽廟旺遲娶吉，早娶克，因妻得貴 and other co-host limbs 與天梁同加左右招賢明之妻 (J2:579) and 太陰同內助 (J2:580) stay separate. Direct 無羊陀火鈴空劫 occupies $.items[0]; EX-1 on end tail 遇耗非禮成婚 occupies $.items[1].',
    engineObservedBranchIds: [3, 9],
    blockers: ['MDC-P2SETS/1#P2-HAO', 'MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  });
})()];

// 2. Phụ Mẫu: Thái Dương + Cự Môn + Six Malefics (P2:thai_duong:phu_mau:1)
const phuMauTdUnits = [(() => {
  const arm0 = co1Arm('phu_mau', SUPPORT7_PM_PT);
  return makePairUnit({
    unitId: 'P2:thai_duong:phu_mau:1',
    starId: 'thai_duong', cohostStarId: 'cu_mon', palace: 'phu_mau', line: 823,
    clause: '巨門同加四殺空劫早克',
    gloss: 'With Cự Môn and any of the Four Malefics / Không Kiếp in Phụ Mẫu: early parental harm/separation.',
    valence: 'UNFAVOURABLE', domains: ['KIN'],
    extraConditions: [{ op: 'or', items: SIX_MALEFICS.map(s => starPresent('phu_mau', s)) }],
    exclusionItems: [arm0],
    conventions: [
      { id: 'CO-1', side: 'exclusion', path: '$' }
    ],
    alternatives: [
      {
        convention: 'CO-1',
        alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: co-present auspicious Phụ Mẫu supporting-star entries J2:836-840, 845 are shown separately)',
        path: '$',
        exclusion: null
      }
    ],
    exclusionArms: [
      { path: '$', lines: range(836, 845).map(armLine), rule: 'CO-1 auspicious supporting-star entries in Phụ Mẫu (J2:836-840, 845: Xương, Khúc, Tả Hữu, Lộc, Khôi Việt); J2:841-844 malefic entries share the adverse malefic trigger (with their own gia cát tinh subclauses at J2:841, 843 disclosed).' }
    ],
    notes: 'Pair + malefic clause of the Thái Dương entry (J2:823). 四殺空劫 covers the six malefics Kình Dương, Đà La, Hỏa Tinh, Linh Tinh (P2-SISHA) and Địa Không, Địa Kiếp (P2-KONG, KONG-B disclosed) in Phụ Mẫu. Reciprocal Cự Môn (J2:830) reads 太陽同少和...加羊陀火鈴空劫父母不周全 (same adverse direction). Carries mandatory OD-H5-SCOPE-01 P-D section notice (J2:818) and discloses intact J2:822 grade opening, J2:823 Thái Âm limb (太陰同看無，羊陀湊父母全遲刑), and J2:823/833 Thiên Lương contradiction.',
    engineObservedBranchIds: [3, 9],
    blockers: ['MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  });
})()];

// 3. Điền Trạch: Thái Dương + Cự Môn at Dần branch 3 (P2:thai_duong:dien_trach:1)
const dienTrachTdUnits = [(() => {
  const arm0 = ex1Arm('dien_trach');
  const arm1 = oppArm('dien_trach');
  const arm2 = co1Arm('dien_trach', SUPPORT4_DT);
  return makePairUnit({
    unitId: 'P2:thai_duong:dien_trach:1',
    starId: 'thai_duong', cohostStarId: 'cu_mon', palace: 'dien_trach', line: 768,
    clause: '巨門同在寅宮旺盛',
    gloss: 'With Cự Môn in the Dần palace (branch 3): flourishing/prosperous property.',
    valence: 'FAVOURABLE', domains: ['PROPERTY'],
    extraConditions: [{ op: 'branch', target: 'dien_trach', branchIds: [3] }],
    exclusionItems: [arm0, arm1, arm2],
    conventions: [
      { id: 'EX-1', side: 'exclusion', path: '$.items[0]' },
      { id: 'B3-ADJ-v1-016', side: 'exclusion', path: '$.items[1]' },
      { id: 'CO-1', side: 'exclusion', path: '$.items[2]' }
    ],
    alternatives: [
      {
        convention: 'EX-1',
        alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the J2:768 end tail 陷地逢羊陀火鈴空劫全無 and reciprocal J2:776 tail 加羊陀火鈴空劫田宅全無 stay separate clauses rather than overriding 巨門同在寅宮旺盛)',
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
        alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: co-present Điền Trạch supporting-star entries J2:780-783 are shown separately)',
        path: '$.items[2]',
        exclusion: { op: 'or', items: [arm0, arm1] }
      }
    ],
    exclusionArms: [
      { path: '$.items[0]', lines: [768, 776].map(armLine), rule: 'EX-1 six-malefic host-presence arm from J2:768 (太陽: 陷地逢羊陀火鈴空劫全無) and reciprocal J2:776 (巨門: 加羊陀火鈴空劫田宅全無).' },
      { path: '$.items[1]', lines: [768, 776].map(armLine), rule: 'B3-ADJ-v1-016 opposite-palace six-malefic arm for J2:768, J2:776.' },
      { path: '$.items[2]', lines: range(780, 783).map(armLine), rule: 'CO-1 supporting-star entries in Điền Trạch (J2:780-783: Xương, Khúc, Tả Phù, Lộc Tồn).' }
    ],
    notes: 'Branch-bound pair clause of the Thái Dương entry (J2:768) at Dần (branch 3). Subsequent branch clause 在申宮退祖，不為無田產 and J2:768 opening/co-host limbs (太陽入廟得祖業，初旺未平，太陰同加吉星田多) stay separate and are disclosed. Reciprocal Cự Môn (J2:776) reads 太陽同先無後有 (soft divergence tracked via v3Inputs disputes CSI-D-061 rather than P2-RECIPROCAL, which S9 restricts to 5 hard reciprocal conflicts).',
    engineObservedBranchIds: [3],
    blockers: ['MDC-P2SETS/1#P2-KONG', 'MDC-P2SETS/1#P2-SISHA']
  });
})()];

fs.mkdirSync('docs/engineering/release-preparation/nod-wave-units', { recursive: true });

const writePacket = (name, units) => {
  const p = 'docs/engineering/release-preparation/nod-wave-units/' + name;
  const doc = {
    schema: 'b3.p2-palace-units/1',
    about: 'NOD wave 7.2 P2 units (' + name + '), authored under active AUTHORITY_V2 decisions.',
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

const pPhuTheTd = writePacket('phu-the-td-w72-nod.json', phuTheTdUnits);
const pPhuMauTd = writePacket('phu-mau-td-w72-nod.json', phuMauTdUnits);
const pDienTrachTd = writePacket('dien-trach-td-w72-nod.json', dienTrachTdUnits);

const PM_NOTICE = SECTION_SCOPE_NOTICES.phu_mau.text;

const EDITORIALS = {
  'P2:thai_duong:phu_the:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Phu Thê, mục sao Thái Dương ghi câu “Cự Môn đồng vô Dương Đà Hỏa Linh Không Kiếp bất khắc”. Theo nghĩa chữ, Thái Dương đồng cung với Cự Môn tại cung Phu Thê mà không có sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp thì sách luận là không bị hình khắc vợ chồng.'
    ],
    conditionVi: 'Thái Dương và Cự Môn cùng đồng cung tại cung Phu Thê (hai sao này chỉ đồng cung ở Dần hoặc Thân) và trong cung Phu Thê không có sao nào trong sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp. Độ sáng hai sao và chi cung không được thêm vào điều kiện áp dụng.',
    exclusionVi: 'Bản đọc phân biệt điều kiện trực tiếp của chính câu chữ với ba quy ước tách biệt: thứ nhất, chính câu J2:580 quy định không có Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp tại cung Phu Thê (theo sách là vế tiếp “hữu thử Tứ Sát, phản Không Kiếp định khắc”), trong đó Tứ Sát là bốn sao Kình Dương, Đà La, Hỏa Tinh, Linh Tinh và cặp Không Kiếp dùng Địa Không – Địa Kiếp theo quy ước dự án, đồng thời công bố phương án KONG-B xét thêm khả năng đọc “Không Vong” là Tuần Không / Triệt Lộ Không Vong; thứ hai, vế cuối J2:580 “ngộ Hao phi lễ thành hôn” được xếp tách theo quy ước đọc vế cuối ở chính cung Phu Thê với chữ Hao là Đại Hao hoặc Tiểu Hao, đồng thời công bố phương án HAO-B chỉ tính riêng Đại Hao (không gồm Phá Quân) và phương án thay thế cấp từng vế giữ câu Hao độc lập; thứ ba, khi sáu sát tinh chỉ ở cung đối diện hoặc khi cung Phu Thê có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Thiên Khôi hoặc Thiên Việt theo J2:592-595 và J2:598, bản đọc giữ trạng thái chưa hiển thị theo hai quy ước mở rộng đối cung và phụ tinh (với các phương án thay thế chỉ xét chính cung hoặc trình bày song song các câu phụ tinh).',
    cautionVi: 'Đây là lời luận truyền thống của sách cổ theo hướng thuận lợi khi không gặp sát tinh, không phải lời bảo đảm hay dự đoán chắc chắn về hôn nhân thực tế. Các lời luận khác trên cùng lá số không bị xóa bỏ.',
    detailVi: 'Câu “Cự Môn đồng vô Dương Đà Hỏa Linh Không Kiếp bất khắc” nằm ở dòng J2:580 mục Thái Dương phần cung Phu Thê; ngay sau đó sách nêu vế ngược lại “hữu thử Tứ Sát, phản Không Kiếp định khắc” (nếu có bốn sát tinh này hoặc Không Kiếp thì định là hình khắc) và vế cuối “ngộ Hao phi lễ thành hôn” (gặp sao Hao thì thành hôn trái lễ nghi), đều được nêu rõ và không bỏ qua. Câu mở đầu tùy độ sáng (“Thái Dương miếu vượng trì thú cát, tảo thú khắc, nhân thê đắc quý”) và hai vế đồng cung khác trong mục Thái Dương (“dữ Thiên Lương đồng gia Tả Hữu chiêu hiền minh chi thê” ở J2:579 và “Thái Âm đồng nội trợ” ở J2:580) thuộc điều kiện khác nên được giữ tách riêng.',
    relationNoticeVi: 'Mục Cự Môn (J2:587) trong phần cung Phu Thê cũng có câu đối ứng cho cặp Cự Môn – Thái Dương (“Thái Dương đồng vô Tứ Sát gia hài lão”, tức cùng Thái Dương không có Tứ Sát thì vợ chồng sống hòa hợp đến già, và vế sau nêu thêm nếu gặp Dương Đà Hỏa Linh Không Kiếp thì định khắc hai vợ hoặc chủ chia lìa). Hai mục đồng thuận khi vắng sát tinh và cùng giữ cực tính nghiêm khắc khi gặp sát tinh, mỗi mục được trình bày riêng và không gộp hay cộng trừ với nhau.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phu Thê, mục Thái Dương J2:579-580, mục Cự Môn J2:587 và các mục phụ tinh J2:592-598).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:thai_duong:phu_mau:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Phụ Mẫu, mục sao Thái Dương ghi câu “Cự Môn đồng gia Tứ Sát Không Kiếp tảo khắc”. Theo nghĩa chữ, Thái Dương đồng cung với Cự Môn tại cung Phụ Mẫu mà có thêm Tứ Sát (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) hoặc Không Kiếp (Địa Không, Địa Kiếp) thì sách luận là sớm có hình khắc với cha mẹ.'
    ],
    conditionVi: 'Thái Dương và Cự Môn cùng đồng cung tại cung Phụ Mẫu (hai sao này chỉ đồng cung ở Dần hoặc Thân) và ngay tại cung Phụ Mẫu có ít nhất một sao trong Tứ Sát (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh) hoặc Không Kiếp (Địa Không, Địa Kiếp). Quy ước dự án áp dụng sự hiện diện tại chính cung cho cả Tứ Sát lẫn Địa Không – Địa Kiếp (sát tinh chỉ ở đối cung hay tam hợp nằm ngoài phạm vi này), đồng thời công bố phương án KONG-B xét thêm khả năng đọc “Không Vong” là Tuần Không / Triệt Lộ Không Vong.',
    exclusionVi: 'Bản đọc phân định rõ quy ước phụ tinh tách biệt với câu đồng cung J2:823: khi trong cung Phụ Mẫu có Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Thiên Khôi hoặc Thiên Việt (các cát tinh phụ có mục riêng ở J2:836-840 và J2:845 chủ về vô hình, song toàn hay vinh quý) thì bản đọc giữ trạng thái chưa hiển thị vì chưa có quy ước cộng trừ giữa các câu thuận nghịch (phương án thay thế trình bày song song các câu phụ tinh). Các mục riêng của Kình Dương, Đà La, Hỏa Tinh, Linh Tinh ở J2:841-844 đều mang lời luận hình khắc bất lợi khi đơn thủ hoặc hội sát (riêng mục Kình Dương J2:841 còn có vế “gia cát tinh chúng miễn hình” và mục Hỏa Tinh J2:843 còn có vế “gia cát tinh bình hòa”, trong đó tập “cát tinh” cũng tương ứng với nhóm cát tinh phụ đã nêu ở trên) và điều kiện chính của câu này đòi hỏi sự có mặt của sát tinh tại chính cung nên các mục ấy được nêu rõ chứ không đưa vào nhánh loại trừ.',
    cautionVi: 'Đây là lời luận bất lợi truyền thống của sách cổ về cha mẹ, được giữ nguyên cường độ để tra cứu trung thực, tuyệt đối không phải lời khẳng định hay dự đoán chắc chắn về cha mẹ hay hoàn cảnh gia đình ngoài đời thực.',
    detailVi: 'Câu “Cự Môn đồng gia Tứ Sát Không Kiếp tảo khắc” thuộc dòng J2:823 mục Thái Dương phần cung Phụ Mẫu. Phần mở đầu tùy độ sáng (“Thái Dương nhập miếu vô khắc, hãm địa khắc phụ, gia Dương Đà Hỏa Linh Không Kiếp khắc phụ mẫu tảo”) ở J2:822 và hai câu đồng cung khác ở J2:823 (“Thái Âm đồng khán vô, Dương Đà thấu phụ mẫu toàn trì hình”, giữ nguyên chỗ ngắt dấu phẩy trong bản chép cho cả vế Thái Âm và Dương Đà, cùng “Thiên Lương đồng vô hình”) được giữ tách riêng, không gộp hay làm nhẹ đi lời luận bất lợi của cặp Thái Dương – Cự Môn gặp sát tinh này.',
    relationNoticeVi: 'Mục Cự Môn (J2:830) trong phần cung Phụ Mẫu cũng có lời luận đồng thuận về chiều bất lợi khi cặp Thái Dương – Cự Môn gặp sát tinh (“Thái Dương đồng thiểu hòa... gia Dương Đà Hỏa Linh Không Kiếp phụ mẫu bất chu toàn”), mỗi mục giữ văn cảnh riêng và không cộng trừ. Riêng câu đồng cung Thái Dương – Thiên Lương ở J2:823 (“Thiên Lương đồng vô hình”) có mâu thuẫn đối chiếu với mục Thiên Lương ở J2:833 (“Thái Dương đồng khắc trì”), được tách biệt hoàn toàn với câu Cự Môn này. ' + PM_NOTICE,
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Phụ Mẫu, lời tổng luận J2:818, mục Thái Dương J2:822-823, mục Cự Môn J2:830, mục Thiên Lương J2:833 và các mục phụ tinh J2:836-845).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  },
  'P2:thai_duong:dien_trach:1': {
    paragraphs: [
      'Tử Vi Đẩu Số Toàn Thư, quyển 2, phần cung Điền Trạch, mục sao Thái Dương ghi câu “Cự Môn đồng tại Dần cung vượng thịnh”. Theo nghĩa chữ, Thái Dương đồng cung với Cự Môn tại cung Điền Trạch ở vị trí cung Dần thì sách luận là nhà cửa, điền sản thịnh vượng.'
    ],
    conditionVi: 'Thái Dương và Cự Môn cùng đồng cung tại cung Điền Trạch và cung Điền Trạch nằm đúng tại cung Dần (trong hai vị trí đồng cung Dần và Thân, câu này chỉ áp dụng riêng cho cung Dần; trường hợp ở cung Thân thuộc vế khác của J2:768 và không nằm trong điều kiện này).',
    exclusionVi: 'Bản đọc phân định rõ ba quy ước dự án tách biệt với câu đồng cung J2:768: thứ nhất, theo quy ước gắn vế sát tinh, sáu sát tinh Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp từ vế cuối mục Thái Dương (J2:768 “hãm địa phùng Dương Đà Hỏa Linh Không Kiếp toàn vô”) và mục Cự Môn (J2:776 “gia Dương Đà Hỏa Linh Không Kiếp điền trạch toàn vô”) được xếp làm điều kiện không hiển thị khi hiện diện ngay tại cung Điền Trạch (phương án thay thế cấp từng vế giữ các vế sát tinh độc lập với câu cung Dần); với chữ Không trong Không Kiếp, dự án dùng Địa Không – Địa Kiếp và công bố phương án KONG-B xét thêm khả năng đọc “Không Vong” là Tuần Không / Triệt Lộ Không Vong; thứ hai, khi sáu sát tinh chỉ ở cung đối diện, quy ước mở rộng đối cung giữ bản đọc ở trạng thái chưa hiển thị (phương án thay thế chỉ xét chính cung); thứ ba, khi có Văn Xương, Văn Khúc, Tả Phù hoặc Lộc Tồn tại cung Điền Trạch theo J2:780-783, quy ước phụ tinh giữ bản đọc ở trạng thái chưa hiển thị (phương án thay thế trình bày song song các câu phụ tinh; phần Điền Trạch J2:780-787 không có mục riêng cho Hữu Bật).',
    cautionVi: 'Đây là lời luận cát lợi truyền thống của sách cổ về điền sản khi hai sao ở cung Dần, không phải lời bảo đảm hay dự đoán chắc chắn về tài sản hay nhà cửa thực tế.',
    detailVi: 'Câu “Cự Môn đồng tại Dần cung vượng thịnh” nằm ở dòng J2:768 mục Thái Dương phần cung Điền Trạch, đi sau phần mở đầu tùy độ sáng (“Thái Dương nhập miếu đắc tổ nghiệp, sơ vượng vị bình”) cùng vế đồng cung Thái Âm (“Thái Âm đồng gia cát tinh điền đa”), và đứng trước vế cho cung Thân (“tại Thân cung thoái tổ, bất vi vô điền sản”, tức ở cung Thân tuy hao nghiệp tổ nhưng không đến mức không có điền sản) cũng như vế cuối tùy độ hãm (“hãm địa phùng Dương Đà Hỏa Linh Không Kiếp toàn vô”). Tất cả các vế ấy đều được công bố rõ ràng và giữ tách riêng khỏi điều kiện tại cung Dần này.',
    relationNoticeVi: 'Trên cùng cặp Thái Dương – Cự Môn tại cung Điền Trạch, mục Cự Môn (J2:776) không phân chi Dần – Thân mà ghi câu “Thái Dương đồng tiên vô hậu hữu” (trước không có, sau mới có điền sản). Đây là sự khác biệt diễn tiến giữa hai mục trong sách cổ (câu đồng cung tương ứng từ mục Cự Môn hiện chưa có bản đọc phát hành riêng trên ứng dụng); hai ghi nhận không được gộp hay cộng trừ với lời luận này.',
    attributionVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung Điền Trạch, mục Thái Dương J2:768, mục Cự Môn J2:776 và các mục phụ tinh J2:780-783).',
    sourceDisclosureVi: 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.'
  }
};

// Strict public prose hygiene check before writing cohorts.
const FORBIDDEN_PROSE = /(?:P2M3:|M3:|P2:|CSI|v3u-|ai-reviews|docs\/|reviewer|contentDigest|sourceRevision|predicate|conditionRef|SYN_PRIVATE_NAME|\p{Script=Han}|quyền sử dụng|bản quyền|quyền tác giả|giấy phép|\b(?:rights?|copyright|licen[cs]e)\b)/iu;
for (const [uid, ed] of Object.entries(EDITORIALS)) {
  for (const field of FIELDS) {
    const vals = Array.isArray(ed[field]) ? ed[field] : [ed[field]];
    for (const v of vals) {
      const m = v.match(FORBIDDEN_PROSE);
      if (m) throw new Error(`PROSE_HYGIENE_FAILED ${uid}.${field}: matched ${JSON.stringify(m[0])}`);
    }
  }
}

function writeCohort(cohortId, pkt, units, j2Lines) {
  const used = contractsOf(units.flatMap(u => u.blockers));
  const sources = [
    ...j2Lines.map(n => span(n)),
    file('P2-PACKET', pkt, 'NOD wave 7.2 authored unit packet'),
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

writeCohort('phu-the-td-w72-nod-cohort', pPhuTheTd, phuTheTdUnits, [579, 580, 587, ...range(592, 598)]);
writeCohort('phu-mau-td-w72-nod-cohort', pPhuMauTd, phuMauTdUnits, [818, 822, 823, 830, 833, ...range(836, 845)]);
writeCohort('dien-trach-td-w72-nod-cohort', pDienTrachTd, dienTrachTdUnits, [768, 776, ...range(780, 787)]);

console.log('Generated 3 clean Wave 7.2 NOD packets and 3 cohorts (prose hygiene check PASSED).');
