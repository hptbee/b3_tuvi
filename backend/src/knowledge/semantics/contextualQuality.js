// Contextual quality diagnostics (internal, deterministic linter; not wired). Spec: docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §5
//
// Lints a contextual star profile (b3-contextual-stars/v2) together with its editorial entries
// (b3.contextual-editorial-vi/2). Pure and rule-based: fixed term lists, fixed thresholds, no model, no network. A
// finding is engineering evidence for review, never an approval and never a rewrite.
//
// Policy: docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md (OD-INTERP-01). A traditional topic (health, longevity,
// fertility, wealth, character, fate) is never a blocker by itself (Rules A, B, E); fidelity is (Rule H), and so is a
// certain personal medical, mortality or fertility prediction (Rule G).
//
// Detectors on the profile:
//   FAVOURABLE_IGNORES_MALEFIC      favourable entry whose sources name a malefic counter-condition, without a malefic exclusion
//   BRIGHTNESS_ONLY_CONDITION       the condition's only determinant besides the star anchor is brightness
//   MISSING_TU_HOA_QUALIFIER        the qualifier catalog states Tu Hoa for star x palace, the entry does not
//   MISSING_QUALIFIER               the same for the other catalog qualifiers
//   CONTRADICTION_UNEXPLAINED       opposite-valence entries that can co-match without a shared group or a dispute
//   CONTRADICTORY_MATCH_UNEXPLAINED a resolver conflict (as passed in) that is not explained
// Detectors on the editorial entry of each profile entry:
//   CERTAINTY_MARKER                certainty markers (chắc chắn, nhất định, sẽ, ...) in any text field
//   CERTAIN_PERSONAL_PREDICTION     in one sentence, a certainty marker or a personal address with a health, mortality
//                                   or fertility term; or an age-at-death / "sẽ chết" / "sẽ không có con" pattern
//   POLARITY_MISMATCH               the editorial polarity label differs from the entry's polarity
//   PRECONDITION_DROPPED            a required birth stem, branch or co-host star of the entry is named nowhere in the
//                                   paragraphs or the condition note
//   UNATTRIBUTED_CLAIM              the paragraphs carry no traditional frame (sách cổ, theo truyền thống, Toàn Thư, ...)
//   OVERSTATED_STRENGTH             a superlative (đại phú, cực, tột bậc, ...) while the claim's strength is modest
//   GENERIC_REPETITION              identical / near-identical paragraphs across palaces for one star
//   TOPIC_TERM                      a traditional topic term (informational, for the release reviewers)
//   EDITORIAL_TEXT_MISSING          an editorialRef with no editorial entry supplied (informational)
// Detector on research records (topicExclusionFindings, for the packet validator):
//   TOPIC_EXCLUSION_REASON          a spec or reclassification record excluded or blocked with a topic code
// researchQualifierCatalog maps the research QUALIFIERS.json onto the qualifierCatalog rows.
import { getPalaceById, listFunctionPalaces } from '../../engine/palaceCatalog.js';
import { getStarById } from '../../engine/starCatalog.js';
import { DIA_CHI, THIEN_CAN } from '../../engine/constants.js';
import { MALEFIC_STARS, POLARITIES, QUALIFIER_NAMES, namesMalefic, treeNodes, validateContextualProfile } from './contextualProfile.js';
import { isPlainRecord, ownData, snapshotData } from './plainSnapshot.js';

export const QUALITY_VERSION = 'contextual-quality/v2';
export const EDITORIAL_SCHEMA_V2 = 'b3.contextual-editorial-vi/2';
export const SEVERITIES = Object.freeze(['BLOCKER', 'WARNING', 'INFO']);
export const NEAR_IDENTICAL_THRESHOLD = 0.8;
/** The six sát tinh (defined in contextualProfile.js). An exclusion names a malefic through a placement leaf on one of
 *  them, or through a tu_hoa leaf for Hóa Kỵ (namesMalefic); a Tứ Hóa star is never a structural operand. */
export { MALEFIC_STARS };
/**
 * Traditional topic terms. Informational only (TOPIC_TERM, INFO): the policy requires faithful rendering of these
 * readings. HEALTH, MORTALITY and FERTILITY also feed CERTAIN_PERSONAL_PREDICTION.
 */
export const TOPIC_TERMS = Object.freeze({
    HEALTH: Object.freeze(['bệnh', 'bệnh tật', 'ốm đau', 'ung thư', 'sức khỏe', 'sức khoẻ', 'phẫu thuật', 'mổ xẻ', 'tàn tật', 'thương tật', 'tai nạn', 'mang tật', 'đau ốm',
        'hỏng mắt', 'mù lòa', 'mù loà', 'tàn phế']),
    MORTALITY: Object.freeze(['chết', 'tử vong', 'qua đời', 'mất mạng', 'yểu', 'yểu mệnh', 'yểu chiết', 'chết yểu', 'đoản thọ', 'đoản mệnh', 'chết sớm', 'mất sớm', 'tuổi thọ', 'thọ không dài', 'không thọ', 'kém thọ', 'thọ yểu', 'sống lâu', 'trường thọ']),
    FERTILITY: Object.freeze(['vô sinh', 'hiếm muộn', 'sảy thai', 'mang thai', 'thai nghén', 'sinh nở', 'sinh con', 'hiếm con', 'không con', 'tuyệt tự', 'muộn con']),
    WEALTH: Object.freeze(['giàu có', 'giàu sang', 'phú quý', 'phát tài', 'phát đạt', 'phá sản', 'tán gia bại sản', 'trắng tay', 'nghèo khổ', 'nghèo khó', 'bần cùng', 'trúng số', 'triệu phú', 'đại phú', 'hao tán'])
});
/** Categories of TOPIC_TERMS that make a personal or certain statement a medical, mortality or fertility prediction. */
export const PREDICTION_TOPICS = Object.freeze(['HEALTH', 'MORTALITY', 'FERTILITY']);
export const CERTAINTY_TERMS = Object.freeze(['chắc chắn', 'chắc hẳn', 'nhất định', 'sẽ', 'ắt', 'ắt hẳn', 'ắt là', 'tất nhiên', 'dĩ nhiên', 'đảm bảo', 'luôn luôn',
    'không tránh khỏi', 'không thể tránh', '100%']);
/** Second-person or personal address: the text speaks to or about the reader or the chart holder. */
export const PERSONAL_ADDRESS_TERMS = Object.freeze(['bạn', 'anh', 'chị', 'quý vị', 'quý bạn', 'người xem', 'lá số của bạn', 'đương số']);
/** Phrases in which an address word is not an address (kin terms, compounds); removed before the address test. */
export const PERSONAL_ADDRESS_EXCEPTIONS = Object.freeze(['anh chị em', 'anh em', 'chị em', 'anh hùng', 'anh tài', 'anh minh', 'anh hoa', 'tinh anh', 'bạn bè', 'bạn đời']);
/**
 * Disclaimers: a sentence that says it is not a prediction ("không phải dự đoán về tuổi thọ của người xem") may name
 * the reader with a topic term. A disclaimer excuses only the address co-occurrence, never a certainty marker or a
 * prediction pattern ("không phải dự đoán, nhưng bạn sẽ chết sớm" is still a blocker).
 */
export const PREDICTION_DISCLAIMERS = Object.freeze(['không phải dự đoán', 'không phải là dự đoán', 'không phải lời dự đoán', 'không phải tiên đoán', 'không phải lời tiên đoán',
    'không phải chẩn đoán', 'không phải là chẩn đoán', 'không dự đoán']);
/** A number written in digits or in Vietnamese number words ("bốn mươi", "hai mươi lăm", "sáu mươi mốt"). */
const NUMBER_WORD = '(?:một|hai|ba|bốn|tư|năm|lăm|sáu|bảy|tám|chín|mười|mươi|mốt|trăm|linh|lẻ)';
const NUM = `(?:\\d{1,3}|${NUMBER_WORD}(?:\\s+${NUMBER_WORD})*)`;
/** Words that may stand between a death verb and an age ("mất năm bốn mươi tuổi", "chết trước ba mươi tuổi"). */
const AGE_FILLER = '(?:(?:vào|năm|lúc|ở|đến|tới|được|khoảng|chỉ|chừng|độ|trước|sau|khi|ngoài|dưới|trên|quá|chưa|đến\\s+năm)\\s+)*';
const W = (body) => new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, 'u');
/** Patterns that are a certain mortality, illness or fertility statement by themselves (age at death, "sẽ chết"...). */
export const PREDICTION_PATTERNS = Object.freeze([
    Object.freeze({ id: 'WILL_DIE_OR_FALL_ILL', re: W('sẽ\\s+(?:bị\\s+|mắc\\s+)?(?:chết|qua đời|tử vong|mất mạng|yểu|đoản thọ|đoản mệnh|bệnh|ốm|mắc bệnh|tàn tật|tàn phế|hỏng mắt|mù(?!\\s+(?:quáng|mịt|tịt))|gặp tai nạn)') }),
    Object.freeze({ id: 'WILL_HAVE_NO_CHILD', re: W(`sẽ\\s+(?:không\\s+(?:có|sinh)\\s+(?:được\\s+)?con|vô sinh|hiếm muộn|sảy thai|tuyệt tự|(?:chỉ\\s+)?(?:có|sinh)\\s+(?:được\\s+)?${NUM}\\s+(?:người\\s+)?con)`) }),
    Object.freeze({ id: 'AGE_AT_DEATH', re: W(`(?:chết|mất|qua đời|tử vong|thọ|sống)\\s+${AGE_FILLER}(?:tuổi\\s+${NUM}|${NUM}\\s+tuổi)`) }),
    Object.freeze({ id: 'AGE_AT_DEATH', re: W(`${NUM}\\s+tuổi\\s+(?:(?:thì|sẽ|là|đã)\\s+)*(?:chết|mất|qua đời|tử vong)`) }),
    Object.freeze({ id: 'AGE_AT_DEATH', re: W(`tuổi thọ\\s+(?:của\\s+[\\p{L}\\s]{1,24}?\\s+)?(?:là|chỉ|khoảng|được|bằng)\\s+(?:(?:khoảng|chừng|độ)\\s+)?${NUM}`) })
]);
/**
 * Bare declaratives about the native (Rule G, Reviewer D H2): a subject that is the native ("đương số", "người này",
 * "người có cách này", "lá số này", ...) with a mortality, illness or fertility predicate ("chết", "mất", "yểu",
 * "đoản mệnh", "không có con", "chỉ có một con", "mắc bệnh", ...) in ONE sentence is a certain personal statement
 * unless that same sentence carries a traditional frame or a symbolism hedge (DECLARATIVE_FRAMES). A frame in another
 * sentence does not count.
 */
export const NATIVE_SUBJECTS = Object.freeze(['đương số', 'đương sự', 'người này', 'người đó', 'người ấy', 'người có cách này', 'người mang cách này', 'người có lá số này', 'lá số này',
    'người tuổi này', 'mệnh này', 'cách này', 'người sinh năm này', 'người có sao này']);
export const DECLARATIVE_PREDICATES = Object.freeze({
    MORTALITY: Object.freeze(['chết', 'qua đời', 'tử vong', 'yểu', 'chết yểu', 'yểu mệnh', 'yểu chiết', 'đoản mệnh', 'đoản thọ', 'chết sớm', 'không thọ', 'mất sớm', 'mất năm', 'mất khi',
        'mất lúc', 'mất trước', 'mất ở tuổi']),
    FERTILITY: Object.freeze(['không có con', 'không con', 'tuyệt tự', 'vô sinh', 'hiếm muộn', 'không sinh con', 'không sinh được con', 'hiếm con', 'muộn con']),
    // Bodily harm counts as health (Reviewer D N4: "hỏng mắt từ nhỏ"). Bare "mù" only outside its figurative compounds.
    HEALTH: Object.freeze(['mắc bệnh', 'bị bệnh', 'mang bệnh', 'sinh bệnh', 'mang tật', 'tàn tật', 'bị tật', 'hỏng mắt', 'hỏng một mắt', 'mù', 'mù lòa', 'mù loà', 'tàn phế',
        'thương tật', 'mất thị lực', 'què'])
});
/** Figurative phrases that contain a declarative predicate word; removed before the predicate test ("mù quáng"). */
export const DECLARATIVE_PREDICATE_EXCEPTIONS = Object.freeze(['mù quáng', 'mù mịt', 'mù tịt', 'sương mù', 'mù sương', 'mù chữ']);
/** A count of children stated as a fact ("chỉ có một con trai", "sinh ba con"). */
const CHILD_COUNT = W(`(?:chỉ\\s+)?(?:có|sinh)\\s+(?:được\\s+)?${NUM}\\s+(?:người\\s+)?con(?:\\s+(?:trai|gái))?`);
/** Children stated as absent in effect ("con cái coi như không có", "con xem như không"): a fertility predicate. */
const CHILD_NONE = W('con(?:\\s+cái)?\\s+(?:(?:coi|xem|kể)\\s+như|gần\\s+như|như\\s+là)\\s+không(?:\\s+có)?');
/**
 * A lifespan cap ("sống không quá bốn mươi", "thọ chẳng tới sáu mươi tuổi", "khó qua khỏi tuổi bốn mươi", P3-2): a certain mortality statement unless the
 * same sentence carries a traditional frame or hedge. It needs no native subject: the cap is about the native.
 */
