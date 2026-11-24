import { DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { J2_604_NOTICE, SECTION_SCOPE_NOTICES } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';

export const DERIVED_J2 = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const W13_WS_EXCERPTS = 'docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt';

function makeHaoPalaceSpecs(starId, starLabelVi, witnesses, includeDienTrach = false) {
  const isDai = starId === 'dai_hao';
  const idPrefix = isDai ? 13 : 19;
  const w12 = isDai
    ? { phu_the: 'W12-SRC-07', tu_tuc: 'W12-SRC-10', phu_mau: 'W12-SRC-06' }
    : { phu_the: 'W12-SRC-40', tu_tuc: 'W12-SRC-43', phu_mau: 'W12-SRC-39' };
  const tag = isDai ? 'DAI_HAO' : 'TIEU_HAO';

  const specs = [
    {
      discoveryId: `W13-SRC-${idPrefix}`,
      wave12TrackALineage: w12.phu_the,
      starId,
      palace: 'phu_the',
      sourceId: 'TOAN_THU_J2',
      filePath: DERIVED_J2,
      startLine: 579,
      endLine: 580,
      clause: '太陽廟旺遲娶吉，早娶克，因妻得貴，與天梁同加左右招賢明之妻，\n太陰同內助，巨門同無羊陀火鈴空劫不克，有此四殺，反空劫定克，遇耗非禮成婚。',
      requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
      extraBlocked: [
        'COHOST_THAI_DUONG_THAI_AM_AND_MALEFIC_COMBINATOR',
        'P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING',
      ],
      unresolvedKey: `J2_579_${tag}_PHU_THE_HAO_IDENTITY_AND_COHOST_SCOPE`,
      valence: 'UNFAVOURABLE',
      positiveClausesVi: [],
      adverseClausesVi: [
        'Theo quyển 2 mục Phu Thê Cung (Thái Dương gặp Hao thì phi lễ thành hôn; Thái Âm thêm Kình Đà, Hỏa Linh, Không Kiếp, Hao, Kỵ thì dù không hình khắc cũng chủ sinh ly), đối chiếu Vấn Thái Dương và Đẩu Số Chuẩn Thằng bản chính xác (gặp Kình Dương, Hao, Sát thì hại, thê thiếp cũng vậy), sao Hao tại cung Phu Thê đều mang chiều bất lợi.',
      ],
      paragraphs: [
        `Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Phu Thê Cung, đối chiếu phần hỏi đáp Thái Dương và Đẩu Số Chuẩn Thằng ở quyển 1), khi xét sao Hao (diện ${starLabelVi} / Song Hao) hội cùng Thái Dương thì sách chép gặp Hao chủ kết hôn trái lễ nghi, còn khi đi cùng Thái Âm và nhóm Kình Đà, Hỏa Linh, Không Kiếp, Kỵ thì không hình khắc cũng chủ sinh ly; bản đối chiếu chính xác của Đẩu Số Chuẩn Thằng chép gặp Kình Dương, Hao, Sát thì hại và cung thê thiếp cũng vậy, thống nhất chiều hung giữa các thiên.`,
      ],
      conditionExtra: `Câu nguồn dùng chữ Hao đơn lẻ trong chuỗi hung tinh tại cung Phu Thê cùng Thái Dương hoặc Thái Âm, cần phân định rạch ròi ${starLabelVi} với sao Hao đối xứng.`,
      exclusionVi: `Giữ trạng thái chưa xác định cho đến khi có quyết nghị định danh chữ Hao đơn lẻ (phân biệt ${starLabelVi}, sao Hao còn lại và quy ước nhóm Song Hao) cùng điều kiện đồng hội Thái Dương, Thái Âm tại cung Phu Thê.`,
      cautionVi: 'Các nhận định về phi lễ thành hôn hay sinh ly phản ánh lễ giáo và cách luận cổ truyền trong sách cổ, không dùng để kết luận hôn nhân của một cá nhân.',
      attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2 mục Phu Thê Cung, đối chiếu quyển 1 Đẩu Số Chuẩn Thằng và hỏi đáp Thái Dương).',
      hostUnresolved: witnesses.phu_the.host,
      negative: witnesses.phu_the.neg,
    },
    {
      discoveryId: `W13-SRC-${idPrefix + 1}`,
      wave12TrackALineage: w12.tu_tuc,
      starId,
      palace: 'tu_tuc',
      sourceId: 'TOAN_THU_J2',
      filePath: DERIVED_J2,
      startLine: 628,
      endLine: 628,
      clause: '羊陀陷宮孤單，加吉星廟旺有一人，如對宮有吉星多無殺沖，亦有三四人，見耗殺忌，在本宮絕嗣。',
      requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
      extraBlocked: [
        'HAO_SHA_JI_COMBINATOR_AT_BEN_GONG',
        'P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING',
      ],
      unresolvedKey: `J2_628_${tag}_TU_TUC_HAO_IDENTITY_AND_COMBINATOR_SCOPE`,
      valence: 'UNFAVOURABLE',
      positiveClausesVi: [],
      adverseClausesVi: [
        'Theo quyển 2 mục Tử Nữ Cung (Kình Đà tại bản cung gặp Hao, Sát, Kỵ thì cổ văn ghi tượng tuyệt tự), đối chiếu Hình Tính Phú (cung tự tục thêm ác tinh, Kỵ, Hao là không tốt đẹp) và Đẩu Số Chuẩn Thằng bản chính xác (gặp Kình Dương, Hao, Sát thì hại), sao Hao tại cung Tử Tức đều mang sắc thái bất lợi về đường con cái theo cổ thư.',
      ],
      paragraphs: [
        `Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Tử Nữ Cung, đối chiếu Hình Tính Phú và Đẩu Số Chuẩn Thằng ở quyển 1), khi Kình Dương, Đà La tại bản cung Tử Tức gặp thêm sao Hao (diện ${starLabelVi} / Song Hao), Sát và Kỵ thì sách cổ ghi nhận tượng tuyệt tự tại bản cung; Hình Tính Phú cũng chép cung tự tục thêm ác tinh, Kỵ, Hao là không tốt đẹp và Đẩu Số Chuẩn Thằng chép gặp Kình Dương, Hao, Sát thì hại.`,
      ],
      conditionExtra: `Câu nguồn nêu rõ tại bản cung Tử Tức hội Kình Đà cùng Hao, Sát, Kỵ; cần phân định chữ Hao thuộc ${starLabelVi} hay Song Hao và tuân thủ đầy đủ cảnh báo cung Tử Tức.`,
      exclusionVi: `Giữ trạng thái chưa xác định cho đến khi có quyết nghị định danh chữ Hao đơn lẻ đối với ${starLabelVi} và quy ước tổ hợp Kình Đà – Hao – Sát – Kỵ tại bản cung Tử Tức.`,
      cautionVi: 'Đây là biểu tượng cổ văn về đường con cái trong sách xưa, tuyệt đối không dùng để đưa ra kết luận y khoa hay dự đoán chắc chắn về khả năng sinh sản của một cá nhân.',
      attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2 mục Tử Nữ Cung, đối chiếu quyển 1 Hình Tính Phú và Đẩu Số Chuẩn Thằng).',
      relationExtra: `${SECTION_SCOPE_NOTICES.tu_tuc.text} ${J2_604_NOTICE.text}`,
      hostUnresolved: witnesses.tu_tuc.host,
      negative: witnesses.tu_tuc.neg,
    },
    {
      discoveryId: `W13-SRC-${idPrefix + 2}`,
      wave12TrackALineage: w12.phu_mau,
      starId,
      palace: 'phu_mau',
      sourceId: 'TOAN_THU_WIKISOURCE_J1',
      filePath: W13_WS_EXCERPTS,
      startLine: 3,
      endLine: 3,
      clause: '陀耗囚之星守父母之纏，決然破祖刑傷。',
      requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
      extraBlocked: [
        'COHOST_DA_LA_AND_LIEM_TRINH_TU_TINH',
        'P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING',
      ],
      unresolvedKey: `J1_86_${tag}_PHU_MAU_HAO_IDENTITY_AND_COHOST_SCOPE`,
      valence: 'UNFAVOURABLE',
      positiveClausesVi: [],
      adverseClausesVi: [
        'Theo Hình Tính Phú ở quyển 1 Toàn Thư, khi các sao Đà La, Hao và Tù tinh (Liêm Trinh) tọa thủ cung Phụ Mẫu thì sách cổ luận chủ về phá tán tổ nghiệp và hình thương song thân.',
      ],
      paragraphs: [
        `Theo Hình Tính Phú trong Tử Vi Đẩu Số Toàn Thư (quyển 1), câu Đà Hao Tù chi tinh thủ Phụ Mẫu chi triền luận rằng khi Đà La, sao Hao (diện ${starLabelVi} / Song Hao) và Tù tinh (Liêm Trinh) tọa thủ tại cung Phụ Mẫu thì cổ thư đánh giá chủ về phá tổ nghiệp và hình thương đối với song thân.`,
      ],
      conditionExtra: `Câu phú nêu đồng thời ba sao Đà La, Hao và Tù tinh (Liêm Trinh) tọa thủ cung Phụ Mẫu; cần phân định chữ Hao cho ${starLabelVi} và giữ kèm cảnh báo cung Phụ Mẫu.`,
      exclusionVi: `Giữ trạng thái chưa xác định cho đến khi có quyết nghị định danh chữ Hao đơn lẻ cho ${starLabelVi} cùng điều kiện đồng hội Đà La và Liêm Trinh tại cung Phụ Mẫu.`,
      cautionVi: 'Lời phú về phá tổ hình thương là cách diễn đạt truyền thống về lục thân trong cổ thư, tuyệt đối không dùng để dự báo sức khỏe hay sinh mệnh song thân của một cá nhân.',
      attributionVi: 'Theo Hình Tính Phú trong Tử Vi Đẩu Số Toàn Thư (quyển 1).',
      relationExtra: SECTION_SCOPE_NOTICES.phu_mau.text,
      hostUnresolved: witnesses.phu_mau.host,
      negative: witnesses.phu_mau.neg,
    },
    {
      discoveryId: `W13-SRC-${idPrefix + 3}`,
      starId,
      palace: 'tai_bach',
      sourceId: 'TOAN_THU_J2',
      filePath: DERIVED_J2,
      startLine: 648,
      endLine: 648,
      clause: '天相富足，紫微同財氣橫進，武曲同加四殺百工生財，廉貞同商賈生財，加羊陀火鈴空劫耗忌，成敗無積聚。',
      requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
      extraBlocked: [
        'COMPOUND_MALEFIC_LIST_COMBINATOR',
        'P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING',
      ],
      unresolvedKey: `J2_648_${tag}_TAI_BACH_HAO_IDENTITY_AND_MALEFIC_SCOPE`,
      valence: 'MIXED',
      positiveClausesVi: [
        'Riêng ở mục Lộc Tồn tại cung Tài Bạch (quyển 2), khi gặp chuỗi sát tinh gồm Kình Đà, Hỏa Linh, Không Kiếp, Hao, Kỵ thì sách cổ luận là trước không sau có (về sau vẫn tạo lập được tài sản).',
      ],
      adverseClausesVi: [
        'Ở các mục Thiên Tướng và Tả Phụ – Hữu Bật tại cung Tài Bạch, thêm chuỗi sát tinh gồm Hao và Kỵ khiến tiền tài thành bại thất thường, không tích tụ; ở mục Liêm Trinh gặp Hao cùng Địa Không, Địa Kiếp thì thường hao tài do việc cửa quan.',
      ],
      paragraphs: [
        `Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Tài Bạch Cung), khi sao Hao (diện ${starLabelVi} / Song Hao) xuất hiện trong chuỗi hung sát gồm Kình Đà, Hỏa Linh, Không Kiếp, Hao, Kỵ cùng Thiên Tướng hay Tả Phụ – Hữu Bật thì tiền tài thành bại không tích tụ được, đi cùng Liêm Trinh và Không Kiếp thì dễ hao tài vì dính dáng cửa quan; riêng khi đi cùng Lộc Tồn thì sách cổ luận là trước không sau có, cho thấy cả chiều hao tán lẫn khả năng gây dựng về sau.`,
      ],
      conditionExtra: `Chứng cứ trải rộng qua bốn mục Thiên Tướng, Tả Hữu, Liêm Trinh và Lộc Tồn tại cung Tài Bạch; ở mục Liêm Trinh chữ cửa quan là nha môn chứ không phải tên phụ tinh, còn chữ Không đi cùng Kiếp chỉ Địa Không.`,
      exclusionVi: `Giữ trạng thái chưa xác định cho đến khi có quyết nghị định danh chữ Hao đơn lẻ cho ${starLabelVi} và quy ước tổ hợp chuỗi sát tinh tại cung Tài Bạch.`,
      cautionVi: 'Các câu luận về thành bại hay tích tụ tài sản phản ánh cách đánh giá tài vận truyền thống trong sách cổ, không cấu thành tư vấn hay dự báo tài chính cá nhân.',
      attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Tài Bạch Cung).',
      hostUnresolved: witnesses.tai_bach.host,
      negative: witnesses.tai_bach.neg,
    },
    {
      discoveryId: `W13-SRC-${idPrefix + 4}`,
      starId,
      palace: 'no_boc',
      sourceId: 'TOAN_THU_J2',
      filePath: DERIVED_J2,
      startLine: 729,
      endLine: 729,
      clause: '左輔獨守旺相一呼百諾，加羊陀火鈴空劫耗忌背主難招。',
      requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
      extraBlocked: [
        'COMPOUND_MALEFIC_LIST_COMBINATOR',
        'P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING',
      ],
      unresolvedKey: `J2_729_${tag}_NO_BOC_HAO_IDENTITY_AND_MALEFIC_SCOPE`,
      valence: 'UNFAVOURABLE',
      positiveClausesVi: [],
      adverseClausesVi: [
        'Theo quyển 2 mục Nô Bộc Cung (các mục Tả Phụ, Hữu Bật, Lộc Tồn, Linh Tinh), khi thêm chuỗi sát tinh có sao Hao và Hóa Kỵ thì thuộc hạ kém đắc lực, khó chiêu mộ, dễ phản chủ hoặc trộm tài sản bỏ đi.',
      ],
      paragraphs: [
        `Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Nô Bộc Cung), qua bốn mục Tả Phụ, Hữu Bật, Lộc Tồn và Linh Tinh, khi cung Nô Bộc gia hội chuỗi sát tinh có sao Hao (diện ${starLabelVi} / Song Hao) và Hóa Kỵ thì sách cổ luận bề dưới hoặc thuộc hạ kém đắc lực, khó quy tụ, thậm chí dễ phản chủ hoặc mang tài sản bỏ trốn theo bối cảnh xã hội thời xưa.`,
      ],
      conditionExtra: `Bốn mục trong quyển 2 đều đặt sao Hao trong chuỗi sát tinh (Kình Đà, Hỏa Linh, Không Kiếp, Hao, Kỵ) tại cung Nô Bộc, cần phân định ${starLabelVi} và quy ước hội nhóm.`,
      exclusionVi: `Giữ trạng thái chưa xác định cho đến khi có quyết nghị định danh chữ Hao đơn lẻ cho ${starLabelVi} cùng điều kiện tổ hợp chuỗi sát tinh tại cung Nô Bộc.`,
      cautionVi: 'Cách gọi nô bộc phản chủ hay trộm tài phản ánh quan hệ gia nhân thời phong kiến trong cổ thư, chỉ mang tính tư liệu văn bản và không dùng để quy chụp cộng sự hay người xung quanh.',
      attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Nô Bộc Cung).',
      hostUnresolved: witnesses.no_boc.host,
      negative: witnesses.no_boc.neg,
    },
    {
      discoveryId: `W13-SRC-${idPrefix + 5}`,
      starId,
      palace: 'phuc_duc',
      sourceId: 'TOAN_THU_J2',
      filePath: DERIVED_J2,
      startLine: 798,
      endLine: 798,
      clause: '天府安靜享福，紫微同快樂，廉貞同身安心忙，武曲同早年更辛苦，中晚安樂享福，加羊陀火鈴空劫耗忌勞苦過日。',
      requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
      extraBlocked: [
        'COMPOUND_MALEFIC_LIST_COMBINATOR',
        'P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING',
      ],
      unresolvedKey: `J2_798_${tag}_PHUC_DUC_HAO_IDENTITY_AND_MALEFIC_SCOPE`,
      valence: 'UNFAVOURABLE',
      positiveClausesVi: [],
      adverseClausesVi: [
        'Theo quyển 2 mục Phúc Đức Cung (Thiên Phủ và Thái Dương nữ mệnh), khi gia hội chuỗi sát tinh gồm Kình Đà, Hỏa Linh, Không Kiếp, Hao, Kỵ thì cuộc sống vất vả lao khổ qua ngày hoặc trọn đời kém tốt đẹp.',
      ],
      paragraphs: [
        `Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Phúc Đức Cung), khi Thiên Phủ hoặc Thái Dương (nữ mệnh) tại cung Phúc Đức gặp thêm chuỗi sát tinh gồm Kình Đà, Hỏa Linh, Không Kiếp, sao Hao (diện ${starLabelVi} / Song Hao) và Hóa Kỵ thì sách cổ luận chủ về vất vả lao khổ qua ngày, trọn đời khó được an nhàn trọn vẹn.`,
      ],
      conditionExtra: `Hai mục Thiên Phủ và Thái Dương nữ mệnh tại cung Phúc Đức đều ghép sao Hao trong chuỗi hung sát; cần phân định chữ Hao đối với ${starLabelVi}.`,
      exclusionVi: `Giữ trạng thái chưa xác định cho đến khi có quyết nghị định danh chữ Hao đơn lẻ cho ${starLabelVi}, điều kiện tổ hợp chuỗi sát tinh và phạm vi nữ mệnh ở mục Thái Dương.`,
      cautionVi: 'Nhận định về sự lao khổ hay an nhàn trong sách cổ chỉ có ý nghĩa đối chiếu cổ văn, không cấu thành kết luận chắc chắn về đời sống tinh thần của một cá nhân.',
      attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Phúc Đức Cung).',
      hostUnresolved: witnesses.phuc_duc.host,
      negative: witnesses.phuc_duc.neg,
    },
  ];

  if (includeDienTrach) {
    specs.push({
      discoveryId: 'W13-SRC-25',
      starId: 'tieu_hao',
      palace: 'dien_trach',
      sourceId: 'TOAN_THU_J2',
      filePath: DERIVED_J2,
      startLine: 779,
      endLine: 779,
      clause: '破軍在子午宮守祖業榮昌，但見有進退，加羊陀火鈴退祖田少，紫微同有見成家業，廉貞同先破後有置，耗忌全無。',
      requiredDecisions: [DK.SUP_GRP, DK.SUP_ZONE],
      extraBlocked: [
        'P2_HAO_IDENTITY_DAI_HAO_VS_TIEU_HAO_BINDING',
        'PHA_QUAN_VS_LIEM_PHA_SCOPE',
      ],
      unresolvedKey: 'J2_779_TIEU_HAO_DIEN_TRACH_HAO_IDENTITY_AND_PHA_QUAN_SCOPE',
      valence: 'UNFAVOURABLE',
      positiveClausesVi: [],
      adverseClausesVi: [
        'Theo quyển 2 mục Điền Trạch Cung (mục Phá Quân), khi gặp thêm sao Hao và Hóa Kỵ thì sách cổ luận hoàn toàn không giữ được điền sản.',
      ],
      paragraphs: [
        'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Điền Trạch Cung, mục Phá Quân), sau khi nêu Phá Quân (hoặc cặp Liêm Trinh – Phá Quân) tại cung Điền Trạch có thể giữ hoặc tạo lập nhà đất sau biến động, sách chốt rằng nếu gặp thêm sao Hao (diện Tiểu Hao / Song Hao) và Hóa Kỵ thì hoàn toàn không còn điền sản; do chủ tinh của mục đã là Phá Quân nên chữ Hao tại đây chứng minh rõ ràng quy chiếu sang phụ tinh Hao chứ không phải biệt hiệu của Phá Quân.',
      ],
      conditionExtra: 'Câu nguồn nằm dưới mục Phá Quân tại cung Điền Trạch gặp thêm sao Hao và Hóa Kỵ, là chứng cứ ngữ pháp nội tại tách chữ Hao khỏi Phá Quân nhưng vẫn cần phân định ranh giới giữa Tiểu Hao và Đại Hao.',
      exclusionVi: 'Giữ trạng thái chưa xác định cho đến khi có quyết nghị định danh chữ Hao giữa Tiểu Hao và Đại Hao cũng như phạm vi áp dụng cho Phá Quân hay riêng cặp Liêm Trinh – Phá Quân tại cung Điền Trạch.',
      cautionVi: 'Cách nói hoàn toàn không có điền sản là lối ước lệ mạnh trong cổ thư về sự hao tán sản nghiệp, không phải dự báo bất động sản hay tài sản cá nhân.',
      attributionVi: 'Theo Tử Vi Đẩu Số Toàn Thư (quyển 2, mục Điền Trạch Cung).',
      hostUnresolved: witnesses.dien_trach.host,
      negative: witnesses.dien_trach.neg,
    });
  }

  return Object.freeze(specs);
}

