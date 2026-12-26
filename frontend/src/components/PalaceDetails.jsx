import React from 'react';
import { CATEGORY_LABELS, listLabel, palaceTitle } from '../tuvi/chartModel';
import { brightnessText } from '../tuvi/brightnessProvenance';
import { STATE_TEXT } from '../tuvi/vocabulary';
import { formationMatchesSelection } from '../tuvi/formationModel';
import { mapStarKnowledgeIdentity } from '../tuvi/starKnowledge';
import './Explorer.css';
import ContextualReadings from './ContextualReadings';
import { functionPalaceId } from '../tuvi/contextualInterpretations';

const LISTS = ['major', 'good', 'bad', 'minor'];
// Distinct wording per analysis state: loading, temporary failure, withheld, missing.
const RELATION_STATE_TEXT = {
    loading: 'Đang tải quan hệ cung…',
    error: `Quan hệ cung: ${STATE_TEXT.temporaryError} Dùng nút “Tải lại cấu trúc cung” ở phần bên dưới lá số.`,
    withheld: 'Phần quan hệ cung hiện chưa được cung cấp công khai.',
    missing: `Quan hệ cung: ${STATE_TEXT.missing.toLowerCase()}.`
};

function RelationTargets({ chart, ids, label, onNavigate }) {
    const palaces = (ids || []).map(id => chart.palaces[id]).filter(Boolean);
    if (!palaces.length) return 'không có';
    const name = palace => `${palaceTitle(palace)} (${palace.branchName || `vị trí ${palace.id}`})`;
    if (!onNavigate) return palaces.map(name).join(', ');
    return <span className="detail-relation-links">{palaces.map((palace, index) => <React.Fragment key={palace.id}>
        {index > 0 && ', '}<button type="button" className="explorer-action"
            aria-label={`Đi đến cung ${palaceTitle(palace)} — ${label}`} onClick={() => onNavigate(palace.id)}>{name(palace)}</button>
    </React.Fragment>)}</span>;
}

function StarRow({ star, selected, hoa, onSelect }) {
    const facts = [
        hoa ? `mang ${hoa}` : null,
        brightnessText(star),
        star.category ? CATEGORY_LABELS[star.category] : null,
        star.element ? `hành ${star.element}` : null
    ].filter(Boolean);
    return (
        <li className={selected ? 'detail-star is-selected' : 'detail-star'} aria-current={selected ? 'true' : undefined}>
            {onSelect ? <button type="button" className="detail-star-name explorer-action" aria-pressed={selected} onClick={onSelect}>{star.name}</button>
                : <span className="detail-star-name">{star.name}</span>}
            {facts.length > 0 && <span className="detail-star-facts">{facts.join(' · ')}</span>}
            {star.tuHoa && <span className="detail-star-link">{star.name} gắn với sao gốc {star.tuHoa.sourceName}{star.tuHoa.samePalace ? ' (cùng cung)' : ''}</span>}
        </li>
    );
}

/**
 * Structural palace details: everything shown comes from the chart, analysis and
 * formation responses. Star actions delegate to the shared chart inspector;
 * released contextual readings have their own palace section.
 */
