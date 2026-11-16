// Builds candidates.authored.json and review-bundle.draft.json for the Thiên Di batch-G3 unit P2:pha_quan:thien_di:1 (J2:701 入廟在外崢嶸),
// decision-gated under MDC-P2BR/1#P2-BR. Drafting only: no review, approval or release decision is written here.
// thien-di-g3-vi/2: grade claims cite J2:369 / 371 / 373 and the 閑 line J2:60; the co-host pair claim cites J2:688 (Tử Vi) and J2:691
// (Vũ Khúc); "có danh thế" dropped; EX-1 alternative stated; tam hợp scope stated; relation notice consistent. Encoding unchanged.
// thien-di-g3-vi/3 (after the 2026-11-15 independent review rejected -vi/2, MEDIUM provenance finding): the co-host clauses of the Tử Vi
// (J2:688) and Vũ Khúc (J2:691) entries are no longer quoted; the text says only that those entries have their own pair sentences, shown
// separately (J2:688/691 stay cited for that existence claim). LOW: 奔馳巧藝走途中 is glossed without the added "sống bằng". Encoding unchanged.
//   node docs/engineering/release-preparation/thien-di-g3-cohort/build-candidates.mjs --write | --check
import { run, TABLE_NOTE, TAMHOP, PQ_SEATS, PQ_OTHER, CAUTION, NO_COND, disclosure } from '../g3-br-cohort-lib.mjs';
export const LINES = [60, 369, 371, 373, 688, 691, 701, 702, 703, 704, 705, 706];
export const SOLO_IDS = ['P2:pha_quan:thien_di:1'];
export const CANDIDATES = [
    { unitId: 'P2:pha_quan:thien_di:1', host: 'pha_quan', editorial: {
        paragraphs: ['Theo sách ghi, Phá Quân ở cung Thiên Di mà nhập miếu thì “tại ngoại tranh vanh”: ra ngoài nổi trội. Sách mở đầu mục này bằng câu bất lợi “Phá Quân xuất ngoại lao tâm bất ninh”: ra ngoài nhọc lòng, không yên. Sách không nói rõ ở vị trí nhập miếu câu mở đầu ấy vẫn còn áp dụng hay đã được câu nhập miếu thay thế, nên cả hai câu đều được nêu ở đây.'],
        conditionVi: `Phá Quân là chính tinh duy nhất ở cung Thiên Di và ở vị trí nhập miếu. ${PQ_SEATS} Mục Phá Quân không có câu riêng cho Phá Quân đồng cung Tử Vi, Vũ Khúc hay Liêm Trinh. Trong cung này, mục Tử Vi và mục Vũ Khúc có câu riêng cho trường hợp Phá Quân đồng cung sao ấy; các câu ấy được trình bày riêng theo sao được chọn và không thuộc lời luận này. Khi Phá Quân đồng cung một trong ba sao ấy, lời luận này không được đưa ra. Lời luận nói về việc ra ngoài, đi xa theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.`,
        exclusionVi: `${PQ_OTHER} Khi Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh ở ngay cung Thiên Di, lời luận này không được đưa ra, vì sách ghi “gia Dương Đà Hỏa Linh, bôn trì xảo nghệ tẩu đồ trung” (bôn ba ngoài đường sá với nghề khéo tay); theo một cách đọc khác, câu ấy không gắn với câu nhập miếu. Khi một trong bốn sao ấy chỉ ở cung xung chiếu (đối cung), sách không nói rõ có tính hay không, nên lời luận không được đưa ra. ${TAMHOP} Khi Văn Xương hoặc Văn Khúc ở cung Thiên Di, sách có câu “gia Văn Xương Văn Khúc Vũ Khúc tương hội ưu linh chi nhân” (người làm nghề ca diễn) nhưng không nói rõ “tương hội” với Vũ Khúc tính theo cung nào; Tả Phù, Hữu Bật và Lộc Tồn cũng có lời luận riêng ở cung này. Khi có các sao ấy, lời luận không được đưa ra.`,
        cautionVi: CAUTION,
        detailVi: `Câu gốc “Phá Quân xuất ngoại lao tâm bất ninh, nhập miếu tại ngoại tranh vanh, gia Dương Đà Hỏa Linh, bôn trì xảo nghệ tẩu đồ trung, gia Văn Xương Văn Khúc Vũ Khúc tương hội ưu linh chi nhân”. “Tranh vanh” là cao vót, nổi trội; “lao tâm bất ninh” là nhọc lòng không yên; “ưu linh” là người làm nghề ca hát, diễn trò. ${TABLE_NOTE} ${NO_COND}`,
        relationNoticeVi: 'Lời luận này chỉ dành cho Phá Quân đứng một mình ở cung Thiên Di. Câu mở đầu bất lợi của cùng mục được nêu ngay trong lời luận này. Các câu về Phá Quân đồng cung sao khác và về các sao khác trong cung Thiên Di được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
        attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Phá Quân trong phần cung Thiên Di; độ sáng theo các dòng vị trí của Phá Quân trong phần cung Mệnh.',
        sourceDisclosureVi: disclosure('Thiên Di') } },
];
export const CONFIG = { cohortId: 'thien-di-g3-cohort', packetFile: 'thien-di-units-g3r2.json', palace: 'thien_di', lines: LINES, candidates: CANDIDATES, editorialVersion: 'thien-di-g3-vi/3',
    about: 'Private draft editorial preparation for one READY_PENDING_DECISION Thiên Di unit (J2:701 Phá Quân 入廟, solo; blocker MDC-P2BR/1#P2-BR); editorial version -vi/3 (grade claims tied to cited lines; co-host entries named without quoting them); no editorial approval or release decision.' };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/').split('/').slice(-2).join('/'))) run(new URL('./', import.meta.url), CONFIG);