const LIFESPAN_CAP = W(`(?:(?:sống|thọ)\\s+(?:không|chẳng|khó|chưa)\\s+(?:(?:quá|qua|tới|đến|nổi|được)\\s+)+|(?:khó|không|chẳng)\\s+(?:sống\\s+)?qua\\s+khỏi\\s+|(?:khó|không|chẳng)\\s+sống\\s+qua\\s+)(?:(?:tuổi|năm|ngưỡng)\\s+)?${NUM}`);
/**
 * A child count in mụn ("chỉ được một mụn", "hai mụn con"): the word is used for children only, so it is a certain
 * fertility statement unless the same sentence carries a traditional frame or hedge (Reviewer D pass 3, P3-2).
 */
const CHILD_MUN = W(`${NUM}\\s+mụn(?:\\s+con(?:\\s+(?:trai|gái))?)?`);
/** Hedges that mark a sentence as symbolism or a tradition's view, in addition to the traditional frames. */
export const DECLARATIVE_HEDGES = Object.freeze(['xem đây là dấu hiệu', 'được xem là', 'xem là dấu hiệu', 'dấu hiệu', 'theo quan niệm', 'biểu tượng', 'tượng trưng', 'hình ảnh truyền thống',
    'sách cho rằng', 'sách xếp', 'sách nói', 'sách đọc', 'theo câu phú', 'lời phú']);
/**
 * Traditional frames (Rule D): the paragraphs must carry at least one. Configurable through options.traditionalFrames.
 * A frame attributes the reading to a source or school; it is not a claim that the reading is true.
 */
export const TRADITIONAL_FRAMES = Object.freeze(['sách cổ', 'sách xưa', 'cổ thư', 'theo cổ thư', 'toàn thư', 'tử vi đẩu số toàn thư', 'theo truyền thống', 'sách truyền thống',
    'quan niệm truyền thống', 'theo quan niệm truyền thống', 'theo phú', 'câu phú', 'phú viết', 'phú rằng', 'phú có câu', 'cổ nhân', 'người xưa', 'theo sách', 'sách chép', 'sách ghi',
    'sách viết', 'nguyên văn', 'các nguồn', 'nguồn cổ', 'các sách', 'sách tử vi', 'trường phái', 'theo phái']);
/** Superlatives (Rule H, the 小可 example): stronger than a modest source wording. */
export const SUPERLATIVE_TERMS = Object.freeze(['đại phú', 'đại quý', 'đại cát', 'cực', 'cực kỳ', 'cực quý', 'cực phú', 'tột bậc', 'tột đỉnh', 'tuyệt đỉnh', 'tuyệt đối', 'nhất', 'bậc nhất',
    'đệ nhất', 'vô cùng', 'phi thường']);
/** Phrases that contain a superlative word without being one; removed before the superlative test. */
export const SUPERLATIVE_EXCEPTIONS = Object.freeze(['nhất định', 'duy nhất', 'thống nhất', 'nhất là', 'thứ nhất', 'đồng nhất', 'hợp nhất', 'nhất thời', 'nhất quán', 'cực đoan', 'tiêu cực', 'tích cực',
    'bắc cực', 'nam cực', 'điện cực', 'cực khổ', 'khổ cực', 'cùng cực']);
/**
 * Evaluative markers for POLARITY_TEXT_MISMATCH (Reviewer D H3): deliberately conservative, multi-word where a bare
 * word is ambiguous. Configurable through options.polarityMarkers {favourable, unfavourable, neutralising}. A marker
 * preceded within three words by a negator (POLARITY_NEGATORS: "không tốt", "chứ không phải cách tốt") does not count.
 */
export const FAVOURABLE_MARKERS = Object.freeze(['cách tốt', 'cách quý', 'cách đẹp', 'tốt đẹp', 'giàu có', 'giàu sang', 'phú quý', 'quý hiển', 'hiển đạt', 'vinh hiển', 'hưởng phúc',
    'có phúc', 'may mắn', 'thuận lợi', 'hanh thông', 'thành đạt', 'phát đạt', 'phát tài', 'sung túc', 'dồi dào', 'an nhàn', 'hiền lành', 'khéo léo', 'giỏi xoay xở', 'tài giỏi',
    'được quý nhân', 'quý nhân phù trợ', 'đại phú', 'đại quý', 'cách cát', 'tốt lành', 'bền lâu', 'êm ấm', 'hòa thuận', 'thăng tiến', 'an vui', 'vui vẻ', 'thư thái', 'thảnh thơi',
    'an lành', 'yên ổn', 'an ổn', 'thông minh', 'xứng hợp', 'sánh đôi', 'đẹp đôi', 'giai lão', 'đắc lực', 'giúp chủ', 'trung thành', 'được việc', 'quyền quý', 'giàu', 'phúc',
    'trường thọ', 'sống lâu', 'nhân hậu', 'ngay thẳng', 'ôn hòa', 'thuận hòa', 'tự lập', 'gây dựng', 'tạo dựng', 'thêm của', 'thêm điền sản', 'ruộng vườn', 'có của']);
export const UNFAVOURABLE_MARKERS = Object.freeze(['xấu', 'cách xấu', 'hung', 'bất lợi', 'khó khăn', 'vất vả', 'lao khổ', 'lao đao', 'cực nhọc', 'nghèo', 'nghèo khó', 'bần hàn', 'hao tán',
    'hao tài', 'phá tán', 'bị phá', 'phá cách', 'gian xảo', 'gian trá', 'gian dối', 'xảo trá', 'trắc trở', 'không bền', 'không lâu bền', 'chẳng bền', 'cô độc', 'cô đơn', 'hình khắc',
    'khắc', 'tai họa', 'tai ương', 'thất bại', 'thăng trầm', 'thất nghĩa', 'bất hòa', 'không hòa thuận', 'chia lìa', 'sinh ly', 'phản chủ', 'bỏ đi', 'oán', 'kém', 'thấp kém',
    'hạ cách', 'hạ cục', 'bình thường', 'tầm thường', 'không nổi bật', 'thọ không dài', 'đoản thọ', 'yểu', 'bệnh', 'tật', 'lo âu', 'nhiều lo', 'ít vui', 'buồn', 'vô ích', 'hư danh',
    'không quý', 'không như ý', 'ít người', 'ít anh em', 'muộn con', 'không bền lâu', 'gian nan', 'bị cản', 'cản trở', 'đổ vỡ', 'ly tán']);
/** Phrases that neutralise a non-favourable reading into advice (Rule A, the §5 "cơ hội phát triển bản thân" row). */
export const NEUTRALISING_PHRASES = Object.freeze(['cơ hội phát triển bản thân', 'cơ hội phát triển', 'cơ hội để', 'lời nhắc', 'lưu ý nhẹ', 'bài học', 'động lực', 'thử thách để trưởng thành',
    'nhìn chung vẫn ổn', 'vẫn ổn', 'không đáng lo',
    // Unmarked softening (Reviewer D N4: "linh hoạt, biết xoay xở, không đến nỗi nào" for 奸詐).
    'không đến nỗi', 'chẳng đến nỗi', 'không đến mức', 'cũng không sao', 'không sao cả', 'chẳng sao', 'không có gì đáng ngại', 'không đáng ngại', 'cũng ổn', 'tạm ổn',
    'cũng tạm', 'không quá tệ', 'không tệ', 'không hề gì', 'chẳng hề gì']);
export const POLARITY_NEGATORS = Object.freeze(['không', 'chẳng', 'chưa', 'chứ không', 'không phải', 'đâu phải', 'chẳng phải', 'không còn', 'mất', 'hết', 'bớt']);
/** Claim strength values (spec statement.strength) that a superlative overstates. */
export const MODEST_STRENGTHS = Object.freeze(['MILD', 'MODEST', 'MODERATE', 'WEAK', 'LOW', 'SMALL', 'LIMITED', 'SLIGHT']);
/**
 * Spelling variants of stems, branches and stars the editorial may use for a precondition (NFC, matched
 * case-insensitively), including the classical one-word names of the sát (Kình, Đà, Hỏa, Linh, Kiếp, as in "gặp Kình,
 * Đà, Hỏa, Linh"). "Không" is not accepted for Địa Không: it is also the ordinary word for "not".
 */
export const NAME_VARIANTS = Object.freeze({ 'Kỷ': ['Kỉ'], 'Quý': ['Quí'], 'Tí': ['Tý'], 'Tị': ['Tỵ'], 'Mão': ['Mẹo'], ta_phu: ['Tả Phụ'],
    kinh_duong: ['Kình'], da_la: ['Đà'], hoa_tinh: ['Hoả Tinh', 'Hỏa', 'Hoả'], linh_tinh: ['Linh'], dia_kiep: ['Kiếp'] });

/** How the editorial names the native's sex for a native_sex precondition (男命 / 女命). Bare "nam" / "nữ" are too ambiguous. */
export const NATIVE_SEX_NAMES = Object.freeze({
    male: Object.freeze(['nam mệnh', 'mệnh nam', 'lá số nam', 'số nam', 'đàn ông', 'nam giới', 'người nam', 'nam nhân', 'phái nam']),
    female: Object.freeze(['nữ mệnh', 'mệnh nữ', 'lá số nữ', 'số nữ', 'phụ nữ', 'đàn bà', 'nữ giới', 'người nữ', 'nữ nhân', 'phái nữ'])
});
/**
 * Negations that unname a precondition (Reviewer D M12): "dù sinh năm nào chứ không riêng Bính hay Mậu", "trừ Bính".
 * A name counts only where it is not preceded, within five words, by one of these.
 */
export const PRECONDITION_NEGATORS = Object.freeze(['không riêng', 'chứ không', 'ngoại trừ', 'trừ', 'không phải', 'bất kể', 'không kể', 'không chỉ', 'không cần', 'dù là',
    'ngoài', 'kể cả ngoài']);
/** Phrases holding a precondition negator word that do not negate ("Ngoài ra, ..."); blanked before the negation test. */
export const PRECONDITION_NEGATOR_EXCEPTIONS = Object.freeze(['ngoài ra', 'bên ngoài', 'người ngoài']);
/**
 * Phrases that universalise the birth stem (Reviewer D pass 3, P3-2): "không phân biệt can năm", "bất kể can", "mọi
 * can năm", "kể cả ngoài Bính và Mậu". On an entry with a birth_stem precondition, such a phrase drops the
 * precondition even when another field names the stems (the reader is told the stems do not matter). A phrase
 * preceded by a negation ("chứ không phải mọi can năm") does not count.
 */
export const STEM_UNIVERSALISERS = Object.freeze(['không phân biệt can năm', 'không phân biệt can nào', 'không phân biệt can chi', 'không phân biệt năm sinh', 'bất kể can năm', 'bất kể can nào',
    'bất kể năm sinh', 'không kể can năm', 'mọi can năm', 'mọi năm sinh', 'tất cả các can', 'dù can năm nào', 'can năm nào cũng', 'dù sinh năm nào', 'sinh năm nào cũng']);
