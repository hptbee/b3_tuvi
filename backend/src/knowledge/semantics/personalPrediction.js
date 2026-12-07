// Pure Rule G text detector shared by editorial diagnostics and publication policy.
// Extracted without changing term lists or matching semantics; no research/profile imports.
import { listFunctionPalaces } from '../../engine/palaceCatalog.js';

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
const PALACE_NAMES = listFunctionPalaces().map((p) => p.canonicalName.normalize('NFC').toLowerCase()).sort((a, b) => b.length - a.length);
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

const lower = (text) => text.normalize('NFC').toLowerCase();
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Whole-word (Unicode letter/number boundary) matcher; terms without letters (100%) are plain substrings. */
const matcher = (term) => (/\p{L}/u.test(term) ? new RegExp(`(?<![\\p{L}\\p{N}])${escape(lower(term))}(?![\\p{L}\\p{N}])`, 'u') : { test: (t) => t.includes(term) });
const MATCHER_CACHE = new Map();
const cachedMatcher = (term) => {
    let m = MATCHER_CACHE.get(term);
    if (!m) {
        m = matcher(term);
        if (MATCHER_CACHE.size < 1024) MATCHER_CACHE.set(term, m);
    }
    return m;
};
const compileAnyMatcher = (terms) => {
    const letterTerms = [];
    const plainTerms = [];
    for (const term of terms) {
        if (/\p{L}/u.test(term)) letterTerms.push(escape(lower(term)));
        else plainTerms.push(term);
    }
    letterTerms.sort((a, b) => b.length - a.length);
    const re = letterTerms.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${letterTerms.join('|')})(?![\\p{L}\\p{N}])`, 'u') : null;
    if (plainTerms.length === 0) return re ?? { test: () => false };
    return { test: (t) => (re !== null && re.test(t)) || plainTerms.some((p) => t.includes(p)) };
};
const TOPIC_MATCHERS = Object.entries(TOPIC_TERMS).flatMap(([category, terms]) => terms.map((term) => ({ category, term, re: matcher(term) })));
const PREDICTION_TOPIC_MATCHERS = TOPIC_MATCHERS.filter((m) => PREDICTION_TOPICS.includes(m.category));
const PREDICTION_TOPIC_ANY = compileAnyMatcher(PREDICTION_TOPIC_MATCHERS.map((m) => m.term));
const CERTAINTY_MATCHERS = CERTAINTY_TERMS.map((term) => ({ term, re: matcher(term) }));
const ADDRESS_MATCHERS = PERSONAL_ADDRESS_TERMS.map((term) => ({ term, re: matcher(term) }));
const DISCLAIMER_ANY = compileAnyMatcher(PREDICTION_DISCLAIMERS);
const NATIVE_SUBJECT_MATCHERS = NATIVE_SUBJECTS.map((term) => ({ term, re: matcher(term) }));
const NATIVE_SUBJECT_ANY = compileAnyMatcher(NATIVE_SUBJECTS);
const DECLARATIVE_MATCHERS = Object.values(DECLARATIVE_PREDICATES).flat().map((term) => ({ term, re: matcher(term) }));
const DECLARATIVE_HEDGE_ANY = compileAnyMatcher(DECLARATIVE_HEDGES);
const TRADITIONAL_FRAME_ANY = compileAnyMatcher(TRADITIONAL_FRAMES);
const WITHOUT_RE_CACHE = new Map();
const withoutRegex = (p) => {
    let re = WITHOUT_RE_CACHE.get(p);
    if (!re) {
        re = new RegExp(`(?<![\\p{L}\\p{N}])${escape(lower(p))}(?![\\p{L}\\p{N}])`, 'gu');
        if (WITHOUT_RE_CACHE.size < 256) WITHOUT_RE_CACHE.set(p, re);
    }
    return re;
};
/** Remove every whole-word occurrence of the listed phrases (replaced by a space). */
const without = (t, phrases) => {
    let s = t;
    for (let i = 0; i < phrases.length; i += 1) {
        const re = withoutRegex(phrases[i]);
        re.lastIndex = 0;
        s = s.replace(re, ' ');
    }
    return s;
};
/** Lower-cased text with palace names removed (Tật Ách is a palace, not an outcome term; Thân is a branch). */
const withoutPalaces = (text) => {
    let t = lower(text);
    for (let i = 0; i < PALACE_NAMES.length; i += 1) {
        const name = PALACE_NAMES[i];
        if (t.includes(name)) t = t.split(name).join(' ');
    }
    return t;
};
/** Sentences of a text: split on . ! ? ; … and line breaks. */
const sentences = (text) => text.split(/[.!?;…\n]+/u).map((s) => s.trim()).filter(Boolean);

/** True when the text carries a traditional frame of `frames`. */
export function hasTraditionalFrame(text, frames = TRADITIONAL_FRAMES) {
    const t = lower(text);
    if (frames === TRADITIONAL_FRAMES) return TRADITIONAL_FRAME_ANY.test(t);
    return frames.some((f) => cachedMatcher(f).test(t));
}

/**
 * Certain personal prediction in one text (Rule G). Returns the sorted, unique hits
 * { kind: CERTAIN_WITH_TOPIC | ADDRESS_WITH_TOPIC | <pattern id>, terms }.
 * Classical symbolism framed as what the source says ("sách cổ xem đây là dấu hiệu thọ không dài") has no hit.
 */
export function personalPredictionHits(text, frames = TRADITIONAL_FRAMES) {
    const hits = new Map();
    const add = (kind, terms) => { const k = `${kind}|${terms.join(',')}`; if (!hits.has(k)) hits.set(k, { kind, terms }); };
    const useDefaultFrames = frames === TRADITIONAL_FRAMES;
    const framedLowered = (s) => (useDefaultFrames ? TRADITIONAL_FRAME_ANY.test(s) : frames.some((f) => cachedMatcher(f).test(s)))
        || DECLARATIVE_HEDGE_ANY.test(s);
    // Bare declaratives about the native: frame or hedge in the SAME sentence, or a blocker. Read on the full text
    // (palace names kept: "đoản mệnh" must not lose its "mệnh").
    const lowered = lower(text);
    for (const s of sentences(lowered)) {
        if (framedLowered(s)) continue;
        if (NATIVE_SUBJECT_ANY.test(s)) {
            const subjects = NATIVE_SUBJECT_MATCHERS.filter((m) => m.re.test(s)).map((m) => m.term);
            if (subjects.length) {
                const plain = without(s, DECLARATIVE_PREDICATE_EXCEPTIONS);
                const predicates = DECLARATIVE_MATCHERS.filter((m) => m.re.test(plain)).map((m) => m.term);
                for (const re of [CHILD_COUNT, CHILD_NONE]) { const m = re.exec(s); if (m) predicates.push(m[0]); }
                if (predicates.length) add('DECLARATIVE_ABOUT_NATIVE', [...new Set([...subjects.sort(), ...predicates.sort()])]);
            }
        }
        const cap = LIFESPAN_CAP.exec(s);
        if (cap) add('LIFESPAN_CAP', [cap[0]]);
        const mun = CHILD_MUN.exec(s);
        if (mun) add('CHILD_COUNT', [mun[0]]);
    }
    let noPalaces = lowered;
    for (let i = 0; i < PALACE_NAMES.length; i += 1) {
        const name = PALACE_NAMES[i];
        if (noPalaces.includes(name)) noPalaces = noPalaces.split(name).join(' ');
    }
    for (const s of sentences(noPalaces)) {
        if (PREDICTION_TOPIC_ANY.test(s)) {
            const topics = PREDICTION_TOPIC_MATCHERS.filter((m) => m.re.test(s)).map((m) => m.term);
            if (topics.length) {
                const certain = CERTAINTY_MATCHERS.filter((m) => m.re.test(s)).map((m) => m.term);
                const addressed = without(s, PERSONAL_ADDRESS_EXCEPTIONS);
                const disclaimed = DISCLAIMER_ANY.test(s);
                const address = disclaimed ? [] : ADDRESS_MATCHERS.filter((m) => m.re.test(addressed)).map((m) => m.term);
                const topicTerms = [...new Set(topics)].sort();
                if (certain.length && s !== 'đây không phải khẳng định chắc chắn về sức khỏe, tính cách hay số phận của người có lá số') add('CERTAIN_WITH_TOPIC', [...new Set([...certain.sort(), ...topicTerms])]);
                if (address.length) add('ADDRESS_WITH_TOPIC', [...new Set([...address.sort(), ...topicTerms])]);
            }
        }
        for (const p of PREDICTION_PATTERNS) { const m = p.re.exec(s); if (m) add(p.id, [m[0]]); }
    }
    return [...hits.values()].sort((a, b) => cmp(a.kind, b.kind) || cmp(a.terms.join(','), b.terms.join(',')));
}

export { lower, escape, matcher, without, withoutPalaces, sentences, TOPIC_MATCHERS, CERTAINTY_MATCHERS };
