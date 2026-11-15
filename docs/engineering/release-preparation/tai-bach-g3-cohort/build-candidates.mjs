// Builds candidates.authored.json and review-bundle.draft.json for the Tài Bạch batch-G3 unit P2:thien_luong:tai_bach:1
// (J2:649 天梁富足入廟上等富貴), decision-gated under MDC-P2BR/1#P2-BR (not adopted). Drafting only: no review, approval or release decision.
//   node docs/engineering/release-preparation/tai-bach-g3-cohort/build-candidates.mjs --write | --check
import { run, BRIGHT_NOTE, CAUTION, NO_COND, disclosure } from '../g3-br-cohort-lib.mjs';
export const LINES = [649, 650, 651, 652, 653, 654, 655, 656, 657, 658, 659, 660];
export const SOLO_IDS = ['P2:thien_luong:tai_bach:1', 'P2:pha_quan:tai_bach:1', 'P2:pha_quan:tai_bach:2'];
const SIX = 'Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
export const CANDIDATES = [
    { unitId: 'P2:thien_luong:tai_bach:1', host: 'thien_luong', editorial: {
        paragraphs: ['Theo sách ghi, Thiên Lương ở cung Tài Bạch thì “phú túc”, tiền của đầy đủ; nhập miếu thì “thượng đẳng phú quý”, giàu sang bậc nhất. Cùng câu ấy, sách ghi điều ngược lại: Thiên Lương ở cung hãm thì “tân cần cầu tài độ nhật”, vất vả kiếm tiền qua ngày. Cuối mục, sách ghi gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp thì “tiên nan hậu dị, cận túc độ nhật”: trước khó sau dễ, chỉ vừa đủ sống.'],
        conditionVi: 'Thiên Lương là chính tinh duy nhất ở cung Tài Bạch và ở vị trí nhập miếu theo bảng độ sáng của Toàn Thư (cung Tý, Sửu, Ngọ hoặc Mùi). Khi Thiên Lương đồng cung Thiên Đồng hay Thiên Cơ, sách có câu riêng cho từng cặp sao ấy, nên lời luận này không áp dụng. Khi Thiên Lương đồng cung Thái Dương, sách không có câu nào cho cặp này, nên lời luận không được hiển thị. Lời luận nói về tiền của theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
        exclusionVi: `Ở cung Tỵ, bảng độ sáng của Toàn Thư chỉ ghi chữ “nhàn”; ở cung Hợi, bảng không ghi; nên độ sáng chưa xác định và lời luận không được hiển thị. Khi Thiên Lương ở vị trí hãm, câu “hãm cung tân cần cầu tài độ nhật” áp dụng thay cho lời luận này. Khi ${SIX} ở ngay cung Tài Bạch, câu cuối mục “gia Dương Đà Hỏa Linh Không Kiếp, tiên nan hậu dị cận túc độ nhật” được áp dụng thay cho lời luận giàu sang. Khi một trong các sao ấy chỉ ở cung xung chiếu (đối cung), sách không nói rõ có tính hay không, nên lời luận không được hiển thị và sao ấy được nêu ra, không bị bỏ qua. Khi Thiên Không ở cung Tài Bạch, chưa xác định chữ “Không” trong câu ấy có gồm sao Thiên Không hay không, nên lời luận không được hiển thị. Khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn ở cung Tài Bạch, các mục của những sao này có lời luận riêng về tiền của, nên lời luận không được hiển thị.`,
        cautionVi: CAUTION,
        detailVi: `Câu gốc “Thiên Lương phú túc, nhập miếu thượng đẳng phú quý, hãm cung tân cần cầu tài độ nhật, Thiên Đồng đồng bạch thủ sinh tài thắng tổ” và câu tiếp “Thiên Cơ đồng lao tâm dụng lực phát tài bất đa, cánh cải phương kiến thành gia, gia Dương Đà Hỏa Linh Không Kiếp, tiên nan hậu dị cận túc độ nhật”. ${BRIGHT_NOTE} Theo bảng ấy, Thiên Lương chỉ hãm ở Thân, là nơi Thiên Lương đồng cung Thiên Đồng và các bản ghi độ sáng còn khác nhau; vì vậy ở các cung Thiên Lương đứng một mình, câu hãm cung không xảy ra theo bảng này, nhưng vẫn được nêu đầy đủ. “Không Kiếp” ở đây được hiểu là Địa Không và Địa Kiếp. ${NO_COND}`,
        relationNoticeVi: 'Lời luận này chỉ dành cho Thiên Lương đứng một mình ở cung Tài Bạch. Các câu về Thiên Lương đồng cung sao khác và về các sao khác trong cung Tài Bạch được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
        attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Thiên Lương trong phần cung Tài Bạch.',
        sourceDisclosureVi: disclosure('Tài Bạch') } },
    ...[
        ['P2:pha_quan:tai_bach:1', 'Tý hoặc Ngọ', 'Dần, Thìn, Thân hoặc Tuất',
            'Theo sách ghi, Phá Quân ở cung Tài Bạch tại Tý hoặc Ngọ thì “đa hữu kim ngân bảo bối súc tích”: có nhiều vàng bạc, của quý tích trữ.',
            'Theo bảng độ sáng của Toàn Thư, Phá Quân ở Tý và Ngọ là nhập miếu, không phải vị trí hãm.'],
        ['P2:pha_quan:tai_bach:2', 'Thìn hoặc Tuất', 'Tý, Dần, Ngọ hoặc Thân',
            'Theo sách ghi, Phá Quân ở cung Tài Bạch tại Thìn hoặc Tuất, là vượng cung, thì “diệc tài thịnh”: tiền của cũng thịnh.',
            'Sách gọi Thìn, Tuất là “vượng cung”; bảng độ sáng của Toàn Thư cũng ghi Phá Quân ở Thìn và Tuất là vượng địa, không phải vị trí hãm.'],
    ].map(([unitId, seats, others, lead, seatNote]) => ({ unitId, host: 'pha_quan', editorial: {
        paragraphs: [`${lead} Cùng mục ấy, sách ghi điều ngược lại: Phá Quân ở cung hãm thì “phá bất tổ tụ”, phá tán, của tổ không tụ lại. Cuối mục, sách ghi gặp Không Kiếp thì “cực bần”, rất nghèo. Các lời luận bất lợi này được trình bày đầy đủ.`],
        conditionVi: `Phá Quân là chính tinh duy nhất ở cung Tài Bạch và cung này ở ${seats}. Khi Phá Quân đồng cung Vũ Khúc, Tử Vi hay Liêm Trinh, sách có câu riêng cho từng cặp sao ấy, nên lời luận này không áp dụng. Lời luận nói về tiền của theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.`,
        exclusionVi: `Khi Phá Quân đứng một mình ở ${others}, câu này không áp dụng. Khi Phá Quân ở vị trí hãm theo bảng độ sáng của Toàn Thư, câu “hãm cung phá bất tổ tụ” áp dụng thay cho lời luận này. Khi Địa Không, Địa Kiếp hoặc Thiên Không ở cung Tài Bạch, hay chỉ ở cung xung chiếu (đối cung), chưa xác định câu cuối mục “gia Không Kiếp cực bần” có áp dụng cho câu này hay không và chữ “Không” gồm những sao nào, nên lời luận không được hiển thị và sao ấy được nêu ra, không bị bỏ qua. Khi Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Lộc Tồn, Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh ở cung Tài Bạch, các mục của những sao này có lời luận riêng về tiền của, nên lời luận không được hiển thị.`,
        cautionVi: CAUTION,
        detailVi: `Câu gốc “Phá Quân tại Tý Ngọ cung, đa hữu kim ngân bảo bối súc tích, Thìn Tuất vượng cung diệc tài thịnh, hãm cung phá bất tổ tụ” và câu tiếp “Vũ Khúc đồng thủ Tỵ Hợi cung, đông lai tây khứ, Tử Vi đồng tiên khứ hậu sinh, Liêm Trinh đồng lao lục sinh tài, tiên nan hậu toại, gia Không Kiếp cực bần”. ${seatNote} ${BRIGHT_NOTE} Theo bảng ấy, Phá Quân hãm ở Mão và Dậu, là nơi Phá Quân luôn đồng cung Liêm Trinh. ${NO_COND}`,
        relationNoticeVi: 'Lời luận này chỉ dành cho Phá Quân đứng một mình ở cung Tài Bạch. Câu khác của cùng mục về Phá Quân đứng một mình, các câu về Phá Quân đồng cung sao khác và về các sao khác trong cung Tài Bạch được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
        attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Phá Quân trong phần cung Tài Bạch.',
        sourceDisclosureVi: disclosure('Tài Bạch') } })),
];
export const CONFIG = { cohortId: 'tai-bach-g3-cohort', packetFile: 'tai-bach-units-g3.json', palace: 'tai_bach', lines: LINES, candidates: CANDIDATES, editorialVersion: 'tai-bach-g3-vi/1',
    about: 'Private draft editorial preparation for three READY_PENDING_DECISION Tài Bạch units (J2:649 Thiên Lương 富足 + 入廟; J2:651 Phá Quân 子午 and 辰戌旺宮; all solo; blocker MDC-P2BR/1#P2-BR, not adopted); no editorial approval or release decision.' };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/').split('/').slice(-2).join('/'))) run(new URL('./', import.meta.url), CONFIG);
