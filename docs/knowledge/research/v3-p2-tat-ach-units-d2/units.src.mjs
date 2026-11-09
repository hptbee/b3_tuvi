// Tật Ách (疾厄宮) decision-gated cell (d2): the Cự Môn solo entry opening J2:674, gated on MDC-D3/1#L-10 (Tứ Hóa operands, D3-B
// modified; docs/knowledge/research/chinhtinh-decisions-2/RECOMMENDED_DECISIONS.md §D3). AI domain research by Claude (claude-opus-5-5),
// re-checked by hand against the exact characters of J2:663-686; not a human, expert or owner decision; not a release; never a medical
// prediction. New, immutable packet; the frozen batch-1 packet ../v3-p2-tat-ach-units is reused for its arms, never edited.
//
// J2:674 巨門少年膿血之厄，太陽同有頭瘋疽，天同同下部主有瘋癥，加羊火酒免之疾，加忌有耳目之憂.
//  - Opening 巨門少年膿血之厄 (UNFAVOURABLE): in youth, troubles of pus and blood. Kept whole.
//  - Pair limbs 太陽同 (頭瘋疽) and 天同同 (下部主有瘋癥) govern those pairs (SCOPE-1 REPLACE); Thiên Cơ (the Cơ-Cự pair at Mão / Dậu) is not
//    listed, so that pair is UNRESOLVED (SCOPE-1, D-8a).
//  - Tail 加羊火酒免之疾 (Kình Dương / Hỏa Tinh: a further adverse reading; 酒免 kept verbatim) intensifies; it is not an exclusion. Kình Dương
//    and Hỏa Tinh are already UNRESOLVED through the OPEN CO-1 arm (the batch-1 armOpen, unchanged), so the reading is withheld, never the
//    milder opening served in its place.
//  - Tail 加忌有耳目之憂 (with 忌: worries of ears and eyes) closes the entry. Under D3 (bare 忌 = 化忌, natal Hóa only, agreement table only)
//    the operand is: some star in Tật Ách carries natal Hóa Kỵ, evaluated per carrier with the tu_hoa leaf (TU_HOA_ALL_TABLES_AGREE, or
//    UNRESOLVED on a disputed stem: 庚 Kỵ). The tail adds an adverse reading the unit does not encode, so the arm is and(Kỵ, UNRESOLVED):
//    a chart with Hóa Kỵ in Tật Ách is withheld, never served as the plain opening (the eye/ear reading is not weakened or dropped). The
//    Đà La reading of bare 忌 is a minority alternative (recorded; Đà La is UNRESOLVED through the CO-1 arm in either reading).
//  - Disputed stems (庚 Kỵ: Thiên Đồng / Thiên Tướng by table) never decide this solo unit: both are main stars and cannot sit with a solo
//    Cự Môn; the leaf still abstains (UNRESOLVED) if they did. The stem table is external to Juan 2 and is disclosed as such.
// J2:664 (section method) is a reading order under R-P2-3, not encoded. CO-1 lines J2:678-685: see ../v3-p2-tat-ach-units/units.src.mjs.
import { m, clean, trees, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'tat_ach';
const { sp, or, and, unresolved } = trees(PALACE);
export const SUPPORT = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
const W = ['CO-1'], S1 = ['SCOPE-1'], TH = ['SCH.TU_HOA'];
export const BLOCKERS = ['MDC-D3/1#L-10'];
// Every natal Hóa Kỵ carrier of any registered table (backend/src/data/tuHoaMap.json + profiles/tu-hoa-school-tables.v1.json):
// Giáp thai_duong, Ất thai_am, Bính liem_trinh, Đinh cu_mon, Mậu thien_co, Kỷ van_khuc, Canh thien_dong | thien_tuong (disputed),
// Tân van_xuong, Nhâm vu_khuc, Quý tham_lang. Listing a carrier never chooses a table: the leaf holds only where every table agrees.
export const JI_CARRIERS = ['cu_mon', 'liem_trinh', 'tham_lang', 'thai_am', 'thai_duong', 'thien_co', 'thien_dong', 'thien_tuong', 'van_khuc', 'van_xuong', 'vu_khuc'];
const ky = s => m({ op: 'tu_hoa', target: PALACE, star: s, hoa: 'hoa_ky' }, 'SCHOOL_RULE', [], TH);

const armOpen = () => and([or([...SAT6, ...SUPPORT].map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.READING_OPEN'], W)], 'PROJECT_CONVENTION', ['CO-1'], W);
const kyOr = or([or(JI_CARRIERS.slice(0, 6).map(ky), 'SCHOOL_RULE', [], TH), or(JI_CARRIERS.slice(6).map(ky), 'SCHOOL_RULE', [], TH)], 'SCHOOL_RULE', TH, TH);
const jiArm = and([kyOr, unresolved(['RU.READING_OPEN'], TH)], 'SOURCE_STATED', [], TH);

const HOST = 'cu_mon', COHOSTS = ['thai_duong', 'thien_co', 'thien_dong'], LISTED = ['thai_duong', 'thien_dong'];
const OPEN = COHOSTS.filter(s => !LISTED.includes(s));
const gate = m({ op: 'host_stars', target: PALACE, stars: [HOST], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
const condition = or([gate, ...OPEN.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [HOST, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
const exclusion = or([armOpen(), jiArm], 'SOURCE_STATED', []);
const ex = clean(exclusion);
const ARM_LINES = [678, 679, 680, 681, 682, 683, 684, 685];

export const UNITS = [{
    id: 'P2:cu_mon:tat_ach:1', host: HOST, cohost: null, palace: PALACE, line: 674, clause: '巨門少年膿血之厄',
    gloss: 'Cự Môn (alone) in Tật Ách: in youth, troubles of pus and blood.', valence: 'UNFAVOURABLE', domains: ['HEALTH'], kind: 'SOLO_OPENING',
    condition, exclusion,
    alternatives: [
        { convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: HOST } },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[0]', exclusion: ex.items[1] },
        { convention: 'SCH.TU_HOA', alternative: 'BARE_JI_AS_DA_LA (minority reading of bare 忌, disclosed; D3 adopts 化忌)', path: '$.items[1].items[0]',
            exclusion: { op: 'or', items: [ex.items[0], { op: 'and', items: [{ op: 'star_present', target: PALACE, starId: 'da_la' }, { op: 'unresolved', operand: 'formation' }] }] } },
    ],
    arms: [
        { path: '$.items[0]', lines: [674, ...ARM_LINES], rule: 'Own tail 加羊火酒免之疾 (J2:674) intensifies and is not an exclusion; CO-1 lines J2:678-685 live: any of the six malefics (grade-keyed J2:679 陷宮, zone-keyed 見 J2:680-682, intensifying J2:678/683/684) or of Văn Xương / Văn Khúc / Tả Phù / Hữu Bật / Lộc Tồn (災少 / 平和 / 逢災有救 run against the reading; J2:682 加吉星災少) in Tật Ách is UNRESOLVED.' },
        { path: '$.items[1]', lines: [674], rule: 'Own end tail 加忌有耳目之憂 (J2:674): bare 忌 = natal 化忌 (MDC-D3/1#L-10, D3-B modified). A star in Tật Ách carrying natal Hóa Kỵ (agreement table only; disputed 庚 Kỵ UNRESOLVED) adds the ear/eye reading the unit does not encode: UNRESOLVED, withheld, never served as the plain opening.' },
    ],
    tailStars: [], branches: [1, 5, 6, 7, 11, 12],
    notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', 'SOLO-DEF (獨守, J2:678/680/681: not adopted)', 'RU.UNDEFINED_SET (吉星 / 諸吉星, J2:678/679/680/682/684: not defined)', 'SCH.BRIGHTNESS (J2:679 陷宮: D-1 not adopted)', 'RU.READING_OPEN (見, J2:680-682: zone not encoded)', 'SCH.TU_HOA (化忌, J2:674: MDC-D3/1#L-10 pending; disputed 庚 Kỵ stays UNRESOLVED)'],
    notes: 'Opening of the Cự Môn entry (J2:674), kept whole. The pair limbs 太陽同有頭瘋疽 and 天同同下部主有瘋癥 govern those pairs (SCOPE-1 REPLACE) and are not merged into this reading; no variant for thien_co: that pair is UNRESOLVED. The tail 加羊火酒免之疾 (Kình Dương / Hỏa Tinh) intensifies: those charts are withheld through the CO-1 arm. The end tail 加忌有耳目之憂 is read under MDC-D3/1#L-10 as natal Hóa Kỵ on any star in Tật Ách (agreement table only; the table is external to Juan 2; the Đà La reading of bare 忌 is a disclosed minority alternative); with it the unit is withheld, so the ear/eye reading is neither weakened nor dropped. J2:664 (section method) is a reading order under R-P2-3 and is not encoded. Solo-scoped (SCOPE-1 REPLACE): the entry\'s own pair clauses govern thai_duong, thien_dong. Cự Môn is alone among main stars at Tý, Ngọ, Thìn, Tuất, Tỵ, Hợi. Traditional symbolic reading, a tendency, never a medical prediction.',
}];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = { 'P2:cu_mon:tat_ach:1': { tailStars: [], openCohosts: OPEN, jiCarriers: JI_CARRIERS } };