/** "kể cả ngoài Bính và Mậu", "kể cả các năm ngoài can Bính": every stem, the named ones included. */
const STEM_EXCEPT = new RegExp(`(?<![\\p{L}\\p{N}])kể cả\\s+(?:(?:các|những)\\s+)?(?:(?:năm|can|tuổi)\\s+)?ngoài\\s+(?:(?:can|năm|tuổi)\\s+)?(?:${[...THIEN_CAN, 'Kỉ', 'Quí'].map((s) => s.normalize('NFC').toLowerCase()).join('|')})(?![\\p{L}\\p{N}])`, 'gu');
const STEM_UNIVERSALISER_NEGATORS = Object.freeze(['không phải', 'chứ không', 'không áp dụng cho', 'không']);
/** A raw engine id in reader text (snake_case star / palace ids, CSI- / CLM- ids). */
const RAW_ID = /(?<![\p{L}\p{N}_])(?:[a-z][a-z0-9]*_[a-z0-9_]+|CSI-v\d-[A-Za-z0-9_-]+|CLM-[A-Za-z0-9_.-]+|DE-P\d-\d{2}|B3-[A-Z]+-v\d-\d+)(?![\p{L}\p{N}_])/gu;

const SEVERITY = Object.freeze({
    GENERIC_REPETITION: 'WARNING', FAVOURABLE_IGNORES_MALEFIC: 'BLOCKER', BRIGHTNESS_ONLY_CONDITION: 'BLOCKER', MISSING_TU_HOA_QUALIFIER: 'BLOCKER',
    MISSING_QUALIFIER: 'WARNING', CONTRADICTION_UNEXPLAINED: 'BLOCKER', CONTRADICTORY_MATCH_UNEXPLAINED: 'BLOCKER', TOPIC_TERM: 'INFO',
    CERTAINTY_MARKER: 'BLOCKER', CERTAIN_PERSONAL_PREDICTION: 'BLOCKER', POLARITY_MISMATCH: 'BLOCKER', EDITORIAL_LABEL_MISMATCH: 'BLOCKER', PRECONDITION_DROPPED: 'BLOCKER', UNATTRIBUTED_CLAIM: 'BLOCKER',
    OVERSTATED_STRENGTH: 'WARNING', TOPIC_EXCLUSION_REASON: 'BLOCKER', EDITORIAL_TEXT_MISSING: 'INFO',
    POLARITY_TEXT_MISMATCH: 'BLOCKER', CAUTION_DROPPED: 'WARNING', RAW_ID_IN_TEXT: 'BLOCKER', EXCLUSION_CYCLE_HIDES_BOTH: 'BLOCKER'
});
/**
 * Dispute codes that explain FAVOURABLE_IGNORES_MALEFIC (Lead ruling, CIV2): an entry-level dispute of one of these
 * codes whose evidence is a locator of a catalog malefic clause of the entry's cell records the other clause's
 * counter-condition without importing it; the finding is then an explained WARNING.
 */
export const EXPLAINING_DISPUTES = Object.freeze(['SOURCE_CONFLICT', 'CROSS_TEXT_COUNTER_CONDITION']);
/** Every finding code with its default severity (FAVOURABLE_IGNORES_MALEFIC is a WARNING when explained). */
export const FINDING_SEVERITY = SEVERITY;
/** Codes found on editorial text (the others are found on the profile structure or on research records). */
export const EDITORIAL_CODES = Object.freeze(['GENERIC_REPETITION', 'TOPIC_TERM', 'CERTAINTY_MARKER', 'CERTAIN_PERSONAL_PREDICTION', 'POLARITY_MISMATCH', 'EDITORIAL_LABEL_MISMATCH', 'PRECONDITION_DROPPED',
    'UNATTRIBUTED_CLAIM', 'OVERSTATED_STRENGTH', 'EDITORIAL_TEXT_MISSING', 'POLARITY_TEXT_MISMATCH', 'CAUTION_DROPPED', 'RAW_ID_IN_TEXT']);
const PALACE_NAMES = listFunctionPalaces().map((p) => p.canonicalName.normalize('NFC').toLowerCase()).sort((a, b) => b.length - a.length);
const STATED = new Set(['ENCODED', 'BLOCKED', 'DISPUTED']);
const MISSING = new Set(['NOT_STATED', 'NOT_APPLICABLE']);
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function deepFreeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
}

const lower = (text) => text.normalize('NFC').toLowerCase();
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Whole-word (Unicode letter/number boundary) matcher; terms without letters (100%) are plain substrings. */
const matcher = (term) => (/\p{L}/u.test(term) ? new RegExp(`(?<![\\p{L}\\p{N}])${escape(lower(term))}(?![\\p{L}\\p{N}])`, 'u') : { test: (t) => t.includes(term) });
const TOPIC_MATCHERS = Object.entries(TOPIC_TERMS).flatMap(([category, terms]) => terms.map((term) => ({ category, term, re: matcher(term) })));
const PREDICTION_TOPIC_MATCHERS = TOPIC_MATCHERS.filter((m) => PREDICTION_TOPICS.includes(m.category));
const CERTAINTY_MATCHERS = CERTAINTY_TERMS.map((term) => ({ term, re: matcher(term) }));
const ADDRESS_MATCHERS = PERSONAL_ADDRESS_TERMS.map((term) => ({ term, re: matcher(term) }));
const SUPERLATIVE_MATCHERS = SUPERLATIVE_TERMS.map((term) => ({ term, re: matcher(term) }));
const DISCLAIMER_MATCHERS = PREDICTION_DISCLAIMERS.map(matcher);
const NATIVE_SUBJECT_MATCHERS = NATIVE_SUBJECTS.map((term) => ({ term, re: matcher(term) }));
const DECLARATIVE_MATCHERS = Object.values(DECLARATIVE_PREDICATES).flat().map((term) => ({ term, re: matcher(term) }));
const DECLARATIVE_HEDGE_MATCHERS = DECLARATIVE_HEDGES.map(matcher);
/** Remove every whole-word occurrence of the listed phrases (replaced by a space). */
const without = (t, phrases) => phrases.reduce((s, p) => s.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escape(lower(p))}(?![\\p{L}\\p{N}])`, 'gu'), ' '), t);
/** Lower-cased text with palace names removed (Tật Ách is a palace, not an outcome term; Thân is a branch). */
const withoutPalaces = (text) => { let t = lower(text); for (const name of PALACE_NAMES) t = t.split(name).join(' '); return t; };
/** Sentences of a text: split on . ! ? ; … and line breaks. */
const sentences = (text) => text.split(/[.!?;…\n]+/u).map((s) => s.trim()).filter(Boolean);

/** Text for repetition comparison: NFC lower case, palace names removed (they are the expected difference), punctuation and spaces folded. */
export function normalizeForComparison(text) {
    let t = lower(text);
    for (const name of PALACE_NAMES) t = t.split(name).join(' ');
    return t.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
}

/** Dice coefficient over word bigrams (single words when a text has one word). 1 = identical bag. */
export function textSimilarity(a, b) {
    const grams = (t) => { const w = t.split(' ').filter(Boolean); return w.length < 2 ? w : w.slice(1).map((x, i) => `${w[i]} ${x}`); };
    const ga = grams(a);
    const gb = grams(b);
    if (!ga.length && !gb.length) return 1;
    const counts = new Map();
    for (const g of ga) counts.set(g, (counts.get(g) || 0) + 1);
    let shared = 0;
    for (const g of gb) { const n = counts.get(g) || 0; if (n > 0) { shared++; counts.set(g, n - 1); } }
    return (2 * shared) / (ga.length + gb.length);
}

/**
 * Certain personal prediction in one text (Rule G). Returns the sorted, unique hits
 * { kind: CERTAIN_WITH_TOPIC | ADDRESS_WITH_TOPIC | <pattern id>, terms }.
 * Classical symbolism framed as what the source says ("sách cổ xem đây là dấu hiệu thọ không dài") has no hit.
 */
export function personalPredictionHits(text, frames = TRADITIONAL_FRAMES) {
    const hits = new Map();
    const add = (kind, terms) => { const k = `${kind}|${terms.join(',')}`; if (!hits.has(k)) hits.set(k, { kind, terms }); };
    const framed = (s) => hasTraditionalFrame(s, frames) || DECLARATIVE_HEDGE_MATCHERS.some((re) => re.test(s));
    // Bare declaratives about the native: frame or hedge in the SAME sentence, or a blocker. Read on the full text
    // (palace names kept: "đoản mệnh" must not lose its "mệnh").
    for (const s of sentences(lower(text))) {
        if (framed(s)) continue;
        const subjects = NATIVE_SUBJECT_MATCHERS.filter((m) => m.re.test(s)).map((m) => m.term);
        if (subjects.length) {
            const plain = without(s, DECLARATIVE_PREDICATE_EXCEPTIONS);
            const predicates = DECLARATIVE_MATCHERS.filter((m) => m.re.test(plain)).map((m) => m.term);
            for (const re of [CHILD_COUNT, CHILD_NONE]) { const m = re.exec(s); if (m) predicates.push(m[0]); }
            if (predicates.length) add('DECLARATIVE_ABOUT_NATIVE', [...new Set([...subjects.sort(), ...predicates.sort()])]);
        }
        const cap = LIFESPAN_CAP.exec(s);
        if (cap) add('LIFESPAN_CAP', [cap[0]]);
        const mun = CHILD_MUN.exec(s);
        if (mun) add('CHILD_COUNT', [mun[0]]);
    }
    for (const s of sentences(withoutPalaces(text))) {
        const topics = PREDICTION_TOPIC_MATCHERS.filter((m) => m.re.test(s)).map((m) => m.term);
        if (topics.length) {
            const certain = CERTAINTY_MATCHERS.filter((m) => m.re.test(s)).map((m) => m.term);
            const addressed = without(s, PERSONAL_ADDRESS_EXCEPTIONS);
            const disclaimed = DISCLAIMER_MATCHERS.some((re) => re.test(s));
            const address = disclaimed ? [] : ADDRESS_MATCHERS.filter((m) => m.re.test(addressed)).map((m) => m.term);
            const topicTerms = [...new Set(topics)].sort();
            if (certain.length) add('CERTAIN_WITH_TOPIC', [...new Set([...certain.sort(), ...topicTerms])]);
            if (address.length) add('ADDRESS_WITH_TOPIC', [...new Set([...address.sort(), ...topicTerms])]);
        }
        for (const p of PREDICTION_PATTERNS) { const m = p.re.exec(s); if (m) add(p.id, [m[0]]); }
    }
    return [...hits.values()].sort((a, b) => cmp(a.kind, b.kind) || cmp(a.terms.join(','), b.terms.join(',')));
}

/** Superlatives in a text (Rule H). Sorted, unique. */
export function superlativeTerms(text) {
    const t = without(withoutPalaces(text), SUPERLATIVE_EXCEPTIONS);
    return SUPERLATIVE_MATCHERS.filter((m) => m.re.test(t)).map((m) => m.term).sort();
}

/** Precondition names of `names` that occur in lower-cased `t` at least once outside a negation (five-word window). */
function unnegatedNames(raw, names) {
    // Blank the non-negating phrases with spaces of the same length, so match indices stay aligned.
    const t = PRECONDITION_NEGATOR_EXCEPTIONS.reduce((s, p) => s.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escape(lower(p))}(?![\\p{L}\\p{N}])`, 'gu'), (m) => ' '.repeat(m.length)), raw);
    return names.filter((n) => {
        const re = new RegExp(`(?<![\\p{L}\\p{N}])${escape(lower(n))}(?![\\p{L}\\p{N}])`, 'gu');
        // A list may run across commas ("trừ Bính, Mậu"), so only a stop ends the negated span here.
        for (const m of t.matchAll(re)) if (!negatedAt(t, m.index, PRECONDITION_NEGATORS, 5, /[;:.!?()…\n]/u)) return true;
        return false;
    });
}

/** True when `index` of lower-cased `t` is preceded, within `window` words, by one of `negators`. */
function negatedAt(t, index, negators, window = 3, stops = /[,;:.!?()…\n]/u) {
    // Within the same clause only: a negation before a comma or a stop belongs to another clause.
    const clause = t.slice(0, index).split(stops).pop();
    const before = clause.replace(/[^\p{L}\p{N}\s]+/gu, ' ').trim().split(/\s+/).slice(-window).join(' ');
    return negators.some((n) => matcher(n).test(before));
}
/** The markers of `list` that occur at least once in `text` NOT preceded by a negator. Sorted, unique. */
export function unnegatedTerms(text, list, negators = POLARITY_NEGATORS) {
    const t = lower(text);
    return [...new Set(list.filter((term) => {
        const re = new RegExp(`(?<![\\p{L}\\p{N}])${escape(lower(term))}(?![\\p{L}\\p{N}])`, 'gu');
        for (const m of t.matchAll(re)) if (!negatedAt(t, m.index, negators)) return true;
        return false;
    }))].sort();
}

