// Builds candidates.authored.json and review-bundle.draft.json for the Thiên Di batch-G3 unit P2:pha_quan:thien_di:1 (J2:701 入廟在外崢嶸),
// decision-gated under MDC-P2BR/1#P2-BR (not adopted). Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/thien-di-g3-cohort/build-candidates.mjs --write | --check
import { run, BRIGHT_NOTE, CAUTION, NO_COND, disclosure } from '../g3-br-cohort-lib.mjs';
export const LINES = [701, 702, 703, 704, 705, 706];
export const SOLO_IDS = ['P2:pha_quan:thien_di:1'];
export const CANDIDATES = [
    { unitId: 'P2:pha_quan:thien_di:1', host: 'pha_quan', editorial: {
        paragraphs: ['Theo sách ghi, Phá Quân ở cung Thiên Di mà nhập miếu thì “tại ngoại tranh vanh”: ra ngoài nổi trội, có danh thế. Sách mở đầu mục này bằng câu bất lợi “Phá Quân xuất ngoại lao tâm bất ninh”: ra ngoài nhọc lòng, không yên. Sách không nói rõ ở vị trí nhập miếu câu mở đầu ấy vẫn còn áp dụng hay đã được câu nhập miếu thay thế, nên cả hai câu đều được trình bày.'],
        conditionVi: 'Phá Quân là chính tinh duy nhất ở cung Thiên Di và ở vị trí nhập miếu theo bảng độ sáng của Toàn Thư (cung Tý hoặc Ngọ). Mục Phá Quân không có câu riêng cho Phá Quân đồng cung Tử Vi, Vũ Khúc hay Liêm Trinh; các mục của Tử Vi và Vũ Khúc tự luận các cặp ấy. Khi Phá Quân đồng cung một trong ba sao này, lời luận không được hiển thị. Lời luận nói về việc ra ngoài, đi xa theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
        exclusionVi: 'Khi Phá Quân không ở vị trí nhập miếu (ở Dần là đắc địa, ở Thìn và Tuất là vượng địa theo bảng của Toàn Thư), câu “nhập miếu tại ngoại tranh vanh” không áp dụng. Ở cung Thân, bảng ghi thêm chữ “nhàn”, nên độ sáng chưa xác định và lời luận không được hiển thị. Khi Kình Dương, Đà La, Hỏa Tinh hoặc Linh Tinh ở ngay cung Thiên Di, câu “gia Dương Đà Hỏa Linh, bôn trì xảo nghệ tẩu đồ trung” (bôn ba, sống bằng nghề khéo tay trên đường) được áp dụng thay cho lời luận này. Khi một trong bốn sao ấy chỉ ở cung xung chiếu (đối cung), sách không nói rõ có tính hay không, nên lời luận không được hiển thị và sao ấy được nêu ra, không bị bỏ qua. Khi Văn Xương hoặc Văn Khúc ở cung Thiên Di, sách có câu “gia Văn Xương Văn Khúc Vũ Khúc tương hội ưu linh chi nhân” (người làm nghề ca diễn) nhưng không nói rõ “tương hội” với Vũ Khúc tính theo cung nào; Tả Phù, Hữu Bật và Lộc Tồn cũng có lời luận riêng ở cung này. Khi có các sao ấy, lời luận không được hiển thị.',
        cautionVi: CAUTION,
        detailVi: `Câu gốc “Phá Quân xuất ngoại lao tâm bất ninh, nhập miếu tại ngoại tranh vanh, gia Dương Đà Hỏa Linh, bôn trì xảo nghệ tẩu đồ trung, gia Văn Xương Văn Khúc Vũ Khúc tương hội ưu linh chi nhân”. “Tranh vanh” là cao vót, nổi trội; “lao tâm bất ninh” là nhọc lòng không yên; “ưu linh” là người làm nghề ca hát, diễn trò. ${BRIGHT_NOTE} ${NO_COND}`,
        relationNoticeVi: 'Lời luận này chỉ dành cho Phá Quân đứng một mình ở cung Thiên Di. Câu mở đầu bất lợi của cùng mục và các câu về sao khác trong cung Thiên Di được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
        attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Phá Quân trong phần cung Thiên Di.',
        sourceDisclosureVi: disclosure('Thiên Di') } },
];
export const CONFIG = { cohortId: 'thien-di-g3-cohort', packetFile: 'thien-di-units-g3r2.json', palace: 'thien_di', lines: LINES, candidates: CANDIDATES, editorialVersion: 'thien-di-g3-vi/1',
    about: 'Private draft editorial preparation for one READY_PENDING_DECISION Thiên Di unit (J2:701 Phá Quân 入廟, solo; blocker MDC-P2BR/1#P2-BR, not adopted); no editorial approval or release decision.' };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/').split('/').slice(-2).join('/'))) run(new URL('./', import.meta.url), CONFIG);