const DAI_HAO_WITNESSES = Object.freeze({
  phu_the: {
    host: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 10, branchName: 'Dậu' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 11, branchName: 'Tuất' },
  },
  tu_tuc: {
    host: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 10, branchName: 'Dậu' },
    neg: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 9, branchName: 'Thân' },
  },
  phu_mau: {
    host: { day: 1, month: 1, year: 1978, hour: 8, gender: 1, branchId: 10, branchName: 'Dậu' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 2, branchName: 'Sửu' },
  },
  tai_bach: {
    host: { day: 1, month: 1, year: 1978, hour: 22, gender: 1, branchId: 10, branchName: 'Dậu' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 9, branchName: 'Thân' },
  },
  no_boc: {
    host: { day: 1, month: 1, year: 1978, hour: 16, gender: 1, branchId: 10, branchName: 'Dậu' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 6, branchName: 'Tị' },
  },
  phuc_duc: {
    host: { day: 1, month: 1, year: 1978, hour: 10, gender: 1, branchId: 10, branchName: 'Dậu' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 3, branchName: 'Dần' },
  },
});

const TIEU_HAO_WITNESSES = Object.freeze({
  phu_the: {
    host: { day: 1, month: 1, year: 1978, hour: 14, gender: 1, branchId: 4, branchName: 'Mão' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 11, branchName: 'Tuất' },
  },
  tu_tuc: {
    host: { day: 1, month: 1, year: 1978, hour: 12, gender: 1, branchId: 4, branchName: 'Mão' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 10, branchName: 'Dậu' },
  },
  phu_mau: {
    host: { day: 1, month: 1, year: 1978, hour: 20, gender: 1, branchId: 4, branchName: 'Mão' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 2, branchName: 'Sửu' },
  },
  tai_bach: {
    host: { day: 1, month: 1, year: 1978, hour: 10, gender: 1, branchId: 4, branchName: 'Mão' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 9, branchName: 'Thân' },
  },
  no_boc: {
    host: { day: 1, month: 1, year: 1978, hour: 4, gender: 1, branchId: 4, branchName: 'Mão' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 6, branchName: 'Tị' },
  },
  phuc_duc: {
    host: { day: 1, month: 1, year: 1978, hour: 22, gender: 1, branchId: 4, branchName: 'Mão' },
    neg: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 3, branchName: 'Dần' },
  },
  dien_trach: {
    host: { day: 1, month: 1, year: 1978, hour: 0, gender: 1, branchId: 4, branchName: 'Mão' },
    neg: { day: 1, month: 1, year: 1978, hour: 2, gender: 1, branchId: 3, branchName: 'Dần' },
  },
});

export const R2C_SPECS = makeHaoPalaceSpecs('dai_hao', 'Đại Hao', DAI_HAO_WITNESSES, false);
export const R2D_SPECS = makeHaoPalaceSpecs('tieu_hao', 'Tiểu Hao', TIEU_HAO_WITNESSES, true);