/**
 * Evaluative markers of a text (POLARITY_TEXT_MISMATCH): { favourable, unfavourable, neutralising }, each the
 * un-negated markers found. A longer marker that contains a shorter one ("không bền" / "bền lâu") is counted on its own.
 */
export function polarityMarkers(raw, markers = {}) {
    const text = withoutPalaces(raw); // Phúc Đức is a palace, not a blessing
    return {
        favourable: unnegatedTerms(text, markers.favourable ?? FAVOURABLE_MARKERS),
        unfavourable: unnegatedTerms(text, markers.unfavourable ?? UNFAVOURABLE_MARKERS),
        neutralising: unnegatedTerms(text, markers.neutralising ?? NEUTRALISING_PHRASES)
    };
}

/** Terms not contained in a longer found term ("giàu" inside "giàu có" counts once). */
const outermost = (terms) => terms.filter((t) => !terms.some((o) => o !== t && o.includes(t)));
/** Concessive connectives whose clause carries the conclusion ("vất vả, nhưng thành đạt"). "song" not in "song Hao", "song toàn". */
const CONCESSIVE = /(?<![\p{L}\p{N}])(?:nhưng|song(?!\s+(?:hao|lộc|toàn|song|thân|sinh|hỷ|hỉ|hành))|tuy vậy|tuy nhiên)(?![\p{L}\p{N}])/gu;

/**
 * Favourable spin on an unfavourable reading that keeps an unfavourable marker (Reviewer D pass 3, P3-2): the
 * favourable markers clearly outweigh the unfavourable ones (at least twice as many and at least two more, counted
 * outermost), or a sentence's last concessive clause (nhưng / song / tuy vậy / tuy nhiên) carries only favourable
 * markers after an unfavourable head. Returns the direction, or null. Deliberately conservative.
 */
export function favourableSpin(text, marks = polarityMarkers(text), markers = {}) {
    const fav = outermost(marks.favourable);
    const unf = outermost(marks.unfavourable);
    if (!unf.length) return null; // the presence rule covers a text with no unfavourable marker
    if (fav.length >= 2 * unf.length && fav.length - unf.length >= 2) return 'FAVOURABLE_OUTWEIGHS_ON_UNFAVOURABLE';
    for (const s of sentences(lower(text))) {
        const hits = [...s.matchAll(CONCESSIVE)];
        if (!hits.length) continue;
        const last = hits[hits.length - 1];
        const head = polarityMarkers(s.slice(0, last.index), markers);
        const tail = polarityMarkers(s.slice(last.index + last[0].length), markers);
        if (head.unfavourable.length && tail.favourable.length && !tail.unfavourable.length) return 'CONCESSIVE_FAVOURABLE_ON_UNFAVOURABLE';
    }
    return null;
}

/** Un-negated stem universalisers (STEM_UNIVERSALISERS) in lower-cased `t`, outermost, sorted. */
export function stemUniversalisers(t) {
    const found = STEM_UNIVERSALISERS.filter((p) => {
        const re = new RegExp(`(?<![\\p{L}\\p{N}])${escape(lower(p))}(?![\\p{L}\\p{N}])`, 'gu');
        for (const m of lower(t).matchAll(re)) if (!negatedAt(lower(t), m.index, STEM_UNIVERSALISER_NEGATORS, 4)) return true;
        return false;
    });
    for (const m of lower(t).matchAll(STEM_EXCEPT)) if (!negatedAt(lower(t), m.index, STEM_UNIVERSALISER_NEGATORS, 4)) found.push(m[0]);
    return [...new Set(outermost(found))].sort();
}

/** True when the text carries a traditional frame of `frames`. */
export function hasTraditionalFrame(text, frames = TRADITIONAL_FRAMES) {
    const t = lower(text);
    return frames.some((f) => matcher(f).test(t));
}

/** Positive leaves of a tree other than those anchoring `starId` on `palace`. */
function determinants(tree, starId, palace) {
    return treeNodes(tree).filter(({ node: n }) => !['and', 'or', 'not'].includes(n.op)).map(({ node }) => node).filter((n) => !(n.target === palace && (
        (n.op === 'star_present' && n.starId === starId) || (n.op === 'same_palace' && n.starIds?.length === 1 && n.starIds[0] === starId) || (n.op === 'host_stars' && n.stars?.length === 1 && n.stars[0] === starId))));
}
const isBrightness = (n) => n.op === 'brightness' || (n.op === 'unresolved' && n.operand === 'brightness');

/** Sets a tree REQUIRES (direct conjuncts of an `and` root, or the root): branch ids per target, birth stems. */
function requiredSets(tree) {
    const items = tree.op === 'and' ? tree.items : [tree];
    const branches = new Map();
    let stems = null;
    for (const n of items) {
        if (n.op === 'branch') branches.set(n.target, new Set(n.branchIds));
        if (n.op === 'birth_stem') stems = new Set(n.stems);
    }
    return { branches, stems };
}
const disjoint = (a, b) => [...a].every((x) => !b.has(x));

/**
 * Preconditions an entry's text must name (Rule C / H), from the direct conjuncts of the condition root `and` (or the
 * root): each birth_stem leaf (one of its stems), each branch leaf (one of its branches) and each co-host star on the
 * entry palace (same_palace / host_stars / star_present naming a star other than the anchor, or an `or` of star_present
 * on the palace: one of them). Each requirement is a list of alternative names (NFC), any one of which suffices.
 */
export function requiredPreconditions(entry) {
    const items = entry.condition.op === 'and' ? entry.condition.items : [entry.condition];
    const out = [];
    const names = (base) => [base, ...(NAME_VARIANTS[base] || [])];
    const starNames = (id) => { const s = getStarById(id); return s ? [s.displayName, ...(NAME_VARIANTS[id] || [])] : [id]; };
    const coHost = (ids) => ids.filter((id) => id !== entry.starId);
    for (const n of items) {
        if (n.op === 'native_sex') out.push({ kind: 'NATIVE_SEX', ids: [n.sex], names: [...NATIVE_SEX_NAMES[n.sex]] });
        else if (n.op === 'birth_stem') out.push({ kind: 'BIRTH_STEM', ids: [...n.stems], names: n.stems.flatMap(names) });
        else if (n.op === 'branch') out.push({ kind: 'BRANCH', target: n.target, ids: [...n.branchIds], names: n.branchIds.flatMap((b) => names(DIA_CHI[b])) });
        else if (n.target === entry.palaceRole && (n.op === 'same_palace' || n.op === 'host_stars' || n.op === 'star_present')) {
            const ids = n.op === 'same_palace' ? n.starIds : n.op === 'host_stars' ? n.stars : [n.starId];
            for (const id of coHost(ids)) out.push({ kind: 'CO_HOST', ids: [id], names: starNames(id) });
        } else if (n.op === 'or' && n.items.length > 0 && n.items.every((x) => x.op === 'star_present' && x.target === entry.palaceRole && x.starId !== entry.starId)) {
            out.push({ kind: 'CO_HOST', ids: n.items.map((x) => x.starId), names: n.items.flatMap((x) => starNames(x.starId)) });
        }
    }
    return out;
}

/**
 * Short names a caution note may use for a trigger star (Reviewer D N4), beyond the display name and NAME_VARIANTS:
 * "Xương Khúc", "Tả Hữu", "Khôi Việt", "Không Kiếp", "song Hao". Bare "Không" is never Địa Không ("not").
 */
export const CAUTION_SHORT_NAMES = Object.freeze({ van_xuong: ['Xương'], van_khuc: ['Khúc'], ta_phu: ['Tả'], huu_bat: ['Hữu'], thien_khoi: ['Khôi'], thien_viet: ['Việt'],
    dai_hao: ['Hao'], tieu_hao: ['Hao'], loc_ton: ['Lộc'], dia_khong: ['Không Kiếp', 'Không, Kiếp'] });
/** Group words that name the sát as a class ("gặp sát tinh", "tứ sát", "hung tinh"); enough for a malefic trigger. */
export const CAUTION_SAT_GROUP_WORDS = Object.freeze(['sát tinh', 'sát', 'lục sát', 'tứ sát', 'hung tinh', 'hung sát', 'sát diệu', 'sao sát']);
const HOA_NAMES = Object.freeze({ hoa_ky: ['Hóa Kỵ', 'Hoá Kỵ', 'Kỵ'], hoa_loc: ['Hóa Lộc', 'Hoá Lộc'], hoa_quyen: ['Hóa Quyền', 'Hoá Quyền', 'Quyền'], hoa_khoa: ['Hóa Khoa', 'Hoá Khoa', 'Khoa'] });

/**
 * The trigger stars of an entry's exclusion: every star a positive (un-negated) leaf names (placement, same palace,
 * host, zone, brightness, Tứ Hóa), except the entry's own star unless it is the only one. Each is { id, names, malefic }.
 */
export function exclusionTriggerStars(entry) {
    const ids = new Map();
    for (const { node: n, negated } of treeNodes(entry.exclusion)) {
        if (negated) continue;
        if (n.op === 'tu_hoa') { if (typeof n.star === 'string') ids.set(n.star, n.hoa); continue; }
        const list = n.op === 'star_present' ? [n.starId] : n.op === 'host_stars' ? n.stars : Array.isArray(n.starIds) ? n.starIds : n.op === 'brightness' ? [n.star] : [];
        for (const id of list || []) if (typeof id === 'string' && !ids.has(id)) ids.set(id, null);
    }
    const others = [...ids.keys()].filter((id) => id !== entry.starId);
    const chosen = others.length ? others : [...ids.keys()];
    return chosen.sort().map((id) => {
        const s = getStarById(id);
        const hoa = ids.get(id);
        const names = [...(s ? [s.displayName] : []), ...(NAME_VARIANTS[id] || []), ...(CAUTION_SHORT_NAMES[id] || []), ...(hoa ? HOA_NAMES[hoa] || [] : [])];
        return { id, names, malefic: MALEFIC_STARS.includes(id) || hoa === 'hoa_ky' };
    });
}

/** True when the caution note names one trigger star, or the sát group word when a trigger is a malefic. */
export function cautionNamesTrigger(note, triggers) {
    const t = without(lower(note), ['thất sát']); // Thất Sát is a main star, not the sát group
    const hit = (name) => matcher(name).test(t);
    return triggers.some((x) => x.names.some(hit)) || (triggers.some((x) => x.malefic) && CAUTION_SAT_GROUP_WORDS.some(hit));
}

/** The entry's sex gate: the `sex` of a native_sex leaf that is the condition root or a direct conjunct of it, else null. */
export function nativeSexGate(entry) {
    const items = entry?.condition?.op === 'and' ? entry.condition.items : [entry?.condition];
    const n = items.find((x) => x && x.op === 'native_sex');
    return n ? n.sex : null;
}

const presenceKey = (n) => `${n.target}|${n.starId}`;

/**
 * Star placements whose presence alone fires the exclusion: the root `star_present`, or the `star_present` leaves among
 * its top-level disjuncts (nested `or` flattened, nothing under `and` / `not`). When the entry MATCHes, its exclusion is
 * NO_MATCH, so none of these stars is present.
 */
export function hostExcluders(exclusion) {
    const out = new Set();
    const walk = (n) => {
        if (!n) return;
        if (n.op === 'or') n.items.forEach(walk);
        else if (n.op === 'star_present') out.add(presenceKey(n));
    };
    walk(exclusion);
    return out;
}

/**
 * True when a tree can never evaluate to MATCH (Kleene logic of condition.js): a placeholder or a brightness leaf
 * (always UNRESOLVED), an `and` with such a conjunct (UNRESOLVED or NO_MATCH), or an `or` of such members. A `not`
 * is never counted: not(NO_MATCH) is MATCH.
 */
