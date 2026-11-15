// P3 formation catalog V2. Data only (no meaning, polarity, grade, score or prose); every result keeps interpretationAllowed false.
//
// (a) Conflict variants: the nine research entries whose cross-review ended in CONFLICT (combo_05, 07, 11, 12, 26, 34, 38, 48,
//     55) get one definition per documented reviewer reading (REVIEW_A grok-4.7-high, REVIEW_B gpt-5.6-terra-medium). Each is
//     variant_of its research entry, carries its attribution, and holds conflictHold.decided:false, so evaluate.js reports it
//     UNRESOLVED (VARIANT_CONFLICT_OPEN) whatever its geometry says, disclosing the held structural status. Evidence is CONFLICT.
// (b) Capture-bound entries: PASSAGE_NOT_LOCATED research entries for which a repository research capture
//     (knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json, Tân Biên T1 witness) states the configuration. The excerpt digest is
//     pinned; evidence is INCOMPLETE because no accepted review exists, so no positive status is possible.
import { EDITION, branch, zone, and, or, conv, markerQualifier } from './definitions.js';

const deepFreeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(deepFreeze); Object.freeze(x); } return x; };
const PASSAGE = slug => `docs/knowledge/passages/${slug}/span.txt`;
const DECISION = slug => `docs/knowledge/decisions/${slug}.json`;
const REVIEW = (slug, k) => `docs/knowledge/reviews/${slug}/review-${k}.json`;
const Q195 = '19.5 Phụ luận "chiết giảm" (qualifier effect needs D-2; not in the exemption list 19.2.9 - 19.2.16 - 19.2.22)';
const KQL_NON_GATING = { disposition: 'NON_GATING', ref: 'unencodedClauses GRADE', justification: '19.5 "rất cần gặp Khoa, Quyền, Lộc" is a degree-of-completeness clause (toàn mỹ), disclosed as an unencoded GRADE clause' };
const KQL_CLAUSE = { text: 'Phú cục và Qúy cục rất cần gặp Khoa, Quyền, Lộc hội hợp', classification: 'GRADE', gating: false };
const sob = (starIds, branches) => ({ op: 'star_on_branch', starIds, branches });
const bright = (target, starId, grade = 'sáng sủa') => ({ op: 'brightness', target, starId, grade });
const hoa = (starId, target, at) => (at ? { op: 'tu_hoa', starIds: [starId], target, at } : { op: 'tu_hoa', starIds: [starId], target });
const unresolved = (reasonCode, evidenceRef) => ({ op: 'unresolved', reasonCode, evidenceRef });
const undef = (label, evidenceRef) => ({ op: 'undefined_set', label, evidenceRef });
const menhOrQuan = build => or(build('menh'), build('quan_loc'));
const MODELS = { REVIEW_A: 'grok-4.7-high', REVIEW_B: 'gpt-5.6-terra-medium' };

/** Every reviewer condition id is accounted for: avoid_* -> Q-19.5 (when the definition carries it), strengthened -> GRADE. */
function conditionTable(ids, { q195 = true, overrides = {} } = {}) {
    return Object.fromEntries(ids.map(id => [id, overrides[id]
        ?? (id.startsWith('avoid_') && q195 ? { disposition: 'QUALIFIER', ref: 'Q-19.5' }
            : id === 'strengthened_by_khoa_quyen_loc' ? KQL_NON_GATING
                : { disposition: 'ENCODED', ref: `reviewer condition id ${id}` })]));
}

/**
 * One conflict variant. spec: { combo, slug, locator, digest, literal, name, reviewer, verdict, conditions, condition,
 * anchors, q195, overrides, limitations, unencoded }.
 */
