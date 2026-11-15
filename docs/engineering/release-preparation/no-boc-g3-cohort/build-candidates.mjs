// Builds candidates.authored.json and review-bundle.draft.json for the Nô Bộc batch-G3 unit P2:pha_quan:no_boc:1 (J2:726 破軍入廟得力),
// decision-gated under MDC-P2BR/1#P2-BR (not adopted). Drafting only: no review, approval or release decision is written here.
//   node docs/engineering/release-preparation/no-boc-g3-cohort/build-candidates.mjs --write | --check
import { run, BRIGHT_NOTE, CAUTION, NO_COND, disclosure } from '../g3-br-cohort-lib.mjs';
export const LINES = [726, 727, 728, 729, 730, 731, 732, 733, 734, 735];
export const SOLO_IDS = ['P2:pha_quan:no_boc:1'];
const SUPPORT = 'Văn Xương, Văn Khúc, Tả Phù, Hữu Bật hoặc Lộc Tồn';
const SIX = 'Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không hoặc Địa Kiếp';
export const CANDIDATES = [
    { unitId: 'P2:pha_quan:no_boc:1', host: 'pha_quan', editorial: {
        paragraphs: ['Theo sách ghi, Phá Quân ở cung Nô Bộc mà nhập miếu thì “đắc lực”: người giúp việc, cấp dưới thật sự được việc. Cùng câu ấy, sách ghi điều ngược lại: Phá Quân ở cung hãm thì “chiêu oán bội chủ”, tức người dưới oán hận và phản chủ. Cuối mục, sách ghi gặp Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp thì “nan chiêu”, khó tìm được người giúp việc.'],
        conditionVi: 'Phá Quân là chính tinh duy nhất ở cung Nô Bộc và ở vị trí nhập miếu theo bảng độ sáng của Toàn Thư (cung Tý hoặc Ngọ). Khi Phá Quân đồng cung Vũ Khúc, Tử Vi hay Liêm Trinh, sách có câu riêng cho từng cặp sao ấy, nên lời luận này không áp dụng. Lời luận nói về người giúp việc, cấp dưới theo sách cổ; không mở rộng thành lời khẳng định cho toàn bộ lá số.',
        exclusionVi: `Khi Phá Quân không ở vị trí nhập miếu (ở Dần là đắc địa, ở Thìn và Tuất là vượng địa theo bảng của Toàn Thư), câu “nhập miếu đắc lực” không áp dụng. Ở cung Thân, bảng của Toàn Thư ghi thêm chữ “nhàn”, nên độ sáng chưa xác định và lời luận không được hiển thị. Khi ${SIX} ở ngay cung Nô Bộc, câu cuối mục “gia Dương Đà Hỏa Linh Không Kiếp nan chiêu” (khó tìm người giúp việc) được áp dụng thay cho lời luận đắc lực. Khi một trong các sao ấy chỉ ở cung xung chiếu (đối cung), sách không nói rõ có tính hay không, nên lời luận không được hiển thị và sao ấy được nêu ra, không bị bỏ qua. Khi ${SUPPORT} ở cung Nô Bộc, các mục của những sao này có lời luận riêng về người giúp việc, nên lời luận không được hiển thị.`,
        cautionVi: CAUTION,
        detailVi: `Câu gốc “Phá Quân nhập miếu đắc lực, hãm cung chiêu oán bội chủ, Vũ Khúc đồng vi bội, Tử Vi đồng đắc lực, Liêm Trinh đồng khiếm lực, gia Dương Đà Hỏa Linh Không Kiếp nan chiêu”. “Nhập miếu” là sao ở vị trí sáng nhất; “đắc lực” là được sức, được việc; “hãm cung” là vị trí tối; “chiêu oán bội chủ” là chuốc oán, người dưới phản chủ. ${BRIGHT_NOTE} Theo bảng ấy, Phá Quân hãm ở Mão và Dậu, là nơi Phá Quân luôn đồng cung Liêm Trinh; sách có câu riêng “Liêm Trinh đồng khiếm lực” (thiếu sức) cho cặp này, và chưa xác định câu “hãm cung chiêu oán bội chủ” có áp dụng cho cặp ấy hay không. ${NO_COND}`,
        relationNoticeVi: 'Lời luận này chỉ dành cho Phá Quân đứng một mình ở cung Nô Bộc. Các câu về Phá Quân đồng cung sao khác và về các sao khác trong cung Nô Bộc được trình bày riêng theo sao được chọn và không được gộp hay cộng trừ với lời luận này.',
        attributionVi: 'Tử Vi Đẩu Số Toàn Thư, bản chép iztro quyển 2, mục Phá Quân trong phần cung Nô Bộc.',
        sourceDisclosureVi: disclosure('Nô Bộc') } },
];
export const CONFIG = { cohortId: 'no-boc-g3-cohort', packetFile: 'no-boc-units-g3r2.json', palace: 'no_boc', lines: LINES, candidates: CANDIDATES, editorialVersion: 'no-boc-g3-vi/1',
    about: 'Private draft editorial preparation for one READY_PENDING_DECISION Nô Bộc unit (J2:726 Phá Quân 入廟, solo; blocker MDC-P2BR/1#P2-BR, not adopted); no editorial approval or release decision.' };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/').split('/').slice(-2).join('/'))) run(new URL('./', import.meta.url), CONFIG);