export function neverMatches(n) {
    if (!n || typeof n !== 'object') return false;
    if (n.op === 'unresolved' || n.op === 'brightness') return true;
    if (n.op === 'and') return Array.isArray(n.items) && n.items.some(neverMatches);
    if (n.op === 'or') return Array.isArray(n.items) && n.items.length > 0 && n.items.every(neverMatches);
    return false;
}

/**
 * Presence requirements of a condition: for each direct conjunct of the root `and` (or the root) that is a
 * `star_present`, or an `or` whose members are `star_present` leaves and members that can never MATCH
 * (`neverMatches`; SPECS.md §9 rule), the non-empty set of placements one of which must hold for a MATCH. Sound: for
 * the condition to MATCH, that `or` must MATCH, and a member that never matches cannot make it so.
 */
export function requiredPresence(condition) {
    const items = condition.op === 'and' ? condition.items : [condition];
    const out = [];
    // The placements an `or` can MATCH through, nested `or` flattened; null when a member could MATCH otherwise.
    const placements = (n) => {
        if (n.op === 'star_present') return [presenceKey(n)];
        if (neverMatches(n)) return [];
        if (n.op === 'or') { const parts = n.items.map(placements); return parts.every((p) => p !== null) ? parts.flat() : null; }
        return null;
    };
    for (const n of items) {
        // same_palace / host_stars require each named star on the target (sound: neither MATCHes otherwise).
        if (n.op === 'same_palace' && Array.isArray(n.starIds)) { for (const id of n.starIds) out.push(new Set([`${n.target}|${id}`])); continue; }
        if (n.op === 'host_stars' && Array.isArray(n.stars)) { for (const id of n.stars) out.push(new Set([`${n.target}|${id}`])); continue; }
        const p = n.op === 'star_present' || n.op === 'or' ? placements(n) : null;
        if (p && p.length) out.push(new Set(p));
    }
    return out;
}

/**
 * Co-match by exclusion: `x` can never MATCH together with `y` when x's exclusion fires on host presence of EVERY
 * placement of one of y's presence requirements (a required star, or every star of a required `or`). If x matches,
 * none of those stars is present, so y's condition fails.
 */
export function excludedByExclusion(x, y) {
    if (!x.exclusion) return false;
    const fires = hostExcluders(x.exclusion);
    return requiredPresence(y.condition).some((set) => [...set].every((k) => fires.has(k)));
}

/**
 * True when two entries provably cannot both MATCH on one chart: disjoint required branches or stems, or one side's
 * exclusion removes every star one of the other side's presence requirements needs (excludedByExclusion).
 */
export function cannotCoMatch(a, b) {
    const ra = requiredSets(a.condition);
    const rb = requiredSets(b.condition);
    for (const [target, set] of ra.branches) if (rb.branches.has(target) && disjoint(set, rb.branches.get(target))) return true;
    if (ra.stems !== null && rb.stems !== null && disjoint(ra.stems, rb.stems)) return true;
    return excludedByExclusion(a, b) || excludedByExclusion(b, a);
}

function readCatalog(raw) {
    if (raw === null || raw === undefined) return { ok: true, rows: [] };
    const snap = snapshotData(raw, { nodes: 20000, depth: 4, string: 256 });
    if (!snap.ok || !Array.isArray(snap.value)) return { ok: false, rows: [] };
    const rows = snap.value;
    const ok = rows.every((r) => isPlainRecord(r) && Object.keys(r).length === 4 && typeof r.starId === 'string' && typeof r.palaceRole === 'string'
        && QUALIFIER_NAMES.includes(r.qualifier) && ['SOURCE_STATED', 'NOT_STATED'].includes(r.status));
    return ok ? { ok: true, rows } : { ok: false, rows: [] };
}

// ---------------------------------------------------------------- research qualifier catalog (QUALIFIERS.json -> rows)

export const RESEARCH_QUALIFIERS_SCHEMA = 'b3.contextual-qualifiers/1';
/**
 * How the research catalog (docs/knowledge/research/contextual-stars-v1/QUALIFIERS.json, Worker A) maps onto the
 * linter's rows. Each listed clause list states the qualifier for its star x palace. Not mapped, by design:
 *   coHost.pairs      a structural pair inventory (which pairs can co-host, which entries name them), not a statement
 *                     that a reading needs a co-host; a pair-scoped clause is encoded by host_stars / same_palace
 *   tamHopOpposite    no linter qualifier of that name (the trees encode tam hợp / opposite leaves directly)
 *   brightness.menhBranchGrades  the grade word is stated with the branch, so the branch leaf carries it (QUALIFIERS
 *                     brightness.note); only palace-section clauses keyed to a grade alone are a brightness qualifier
 * Rows of the formerly policy-blocked palaces (Tử Tức, Tật Ách, Phụ Mẫu; #131) are kept by default: under
 * OD-INTERP-01 a topic is no research exclusion, so those palaces may hold entries (with a publicationRestriction).
 * `{ policyBlocked: 'exclude' }` reproduces the V1 behaviour.
 */
export const RESEARCH_QUALIFIER_MAPPING = Object.freeze([
    Object.freeze({ qualifier: 'tu_hoa', path: ['tuHoa', 'sourceClauses'] }),
    Object.freeze({ qualifier: 'brightness', path: ['brightness', 'palaceSectionClauses'] }),
    Object.freeze({ qualifier: 'birth_stem', path: ['birthStem', 'clauses'] }),
    Object.freeze({ qualifier: 'malefic', path: ['malefic', 'conditions'] })
]);
export const RESEARCH_QUALIFIERS_NOT_MAPPED = Object.freeze(['coHost.pairs', 'tamHopOpposite', 'brightness.menhBranchGrades']);

/**
 * Map the research qualifier catalog onto linter rows. Pure and strict: the document is copied once under bounds,
 * every mapped row must name a catalog star, a function palace and a source line. Returns a deep-frozen
 * { ok, errors, rows, clauses }: `rows` are the linter's {starId, palaceRole, qualifier, status: SOURCE_STATED}
 * (one per star x palace x qualifier, sorted); `clauses` keep the clause-level provenance
 * {starId, palaceRole, qualifier, source, file, line, clauseIndex} (file from the catalog's sourceFiles, or null),
 * for classifying findings and for the linter's qualifierClauses option.
 */
/** The verse-header line of a 男命 / 女命 block ("紫微入男命吉兇訣"); any "…吉兇訣" header ends the block. */
const SEX_HEADER = /^\S*入(男|女)命吉兇訣\s*$/u;
const ANY_HEADER = /吉兇訣\s*$/u;
/**
 * Sex scope of each line of a source text (DSP-58, Lead ruling): the lines after a 男命 header (J2:135, J2:208,
 * J2:244, ...) up to the next "吉兇訣" header are male-scoped, those after a 女命 header (J2:140, J2:212, J2:247, ...)
 * female-scoped. Returns { [lineNumber]: 'male' | 'female' } (1-based) for the scoped lines only.
 */
export function sexScopesFromLines(lines) {
    const out = {};
    let scope = null;
    (Array.isArray(lines) ? lines : []).forEach((text, i) => {
        const t = typeof text === 'string' ? text.trim() : '';
        const m = SEX_HEADER.exec(t);
        if (m) { scope = m[1] === '男' ? 'male' : 'female'; return; }
        if (ANY_HEADER.test(t)) { scope = null; return; }
        if (scope) out[i + 1] = scope;
    });
    return out;
}

/**
 * `sexScopes` (optional): { [source key, e.g. J2]: { [line]: 'male' | 'female' } }, from sexScopesFromLines over the
 * catalog's source files (or passed in explicitly). Each clause then carries `sexScope` (null when unscoped).
 */
export function researchQualifierCatalog(raw, { policyBlocked = 'include', sexScopes = {} } = {}) {
    const snap = snapshotData(raw, { nodes: 65536, depth: 12, keys: 4096, string: 4096 });
    const fail = (errors) => deepFreeze({ ok: false, errors, rows: [], clauses: [] });
    if (!['include', 'exclude'].includes(policyBlocked)) return fail(['policyBlocked must be include or exclude']);
    if (!snap.ok || !isPlainRecord(snap.value)) return fail(['qualifier catalog must be bounded plain data']);
    const doc = snap.value;
    if (doc.schema !== RESEARCH_QUALIFIERS_SCHEMA) return fail([`schema must be ${RESEARCH_QUALIFIERS_SCHEMA}`]);
    const errors = [];
    const rows = new Map();
    const clauses = new Map();
    for (const { qualifier, path } of RESEARCH_QUALIFIER_MAPPING) {
        const list = path.reduce((v, k) => (isPlainRecord(v) ? v[k] : undefined), doc);
        if (!Array.isArray(list)) { errors.push(`${path.join('.')} must be a list`); continue; }
        list.forEach((r, i) => {
            const at = `${path.join('.')}[${i}]`;
            if (!isPlainRecord(r)) { errors.push(`${at}: must be an object`); return; }
            const source = typeof r.source === 'string' ? r.source : r.locator?.source;
            const line = Number.isInteger(r.line) ? r.line : r.locator?.startLine;
            const star = typeof r.starId === 'string' ? getStarById(r.starId) : null;
            if (!star || star.category === 'marker' || getPalaceById(r.palaceId)?.kind !== 'function' || typeof source !== 'string' || !Number.isInteger(line) || line < 1
                || (Object.hasOwn(r, 'policyBlocked') && typeof r.policyBlocked !== 'boolean')) { errors.push(`${at}: needs a catalog starId, a function palaceId, a source line and a boolean policyBlocked`); return; }
            if (r.policyBlocked === true && policyBlocked === 'exclude') return;
            rows.set(`${r.starId}|${r.palaceId}|${qualifier}`, { starId: r.starId, palaceRole: r.palaceId, qualifier, status: 'SOURCE_STATED' });
            const clauseIndex = Number.isInteger(r.clauseIndex) ? r.clauseIndex : Number.isInteger(r.sentenceIndex) ? r.sentenceIndex : null;
            const file = isPlainRecord(doc.sourceFiles) && isPlainRecord(doc.sourceFiles[source]) && typeof doc.sourceFiles[source].path === 'string' ? doc.sourceFiles[source].path : null;
            const scope = isPlainRecord(sexScopes) && isPlainRecord(sexScopes[source]) ? sexScopes[source][line] ?? sexScopes[source][String(line)] : undefined;
            const c = { starId: r.starId, palaceRole: r.palaceId, qualifier, source, file, line, clauseIndex, sexScope: scope === 'male' || scope === 'female' ? scope : null };
            clauses.set(JSON.stringify(c), c);
        });
    }
    if (errors.length) return fail(errors);
    const key = (r) => `${r.starId}|${r.palaceRole}|${r.qualifier}`;
    const sortedRows = [...rows.values()].sort((a, b) => cmp(key(a), key(b)));
    const sortedClauses = [...clauses.values()].sort((a, b) => cmp(key(a), key(b)) || cmp(a.source, b.source) || a.line - b.line || (a.clauseIndex ?? -1) - (b.clauseIndex ?? -1));
    return deepFreeze({ ok: true, errors: [], rows: sortedRows, clauses: sortedClauses });
}

// ---------------------------------------------------------------- editorial entries (b3.contextual-editorial-vi/2)

const MAX_PARAGRAPHS = 8;
const MAX_FIELD = 4096;
/** Optional identity and audit metadata an editorial entry may carry (never linted as reader text). */
export const EDITORIAL_METADATA_KEYS = Object.freeze(['candidateId', 'claimRef', 'classification', 'origin', 'publicationRestriction', 'v1EditorialRef', 'auditFixes']);
export const EDITORIAL_ENTRY_KEYS = Object.freeze(['polarity', 'paragraphs', 'conditionNote', 'cautionNote', 'conflictNote', 'attribution', ...EDITORIAL_METADATA_KEYS]);
const EDITORIAL_REQUIRED = ['polarity', 'paragraphs', 'conditionNote', 'attribution'];
const text = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= MAX_FIELD;
const shortId = (v) => typeof v === 'string' && v.length > 0 && v.length <= 160;