function variant(spec) {
    const k = spec.reviewer === 'REVIEW_A' ? 'a' : 'b';
    return {
        definitionId: `FD-V${spec.combo.slice(6)}${k.toUpperCase()}`, formationId: spec.combo, name: spec.name, usage: 'source_bound',
        variantOf: spec.combo,
        conflictHold: { conflictId: `CONFLICT:${spec.combo}`, decided: false, decisionRef: DECISION(spec.slug) },
        attribution: { reviewer: spec.reviewer, model: MODELS[spec.reviewer], reviewRef: REVIEW(spec.slug, k), verdict: spec.verdict },
        source: { researchId: spec.combo, ...EDITION, locator: spec.locator, spanFile: PASSAGE(spec.slug), decisionFile: DECISION(spec.slug), passageDigest: spec.digest, literal: spec.literal },
        formulaRef: null,
        readings: [{ readingId: 'R', origin: spec.reviewer, evidenceRef: `${REVIEW(spec.slug, k)} conditions`, condition: spec.condition, exclusion: null }],
        decisionConditions: conditionTable(spec.conditions, { q195: spec.q195 !== false, overrides: spec.overrides }),
        limitations: [
            `Research decision CONFLICT (${DECISION(spec.slug)}): this is ${spec.reviewer}'s reading only; the other reviewer's reading is a sibling variant. No winner is chosen and the result stays UNRESOLVED until the conflict is decided.`,
            ...(spec.limitations ?? [])
        ],
        readingRelation: null, qualifiers: spec.q195 === false ? [] : [markerQualifier(Q195)], grades: [], anchors: spec.anchors ?? ['menh', 'quan_loc'],
        unencodedClauses: spec.unencoded ?? (spec.q195 === false ? [] : [KQL_CLAUSE])
    };
}
const pair = (common, a, b) => [variant({ ...common, ...a, reviewer: 'REVIEW_A' }), variant({ ...common, ...b, reviewer: 'REVIEW_B' })];

const Q_IDS = ['avoid_tuan_triet', 'avoid_sat', 'avoid_bai', 'strengthened_by_khoa_quyen_loc'];
const tinhMinh = P => or(and(branch(P, ['Sửu']), sob(['thai_duong'], ['Tý']), sob(['thai_am'], ['Hợi'])), and(branch(P, ['Mùi']), sob(['thai_duong'], ['Mão']), sob(['thai_am'], ['Hợi'])));
const trieuDau = P => and(branch(P, ['Dần', 'Thân']), zone(P, ['that_sat']), zone(P, ['tu_vi', 'thien_phu'], 'opposite'));
const tuPhu = (P, extra) => and(...(extra ? [extra] : []), or(
    and(zone(P, ['tu_vi']), bright(P, 'tu_vi'), zone(P, ['thien_phu'], conv('CONV-CHIEU-ZONE'))),
    and(zone(P, ['thien_phu']), bright(P, 'thien_phu'), zone(P, ['tu_vi'], conv('CONV-CHIEU-ZONE')))));
const dongLamA = P => or(and(branch(P, ['Sửu']), sob(['thai_duong'], ['Tý']), sob(['thai_am'], ['Hợi'])), and(branch(P, ['Mùi']), sob(['thai_duong', 'thai_am'], ['Sửu'])));
const dongLamB = P => and(branch(P, ['Sửu', 'Mùi']), zone(P, ['thai_duong', 'thai_am'], 'opposite'));
const hinhTu = P => and(unresolved('AN_IDENTITY_UNRESOLVED', '19.2.18 "Ấn" is not mapped to a star (Thiên Tướng or Quốc Ấn); review-a uncertainty 1'), { op: 'flank_split', target: P, starIds: ['kinh_duong', 'liem_trinh'] });

