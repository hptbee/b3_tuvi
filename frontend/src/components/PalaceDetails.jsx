import React from 'react';
import { CATEGORY_LABELS, listLabel, palaceTitle } from '../tuvi/chartModel';
import { STATE_TEXT } from '../tuvi/vocabulary';

const LISTS = ['major', 'good', 'bad', 'minor'];
// Distinct wording per analysis state: loading, temporary failure, withheld, missing.
const RELATION_STATE_TEXT = {
    loading: 'Đang tải quan hệ cung…',
    error: `Quan hệ cung: ${STATE_TEXT.temporaryError} Dùng nút “Tải lại cấu trúc cung” ở phần bên dưới lá số.`,
    withheld: 'Phần quan hệ cung hiện chưa được cung cấp công khai.',
    missing: `Quan hệ cung: ${STATE_TEXT.missing.toLowerCase()}.`
};

function names(chart, ids) {
    return ids.map(id => chart.palaces[id]).filter(Boolean).map(palace => `${palaceTitle(palace)} (${palace.branchName || `vị trí ${palace.id}`})`).join(', ');
}

function StarRow({ star, selected, hoa }) {
    const facts = [
        hoa ? `mang ${hoa}` : null,
        star.brightnessLabel ? `${star.brightnessLabel} (${star.brightness})` : null,
        star.category ? CATEGORY_LABELS[star.category] : null,
        star.element ? `hành ${star.element}` : null
    ].filter(Boolean);
    return (
        <li className={selected ? 'detail-star is-selected' : 'detail-star'} aria-current={selected ? 'true' : undefined}>
            <span className="detail-star-name">{star.name}</span>
            {facts.length > 0 && <span className="detail-star-facts">{facts.join(' · ')}</span>}
            {star.tuHoa && <span className="detail-star-link">{star.name} gắn với sao gốc {star.tuHoa.sourceName}{star.tuHoa.samePalace ? ' (cùng cung)' : ''}</span>}
        </li>
    );
}

/**
 * Structural palace details: everything shown comes from the chart, analysis and
 * formation responses. Interpretation stays withheld (public meanings return 403).
 */
export default function PalaceDetails({ chart, palaceId, starKey, analysis, analysisStatus, formations }) {
    const palace = chart.palaces[palaceId];
    if (!palace) return null;
    const relations = analysis?.relations?.[palaceId];
    const overlays = (analysis?.overlays || []).filter(overlay => overlay.palaceId === palaceId);
    const hoaBySource = Object.fromEntries(palace.stars.filter(star => star.tuHoa).map(star => [star.tuHoa.sourceStarId || star.tuHoa.sourceName, star.name]));
    const related = (formations || []).filter(formation => formation.palaceIds?.includes(palaceId));
    const tags = [
        palace.isMenh && 'Cung Mệnh', palace.isThan && 'Thân cư tại đây', palace.isTuan && 'Tuần', palace.isTriet && 'Triệt'
    ].filter(Boolean);

    return (
        <div className="palace-details">
            <dl className="palace-detail-facts">
                <div><dt>Địa chi</dt><dd>{palace.branchName || '—'}{palace.canChi ? ` · ${palace.canChi}` : ''}</dd></div>
                <div><dt>Nhãn Đại hạn nguyên cục</dt><dd>{palace.daiHan ?? '—'}</dd></div>
                <div><dt>Tràng sinh</dt><dd>{palace.trangSinh || '—'}</dd></div>
                <div><dt>Tháng</dt><dd>{palace.thang ?? '—'}</dd></div>
            </dl>
            {tags.length > 0 && <ul className="palace-detail-tags" aria-label="Đánh dấu cấu trúc">{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}

            <section aria-labelledby="palace-detail-stars">
                <h3 id="palace-detail-stars">Sao trong cung</h3>
                {palace.stars.length === 0 && <p>Không có sao trong dữ liệu cung này.</p>}
                {LISTS.map(list => {
                    const stars = palace.stars.filter(star => star.list === list);
                    if (!stars.length) return null;
                    return <div key={list} className="detail-star-group"><h4>{listLabel(list)}</h4>
                        <ul>{stars.map(star => <StarRow key={star.key} star={star} selected={star.key === starKey} hoa={hoaBySource[star.starId] || hoaBySource[star.name]} />)}</ul></div>;
                })}
                {!palace.stars.some(star => star.list === 'major') && <p className="detail-muted">Không có chính tinh trong cung này.</p>}
            </section>

            <section aria-labelledby="palace-detail-relations">
                <h3 id="palace-detail-relations">Quan hệ cung</h3>
                {relations ? <dl className="palace-detail-facts">
                    <div><dt>Tam hợp</dt><dd>{names(chart, relations.tamHop) || 'không có'}</dd></div>
                    <div><dt>Xung chiếu</dt><dd>{relations.xungChieu ? names(chart, [relations.xungChieu]) : 'không có'}</dd></div>
                    <div><dt>Giáp</dt><dd>{names(chart, relations.giap) || 'không có'}</dd></div>
                </dl> : <p className="detail-muted">{RELATION_STATE_TEXT[analysisStatus] || RELATION_STATE_TEXT.missing}</p>}
            </section>

            <section aria-labelledby="palace-detail-formations">
                <h3 id="palace-detail-formations">Cách cục liên quan</h3>
                {related.length ? <ul>{related.map(formation => <li key={formation.id}>{formation.name}</li>)}</ul>
                    : <p className="detail-muted">Không có cách cục đã khớp liên quan đến cung này.</p>}
                <p className="detail-muted">Chỉ là đối chiếu cấu trúc sao, không phải lời luận.</p>
            </section>

            {overlays.length > 0 && <section aria-labelledby="palace-detail-time">
                <h3 id="palace-detail-time">Vị trí theo thời gian</h3>
                <ul>{overlays.map(overlay => <li key={overlay.id}>{overlay.label}: {overlay.detail} — {overlay.profile}.</li>)}</ul>
                <p className="detail-muted">Chỉ là vị trí trên lá số, không có luận vận hạn.</p>
            </section>}

            <section className="interpretation-unavailable" aria-labelledby="palace-detail-interpretation">
                <h3 id="palace-detail-interpretation">Lời luận</h3>
                <p>{STATE_TEXT.interpretationWithheldLong}</p>
            </section>
        </div>
    );
}
