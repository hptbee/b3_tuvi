// Vietnamese editorial drafts for the wave-H units (v3-p2-wave-h-br-units), revision 1. AI authoring by Claude (claude-opus-5-5); not a
// review, not an approval, not registered, not released.
// House style of the wave-G2 successor r3 drafts: every brightness grade and every source statement in public text is carried by a cited
// J2 line (SEAT_LINES / EXTRA_LINES below, mapped per unit in the sentenceMap, plus the locator and exclusion-arm lines); no Tân Biên grade,
// no other-juan comparison, no Toàn Thư Q&A, no peer-unit clause quoted; each project convention named with its alternative; adverse readings
// kept at source strength; no internal codes, no rights or review status, no Han characters; counts and health / kin readings never certain.
import { SECTION_SCOPE_NOTICES } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { L604 } from '../batch-e-cohorts/build-candidates.mjs';

const PV = { phu_mau: 'Phụ Mẫu', tu_tuc: 'Tử Tức', tat_ach: 'Tật Ách' };
const SV = { thien_co: 'Thiên Cơ', thien_dong: 'Thiên Đồng', vu_khuc: 'Vũ Khúc' };
const SIX = 'Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
const ATTR = (h, p) => `Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục ${SV[h]} trong phần cung ${PV[p]}.`;
const DISC = p => `Diễn giải theo sách cổ Tử Vi Đẩu Số Toàn Thư (quyển 2, phần cung ${PV[p]}), dựa trên bản chép iztro.`;
const NEVER_NET = 'mỗi câu là lời luận riêng và không được gộp hay cộng trừ với nhau.';
const REAL = { phu_mau: 'về cha mẹ thực tế', tu_tuc: 'về con cái thực tế', tat_ach: 'về sức khỏe thực tế' };
const CAUTION = (pol, p) => pol === 'favourable'
    ? `Đây là lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.`
    : `Đây là lời luận của sách cổ, không phải lời đoán chắc chắn ${REAL[p]}. Câu này không xóa bỏ các lời luận khác, kể cả lời luận cát lợi, trong lá số.`;