export const FORMATION_CONFLICT_VARIANTS_V1 = deepFreeze([
    ...pair({ combo: 'combo_05', slug: 'nhat-nguyet-tinh-minh', name: 'Nhật Nguyệt Tịnh Minh', locator: '19.2.15+19.5', digest: '9a25d0c9264bdb03790256f8117f78975c9d56ca48e83a084b285ca049b0a519',
        literal: ['an tại Sửu có Nhật tọa thủ tại Tý và Nguyệt tọa thủ tại Hợi hợp chiếu'], condition: menhOrQuan(tinhMinh) },
    { verdict: 'CONFLICT', conditions: ['palace_menh_or_quan_loc', 'branch_suu', 'branch_mui', 'branch_ty', 'branch_hoi', 'branch_mao', 'avoid_tuan', ...Q_IDS, 'star_nguyet_toa_thu', 'star_nhat_toa_thu'],
        limitations: ['REVIEW_A lists avoid_tuan beside avoid_tuan_triet; both map to the same Q-19.5 tree, so the two variants share one predicate and differ in attribution and condition list only.'] },
    { verdict: 'CONFLICT', conditions: ['palace_menh_or_quan_loc', 'branch_suu', 'branch_mui', 'branch_ty', 'branch_hoi', 'branch_mao', ...Q_IDS, 'star_nguyet_toa_thu', 'star_nhat_toa_thu'] }),
    ...pair({ combo: 'combo_07', slug: 'cu-nhat-dong-cung', name: 'Cự Nhật Đồng Cung', locator: 'phu-giai/88', digest: '92f5e2400be292d5b760020719797ed802624e53327982e3f30d3d284958b550',
        literal: ['Cung Mệnh có Cự, Nhật tọa thủ đồng cung'], condition: zone('menh', ['cu_mon', 'thai_duong']), anchors: ['menh'], q195: false,
        unencoded: [{ text: 'outcome clause (favourable: vinh hiển ba đời) not encoded', classification: 'OUTCOME', gating: false }],
        limitations: ['Both reviewers list the same conditions; they disagree only on the comparison with the runtime rule (PARTIAL vs MATCH). The predicate is identical in both variants.'] },
    { verdict: 'PARTIAL', conditions: ['palace_menh', 'star_nhat_toa_thu', 'star_cu_nhat_same_palace'] },
    { verdict: 'MATCH', conditions: ['palace_menh', 'star_nhat_toa_thu', 'star_cu_nhat_same_palace'] }),
    ...pair({ combo: 'combo_11', slug: 'that-sat-trieu-dau', name: 'Thất Sát Triều Đẩu', locator: '19.2.8+19.5', digest: 'd12a6735c86037ff271cea98193769dbd9f405f398e459b281e126c8ef0f84ee',
        literal: ['an tại Dần, Thân có Sát tọa thủ và có Tử, Phủ (đồng cung) xung chiếu'], condition: menhOrQuan(trieuDau),
        conditions: ['palace_menh_or_quan_loc', 'branch_dan_than', ...Q_IDS, 'star_sat_toa_thu', 'star_tu_phu_opposite'],
        limitations: ['Both reviewers list the same conditions; they disagree on the runtime comparison (CONFLICT vs PARTIAL). The predicate is identical in both variants.'] },
    { verdict: 'CONFLICT' }, { verdict: 'PARTIAL' }),
    ...pair({ combo: 'combo_12', slug: 'tham-vu-dong-hanh', name: 'Tham Vũ Đồng Hành', locator: 'phu-giai/83', digest: 'd984566cbce8d7ed26acc141c078fc30557f1dc54b0aaa6ccd938fe1e1192786',
        literal: ['Cung Mệnh an tại Sửu, Mùi có Tham Vũ tọa thủ đồng cung'], anchors: ['menh'], q195: false,
        unencoded: [{ text: 'outcome clause (favourable, late life: uy quyền) not encoded', classification: 'OUTCOME', gating: false }] },
    { verdict: 'MATCH', conditions: ['palace_menh', 'branch_suu_mui', 'star_tham_vu_same_palace'],
        condition: and(branch('menh', ['Sửu', 'Mùi']), zone('menh', ['tham_lang', 'vu_khuc'])) },
    { verdict: 'MATCH', conditions: ['palace_menh', 'branch_suu_mui', 'branch_suu', 'star_tham_vu_same_palace'],
        condition: and(branch('menh', ['Sửu', 'Mùi']), branch('menh', ['Sửu']), zone('menh', ['tham_lang', 'vu_khuc'])),
        limitations: ['REVIEW_B lists branch_suu beside branch_suu_mui. Read conjunctively, as encoded, its reading admits Sửu only; the span names Sửu and Mùi.'] }),
    ...pair({ combo: 'combo_26', slug: 'ma-lac-khong-vong', name: 'Mã Lạc Không Vong', locator: '19.3.8+19.5', digest: 'f137f8ad547c20bed29634097b9520b3e880cb72a49b03e03671dd7bfcd48652',
        literal: ['Mã thủ Mệnh gặp Tuần, Triệt án ngữ'], anchors: ['menh'], q195: false,
        unencoded: [{ text: '19.5 (bần tiện cục): Tuần, Triệt án ngữ đỡ xấu; gặp nhiều sao sáng sủa thì trở lại tốt', classification: 'GRADE', gating: false }],
        limitations: ['The 19.5 Phụ luận for bần tiện cục is a mitigation, not a DIMINISHES qualifier; it is disclosed as an unencoded GRADE clause. It is in tension with the defining condition, which itself requires Tuần/Triệt.',
            'The Tuần/Triệt marker leaf stays BLOCKED_OPERAND:marker (no scope contract).'] },
    { verdict: 'CONFLICT', conditions: ['star_ma', 'star_ma_host'],
        condition: and(zone('menh', ['thien_ma']), { op: 'marker', markers: ['tuan', 'triet'], scope: 'target', target: 'menh' }),
        overrides: { star_ma: { disposition: 'ENCODED', ref: 'stars_in_zone thien_ma target' } },
        limitations: ['REVIEW_A lists no Tuần/Triệt condition id but states in its uncertainties that the pattern requires Tuần, Triệt án ngữ; encoded from that statement.'] },
    { verdict: 'PARTIAL', conditions: ['avoid_tuan_triet', 'bright', 'star_ma', 'star_ma_host'],
        condition: and(zone('menh', ['thien_ma']), { op: 'marker', markers: ['tuan', 'triet'], scope: 'target', target: 'menh' },
            undef('bright (REVIEW_B)', 'REVIEW_B lists bright as a defining condition; 19.5 states brightness only as a recovery clause')),
        overrides: { avoid_tuan_triet: { disposition: 'ENCODED', ref: 'marker tuan/triet on menh (REVIEW_B id; the span requires meeting them)' } } }),
    ...pair({ combo: 'combo_34', slug: 'tu-phu-trieu-vien', name: 'Tử Phủ Triều Viên', locator: '19.2.2+19.5', digest: '9045f8516a9d0b1e5ead4aaeb4ea527c28aebddd68f2a760243e43499d34f6c2',
        literal: ['có Tử sáng sủa tốt đẹp tọa thủ và có Phủ chiếu'],
        limitations: ['Both reviewers note that their condition ids cannot represent the reciprocal disjunct (Phủ tọa thủ, Tử chiếu); it is encoded from the span in both variants.',
            'Bare "chiếu" uses CONV-CHIEU-ZONE (UNAPPROVED); brightness stays blocked for formations.'] },
    { verdict: 'PARTIAL', conditions: ['palace_menh_or_quan_loc', 'avoid_tuan_triet', 'avoid_sat', 'avoid_bai', 'strengthened_by_khoa_quyen_loc', 'star_tu_bright_host', 'star_phu_opposite', 'star_phu_bright_host'],
        condition: menhOrQuan(P => tuPhu(P)) },
    { verdict: 'CONFLICT', conditions: ['palace_menh_or_quan_loc', 'avoid_tuan_triet', 'avoid_sat', 'avoid_bai', 'strengthened_by_khoa_quyen_loc', 'bright', 'star_tu_bright_host', 'star_phu_opposite', 'star_phu_bright_host'],
        condition: menhOrQuan(P => tuPhu(P, undef('bright (REVIEW_B, palace level)', 'REVIEW_B lists bright separately from the star brightness ids'))) }),
    ...pair({ combo: 'combo_38', slug: 'nhat-nguyet-dong-lam', name: 'Nhật Nguyệt Đồng Lâm', locator: '19.2.14+19.5', digest: '772523f5fecb776b9c291b82447b1099ddbec216755396c9a054898a433010c4',
        literal: ['an tại Mùi có Nhật, Nguyệt tọa thủ đồng cung tại Sửu xung chiếu'] },
    { verdict: 'CONFLICT', conditions: ['palace_menh_or_quan_loc', 'branch_suu', 'branch_mui', 'branch_ty', 'branch_hoi', ...Q_IDS, 'star_nguyet_toa_thu', 'star_nhat_toa_thu', 'star_nhat_nguyet'],
        condition: menhOrQuan(dongLamA) },
    { verdict: 'CONFLICT', conditions: ['palace_menh_or_quan_loc', 'branch_suu', 'branch_mui', ...Q_IDS, 'star_nguyet_toa_thu', 'star_nhat_toa_thu'],
        condition: menhOrQuan(dongLamB),
        limitations: ['REVIEW_B lists no Tý/Hợi seat ids. Its reading is encoded literally from its ids: Mệnh or Quan Lộc at Sửu or Mùi with Nhật and Nguyệt in the opposite palace. This is narrower than the span for the Sửu disjunct.'] }),
    ...pair({ combo: 'combo_48', slug: 'hinh-tu-giap-an', name: 'Hình Tù Giáp Ấn', locator: '19.2.18+19.5', digest: 'bce5f042964ab0ae3a2afde54e334c6b09eb5207a85bf0225ca064f3f92bcb98',
        literal: ['có Ấn tọa thủ, có Hình, Liêm giáp cung'], condition: menhOrQuan(hinhTu),
        limitations: ['The span names Hình as Kình Dương and Tù as Liêm Trinh; the flank uses kinh_duong and liem_trinh. Which star "Ấn" is stays unresolved (Thiên Tướng or Quốc Ấn).'] },
    { verdict: 'CONFLICT', conditions: ['palace_menh_or_quan_loc', 'avoid_tuan', ...Q_IDS, 'star_an_host', 'star_hinh_liem_flank'] },
    { verdict: 'CONFLICT', conditions: ['palace_menh_or_quan_loc', ...Q_IDS, 'star_an_host', 'star_hinh_liem_flank'] }),
    ...pair({ combo: 'combo_55', slug: 'nhat-le-trung-thien', name: 'Nhật Lệ Trung Thiên', locator: 'phu-giai/70', digest: '54375e708b99f295a6700aca5548bff97fe8a558e4a0a04626353761e36cc265',
        literal: ['Cung Mệnh an tại Ngọ, có Nhật tọa thủ'], anchors: ['menh'], q195: false,
        unencoded: [{ text: 'outcome clauses by birth-year stem (Canh, Tân, Đinh, Kỷ: chuyên quyền, phú quý; other stems: giàu sang) not encoded', classification: 'OUTCOME', gating: false }] },
    { verdict: 'MATCH', conditions: ['palace_menh', 'branch_ngo', 'star_nhat_toa_thu'], condition: and(branch('menh', ['Ngọ']), zone('menh', ['thai_duong'])) },
    { verdict: 'PARTIAL', conditions: ['palace_menh', 'branch_ngo', 'bright', 'star_nhat_toa_thu'],
        condition: and(branch('menh', ['Ngọ']), zone('menh', ['thai_duong']), bright('menh', 'thai_duong', 'rất sáng sủa')),
        limitations: ['REVIEW_B reads "nên rất sáng sủa tốt đẹp" as a gating brightness condition; REVIEW_A reads it as a consequence of the seat.'] })
]);