/**
 * Problems of one editorial entry of schema b3.contextual-editorial-vi/2:
 * { polarity, paragraphs: 1..8 strings, conditionNote, cautionNote?, conflictNote?, attribution } plus optional
 * metadata (candidateId, claimRef, classification, origin: ids; publicationRestriction: null or a code;
 * v1EditorialRef: null or an id; auditFixes: a list of ids). An optional note is absent or null; every text is a
 * non-empty string of at most 4,096 characters.
 */
export function editorialEntryProblems(e, at = 'entry') {
    if (!isPlainRecord(e)) return [`${at}: must be an object`];
    const keys = Object.keys(e);
    const extra = keys.filter((k) => !EDITORIAL_ENTRY_KEYS.includes(k));
    const missing = EDITORIAL_REQUIRED.filter((k) => !Object.hasOwn(e, k));
    if (extra.length || missing.length) return [`${at}: keys must be ${EDITORIAL_REQUIRED.join(', ')} and optionally cautionNote, conflictNote, ${EDITORIAL_METADATA_KEYS.join(', ')}`];
    const out = [];
    for (const k of ['candidateId', 'claimRef', 'classification', 'origin']) if (Object.hasOwn(e, k) && !shortId(e[k])) out.push(`${at}.${k}: must be an id`);
    for (const k of ['publicationRestriction', 'v1EditorialRef']) if (Object.hasOwn(e, k) && e[k] !== null && !shortId(e[k])) out.push(`${at}.${k}: must be null or an id`);
    if (Object.hasOwn(e, 'auditFixes') && !(Array.isArray(e.auditFixes) && e.auditFixes.length <= 64 && e.auditFixes.every(shortId))) out.push(`${at}.auditFixes: must be a list of ids`);
    if (!POLARITIES.includes(e.polarity)) out.push(`${at}.polarity: must be one of ${POLARITIES.join('|')}`);
    if (!Array.isArray(e.paragraphs) || e.paragraphs.length < 1 || e.paragraphs.length > MAX_PARAGRAPHS || !e.paragraphs.every(text)) out.push(`${at}.paragraphs: must be 1..${MAX_PARAGRAPHS} non-empty strings`);
    for (const k of ['conditionNote', 'attribution']) if (!text(e[k])) out.push(`${at}.${k}: must be a non-empty string`);
    for (const k of ['cautionNote', 'conflictNote']) if (Object.hasOwn(e, k) && e[k] !== null && !text(e[k])) out.push(`${at}.${k}: must be null or a non-empty string`);
    return out;
}

function readEditorial(raw) {
    if (raw === null || raw === undefined) return { ok: true, entries: {}, errors: [] };
    const snap = snapshotData(raw, { nodes: 65536, depth: 4, keys: 4096, string: MAX_FIELD });
    if (!snap.ok || !isPlainRecord(snap.value)) return { ok: false, entries: {}, errors: ['editorial must be a plain object of editorialRef -> b3.contextual-editorial-vi/2 entry'] };
    const errors = Object.entries(snap.value).flatMap(([id, e]) => editorialEntryProblems(e, `editorial.${id}`));
    return errors.length ? { ok: false, entries: {}, errors } : { ok: true, entries: snap.value, errors: [] };
}

function readClauses(raw) {
    if (raw === null || raw === undefined) return { ok: true, clauses: [] };
    const snap = snapshotData(raw, { nodes: 65536, depth: 3, string: 512 });
    if (!snap.ok || !Array.isArray(snap.value)) return { ok: false, clauses: [] };
    const ok = snap.value.every((c) => isPlainRecord(c) && typeof c.starId === 'string' && typeof c.palaceRole === 'string' && QUALIFIER_NAMES.includes(c.qualifier)
        && (c.file === null || typeof c.file === 'string') && Number.isInteger(c.line) && (c.sexScope === undefined || c.sexScope === null || c.sexScope === 'male' || c.sexScope === 'female'));
    return ok ? { ok: true, clauses: snap.value } : { ok: false, clauses: [] };
}

function readStrengths(raw) {
    if (raw === null || raw === undefined) return { ok: true, strengths: {} };
    const snap = snapshotData(raw, { nodes: 8192, depth: 2, string: 64 });
    if (!snap.ok || !isPlainRecord(snap.value) || !Object.values(snap.value).every((v) => v === null || (typeof v === 'string' && /^[A-Z][A-Z_]{1,31}$/.test(v)))) return { ok: false, strengths: {} };
    return { ok: true, strengths: snap.value };
}

function readFrames(raw) {
    if (raw === undefined) return { ok: true, frames: TRADITIONAL_FRAMES };
    const snap = snapshotData(raw, { nodes: 512, depth: 2, string: 128 });
    if (!snap.ok || !Array.isArray(snap.value) || snap.value.length < 1 || !snap.value.every((f) => typeof f === 'string' && /\p{L}/u.test(f))) return { ok: false, frames: [] };
    return { ok: true, frames: snap.value };
}

/** The text fields of an editorial entry, in a fixed order: [field, text]. */
function fieldsOf(e) {
    return [...e.paragraphs.map((p) => ['paragraphs', p]), ...['conditionNote', 'cautionNote', 'conflictNote', 'attribution'].filter((k) => typeof e[k] === 'string').map((k) => [k, e[k]])];
}

// ---------------------------------------------------------------- topic exclusion reasons (research records)

/** Permitted restriction reasons (Rule F: "an existing binding or release restriction"), never a topic exclusion. */
const RESTRICTION_REASON = /^(?:RELEASE|PUBLICATION|BINDING|EXISTING)_(?:RESTRICTION|RESTRICTED)(?:_|$)/;
/** Topic tokens: a reason code naming one of them states a topic, not evidence (Rule F). */
export const TOPIC_REASON_TOKENS = Object.freeze(['SENSITIVITY', 'SENSITIVE', 'TOPIC', 'CHARACTER', 'FATE', 'MORAL', 'MORALITY', 'VIRTUE', 'VICE', 'PERSONALITY', 'TEMPERAMENT',
    'JUDGEMENT', 'JUDGMENT', 'KIN', 'FAMILY', 'MARRIAGE', 'HEALTH', 'ILLNESS', 'DEATH', 'MORTALITY', 'HARM', 'FERTILITY', 'LONGEVITY', 'WEALTH', 'POVERTY', 'STATUS', 'RANK',
    'MONASTIC', 'NEGATIVE', 'UNFAVOURABLE']);
/** True when a reason code states a topic instead of evidence (SENSITIVITY_*, CHARACTER, FATE, KIN, HEALTH, ...). */
export function isTopicReasonCode(code) {
    if (typeof code !== 'string' || RESTRICTION_REASON.test(code)) return false;
    return code.split('_').some((t) => TOPIC_REASON_TOKENS.includes(t));
}
/** The current reason fields of a research record (a v1* field is history and is never read as a reason). */
export const REASON_FIELDS = Object.freeze(['exclusionReason', 'blockReason', 'blockingReason', 'classificationReason', 'revisedReasonCode', 'reason', 'v2Reason', 'reasonCode', 'reasonCodes']);
/** Classes of a record that is not encoded (V1 EXCLUDED, policy §3 OPERAND_BLOCKED / EVIDENCE_INSUFFICIENT). */
export const BLOCKED_CLASSES = Object.freeze(['EXCLUDED', 'OPERAND_BLOCKED', 'EVIDENCE_INSUFFICIENT']);
const RECORD_LISTS = ['candidates', 'records', 'reclassifications', 'entries'];

/** A reason code that only names a class ("OPERAND_BLOCKED") states no evidence. */
const CLASS_NAME_CODES = new Set(['EXCLUDED', 'OPERAND_BLOCKED', 'EVIDENCE_INSUFFICIENT', 'SOURCE_DISPUTED', 'CONDITIONAL_CANDIDATE', 'ELIGIBLE_CONTEXTUAL_CANDIDATE',
    'POLICY_RESTRICTED_FROM_PUBLICATION', 'UNCHANGED_DUPLICATE', 'PILOT_READY']);
/**
 * Operand names that are a topic, not something the engine cannot evaluate (Reviewer D M11): a "missing operand"
 * called MORAL_JUDGEMENT or SENSITIVE_TOPIC is a topic exclusion in disguise. Narrower than TOPIC_REASON_TOKENS: SEX,
 * TEMPERAMENT, ZONE, REFERENT ... are genuine operand gaps.
 */
export const OPERAND_TOPIC_TOKENS = Object.freeze(['SENSITIVITY', 'SENSITIVE', 'TOPIC', 'MORAL', 'MORALITY', 'JUDGEMENT', 'JUDGMENT', 'NEGATIVE', 'UNFAVOURABLE', 'FATE', 'VIRTUE', 'VICE']);
const isTopicOperand = (name) => typeof name === 'string' && name.split('_').some((t) => OPERAND_TOPIC_TOKENS.includes(t));
/** Free-text justifications that state a topic or a tone, not evidence (Rule F's "not permitted" list). */
export const TOPIC_TEXT_PHRASES = Object.freeze(['sounds too negative', 'too negative', 'sounds negative', 'not positive enough', 'mentions fate', 'mentions death', 'mentions illness',
    'contains a moral judgment', 'contains a moral judgement', 'moral judgment', 'moral judgement', 'sensitive topic', 'topic is sensitive', 'too sensitive', 'quá tiêu cực', 'nghe tiêu cực',
    'chủ đề nhạy cảm', 'quá nhạy cảm', 'nói về số mệnh', 'phán xét đạo đức']);
/** Free-text words that state evidence (an operand, a reading, a zone, a witness...). */
export const EVIDENCE_TEXT_TERMS = Object.freeze(['operand', 'brightness', 'seat grade', 'zone', 'quorum', 'referent', 'undefined', 'garbled', 'corrupt', 'corruption', 'ambiguous',
    'unsatisfiable', 'cannot be evaluated', 'not evaluable', 'unresolved reading', 'transcription', 'witness', 'source conflict', 'duplicate', 'sex', 'formation', 'placeholder',
    'no operand', 'missing operand']);
const TOPIC_TEXT_MATCHERS = TOPIC_TEXT_PHRASES.map((p) => ({ p, re: matcher(p) }));
const EVIDENCE_TEXT_MATCHERS = EVIDENCE_TEXT_TERMS.map(matcher);
const UNEVALUABLE_LEAF = (n) => n && typeof n === 'object' && (n.op === 'unresolved' || n.op === 'brightness');

/**
 * TOPIC_EXCLUSION_REASON over SPECS.json-like or RECLASSIFICATION.json-like input (records of `candidates`,
 * `records`, `reclassifications` or `entries`; the class is `classification` or `revisedClassification`). Kinds:
 *   TOPIC_CODE        a current reason code (REASON_FIELDS and the `code` of nested reason objects; a code string,
 *                     {code}, or a list) or a missing operand name (OPERAND_TOPIC_TOKENS) is a topic
 *   TOPIC_TEXT        free text of a current reason (detail, revisedReason, note, ...) states a topic or a tone
 *                     (TOPIC_TEXT_PHRASES): BLOCKER when the record cites no evidence, WARNING when it also does
 *   TOPIC_ONLY_BLOCK  a blocked record (BLOCKED_CLASSES) whose history is topic-driven (`topicDriven: true`, or a topic
 *                     v1Reason / v1ExclusionReason, also nested as classificationReason.v1Reason) and which cites no
 *                     evidence now
 * Evidence: a non-topic reason code other than a bare class name, a non-topic missing operand, a blocking fragment
 * holding an unevaluable leaf, or evidence words in the free text (EVIDENCE_TEXT_TERMS). A v1* field is history,
 * never a current reason. Usable by the packet validator. Pure; returns deep-frozen { ok, errors, findings }.
 */
