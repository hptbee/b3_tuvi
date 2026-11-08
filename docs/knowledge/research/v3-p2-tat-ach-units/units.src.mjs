// Tật Ách (疾厄宮) batch 1: five solo entry openings (J2:665 紫微, 671 天府, 675 天相, 676 七殺, 677 破軍). AI domain research by Claude
// (claude-opus-5-5), every filter re-checked by hand against the exact characters of J2:663-686; not a human, expert or owner decision;
// not a release; never a medical prediction. First Tật Ách packet (new, immutable).
//
// Section method line J2:664 先看命宮星曜落陷加羊陀火鈴空劫化忌守照如何，又看疾厄宮星曜善惡廟旺落陷如何斷之 is a reading order, not a
// condition: R-P2-3 (P2_RULINGS.md, DOMAIN_OWNER_RULED) item 1-2 says a preamble adds no hidden condition and the Tật Ách units do not
// inherit L664. It is disclosed in every unit's notes and in the editorial text; it is never encoded.
//
// Attachment (re-read against J2:663-686):
//  - J2:665 紫微災少，天府同亦少，天相同皮胎勞，如加破軍血氣不和，同羊鈴主有暗疾，加空劫主疢疾心氣疾. Opening 紫微災少 (FAVOURABLE). The entry
//    lists 天府, 天相 and 破軍 (加破軍 = with Phá Quân) as co-hosts; Tham Lang and Thất Sát are open (UNRESOLVED, SCOPE-1 under D-8a). The
//    tails 同羊鈴主有暗疾 and 加空劫主疢疾心氣疾 close the entry; read entry-level (EX-1, wider) they exclude on Kình Dương, Linh Tinh, Địa
//    Không, Địa Kiếp; PAIR_LEVEL alternative recorded (they may belong to the 破軍 limb). No 陷/廟/旺, 耗, 忌, 空亡, 見 or bare 殺 operand.
//  - J2:671 天府災少臨災有救，紫微同災少，加羊陀火鈴空劫有瘋疾，廉貞同加劫殺空亡，半途傷殘. Opening 天府災少臨災有救 (FAVOURABLE). The six-malefic
//    tail 加羊陀火鈴空劫有瘋疾 sits after the 紫微同 limb and before the 廉貞同 limb; read with the EX-1 mid-entry extension (wider) it
//    excludes on all six. The end clause 廉貞同加劫殺空亡，半途傷殘 is bounded by 廉貞同 and cannot be met by a solo Thiên Phủ (its 殺 / 空亡
//    operands are undefined, so no pair unit is authored). Vũ Khúc is open (UNRESOLVED).
//  - J2:675 天相災少面皮黃腫血氣之疾，紫微同災少，武曲同加四殺破相，廉貞同加空劫手足傷. Opening kept whole, both limbs (災少 and 面皮黃腫血氣之疾):
//    MIXED. Every possible co-host (紫微, 武曲, 廉貞) is listed, so the solo gate alone applies. Both malefic tails are bounded by a pair
//    limb; the solo opening has no exclusion-type tail, so the CO-1 lines are live (OPEN).
//  - J2:676 七殺幼年多災，長主痔疾，武曲同加四殺手足傷殘，廉貞同主目疾，加擎羊四肢有傷殘. Opening 七殺幼年多災，長主痔疾 (UNFAVOURABLE). The
//    end tail 加擎羊四肢有傷殘 adds a further adverse reading; it is not an exclusion, so Kình Dương is UNRESOLVED (the intensified reading is
//    not encoded and the milder reading is never served in its place). Tử Vi is open (UNRESOLVED).
//  - J2:677 破軍幼年瘡癩濃血羸黃，武曲同目視疾，紫微同災少，廉貞同加羊火四肢有傷殘. Opening 破軍幼年瘡癩濃血羸黃 (UNFAVOURABLE). Every possible
//    co-host is listed. The only malefic tail is bounded by the 廉貞同 limb.
//  - CO-1 supporting-star lines J2:678-685 (文昌 / 文曲 / 左輔 / 右弼 / 祿存 / 陀羅 / 擎羊 / 羊鈴): see ARMS below. J2:686 鬥君 is annual.
import { m, clean, trees, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'tat_ach';
const { sp, or, and, unresolved } = trees(PALACE);
export const SUPPORT = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
const W = ['CO-1'], WITHIN = ['EX-1', 'B3-ADJ-v1-016'], S1 = ['SCOPE-1'];

// CO-1 arms (J2:678-685), re-read against the exact characters. None is reconciled with a host reading (CO-1 REPORT_BOTH not adopted),
// so a live arm is UNRESOLVED, never EXCLUDED and never served:
//   J2:678 文昌獨守災少 (獨守: SOLO-DEF not adopted), 加羊陀火鈴空劫災多, 同諸吉星一生無災 (諸吉星 undefined);
//   J2:679 文曲災少加吉星一世無災 (吉星 undefined), 加羊陀火鈴空劫，坐陷宮災有 (陷宮: D-1 not adopted);
//   J2:680 左輔獨守平和，加吉星災少，見羊陀火鈴空劫常有災 (見: zone not encoded); J2:681 右弼獨守逢災有救，見羊陀火鈴空劫災多;
//   J2:682 祿存少年多災 (adverse), 加吉星災少, 見羊陀火鈴四肢必傷殘，加空劫玫暗疾延生;
//   J2:683 陀羅幼年災，磨唇齒頭面，有傷破方可延壽; J2:684 擎羊有頭瘋之癥，或四肢欠力，頭面破相延壽，加吉星災少;
//   J2:685 羊鈴主一生災少，身體健旺伶俐 (favourable, and it runs against the J2:665 同羊鈴主有暗疾 tail: excluded there by the own tail).
// FAVOURABLE unit (own malefic tail): the own tail's stars EXCLUDE; Lộc Tồn (J2:682 少年多災, against the reading), and every malefic the
//   own tail does not name (J2:683 Đà La adverse; Hỏa Tinh named only inside J2:678-682) are UNRESOLVED. Văn Xương / Văn Khúc / Tả Phù /
//   Hữu Bật without a malefic agree with 災少 (災少 / 平和 / 逢災有救) and do not run against it; with a malefic the malefic already fires.
// OPEN unit (no exclusion-type own tail: MIXED or UNFAVOURABLE readings): any of the six malefics or of the five supporting stars in Tật
//   Ách is UNRESOLVED (the malefic lines intensify or are grade-keyed / zone-keyed; 文昌 / 文曲 / 左輔 / 右弼 災少 run against an adverse reading).
const armFav = rest => and([or([...rest, 'loc_ton'].map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.READING_OPEN'], W)], 'PROJECT_CONVENTION', ['CO-1'], W);
const armOpen = () => and([or([...SAT6, ...SUPPORT].map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.READING_OPEN'], W)], 'PROJECT_CONVENTION', ['CO-1'], W);
const hostPlusOpposite = list => ({ op: 'or', items: [{ op: 'or', items: list.map(s => ({ op: 'star_present', target: PALACE, starId: s })) },
    { op: 'and', items: [{ op: 'or', items: list.map(s => ({ op: 'opposite', target: PALACE, starIds: [s] })) }, { op: 'unresolved', operand: 'formation' }] }] });
const withChild = (root, index, replacement) => { const items = root.items.flatMap((c, i) => i === index ? (replacement === null ? [] : [replacement]) : [c]); return items.length === 1 ? items[0] : { ...root, items }; };

const COHOSTS = { tu_vi: ['thien_phu', 'tham_lang', 'thien_tuong', 'that_sat', 'pha_quan'], thien_phu: ['tu_vi', 'liem_trinh', 'vu_khuc'],
    thien_tuong: ['tu_vi', 'vu_khuc', 'liem_trinh'], that_sat: ['tu_vi', 'vu_khuc', 'liem_trinh'], pha_quan: ['tu_vi', 'vu_khuc', 'liem_trinh'] };
const LISTED = { tu_vi: ['thien_phu', 'thien_tuong', 'pha_quan'], thien_phu: ['tu_vi', 'liem_trinh'], thien_tuong: ['tu_vi', 'vu_khuc', 'liem_trinh'],
    that_sat: ['vu_khuc', 'liem_trinh'], pha_quan: ['tu_vi', 'vu_khuc', 'liem_trinh'] };
const openOf = host => COHOSTS[host].filter(s => !LISTED[host].includes(s));
function soloCondition(host) {
    const open = openOf(host);
    if (!open.length) return m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
    const gate = m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    return or([gate, ...open.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
const ARM_LINES = [678, 679, 680, 681, 682, 683, 684, 685];
const solo = ({ id, host, line, clause, gloss, valence, tailStars, tail, tailRule, branches, notes }) => {
    const fav = tailStars.length > 0, rest = SAT6.filter(s => !tailStars.includes(s));
    const exclusion = fav ? or([or(tailStars.map(s => sp(s, WITHIN)), 'PROJECT_CONVENTION', WITHIN), armFav(rest)]) : armOpen();
    const ex = clean(exclusion), open = openOf(host);
    const alternatives = [{ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } }];
    if (fav) {
        alternatives.push({ convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tail does not reach this clause)', path: '$.items[0]', exclusion: withChild(ex, 0, null) });
        alternatives.push({ convention: 'B3-ADJ-v1-016', alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: withChild(ex, 0, hostPlusOpposite(tailStars)) });
        alternatives.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1]', exclusion: withChild(ex, 1, null) });
    } else alternatives.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$', exclusion: null });
    const arms = fav
        ? [{ path: '$.items[0]', lines: [line], rule: tailRule },
            { path: '$.items[1]', lines: ARM_LINES, rule: `CO-1 supporting-star arms J2:678-685: Lộc Tồn (J2:682 少年多災) and ${rest.length ? 'the malefics the own tail does not name (J2:683 Đà La; Hỏa Tinh named only inside J2:678-682)' : 'no further malefic (the own tail names all six)'} in Tật Ách: not reconciled with the host reading, UNRESOLVED. Văn Xương / Văn Khúc / Tả Phù / Hữu Bật without a malefic agree (災少 / 平和 / 逢災有救); with a malefic the own tail already excludes${rest.length ? ' or the arm already withholds' : ''}.` }]
        : [{ path: '$', lines: [line, ...ARM_LINES], rule: `${tail} CO-1 lines J2:678-685 live: any of the six malefics (grade-keyed J2:679 陷宮, zone-keyed 見 J2:680-682, intensifying J2:678/683/684) or of Văn Xương / Văn Khúc / Tả Phù / Hữu Bật / Lộc Tồn (災少 / 平和 / 逢災有救 run against the reading; J2:682 加吉星災少) in Tật Ách is UNRESOLVED.` }];
    return { id, host, cohost: null, palace: PALACE, line, clause, gloss, valence, domains: ['HEALTH'], kind: 'SOLO_OPENING', condition: soloCondition(host), exclusion,
        alternatives, branches, arms, tailStars,
        notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', 'SOLO-DEF (獨守, J2:678/680/681: not adopted)', 'RU.UNDEFINED_SET (吉星 / 諸吉星, J2:678/679/680/682/684: not defined)', 'SCH.BRIGHTNESS (J2:679 陷宮: D-1 not adopted)', 'RU.READING_OPEN (見, J2:680-682: zone not encoded)'],
        notes: `${notes} J2:664 (section method: Mệnh stars first, then the Tật Ách stars by 善惡廟旺落陷) is a reading order under R-P2-3 and is not encoded as a condition. Solo-scoped (SCOPE-1 REPLACE)${LISTED[host].length ? `: the entry's own pair clauses govern ${LISTED[host].join(', ')}` : ''}.${open.length ? ` No variant for ${open.join(', ')}: that pair is UNRESOLVED.` : ''} Traditional symbolic reading, never a medical prediction.` };
};
const K4 = ['kinh_duong', 'linh_tinh', 'dia_khong', 'dia_kiep'];
export const UNITS = [
    solo({ id: 'P2:tu_vi:tat_ach:1', host: 'tu_vi', line: 665, clause: '紫微災少', gloss: 'Tử Vi (alone) in Tật Ách: few calamities.', valence: 'FAVOURABLE', tailStars: K4, branches: [1, 7],
        tailRule: 'EX-1 own end-of-entry tails 同羊鈴主有暗疾 / 加空劫主疢疾心氣疾 (J2:665; Kình Dương, Linh Tinh, Địa Không, Địa Kiếp; entry-level, wider reading; PAIR_LEVEL alternative; host gate B3-ADJ-v1-016).',
        notes: 'Opening of the Tử Vi entry. The two end tails name Kình Dương + Linh Tinh (暗疾) and Địa Không / Địa Kiếp (疢疾心氣疾) and are read entry-level as exclusions; they may belong to the 加破軍 limb (PAIR_LEVEL alternative). Tử Vi is alone among main stars at Tý and Ngọ.' }),
    solo({ id: 'P2:thien_phu:tat_ach:1', host: 'thien_phu', line: 671, clause: '天府災少臨災有救', gloss: 'Thiên Phủ (alone) in Tật Ách: few calamities; when calamity comes there is rescue.', valence: 'FAVOURABLE', tailStars: SAT6, branches: [2, 4, 6, 8, 10, 12],
        tailRule: 'EX-1 own tail 加羊陀火鈴空劫有瘋疾 (J2:671; six malefics; mid-entry, before the 廉貞同 limb, read with the EX-1 mid-entry extension; PAIR_LEVEL alternative; host gate B3-ADJ-v1-016).',
        notes: 'Opening of the Thiên Phủ entry, both limbs kept (災少, 臨災有救). The six-malefic tail 加羊陀火鈴空劫有瘋疾 is the exclusion. The end clause 廉貞同加劫殺空亡，半途傷殘 is bounded by 廉貞同 and cannot apply to a solo Thiên Phủ; it is disclosed, not encoded. Thiên Phủ is alone among main stars at Sửu, Mão, Tỵ, Mùi, Dậu, Hợi.' }),
    solo({ id: 'P2:thien_tuong:tat_ach:1', host: 'thien_tuong', line: 675, clause: '天相災少面皮黃腫血氣之疾', gloss: 'Thiên Tướng (alone) in Tật Ách: few calamities; sallow, swollen skin of the face, ailments of blood and qi.', valence: 'MIXED', tailStars: [], branches: [2, 4, 6, 8, 10, 12],
        tail: 'J2:675 has no tail reaching the solo opening (武曲同加四殺 and 廉貞同加空劫 are bounded by their pair limbs);',
        notes: 'Opening of the Thiên Tướng entry, kept whole with both limbs (災少 and 面皮黃腫血氣之疾); neither limb is dropped. Thiên Tướng is alone among main stars at Sửu, Mão, Tỵ, Mùi, Dậu, Hợi.' }),
    solo({ id: 'P2:that_sat:tat_ach:1', host: 'that_sat', line: 676, clause: '七殺幼年多災，長主痔疾', gloss: 'Thất Sát (alone) in Tật Ách: many calamities in childhood; in adulthood, haemorrhoids.', valence: 'UNFAVOURABLE', tailStars: [], branches: [1, 3, 5, 7, 9, 11],
        tail: 'Own end tail 加擎羊四肢有傷殘 (J2:676) adds a further adverse reading, so it is not an exclusion;',
        notes: 'Opening of the Thất Sát entry (both limbs kept). The end tail 加擎羊四肢有傷殘 adds injury to the limbs with Kình Dương; the unit does not encode that reading, so Kình Dương in Tật Ách is UNRESOLVED (withheld, never served as the milder reading). Thất Sát is alone among main stars at Tý, Dần, Thìn, Ngọ, Thân, Tuất.' }),
    solo({ id: 'P2:pha_quan:tat_ach:1', host: 'pha_quan', line: 677, clause: '破軍幼年瘡癩濃血羸黃', gloss: 'Phá Quân (alone) in Tật Ách: in childhood, sores, scabies, pus and blood, emaciation and sallowness.', valence: 'UNFAVOURABLE', tailStars: [], branches: [1, 3, 5, 7, 9, 11],
        tail: 'J2:677 has no tail reaching the solo opening (廉貞同加羊火 is bounded by its pair limb);',
        notes: 'Opening of the Phá Quân entry. Phá Quân is alone among main stars at Tý, Dần, Thìn, Ngọ, Thân, Tuất.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { tailStars: u.tailStars, openCohosts: openOf(u.host) }]));
