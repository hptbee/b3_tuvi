// Builds the r4 successor cohorts of the wave-G2 successor units whose r3 text was rejected for not showing the Toàn Thư Q&A statement:
//   wave-g2-br-huynh-de-r4/candidates.authored.json  P2:cu_mon:huynh_de:1, P2:tham_lang:huynh_de:1
//   wave-g2-br-tu-tuc-r4/candidates.authored.json    P2:tham_lang:tu_tuc:1
// The r3 cohorts (wave-g2-br-huynh-de, wave-g2-br-tu-tuc) and their builder ../wave-g2-br-successor/ are frozen
// (docs/knowledge/research/v3-p2-wave-g2-br-successor/FROZEN.sha256.json is pinned in the research freeze manifest) and are not edited:
// this file starts from the r3 build output and changes only what r4 changes. Encodings and unit packets are unchanged.
//
// r4 (editorialVersion wave-g2-br-vi/4), after the 2026-11-15 independent reviews (MEDIUM disputes_and_gaps): the unit notes record an
// adverse Toàn Thư question-and-answer statement for the same star and palace that no public field showed. The prepared-cohort loader now
// admits a pinned Q&A line as a SECONDARY citation (v3Inputs.js V3_QA_SOURCES; opt-in qaLines; id QA-<star>-<line>; the J2 clause stays the
// primary citation). Each unit states that answer in one attributed sentence at source strength, mapped in its sentenceMap to the Q&A span:
//   - Cự Môn: 在兄弟則骨肉參商 (kin estranged; unconditional, adverse).
//   - Tham Lang: 在兄弟子息，俱為陷地 ("hãm địa", the book's own word; unconditional); the open textual variant of the zh_TW-derived Q&A
//     copy (TXV-05: a different glyph elsewhere in the same answer, the Thiên Di clause, not the cited clause) is disclosed.
// LOW fixes from the same reviews: "câu ấy ... các câu ấy" referents; 占星 read "chiêm tinh".
// r5 (editorialVersion wave-g2-br-vi/5, Tham Lang units only), after the 2026-11-16 independent reviews of 6f2ccc63 / 07a45dc2
// (MEDIUM unsupported_assertions): the TXV-05 copy-variant sentence ("khác chữ so với các bản khác", Thiên Di sentence of the same answer)
// rested on no cited comparison witness (the only Q&A citation is the single iztro copy QA-tham_lang-3, and the loader admits no TXV
// decision file as a source), so r5 removes that sentence. Cự Môn Huynh Đệ:1 stays exactly at wave-g2-br-vi/4 (its released bytes).
// OPEN POINT FOR REVIEWERS: whether a cited unconditional opposite-valence statement of the same book, disclosed beside the reading, satisfies
// policy Rule E, or whether it must withhold the reading instead. The text discloses it; the unit valence (packet) is unchanged.
// Drafting only (AI author): no review, approval, registration or release decision is written here.
//   node docs/engineering/release-preparation/wave-g2-br-r4/build-candidates.mjs --write | --check
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { SECTION_SCOPE_NOTICES } from '../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { V3_QA_SOURCES } from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import { build } from '../wave-g2-br-successor/build-candidates.mjs';
import { lint } from '../wave-g2-br-cohorts/build-candidates.mjs';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const lf = p => readFileSync(ROOT + p, 'utf8').replaceAll('\r\n', '\n');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const FIELDS = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];
export const VERSION = 'wave-g2-br-vi/4';
/** r5 version of the units that R4[id].version marks (the Tham Lang units); every other unit keeps VERSION. */
export const VERSION_R5 = 'wave-g2-br-vi/5';
/** r4 cohorts: id -> r3 packet file name (../../../knowledge/research/v3-p2-wave-g2-br-successor/). */
export const COHORTS = Object.freeze({ 'wave-g2-br-huynh-de-r4': 'huynh-de-units-g2s.json', 'wave-g2-br-tu-tuc-r4': 'tu-tuc-units-g2s.json' });
/** The pinned Q&A line each unit cites (V3_QA_SOURCES). Equals the qaLines of the cohort in PREPARED_PALACE_SOURCES. */
export const QA_CITES = Object.freeze({ 'P2:cu_mon:huynh_de:1': { star: 'cu_mon', line: 3 }, 'P2:tham_lang:huynh_de:1': { star: 'tham_lang', line: 3 }, 'P2:tham_lang:tu_tuc:1': { star: 'tham_lang', line: 3 } });
const qaId = ({ star, line }) => `QA-${star}-${line}`;
const qaSpan = q => {
    const pin = V3_QA_SOURCES[q.star], text = lf(pin.path), l = text.split('\n');
    if (sha(text) !== pin.fullFileSha256 || !l[q.line - 1]) throw Error('G2R4_QA_PIN ' + q.star);
    return { id: qaId(q), path: pin.path, startLine: q.line, endLine: q.line, sha256: sha(l[q.line - 1]), fullFileSha256: pin.fullFileSha256, hashMethod: 'LF_SPAN_NO_TERMINAL_LF',
        original: l[q.line - 1], witnessFamily: pin.witnessFamily, sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' };
};

// ---- r4 Vietnamese text (no Han characters, no status wording).
const QA_ATTR = name => `Câu về phần hỏi đáp: Tử Vi Đẩu Số Toàn Thư, bản chép iztro, phần hỏi đáp về ${name}.`;
const CM_QA = 'Phần hỏi đáp về Cự Môn của Toàn Thư (bản chép iztro) lại ghi “tại huynh đệ tắc cốt nhục sâm thương”: ở cung Huynh Đệ thì anh em ruột thịt xa cách, không hòa hợp, như hai sao Sâm và Thương không cùng mọc. Câu ấy không nêu điều kiện về độ sáng hay về sao đi kèm. Đây là lời luận bất lợi riêng của cùng bộ sách, được nêu cùng câu trên; hai câu không được gộp hay cộng trừ với nhau.';
const CM_CAUTION = 'Con số hai anh chị em và lời “cốt nhục sâm thương” đều là lời luận của sách cổ, không phải lời đoán chắc chắn về anh chị em thực tế. Các câu này không xóa bỏ các lời luận khác trong lá số.';
const CM_WHERE = 'Câu “cốt nhục sâm thương” thuộc phần hỏi đáp về Cự Môn, không thuộc mục Cự Môn trong phần cung Huynh Đệ; nó được nêu ở mọi vị trí mà lời luận trên được đưa ra.';
const TL_QA = palaceVi => `Phần hỏi đáp về Tham Lang của Toàn Thư (bản chép iztro) lại ghi “tại huynh đệ tử tức, câu vi hãm địa”: ở cung Huynh Đệ và cung Tử Tức, Tham Lang đều là đất hãm. Câu ấy không phân biệt cung mà Tham Lang đứng, nên đi ngược với điều kiện miếu vượng của câu trên. Đây là lời riêng của cùng bộ sách, được nêu cùng câu trên ở cung ${palaceVi}; hai câu không được gộp hay cộng trừ với nhau, và ứng dụng không chọn câu nào chi phối.`;
// r4 only (removed in r5: no comparison witness is cited). Kept for the record of what r4 said; no unit uses it any longer.
export const TL_VARIANT_R4 = 'Bản chép phần hỏi đáp này có một chỗ khác chữ so với các bản khác ở một câu khác trong cùng đoạn trả lời (câu về cung Thiên Di); chỗ ấy không nằm trong câu “hãm địa” dẫn ở trên.';
const NO_COND = 'Câu gốc không nêu điều kiện về tuổi, giới tính hay Tứ Hóa.';
const REFERENT = ['nên câu ấy chưa được xét theo các câu ấy, nhưng được nêu rõ ở đây.', 'nên vế hãm địa này chưa được xét theo các câu về vị trí sao, nhưng được nêu rõ ở đây.'];
/** Per unit: [field, exact r3 text, r4 text] replacements (each must occur exactly once), plus appended paragraphs. */
const R4 = {
    'P2:cu_mon:huynh_de:1': { add: [CM_QA], rep: [['detailVi', ...REFERENT], ['detailVi', NO_COND, `${CM_WHERE} ${NO_COND}`]], set: { cautionVi: CM_CAUTION }, attr: 'Cự Môn' },
    'P2:tham_lang:huynh_de:1': { add: [TL_QA('Huynh Đệ')], rep: [['detailVi', ...REFERENT]], attr: 'Tham Lang', version: VERSION_R5 },
    'P2:tham_lang:tu_tuc:1': { add: [TL_QA('Tử Tức')], rep: [['detailVi', 'như chiếm tinh nhị nhân', 'như chiêm tinh nhị nhân']], attr: 'Tham Lang', version: VERSION_R5 },
};
export function revise(unitId, editorial) {
    const r = R4[unitId]; if (!r) throw Error('G2R4_NO_REVISION ' + unitId);
    const e = structuredClone(editorial);
    for (const [f, a, b] of r.rep) { if (e[f].split(a).length !== 2) throw Error(`G2R4_REPLACE ${unitId} ${f}: ${a.slice(0, 40)}`); e[f] = e[f].replace(a, b); }
    Object.assign(e, r.set ?? {});
    e.paragraphs = [...e.paragraphs, ...r.add];
    e.attributionVi = `${e.attributionVi} ${QA_ATTR(r.attr)}`;
    return e;
}
export function buildR4(cohortId) {
    const r3 = build(COHORTS[cohortId]);
    const qas = [...new Map(r3.candidates.map(c => [qaId(QA_CITES[c.unitId]), QA_CITES[c.unitId]])).values()].sort((a, b) => qaId(a).localeCompare(qaId(b))).map(qaSpan);
    const lastJ2 = r3.sources.findLastIndex(s => s.id.startsWith('J2-'));
    const sources = [...r3.sources.slice(0, lastJ2 + 1), ...qas, ...r3.sources.slice(lastJ2 + 1)];
    const candidates = r3.candidates.map(c => {
        const editorial = revise(c.unitId, c.editorial), id = qaId(QA_CITES[c.unitId]);
        const bad = lint(editorial); if (bad.length) throw Error(`G2R4_TEXT ${c.unitId}: ${bad.join('; ')}`);
        if (c.anchors.functionPalaceId === 'tu_tuc' && !editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text)) throw Error('G2R4_TU_TUC_NOTICE ' + c.unitId);
        const r3ids = c.sentenceMap[0].sourceIds;
        if (c.sentenceMap.some(m => JSON.stringify(m.sourceIds) !== JSON.stringify(r3ids))) throw Error('G2R4_SENTENCE_MAP ' + c.unitId);
        const at = r3ids.findLastIndex(x => x.startsWith('J2-')) + 1, ids = [...r3ids.slice(0, at), id, ...r3ids.slice(at)];
        return { ...c, editorialVersion: R4[c.unitId].version ?? VERSION, editorial, sentenceMap: FIELDS.map(field => ({ field, sha256: sha(canonicalJson(editorial[field])), sourceIds: ids })) };
    });
    return { ...r3, cohortId, about: `${r3.about} Revision r4 (${VERSION}, ../wave-g2-br-r4/build-candidates.mjs): each unit also cites one pinned Toàn Thư Q&A line as a secondary source and states it in its public text; the r3 cohort ${r3.cohortId} is frozen and unchanged. Revision r5 (${VERSION_R5}, Tham Lang units only): the uncited copy-variant sentence is removed.`,
        sources, candidates };
}
export const outputs = () => Object.fromEntries(Object.keys(COHORTS).map(id => [`docs/engineering/release-preparation/${id}/candidates.authored.json`, JSON.stringify(buildR4(id), null, 1) + '\n']));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2]; if (!['--write', '--check'].includes(mode)) { console.error('Use --write or --check'); process.exit(2); }
    let stale = 0;
    for (const [p, t] of Object.entries(outputs())) {
        if (mode === '--write') { mkdirSync(ROOT + p.slice(0, p.lastIndexOf('/')), { recursive: true }); writeFileSync(ROOT + p, t); }
        else { let cur = null; try { cur = lf(p); } catch {} if (cur !== t) { console.error('G2R4_STALE ' + p); stale++; } }
    }
    console.log(`wave-G2 r4 cohorts ${mode === '--write' ? 'written' : 'checked'}`);
    if (stale) process.exit(1);
}