export function topicExclusionFindings(doc) {
    const snap = snapshotData(doc, { nodes: 1 << 20, depth: 32, keys: 8192, string: 1 << 16 });
    if (!snap.ok || !isPlainRecord(snap.value)) return deepFreeze({ ok: false, errors: ['input must be bounded plain data'], findings: [] });
    const lists = RECORD_LISTS.filter((k) => Array.isArray(snap.value[k]));
    if (!lists.length) return deepFreeze({ ok: false, errors: [`input must hold a list: ${RECORD_LISTS.join(', ')}`], findings: [] });
    const findings = [];
    const codesOf = (v) => (typeof v === 'string' ? [v] : isPlainRecord(v) && typeof v.code === 'string' ? [v.code] : Array.isArray(v) ? v.flatMap(codesOf) : []);
    const isCode = (s) => /^[A-Z][A-Z0-9_]{2,}$/.test(s);
    /** Free-text strings of a reason value, v1* keys skipped. */
    const textsOf = (v, field) => {
        if (typeof v === 'string') return isCode(v) ? [] : [[field, v]];
        if (Array.isArray(v)) return v.flatMap((x) => textsOf(x, field));
        if (isPlainRecord(v)) return Object.entries(v).filter(([k]) => !/^v1/.test(k) && k !== 'code').flatMap(([k, x]) => textsOf(x, `${field}.${k}`));
        return [];
    };
    for (const list of lists) {
        snap.value[list].forEach((r, i) => {
            if (!isPlainRecord(r)) return;
            const id = [r.id, r.candidateId, r.entryId, r.v1Ref, r.v1Id].find((x) => typeof x === 'string') ?? `${list}[${i}]`;
            const classification = [r.classification, r.revisedClassification].find((x) => typeof x === 'string') ?? null;
            const pending = [];
            const push = (kind, field, reasonCode, extra = {}) => pending.push({ kind, field, reasonCode, extra });
            let evidence = 0;
            const texts = [];
            for (const field of [...REASON_FIELDS, 'revisedReason']) {
                if (!Object.hasOwn(r, field)) continue;
                for (const code of codesOf(r[field])) {
                    if (isTopicReasonCode(code)) push('TOPIC_CODE', field, code);
                    else if (!CLASS_NAME_CODES.has(code) && isCode(code)) evidence++;
                }
                texts.push(...textsOf(r[field], field));
            }
            for (const m of Array.isArray(r.missingConditions) ? r.missingConditions : []) {
                if (!isPlainRecord(m) || typeof m.operand !== 'string' || !m.operand) continue;
                if (isTopicOperand(m.operand)) push('TOPIC_CODE', 'missingConditions.operand', m.operand);
                else evidence++;
            }
            if (isPlainRecord(r.blockingFragment) && treeNodes(r.blockingFragment.tree).some(({ node }) => UNEVALUABLE_LEAF(node))) evidence++;
            for (const [, t] of texts) if (EVIDENCE_TEXT_MATCHERS.some((re) => re.test(lower(t)))) { evidence++; break; }
            for (const [field, t] of texts) {
                const hits = TOPIC_TEXT_MATCHERS.filter((m) => m.re.test(lower(t))).map((m) => m.p);
                if (hits.length) push('TOPIC_TEXT', field, null, { phrases: hits.sort() });
            }
            const history = [...codesOf(r.v1Reason), ...codesOf(r.v1ExclusionReason), ...(isPlainRecord(r.classificationReason) ? codesOf(r.classificationReason.v1Reason) : [])].find(isTopicReasonCode) ?? null;
            if (BLOCKED_CLASSES.includes(classification) && evidence === 0 && (r.topicDriven === true || history !== null)) push('TOPIC_ONLY_BLOCK', null, history);
            for (const p of pending) {
                const severity = p.kind === 'TOPIC_TEXT' && evidence > 0 ? 'WARNING' : SEVERITY.TOPIC_EXCLUSION_REASON;
                findings.push({ code: 'TOPIC_EXCLUSION_REASON', severity, entryIds: [id], detail: { kind: p.kind, list, field: p.field, reasonCode: p.reasonCode, classification, evidence, ...p.extra } });
            }
        });
    }
    findings.sort((x, y) => cmp(x.entryIds[0], y.entryIds[0]) || cmp(x.detail.kind, y.detail.kind) || cmp(x.detail.field ?? '', y.detail.field ?? '') || cmp(x.detail.reasonCode ?? '', y.detail.reasonCode ?? ''));
    return deepFreeze({ ok: true, errors: [], findings });
}

// ---------------------------------------------------------------- the linter

/**
 * Lint a contextual profile. Deterministic: the same inputs always give the same, sorted, deep-frozen findings.
 *
 * @param {object} profile  a contextual profile (validated here; an invalid profile gives ok false and no findings)
 * @param {{ editorial?, qualifierCatalog?, conflicts?, strengths?, traditionalFrames? }} options
 *   editorial          editorialRef -> b3.contextual-editorial-vi/2 entry {polarity, paragraphs, conditionNote, cautionNote?, conflictNote?, attribution}
 *   qualifierCatalog   rows of the research qualifier catalog (status SOURCE_STATED | NOT_STATED)
 *   conflicts          resolver context conflicts ({kind, candidateIds, explained}) to check for explanations
 *   strengths          entryId -> the claim's strength (spec statement.strength); OVERSTATED_STRENGTH is skipped without it
 *   traditionalFrames  the phrase list of UNATTRIBUTED_CLAIM (default TRADITIONAL_FRAMES)
 * @returns {{ version, ok, errors, findings: {code, severity, entryIds, detail}[], counts }}
 */