// ---- (b) capture-bound entries ----
const DELTA = 'docs/knowledge/research/knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json';
function capture({ id, combo, name, index, locator, digest, condition, exclusion = null, anchors = ['menh'], limitations = [], unencoded = [] }) {
    return {
        definitionId: id, formationId: combo, name, usage: 'capture_bound', source: null, researchRef: combo,
        sourceCapture: { file: DELTA, combinationId: combo, passageIndex: index, witness: 'T1', locator, excerptDigest: digest },
        formulaRef: null,
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: `${locator} (research capture, ${DELTA} ${combo}.governingPassages[${index}])`, condition, exclusion }],
        limitations: ['The capture is a short AI research transcription of the T1 line, not a reviewed span: evidence stays INCOMPLETE and no positive status is possible.', ...limitations],
        readingRelation: null, qualifiers: [], grades: [], anchors, unencodedClauses: unencoded
    };
}
const STEM = (stems, ref) => unresolved('BLOCKED_OPERAND:birth_stem', `${ref}: birth-year stems ${stems}; formation V3 has no birth-stem leaf`);

export const FORMATION_CAPTURES_V1 = deepFreeze([
    capture({ id: 'FD-C08', combo: 'combo_08', name: 'Dương Lương Xương Lộc', index: 4, locator: 'T1 p.94', digest: '09142814c023401f2fc560a280f6dc6dd4f46b57f9a02f6e6b848424f348ef01',
        condition: and(branch('menh', ['Tý']), zone('menh', ['thien_luong']), zone('menh', ['thai_duong'], 'opposite'), zone('menh', ['van_xuong'], conv('CONV-HOI-HOP-ZONE')),
            unresolved('LOC_IDENTITY_UNRESOLVED', 'T1 p.94 "Xương Lộc hội hợp": Lộc Tồn or Hóa Lộc not stated')),
        limitations: ['The research reading also gives a Ngọ alternative (Nhật seated, Lương opposite) that is not in the captured excerpt; only the captured Tý line is encoded.'] }),
    capture({ id: 'FD-C20', combo: 'combo_20', name: 'Hùng Tú Triều Viên', index: 3, locator: 'T1 p.61', digest: 'cf089fdef3f361dce1e8308e763c3ecb71f444d7825f3791c60b48e9df98131f',
        condition: and(branch('menh', ['Thân', 'Mùi']), zone('menh', ['liem_trinh'])),
        exclusion: undef('Sát tinh', 'T1 p.61 "không bị Sát tinh xâm phạm": set and zone not defined') }),
    capture({ id: 'FD-C24', combo: 'combo_24', name: 'Kình Đà Hiệp Kỵ', index: 1, locator: 'T1 p.112', digest: '4bc8f09d964aa08381705a6af4ab646a8b93f4c08639a2529dd207b669c87111',
        condition: and(hoa('hoa_ky', 'menh', 'target'), { op: 'flank_split', target: 'menh', starIds: ['kinh_duong', 'da_la'] }),
        limitations: ['Hóa Kỵ is a blocked Tứ Hóa operand. Kình Dương and Đà La always flank Lộc Tồn, so the flank means Lộc Tồn sits in Mệnh.'] }),
    capture({ id: 'FD-C29', combo: 'combo_29', name: 'Phong Lưu Thái Trượng', index: 3, locator: 'T1 p.84', digest: '31a6f4709bca25bd9751ab4c26131042a4f195ac3de60fe5bf073729170b68ab',
        condition: and(branch('menh', ['Dần']), zone('menh', ['tham_lang', 'da_la'])) }),
    capture({ id: 'FD-C39', combo: 'combo_39', name: 'Thọ Tinh Nhập Miếu', index: 5, locator: 'T1 p.94', digest: '82930e92d01bf4fe64b01f14de6f4c226cd40121451e83b50b85d0fca7470230',
        condition: and(branch('menh', ['Ngọ']), zone('menh', ['thien_luong']), STEM('Đinh, Kỷ, Qúy', 'T1 p.94')),
        limitations: ['The capture elides text between the seat and the stem list; whether the stems gate the pattern or grade it is not visible, so the stem leaf gates (unresolved).'] }),
    capture({ id: 'FD-C40', combo: 'combo_40', name: 'Anh Tinh Nhập Miếu', index: 4, locator: 'T1 p.100', digest: 'b26032e673e156fe7930f67ccbe7f89c695fabe9432ab5915525482e56b995a1',
        condition: and(branch('menh', ['Tý', 'Ngọ']), zone('menh', ['pha_quan'])),
        limitations: ['Per the research note the line is followed directly by an adverse verse for Phá Quân at Khảm/Ly (cô thân); both polarities must be shown together if ever interpreted.'],
        unencoded: [{ text: 'outcome clause (favourable: phú quý) and the adjacent adverse verse (cô thân) not encoded', classification: 'OUTCOME', gating: false }] }),
    capture({ id: 'FD-C43', combo: 'combo_43', name: 'Giáp Đệ Đăng Khoa', index: 1, locator: 'T1 p.120 Phú giải', digest: 'f61e7324477edcfd51a2dc0da0b97c125e45c4bd865106431a91cfb904b58735',
        condition: and(hoa('hoa_khoa', 'menh', 'target'), hoa('hoa_quyen', 'menh')),
        limitations: ['"Quyền triều" names no zone; Hóa Khoa and Hóa Quyền are blocked Tứ Hóa operands.'] }),
    capture({ id: 'FD-C49', combo: 'combo_49', name: 'Cự Phùng Tứ Sát', index: 2, locator: 'T1 p.89 Phú giải', digest: '4b950e8ea48da42cc0476516f920f1777c636dc49df8446a51e971105d92ee29',
        condition: and(zone('menh', ['cu_mon']), undef('Tứ Sát', 'T1 p.89 verse names Tứ Sát without enumerating it or its zone'), undef('hãm (of Cự Môn or of Tứ Sát)', 'T1 p.89 "hãm" has no stated subject')) }),
    capture({ id: 'FD-C60A', combo: 'combo_60', name: 'Cơ Cự Đồng Lâm', index: 3, locator: 'T1 p.89 Phú giải', digest: 'fd3c5512b70753facb2d4d2c0906293f110112b717be205b160d2ccdfb47948f',
        condition: and(branch('menh', ['Dậu']), zone('menh', ['cu_mon', 'thien_co'])),
        limitations: ['One of two T1 lines for this name (see FD-C60B); the lines differ in branches and polarity and are kept as separate definitions.'],
        unencoded: [{ text: 'outcome clause (adverse: tài quan không bền, dù có Hóa tốt) not encoded', classification: 'OUTCOME', gating: false }] }),
    capture({ id: 'FD-C60B', combo: 'combo_60', name: 'Cơ Cự Đồng Lâm', index: 4, locator: 'T1 p.88 Phú giải', digest: 'a5fc74051f282334aeb970ffa212bcb6ccee81da629703e9c860cb5e180bf367',
        condition: and(branch('menh', ['Mão', 'Dậu']), zone('menh', ['cu_mon', 'thien_co']), STEM('Ất, Tân, Kỷ (transcribed "Kỵ"), Bính', 'T1 p.88')),
        unencoded: [{ text: 'outcome clause (favourable: chí công khanh) not encoded', classification: 'OUTCOME', gating: false }] }),
    capture({ id: 'FD-C61', combo: 'combo_61', name: 'Thủy Trừng Quế Ngạc', index: 2, locator: 'T1 p.80 Phú giải', digest: '168d0542abb926ed941ad727e07816c3439214b2f016b48c3d7b10911a1672b8',
        condition: and(branch('menh', ['Tý']), zone('menh', ['thai_am']), STEM('Bính, Đinh', 'T1 p.80')),
        limitations: ['ANCHOR_NOT_SOURCE_STATED: the verse names no palace; the Mệnh anchor is an encoding scope.'] }),
    capture({ id: 'FD-C63', combo: 'combo_63', name: 'Mệnh VCD Đắc Tam Không', index: 0, locator: 'T1 p.119 Phú giải', digest: '594ae086e1350a1db1abe8766aa25e40df2052860ca1c0823a1d3c3ad9bbbbe4',
        condition: and({ op: 'no_major', target: 'menh' }, undef('Tam Không', 'T1 p.119 names Tam Không without enumerating it in the captured line')),
        unencoded: [{ text: '"hựu Song Lộc" modifier (research reading: wealth that does not last) not encoded', classification: 'GRADE', gating: false }] })
]);

export const FORMATION_DEFINITIONS_CATALOG_V2 = Object.freeze([...FORMATION_CONFLICT_VARIANTS_V1, ...FORMATION_CAPTURES_V1]);