export default function PalaceDetails({ chart, palaceId, starKey, analysis, analysisStatus, formations, formationsStatus = 'ready', showTimeState = false,
    onNavigate, onSelectStar, onHighlightFormation, onReadPalace = null, highlightedFormationId = null, contextualByPalace = {} }) {
    const palace = chart.palaces[palaceId];
    if (!palace) return null;
    const canonicalPalaceId = functionPalaceId(palace);
    const interpretations = contextualByPalace[canonicalPalaceId] || [];
    const relations = analysis?.relations?.[palaceId];
    const overlays = (analysis?.overlays || []).filter(overlay => overlay.palaceId === palaceId);
    const hoaBySource = Object.fromEntries(palace.stars.filter(star => star.tuHoa?.samePalace).map(star => [star.tuHoa.sourceStarId || star.tuHoa.sourceName, star.name]));
    const selectedStar = palace.stars.find(star => star.key === starKey);
    const related = (formations || []).filter(formation => formationMatchesSelection(formation, { palaceId, star: selectedStar }));
    const tags = [
        palace.isMenh && 'Cung Mệnh', palace.isThan && 'Thân cư tại đây', palace.isTuan && 'Tuần', palace.isTriet && 'Triệt'
    ].filter(Boolean);

    return (
        <div className="palace-details">
            <p className="palace-location">{palace.canChi || palace.branchName}{tags.length ? ` · ${tags.join(' · ')}` : ''}</p>
            <details className="palace-extra-details"><summary>Thông tin cung</summary>
            <dl className="palace-detail-facts">
                <div><dt>Địa chi</dt><dd>{palace.branchName || '—'}{palace.canChi ? ` · ${palace.canChi}` : ''}</dd></div>
                <div><dt>Nhãn Đại hạn nguyên cục</dt><dd>{palace.daiHan ?? '—'}</dd></div>
                <div><dt>Tràng sinh</dt><dd>{palace.trangSinh || '—'}</dd></div>
                <div><dt>Tháng âm cố định theo chi (kiến Dần)</dt><dd>{palace.thang ?? '—'}</dd></div>
            </dl>
            {tags.length > 0 && <ul className="palace-detail-tags" aria-label="Đánh dấu cấu trúc">{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}
            </details>

            <section aria-labelledby="palace-detail-stars">
                <h3 id="palace-detail-stars">Sao trong cung</h3>
                {onSelectStar && !selectedStar && palace.stars.some(star => mapStarKnowledgeIdentity(star))
                    && <p className="detail-muted">Chọn một chính tinh hoặc phụ tinh để xem diễn giải của sao tại cung này.</p>}
                {palace.stars.length === 0 && <p>Không có sao tọa thủ tại cung này.</p>}
                {LISTS.map(list => {
                    const stars = palace.stars.filter(star => star.list === list);
                    if (!stars.length) return null;
                    return <div key={list} className="detail-star-group"><h4>{listLabel(list)}</h4>
                        <ul>{stars.map(star => <StarRow key={star.key} star={star} selected={star.key === starKey} hoa={hoaBySource[star.starId] || hoaBySource[star.name]}
                            onSelect={onSelectStar ? () => onSelectStar(palaceId, star.key) : null} />)}</ul></div>;
                })}
                {!palace.stars.some(star => star.list === 'major') && <p className="detail-muted">Cung Vô Chính Diệu (không có chính tinh tọa thủ). Hệ thống không tự mượn chính tinh đối cung làm sao tọa thủ tại đây.</p>}
            </section>

            <ContextualReadings interpretations={interpretations} />
            {onReadPalace && canonicalPalaceId && <p><button type="button" className="explorer-action" onClick={() => onReadPalace(canonicalPalaceId)}>Xem diễn giải cung {palaceTitle(palace)}</button></p>}
            <details className="palace-relationships"><summary>Liên hệ và vị trí</summary>
            <section aria-labelledby="palace-detail-relations">
                <h3 id="palace-detail-relations">Quan hệ cung</h3>
                {relations ? <dl className="palace-detail-facts">
                    <div><dt>Tam hợp</dt><dd><RelationTargets chart={chart} ids={relations.tamHop} label="Tam hợp" onNavigate={onNavigate} /></dd></div>
                    <div><dt>Xung chiếu</dt><dd><RelationTargets chart={chart} ids={relations.xungChieu ? [relations.xungChieu] : []} label="Xung chiếu" onNavigate={onNavigate} /></dd></div>
                    <div><dt>Giáp</dt><dd><RelationTargets chart={chart} ids={relations.giap} label="Giáp" onNavigate={onNavigate} /></dd></div>
                </dl> : <p className="detail-muted" role={analysisStatus === 'error' ? 'alert' : analysisStatus === 'loading' ? 'status' : undefined}
                    aria-live={analysisStatus === 'error' ? 'assertive' : analysisStatus === 'loading' ? 'polite' : undefined}>{RELATION_STATE_TEXT[analysisStatus] || RELATION_STATE_TEXT.missing}</p>}
            </section>

            <section aria-labelledby="palace-detail-formations">
                <h3 id="palace-detail-formations">Cách cục liên quan</h3>
                {selectedStar && <div className="detail-formation-actions">
                    <p className="detail-muted">Đang lọc theo sao {selectedStar.name} tại cung này.</p>
                    {onSelectStar && <button type="button" className="explorer-action" onClick={event => {
                        // The clear control disappears after the controlled update;
                        // keep keyboard focus on the star's persistent row button.
                        event.currentTarget.closest('.palace-details')?.querySelector('.detail-star[aria-current="true"] .detail-star-name')?.focus();
                        onSelectStar(palaceId, null);
                    }}>Bỏ chọn sao</button>}
                </div>}
                {related.length ? <ul>{related.map(formation => <li key={formation.id}>
                    <span>{formation.name}</span>
                    {(onHighlightFormation || (onNavigate && chart.palaces[formation.anchorPalaceId])) && <div className="detail-formation-actions">
                        {onHighlightFormation && <button type="button" className="explorer-action" aria-pressed={highlightedFormationId === formation.id}
                            aria-label={`Đánh dấu cách cục ${formation.name}`} onClick={() => onHighlightFormation(highlightedFormationId === formation.id ? null : formation.id)}>
                            {highlightedFormationId === formation.id ? 'Bỏ đánh dấu cách cục' : 'Đánh dấu trên lá số'}
                        </button>}
                        {onNavigate && chart.palaces[formation.anchorPalaceId] && <button type="button" className="explorer-action"
                            aria-label={`Đi đến cung đối chiếu của ${formation.name}`} onClick={() => onNavigate(formation.anchorPalaceId)}>Đến cung đối chiếu: {palaceTitle(chart.palaces[formation.anchorPalaceId])}</button>}
                    </div>}
                </li>)}</ul>
                    : <p className="detail-muted" role={formationsStatus === 'loading' ? 'status' : formationsStatus !== 'ready' ? 'alert' : undefined}
                        aria-live={formationsStatus === 'loading' ? 'polite' : formationsStatus !== 'ready' ? 'assertive' : undefined}>{formationsStatus === 'loading' ? 'Đang tải cách cục…' : formationsStatus !== 'ready' ? 'Thông tin cách cục tạm chưa có sẵn. Dùng nút tải lại ở phần cách cục bên dưới lá số.' : selectedStar ? 'Không có cách cục đã khớp liên quan đến sao này tại cung đang xem.' : 'Không có cách cục đã khớp liên quan đến cung này.'}</p>}
                <p className="detail-muted">Chỉ là đối chiếu cấu trúc sao, không phải lời luận.</p>
            </section>

            {(overlays.length > 0 || showTimeState) && <section aria-labelledby="palace-detail-time">
                <h3 id="palace-detail-time">Vị trí theo thời gian</h3>
                {!overlays.length && <p className="detail-muted">{analysisStatus === 'loading' ? 'Đang tải vị trí thời gian…' : analysisStatus === 'error' ? 'Vị trí thời gian tạm chưa có sẵn.' : 'Chưa có vị trí thời gian được cung cấp tại cung này.'}</p>}
                <ul>{overlays.map(overlay => <li key={overlay.id}>{overlay.label}: {overlay.detail} — {overlay.profile}.</li>)}</ul>
                <p className="detail-muted">Chỉ là vị trí trên lá số, không có luận vận hạn.</p>
            </section>}

            </details>
            {!interpretations.length && <section className="interpretation-unavailable" aria-labelledby="palace-detail-interpretation">
                <h3 id="palace-detail-interpretation">Luận giải cung</h3>
                <p role="status" aria-live="polite">Luận giải tổng hợp cho cung này chưa được phát hành.</p>
            </section>}
        </div>
    );
}