const HEALTH = 'Đây là cách luận tượng trưng của sách cổ về khuynh hướng, không phải chẩn đoán y khoa; mọi vấn đề sức khỏe cần được thầy thuốc xem xét.';
const BRIGHT = 'Độ sáng (miếu, vượng, hãm) trong câu này được xét theo các câu về vị trí của sao trong chính quyển 2 của bản chép iztro, tại cung có sao đứng, như dẫn dưới đây. Độ sáng hiển thị trên lá số theo Tân Biên có thể khác ở một số vị trí; lời luận này theo các câu của quyển 2.';
const TC_SEATS = 'Quyển 2 ghi về vị trí của Thiên Cơ: “Tý Ngọ cung nhập miếu”, “Mão Dậu cung vượng địa, dữ Cự Môn đồng độ”, “Dần Thân cung đắc địa, dữ Thái Âm đồng độ”, “Tị Hợi cung hòa bình”, “Thìn Tuất cung lợi ích, dữ Thiên Lương đồng độ”, “Sửu Mùi cung hãm địa”; phần các cung nhàn ghi “Thiên Cơ tại Tị vi nhàn cung”. Vì vậy, khi Thiên Cơ là chính tinh duy nhất trong cung, lời luận ứng ở Tý, Ngọ; ở Sửu, Mùi (hãm địa) và ở Hợi (hòa bình) thì không ứng; ở Tị (cung nhàn) lời luận không được nêu.';
const TD_SEATS = 'Quyển 2 ghi về vị trí của Thiên Đồng: “Tý cung vượng địa, Ngọ cung hãm”, “Mão Dậu cung hòa bình”, “Dần cung lợi, Thân cung vượng, dữ Thiên Lương đồng độ”, “Tị Hợi cung nhập miếu”, “Thìn Tuất cung hòa bình”, “Sửu Mùi cung bất đắc địa, dữ Cự Môn đồng độ”. Vì vậy, khi Thiên Đồng là chính tinh duy nhất trong cung, lời luận ứng ở Tị, Hợi; ở Mão, Dậu, Thìn, Tuất (hòa bình) thì không ứng.';
const VK_SEATS = 'Quyển 2 ghi về vị trí của Vũ Khúc: “Tý Ngọ cung vượng địa, dữ Thiên Phủ đồng độ”, “Mão Dậu cung lợi ích, dữ Thất Sát đồng độ”, “Dần Thân cung đắc địa, dữ Thiên Tướng đồng độ”, “Tị Hợi cung hòa bình, dữ Phá Quân đồng độ”, “Thìn Tuất cung nhập miếu”, “Sửu Mùi cung nhập miếu, dữ Tham Lang đồng độ”. Vì vậy Vũ Khúc là chính tinh duy nhất trong cung chỉ ở Thìn, Tuất; các câu ấy không ghi vị trí nào Vũ Khúc hãm.';
const SOLO = (h, p, open) => `${SV[h]} phải ở cung ${PV[p]} và là chính tinh duy nhất trong cung.${open ? ` Khi ${SV[h]} đồng cung ${open}, mục này không có câu riêng cho cặp sao ấy và sách không nói câu này có áp dụng hay không, nên lời luận chưa được đưa ra.` : ''} Khi ${SV[h]} đồng cung một chính tinh mà mục này có câu riêng, câu riêng ấy chi phối và lời luận này không áp dụng.`;
const NAMES = { van_xuong: 'Văn Xương', van_khuc: 'Văn Khúc', ta_phu: 'Tả Phù', huu_bat: 'Hữu Bật', loc_ton: 'Lộc Tồn', thien_khoi: 'Thiên Khôi', thien_viet: 'Thiên Việt', kinh_duong: 'Kình Dương', da_la: 'Đà La', hoa_tinh: 'Hỏa Tinh', linh_tinh: 'Linh Tinh' };
const CO1 = (p, ids) => `${ids.map(i => NAMES[i]).join(', ')}: khi một trong các sao này ở cung ${PV[p]}, mục riêng của sao ấy trong cùng phần có lời luận riêng cho cung này, nên lời luận không được đưa ra. Sách không nói lời luận nào chi phối khi hai mục cùng ứng; đây là quy ước của dự án, và theo cách hiểu khác thì cả hai lời luận được nêu cùng nhau, không gộp hay cộng trừ.`;
const TRINE = 'Hai cung tam hợp không được xét; theo cách hiểu tính cả tam phương tứ chính, các lời bất lợi nói trên cũng có thể áp dụng, và được nêu ra ở đây, không bị bỏ qua.';
const CLOSE = items => `Các điểm sau là cách đọc mà ứng dụng dùng, không phải lời của sách, mỗi điểm kèm cách hiểu khác: ${items.map((x, i) => `(${i + 1}) ${x}`).join('; ')}.`;
const C_SOLO = 'coi câu này là lời luận cho sao khi là chính tinh duy nhất trong cung, không chi phối câu riêng của cặp sao; theo cách hiểu khác, câu này cũng áp dụng khi sao đồng cung một chính tinh khác, và khi đó câu này được nêu cùng câu riêng của cặp sao, không gộp hay cộng trừ';
const C_CO1 = 'không đưa ra lời luận khi một sao phụ hay một sát tinh có mục riêng trong cùng phần; theo cách hiểu khác, cả hai lời luận được nêu cùng nhau, không gộp hay cộng trừ';
const C_TAIL = 'coi vế về sát tinh ở cuối mục là áp dụng cho cả mục; theo cách hiểu khác, vế ấy chỉ gắn với vế đứng ngay trước nó và không loại trừ lời luận này';
const C_OPP = 'xét các sao ở ngay cung và ở đối cung, không xét hai cung tam hợp; theo cách hiểu khác, chỉ xét ngay cung, hoặc xét cả tam phương tứ chính';
const C_LIMB = 'không đưa ra lời luận khi vế có phạm vi chưa rõ có thể ứng; theo cách hiểu khác, vế ấy không gắn với câu này và lời luận được nêu cùng vế ấy, không gộp hay cộng trừ';

/** Juan 2 position (and 閑) lines of each host star that state the grades the text names. */
export const SEAT_LINES = Object.freeze({ thien_co: [59, 148, 149, 150, 151, 152, 153], thien_dong: [202, 203, 204, 205, 206, 207], vu_khuc: [184, 185, 186, 187, 188, 189] });
/** Other J2 lines a unit's text names. */
export const EXTRA_LINES = Object.freeze({ 'P2:thien_co:phu_mau:1': [818], 'P2:vu_khuc:tat_ach:1': [664] });

const SUP5 = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'], SUP7 = [...SUP5, 'thien_khoi', 'thien_viet'];
const TT = `${SECTION_SCOPE_NOTICES.tu_tuc.text} ${L604}`;