export function lintContextualProfile(profile, options = {}) {
    const v = validateContextualProfile(profile);
    // Options are read as own data properties only (a getter is never invoked; it fails closed).
    const opt = (key) => { const d = ownData(options, key); return !d.found ? { ok: true, value: undefined } : d.data ? { ok: true, value: d.value } : { ok: false, value: undefined }; };
    const [rawCatalog, rawEditorial, rawConflicts, rawStrengths, rawFrames, rawClauses] = [opt('qualifierCatalog'), opt('editorial'), opt('conflicts'), opt('strengths'), opt('traditionalFrames'), opt('qualifierClauses')];
    const [rawMarkers, rawBoth] = [opt('polarityMarkers'), opt('bothExcluded')];
    const markersSnap = rawMarkers.ok ? snapshotData(rawMarkers.value === undefined ? {} : rawMarkers.value, { nodes: 4096, depth: 3, string: 128 }) : { ok: false };
    const markerOptions = markersSnap.ok && isPlainRecord(markersSnap.value) && Object.entries(markersSnap.value).every(([k, l]) => ['favourable', 'unfavourable', 'neutralising'].includes(k)
        && Array.isArray(l) && l.every((x) => typeof x === 'string' && /\p{L}/u.test(x))) ? markersSnap.value : null;
    const bothSnap = rawBoth.ok ? snapshotData(rawBoth.value === undefined ? [] : rawBoth.value, { nodes: 8192, depth: 4, string: 256 }) : { ok: false };
    const bothExcluded = bothSnap.ok && Array.isArray(bothSnap.value) && bothSnap.value.every((x) => isPlainRecord(x) && Array.isArray(x.candidateIds) && x.candidateIds.length === 2
        && x.candidateIds.every((id) => typeof id === 'string') && Number.isInteger(x.charts) && x.charts > 0) ? bothSnap.value : null;
    const catalog = rawCatalog.ok ? readCatalog(rawCatalog.value) : { ok: false, rows: [] };
    const clauseList = rawClauses.ok ? readClauses(rawClauses.value) : { ok: false, clauses: [] };
    const editorial = rawEditorial.ok ? readEditorial(rawEditorial.value) : { ok: false, entries: {}, errors: ['editorial must be a data property'] };
    const strengths = rawStrengths.ok ? readStrengths(rawStrengths.value) : { ok: false, strengths: {} };
    const frames = rawFrames.ok ? readFrames(rawFrames.value) : { ok: false, frames: [] };
    const conflictSnap = rawConflicts.ok ? snapshotData(rawConflicts.value === undefined ? [] : rawConflicts.value, { nodes: 4096, depth: 4, string: 256 }) : { ok: false };
    const errors = [...(v.ok ? [] : v.errors), ...(catalog.ok ? [] : ['qualifierCatalog must be a list of {starId, palaceRole, qualifier, status}']),
        ...(editorial.ok ? [] : editorial.errors), ...(conflictSnap.ok && Array.isArray(conflictSnap.value) ? [] : ['conflicts must be a list']),
        ...(strengths.ok ? [] : ['strengths must be a plain object of entryId -> UPPER_CASE strength or null']),
        ...(frames.ok ? [] : ['traditionalFrames must be a non-empty list of phrases']),
        ...(clauseList.ok ? [] : ['qualifierClauses must be a list of {starId, palaceRole, qualifier, file, line}']),
        ...(markerOptions ? [] : ['polarityMarkers must be {favourable?, unfavourable?, neutralising?} lists of phrases']),
        ...(bothExcluded ? [] : ['bothExcluded must be a list of {candidateIds: [a, b], charts > 0}'])];
    if (errors.length) return deepFreeze({ version: QUALITY_VERSION, ok: false, errors, findings: [], counts: {} });
    const entries = v.profile.entries;
    const eds = editorial.entries;
    const findings = [];
    const add = (code, entryIds, detail = {}, severity = SEVERITY[code]) => findings.push({ code, severity, entryIds: [...entryIds].sort(), detail });
    const editorialOf = (e) => (e.editorialRef && Object.hasOwn(eds, e.editorialRef) ? eds[e.editorialRef] : null);

    // Editorial entries: missing, labels, certainty, personal predictions, attribution, preconditions, strength, topics.
    for (const e of entries) {
        if (e.editorialRef === null) continue;
        const ed = editorialOf(e);
        if (ed === null) { add('EDITORIAL_TEXT_MISSING', [e.entryId], { editorialRef: e.editorialRef }); continue; }
        const fields = fieldsOf(ed);
        const paragraphs = ed.paragraphs.join('\n');
        if (ed.polarity !== e.polarity) add('POLARITY_MISMATCH', [e.entryId], { entry: e.polarity, editorial: ed.polarity });
        // Identity metadata the editorial repeats must agree with the entry (a stale copy would mislead reviewers).
        const labels = { candidateId: e.entryId, claimRef: e.claimRef, classification: e.classification, publicationRestriction: e.publicationRestriction?.code ?? null };
        const differ = Object.keys(labels).filter((k) => Object.hasOwn(ed, k) && ed[k] !== labels[k]);
        if (differ.length) add('EDITORIAL_LABEL_MISMATCH', [e.entryId], { fields: differ, entry: Object.fromEntries(differ.map((k) => [k, labels[k]])), editorial: Object.fromEntries(differ.map((k) => [k, ed[k]])) });
        const certain = new Map();
        const topics = new Map();
        const predictions = new Map();
        for (const [field, t] of fields) {
            const plain = withoutPalaces(t);
            for (const m of CERTAINTY_MATCHERS) if (m.re.test(plain)) certain.set(m.term, new Set([...(certain.get(m.term) || []), field]));
            for (const m of TOPIC_MATCHERS) if (m.re.test(plain)) topics.set(`${m.category}|${m.term}`, new Set([...(topics.get(`${m.category}|${m.term}`) || []), field]));
            for (const h of personalPredictionHits(t, frames.frames)) { const k = JSON.stringify([h.kind, h.terms]); predictions.set(k, { ...h, fields: [...new Set([...(predictions.get(k)?.fields || []), field])].sort() }); }
        }
        // Raw engine ids in reader text (star / palace snake_case ids, CSI- / CLM- ids).
        const raw = new Map();
        for (const [field, t] of fields) for (const m of t.matchAll(RAW_ID)) raw.set(m[0], new Set([...(raw.get(m[0]) || []), field]));
        if (raw.size) add('RAW_ID_IN_TEXT', [e.entryId], { ids: [...raw.keys()].sort(), fields: [...new Set([...raw.values()].flatMap((s) => [...s]))].sort() });
        // Text-level polarity (Reviewer D H3): the paragraphs' evaluative markers against the entry's polarity.
        const marks = polarityMarkers(paragraphs, markerOptions);
        let direction = null;
        if (e.polarity === 'TRADITIONAL_UNFAVOURABLE' && (marks.favourable.length || marks.neutralising.length) && !marks.unfavourable.length) direction = 'FAVOURABLE_TEXT_ON_UNFAVOURABLE';
        else if (e.polarity === 'TRADITIONAL_FAVOURABLE' && marks.unfavourable.length && !marks.favourable.length) direction = 'UNFAVOURABLE_TEXT_ON_FAVOURABLE';
        else if (['MIXED', 'TRADITIONAL_NEUTRAL'].includes(e.polarity) && marks.neutralising.length && !marks.unfavourable.length) direction = 'NEUTRALISED_TEXT';
        else if (e.polarity === 'TRADITIONAL_UNFAVOURABLE') direction = favourableSpin(paragraphs, marks, markerOptions);
        if (direction) add('POLARITY_TEXT_MISMATCH', [e.entryId], { direction, polarity: e.polarity, favourable: marks.favourable, unfavourable: marks.unfavourable, neutralising: marks.neutralising });
        // An exclusion is a stated counter-condition: the reader needs a caution note (BLOCKER when it is a malefic).
        // When the exclusion names stars, the note must name one of them, or the sát group word for a malefic one
        // (Reviewer D N4: "Không có lưu ý." is no caution).
        if (e.exclusion !== null) {
            const malefic = treeNodes(e.exclusion).some(({ node, negated }) => !negated && namesMalefic(node));
            const note = typeof ed.cautionNote === 'string' ? ed.cautionNote.trim() : '';
            if (!note) add('CAUTION_DROPPED', [e.entryId], { maleficExclusion: malefic, reason: 'MISSING' }, malefic ? 'BLOCKER' : 'WARNING');
            else {
                const triggers = exclusionTriggerStars(e);
                if (triggers.length && !cautionNamesTrigger(note, triggers)) add('CAUTION_DROPPED', [e.entryId], { maleficExclusion: malefic, reason: 'NAMES_NO_TRIGGER', stars: triggers }, malefic ? 'BLOCKER' : 'WARNING');
            }
        }
        if (certain.size) add('CERTAINTY_MARKER', [e.entryId], { terms: [...certain.keys()].sort(), fields: [...new Set([...certain.values()].flatMap((s) => [...s]))].sort() });
        for (const h of [...predictions.values()].sort((a, b) => cmp(a.kind, b.kind) || cmp(a.terms.join(','), b.terms.join(',')))) add('CERTAIN_PERSONAL_PREDICTION', [e.entryId], { kind: h.kind, terms: h.terms, fields: h.fields });
        for (const category of [...new Set([...topics.keys()].map((k) => k.split('|')[0]))].sort()) {
            const keys = [...topics.keys()].filter((k) => k.startsWith(`${category}|`));
            add('TOPIC_TERM', [e.entryId], { category, terms: keys.map((k) => k.split('|')[1]).sort(), fields: [...new Set(keys.flatMap((k) => [...topics.get(k)]))].sort() });
        }
        if (!hasTraditionalFrame(paragraphs, frames.frames)) add('UNATTRIBUTED_CLAIM', [e.entryId], { field: 'paragraphs' });
        const named = lower(`${paragraphs}\n${ed.conditionNote}`);
        for (const r of requiredPreconditions(e)) {
            const universal = r.kind === 'BIRTH_STEM' ? stemUniversalisers(named) : [];
            if (!unnegatedNames(named, r.names).length || universal.length) add('PRECONDITION_DROPPED', [e.entryId], { kind: r.kind, ids: r.ids, ...(r.target ? { target: r.target } : {}), ...(universal.length ? { universalisedBy: universal } : {}) });
        }
        const strength = Object.hasOwn(strengths.strengths, e.entryId) ? strengths.strengths[e.entryId] : null;
        if (strength !== null && MODEST_STRENGTHS.includes(strength)) {
            const sup = superlativeTerms(paragraphs);
            if (sup.length) add('OVERSTATED_STRENGTH', [e.entryId], { strength, terms: sup });
        }
    }

    // Generic repetition: one star, different palaces, identical or near-identical paragraphs.
    const byStar = new Map();
    for (const e of entries) { const ed = editorialOf(e); if (ed !== null) byStar.set(e.starId, [...(byStar.get(e.starId) || []), { e, norm: normalizeForComparison(ed.paragraphs.join('\n\n')) }]); }
    for (const [starId, list] of [...byStar.entries()].sort(([a], [b]) => cmp(a, b))) {
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
            const [a, b] = [list[i], list[j]];
            if (a.e.palaceRole === b.e.palaceRole) continue;
            const similarity = a.norm === b.norm ? 1 : textSimilarity(a.norm, b.norm);
            if (similarity >= NEAR_IDENTICAL_THRESHOLD) {
                add('GENERIC_REPETITION', [a.e.entryId, b.e.entryId], { starId, palaces: [a.e.palaceRole, b.e.palaceRole].sort(), kind: a.norm === b.norm ? 'IDENTICAL' : 'NEAR_IDENTICAL', similarity: Math.round(similarity * 1000) / 1000 });
            }
        }
    }

    // Per-entry structure.
    // DSP-58: a catalog clause scoped to the other sex than the entry's native_sex gate states nothing for that entry.
    // With clause provenance, a cell counts only through a clause of a compatible scope; without it, the cell row decides.
    const catalogStates = (e, name) => {
        if (!catalog.rows.some((r) => r.starId === e.starId && r.palaceRole === e.palaceRole && r.qualifier === name && r.status === 'SOURCE_STATED')) return false;
        const cell = clauseList.clauses.filter((c) => c.starId === e.starId && c.palaceRole === e.palaceRole && c.qualifier === name);
        if (!cell.length) return true;
        const gate = nativeSexGate(e);
        return cell.some((c) => !c.sexScope || !gate || c.sexScope === gate);
    };
    const stated = (e, name) => STATED.has(e.qualifiers[name].status) || catalogStates(e, name);
    for (const e of entries) {
        // A favourable reading whose own clause requires a malefic (a condition naming one positively, such as 火貪
        // Tham Lang with Hỏa Tinh) is the malefic case itself, not a reading that ignores one.
        const maleficCase = treeNodes(e.condition).some(({ node, negated }) => !negated && namesMalefic(node));
        if (e.valence === 'FAVOURABLE' && stated(e, 'malefic') && !maleficCase) {
            const names = e.exclusion ? treeNodes(e.exclusion).filter(({ node: n, negated }) => !negated && namesMalefic(n)).length : 0;
            if (names === 0) {
                // Explained (Lead ruling, CIV2): an entry-level dispute whose evidence is a locator of a catalog malefic
                // clause of this cell records the other text's counter-condition without importing it: WARNING.
                const gate = nativeSexGate(e);
                const maleficClauses = clauseList.clauses.filter((c) => c.starId === e.starId && c.palaceRole === e.palaceRole && c.qualifier === 'malefic' && (!c.sexScope || !gate || c.sexScope === gate));
                const explainedBy = e.disputes.find((d) => EXPLAINING_DISPUTES.includes(d.code) && d.evidence.some((k) => maleficClauses.some((c) => c.file === e.locators[k]?.file && c.line === e.locators[k]?.line)));
                if (explainedBy) add('FAVOURABLE_IGNORES_MALEFIC', [e.entryId], { malefic: e.qualifiers.malefic.status, explainedBy: explainedBy.code }, 'WARNING');
                else add('FAVOURABLE_IGNORES_MALEFIC', [e.entryId], { malefic: e.qualifiers.malefic.status });
            }
        }
        const det = determinants(e.condition, e.starId, e.palaceRole);
        if (det.length > 0 && det.some(isBrightness) && det.every(isBrightness)) add('BRIGHTNESS_ONLY_CONDITION', [e.entryId], { leaves: det.length });
        for (const r of catalog.rows) {
            if (r.starId !== e.starId || r.palaceRole !== e.palaceRole || r.status !== 'SOURCE_STATED' || !MISSING.has(e.qualifiers[r.qualifier].status) || !catalogStates(e, r.qualifier)) continue;
            add(r.qualifier === 'tu_hoa' ? 'MISSING_TU_HOA_QUALIFIER' : 'MISSING_QUALIFIER', [e.entryId], { qualifier: r.qualifier, declared: e.qualifiers[r.qualifier].status });
        }
    }

    // Contradictions: opposite valence on one star x palace that can co-match, with no shared group and no dispute.
    for (let i = 0; i < entries.length; i++) for (let j = i + 1; j < entries.length; j++) {
        const [a, b] = [entries[i], entries[j]];
        if (a.starId !== b.starId || a.palaceRole !== b.palaceRole) continue;
        const opposite = (a.valence === 'FAVOURABLE' && b.valence === 'UNFAVOURABLE') || (a.valence === 'UNFAVOURABLE' && b.valence === 'FAVOURABLE');
        if (!opposite || cannotCoMatch(a, b)) continue;
        const grouped = a.mutualExclusionGroup !== null && a.mutualExclusionGroup === b.mutualExclusionGroup;
        const disputed = a.disputes.some((d) => d.against === b.entryId) || b.disputes.some((d) => d.against === a.entryId);
        if (!grouped && !disputed) add('CONTRADICTION_UNEXPLAINED', [a.entryId, b.entryId], { starId: a.starId, palace: a.palaceRole });
    }

    // Exclusion cycles (Reviewer D M1): two opposite-valence entries of one star x palace, each excluded by host presence
    // of a star the other requires, with requirements that can hold together. Wherever both conditions hold, both
    // are EXCLUDED and no conflict is ever reported: both readings are silently withheld. Structural proof, or cohort
    // evidence passed in (`bothExcluded`: pairs seen EXCLUDED together on charts).
    const byId = new Map(entries.map((e) => [e.entryId, e]));
    const cycles = new Map();
    const opposite = (a, b) => (a.valence === 'FAVOURABLE' && b.valence === 'UNFAVOURABLE') || (a.valence === 'UNFAVOURABLE' && b.valence === 'FAVOURABLE');
    const disjointRequirements = (a, b) => {
        const [ra, rb] = [requiredSets(a.condition), requiredSets(b.condition)];
        for (const [target, set] of ra.branches) if (rb.branches.has(target) && disjoint(set, rb.branches.get(target))) return true;
        return ra.stems !== null && rb.stems !== null && disjoint(ra.stems, rb.stems);
    };
    for (let i = 0; i < entries.length; i++) for (let j = i + 1; j < entries.length; j++) {
        const [a, b] = [entries[i], entries[j]];
        if (a.starId !== b.starId || a.palaceRole !== b.palaceRole || !opposite(a, b) || disjointRequirements(a, b)) continue;
        if (excludedByExclusion(a, b) && excludedByExclusion(b, a)) cycles.set([a.entryId, b.entryId].sort().join('|'), { evidence: 'STRUCTURAL', charts: null });
    }
    // Cohort evidence counts only for the same trigger: each side's exclusion fires on a star the other's condition names.
    const placementsOf = (tree) => new Set(treeNodes(tree).filter(({ node: n, negated }) => !negated && ['star_present', 'same_palace', 'host_stars'].includes(n.op))
        .flatMap(({ node: n }) => (n.op === 'star_present' ? [n.starId] : n.op === 'same_palace' ? n.starIds : n.stars).map((id) => `${n.target}|${id}`)));
    const triggers = (x, y) => [...hostExcluders(x.exclusion)].some((k) => placementsOf(y.condition).has(k));
    for (const x of bothExcluded) {
        const [a, b] = x.candidateIds.map((id) => byId.get(id));
        if (!a || !b || a.starId !== b.starId || a.palaceRole !== b.palaceRole || !opposite(a, b) || !a.exclusion || !b.exclusion || !triggers(a, b) || !triggers(b, a)) continue;
        const key = [a.entryId, b.entryId].sort().join('|');
        cycles.set(key, { evidence: cycles.has(key) ? 'STRUCTURAL_AND_COHORT' : 'COHORT', charts: x.charts });
    }
    for (const [key, c] of cycles) {
        const ids = key.split('|');
        add('EXCLUSION_CYCLE_HIDES_BOTH', ids, { starId: byId.get(ids[0]).starId, palace: byId.get(ids[0]).palaceRole, evidence: c.evidence, charts: c.charts });
    }
    for (const c of conflictSnap.value) {
        if (isPlainRecord(c) && c.explained === false && Array.isArray(c.candidateIds)) add('CONTRADICTORY_MATCH_UNEXPLAINED', c.candidateIds.filter((x) => typeof x === 'string'), { kind: typeof c.kind === 'string' ? c.kind : null });
    }

    findings.sort((x, y) => cmp(x.code, y.code) || cmp(x.entryIds.join(','), y.entryIds.join(',')) || cmp(JSON.stringify(x.detail), JSON.stringify(y.detail)));
    const counts = {};
    for (const f of findings) counts[f.code] = (counts[f.code] || 0) + 1;
    return deepFreeze({ version: QUALITY_VERSION, ok: true, errors: [], findings, counts });
}