export const EDITORIALS = {
    'P2:thien_co:phu_mau:1': { polarity: 'favourable', editorial: {
        paragraphs: ['Toàn Thư luận Thiên Cơ ở cung Phụ Mẫu: “Thiên Cơ miếu vượng vô hình”, tức Thiên Cơ ở đất miếu hoặc vượng thì không có hình khắc đối với cha mẹ. Đây là lời luận cát lợi theo truyền thống.'],
        conditionVi: `${SOLO('thien_co', 'phu_mau', null)} Thiên Cơ phải ở đất miếu hoặc vượng. ${BRIGHT} ${TC_SEATS}`,
        exclusionVi: `Các sao dưới đây được xét khi ở ngay cung Phụ Mẫu hoặc chỉ ở đối cung. Sau các câu riêng cho Thiên Cơ đồng cung Thái Âm và đồng cung Thiên Lương, sách ghi “câu yếu vô sát, gia hữu sát, gia dã bất miễn hình thương”: đều cần không có sát tinh; nếu có thêm sát tinh thì cũng không tránh khỏi hình thương. Sách không nói rõ chữ “câu” (đều) có bao gồm câu mở đầu này hay không. Vì vậy, khi Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh (bốn sao mà ứng dụng hiểu là “sát” trong câu này), hoặc Địa Không, Địa Kiếp (chưa được xác định có thuộc “sát” hay không) ở cung Phụ Mẫu hay chỉ ở đối cung, lời luận không được đưa ra; lời bất lợi ấy không bị bỏ qua. Bốn sao Kình Dương, Đà La, Hỏa Tinh, Linh Tinh cũng có mục riêng trong phần cung Phụ Mẫu. ${CO1('phu_mau', SUP7)} ${TRINE} ${CLOSE([C_SOLO, C_LIMB, C_OPP, C_CO1])}`,
        cautionVi: CAUTION('favourable', 'phu_mau'),
        detailVi: 'Ngay sau câu này, mục Thiên Cơ ghi “hãm địa phùng Dương Đà Hỏa Linh Không Kiếp, nhị tính ký cư, trùng bái phụ mẫu, hoặc quá phòng nhập chuế”: ở đất hãm mà gặp các sát tinh ấy thì phải ở nhờ nhà họ khác, bái cha mẹ nuôi, hoặc làm con nuôi, ở rể. Lời bất lợi ấy thuộc các vị trí hãm (Sửu, Mùi), không thuộc lời luận này, và được nêu rõ ở đây. Câu gốc không nêu điều kiện về tuổi, giới tính hay Tứ Hóa.',
        relationNoticeVi: `Lời luận này thuộc mục Thiên Cơ. Mục này có câu riêng cho Thiên Cơ đồng cung Thái Âm, Thiên Lương hoặc Cự Môn; các câu ấy không thuộc lời luận này; ${NEVER_NET} ${SECTION_SCOPE_NOTICES.phu_mau.text}`,
        attributionVi: ATTR('thien_co', 'phu_mau'), sourceDisclosureVi: DISC('phu_mau') } },
    'P2:thien_dong:tu_tuc:1': { polarity: 'favourable', editorial: {
        paragraphs: ['Toàn Thư luận Thiên Đồng ở cung Tử Tức: “Thiên Đồng miếu vượng ngũ tử hữu quý”, tức Thiên Đồng ở đất miếu hoặc vượng thì có năm con, trong đó có con quý hiển. Đây là con số và lời luận cát lợi theo cách luận của sách cổ.'],
        conditionVi: `${SOLO('thien_dong', 'tu_tuc', null)} Thiên Đồng phải ở đất miếu hoặc vượng. ${BRIGHT} ${TD_SEATS}`,
        exclusionVi: `Các sao dưới đây được xét khi ở ngay cung Tử Tức, trừ khi có nói khác. Cuối mục Thiên Đồng sách ghi “gia Dương Đà Hỏa Linh Không Kiếp kiến hình khắc, tử thiểu tống chung”: gặp ${SIX} thì thấy hình khắc, ít con lo việc tống chung. Khi một trong sáu sao này ở cung Tử Tức, lời bất lợi ấy chi phối và lời luận trên không được đưa ra. Sách không nói rõ vế ấy áp dụng cho cả mục hay chỉ cho vế đứng ngay trước nó; ở đây vế ấy được hiểu là áp dụng cho cả mục. Sao chỉ ở cung đối diện (đối cung): khi các sao ấy chỉ ở đối cung mà không ở cung Tử Tức, lời luận không được đưa ra; đây là cách làm thận trọng của dự án. Theo cách hiểu tính cả đối cung, lời bất lợi nói trên sẽ áp dụng; theo cách hiểu chỉ xét ngay cung Tử Tức, lời luận vẫn được đưa ra. ${CO1('tu_tuc', SUP5)} ${TRINE} ${CLOSE([C_SOLO, C_TAIL, C_OPP, C_CO1])}`,
        cautionVi: 'Đây là con số và lời luận cát lợi của sách cổ, không phải lời bảo đảm hay lời đoán chắc chắn về con cái thực tế, kể cả số con. Câu này không xóa bỏ các lời luận khác, kể cả lời luận bất lợi, trong lá số.',
        detailVi: 'Trong cùng mục, các câu riêng cho Thiên Đồng đồng cung Cự Môn, Thái Âm hoặc Thiên Lương nêu con số khác, có câu gắn với cung Ngọ hay cung Dần, Thân; các câu ấy thuộc các cặp sao, không thuộc lời luận này. Con số năm con là cách luận của sách cổ, không phải lời đoán về số con thực tế. Câu gốc không nêu điều kiện về tuổi, giới tính hay Tứ Hóa.',
        relationNoticeVi: `Lời luận này thuộc mục Thiên Đồng. Mục này có câu riêng cho Thiên Đồng đồng cung Cự Môn, Thái Âm hoặc Thiên Lương; các câu ấy không thuộc lời luận này; ${NEVER_NET} ${TT}`,
        attributionVi: ATTR('thien_dong', 'tu_tuc'), sourceDisclosureVi: DISC('tu_tuc') } },
    'P2:vu_khuc:tat_ach:1': { polarity: 'unfavourable', editorial: {
        paragraphs: ['Toàn Thư luận Vũ Khúc ở cung Tật Ách: “Vũ Khúc cưỡng bảo tai truân, thủ túc đầu diện hữu thương”, tức thuở còn trong tã lót có nhiều tai ách, tay chân, đầu mặt có thương tích. Đây là lời luận bất lợi theo truyền thống.'],
        conditionVi: `${SOLO('vu_khuc', 'tat_ach', 'Thiên Phủ hoặc Phá Quân')} Câu này không nêu độ sáng. ${VK_SEATS}`,
        exclusionVi: `Các sao dưới đây được xét khi ở ngay cung Tật Ách hoặc chỉ ở đối cung. Ngay sau câu này sách ghi “Dương Đà đồng nhất sinh thường hữu tai”: Kình Dương hoặc Đà La đồng cung thì một đời thường có tai ách. Đó là lời luận riêng nặng hơn; khi Kình Dương hoặc Đà La ở cung Tật Ách hay chỉ ở đối cung, lời luận trên không được đưa ra, và lời bất lợi ấy không bị bỏ qua. Sau câu riêng cho Vũ Khúc đồng cung Tham Lang, sách ghi “hãm địa gia tứ sát, nhãn thủ túc tật, trĩ tật, phong sang”: ở đất hãm mà thêm tứ sát thì có bệnh về mắt, tay chân, bệnh trĩ, phong sang. Các câu về vị trí của Vũ Khúc trong quyển 2 không ghi vị trí nào Vũ Khúc hãm, nên ứng dụng không xác định được vế ấy có ứng hay không; vì vậy khi Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh (tứ sát) ở cung Tật Ách hay chỉ ở đối cung, lời luận không được đưa ra. ${CO1('tat_ach', [...SUP5, 'linh_tinh'])} ${TRINE} ${CLOSE([C_SOLO, C_LIMB, 'coi vế “hãm địa gia tứ sát” là áp dụng cho cả mục; theo cách hiểu khác, vế ấy chỉ gắn với câu riêng cho Vũ Khúc đồng cung Tham Lang và không chạm tới lời luận này', C_OPP, C_CO1])}`,
        cautionVi: `Đây là hình ảnh truyền thống của sách cổ về tai ách, thương tích, không dùng để đoán định sức khỏe của một người. ${HEALTH} Câu này không xóa bỏ các lời luận khác, kể cả lời luận cát lợi, trong lá số.`,
        detailVi: 'Phần cung Tật Ách mở đầu bằng lời dặn xem các sao ở cung Mệnh trước, rồi mới xem sao ở cung Tật Ách; đó là thứ tự xem của sách, ứng dụng không mã hóa thành điều kiện. Mục Vũ Khúc còn có câu riêng cho Vũ Khúc đồng cung Thiên Tướng, Thất Sát hoặc Tham Lang; các câu ấy thuộc các cặp sao, không thuộc lời luận này. Chữ “cưỡng bảo” (tã lót) là lời của sách về thuở nhỏ, không phải lời đoán về một thời điểm cụ thể. Câu gốc không nêu điều kiện về tuổi, giới tính hay Tứ Hóa.',
        relationNoticeVi: `Lời luận này thuộc mục Vũ Khúc. Mục này có câu riêng cho Vũ Khúc đồng cung Thiên Tướng, Thất Sát hoặc Tham Lang; các câu ấy không thuộc lời luận này; ${NEVER_NET}`,
        attributionVi: ATTR('vu_khuc', 'tat_ach'), sourceDisclosureVi: DISC('tat_ach') } },
};
