import { useEffect, useId, useRef, useState } from 'react';
import useStarKnowledge from '../tuvi/useStarKnowledge';
import { CATEGORY_LABELS, palaceTitle } from '../tuvi/chartModel';
import { brightnessText } from '../tuvi/brightnessProvenance';
import { formationMatchesSelection } from '../tuvi/formationModel';
import useV3PublicInterpretations from '../tuvi/useV3PublicInterpretations';
import ReleasedV3Readings from './ReleasedV3Readings';
import { contextualForStar,contextualStarId,functionPalaceId } from '../tuvi/contextualInterpretations';
import { isCalendarBoundaryUncertain } from '../tuvi/readingLayers';
import { contextualStatus, retryContextual } from '../tuvi/useContextualInterpretations';
import { mapStarKnowledgeIdentity } from '../tuvi/starKnowledge';
import { ReleasedStarKnowledge } from './StarMeaningPanel';
import { starKnowledgePresentation } from './starKnowledgePresentation';
import PublicProvenanceNote from './PublicProvenanceNote';
import ContextualReadings from './ContextualReadings';
import './StarQuickView.css';

const MESSAGES = Object.freeze({
  loading: 'Đang tải ý nghĩa sao…',
  withheld: 'Nội dung ý nghĩa sao này đang được hoàn thiện.',
  unsupported: 'Sao này chưa có trong thư viện ý nghĩa.',
  not_found: 'Chưa có thông tin công khai cho sao này.',
  invalid_response: 'Thông tin sao tạm chưa khả dụng.',
  server_error: 'Chưa tải được ý nghĩa sao. Bạn có thể thử lại.',
  rate_limited: 'Đang có nhiều yêu cầu. Hãy đợi một lát rồi thử lại.',
  network_failure: 'Chưa kết nối được máy chủ. Bạn có thể thử lại.'
});
const RETRYABLE = ['server_error', 'rate_limited', 'network_failure'];
// The chart-scoped contextual resource: loading and failure are never presented as "nothing exists".
const CONTEXT_MESSAGES = Object.freeze({
  loading: 'Đang tải diễn giải theo sách cổ…',
  error: 'Chưa tải được diễn giải theo sách cổ cho lá số này.',
  uncertain: 'Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.',
  ready: 'Chưa có diễn giải theo sách cổ cho sao này tại cung này.'
});

/**
 * The selected chart instance: the star and its palace, the chart's own properties, then what the released
 * contextual knowledge says about this star in this palace. General star knowledge is an optional reference,
 * loaded only on request. Selection/focus belongs to ChartInspector.
 */
export default function StarQuickView({ star, palace, client, formations = [], onHighlightFormation, highlightedFormationId = null, contextualByPalace = {}, committedBirth = null, committedChart = null, releasedChartResource = null }) {
  const id = useId();
  const toggle = useRef(null);
  const heading = useRef(null);
  const contextHeading = useRef(null);
  const releasedHeading = useRef(null);
  const legacyHeading = useRef(null);
  const pendingContextFocus = useRef(false);
  const [disclosure, setDisclosure] = useState(() => ({ starKey: star?.key, palaceId: palace?.id, open: false }));
  const sameSelection = disclosure.starKey === star?.key && disclosure.palaceId === palace?.id;
  if (!sameSelection) setDisclosure({ starKey: star?.key, palaceId: palace?.id, open: false });
  useEffect(() => { pendingContextFocus.current = false; }, [star?.key, palace?.id]);
  const generalOpen = sameSelection && disclosure.open;
  const setGeneralOpen = open => setDisclosure({ starKey: star?.key, palaceId: palace?.id, open });
  const selected={starId:contextualStarId(star),palaceId:functionPalaceId(palace)};
  const released=releasedChartResource?.palaces?.find(p=>p.palaceId===selected.palaceId)?.readings.find(r=>r.selection.starId===selected.starId);
  // Main-star applicability does not determine a supporting star's applicability.
  // Reuse its own batch entry, or evaluate it individually unless the natal date is uncertain.
  // Defense-in-depth: if a supporting-star batch entry carries ONLY formation_peer items, still allow single-star fallback so individual readings are never suppressed.
  const supportingSelection = star?.category !== 'chinh_tinh' && star?.list !== 'major';
  const batchOnlyFormationPeers = Boolean(
    released
    && released.availability === 'released'
    && (released.interpretations?.length ?? 0) > 0
    && released.interpretations.every(item => item.regime === 'formation_peer')
  );
  const natalUncertain = isCalendarBoundaryUncertain(committedChart, committedChart?.lunarInfo);
  // Top-level not_evaluable is chart-wide only when no palace lists a per-star reading.
  const chartWideUncertain=releasedChartResource?.availability==='not_evaluable'&&!(releasedChartResource.palaces??[]).some(p=>(p.readings??[]).length>0);
  // Suppress supporting-star fallback for empty chart-wide not_evaluable envelopes: either palaces: []
  // or the backend's 12-empty-palace envelope (all readings empty and no supportingSummary.releasedCount).
  // Preserves independent supporting evaluation when a batch carries palace entries with unresolved main readings.
  const batchPalaces=releasedChartResource?.palaces??[];
  const emptyChartWideUncertain=releasedChartResource?.availability==='not_evaluable'
    &&(batchPalaces.length===0
      ||(batchPalaces.length===12&&batchPalaces.every(p=>(p?.readings??[]).length===0&&!(p?.supportingSummary?.releasedCount>0))));
  const supportingFallback = releasedChartResource?.status === 'available'
    && (!released || batchOnlyFormationPeers) && supportingSelection && !natalUncertain && !emptyChartWideUncertain;
  const single=useV3PublicInterpretations(!releasedChartResource || supportingFallback ? committedChart : null,committedBirth,selected);
  const batchStatus=natalUncertain?'uncertain'
    :releasedChartResource?.status==='loading'?'loading'
      :releasedChartResource?.status==='idle'?'ready'
        :releasedChartResource?.status!=='available'?'error'
          :released?.availability==='not_evaluable'
            ||(chartWideUncertain&&(!supportingSelection||!released))?'uncertain':'ready';
  const mergedSupportingInterpretations = (() => {
    if (!batchOnlyFormationPeers) return single.interpretations ?? [];
    const merged = [...(single.interpretations ?? [])];
    const seen = new Set(merged.map(it => JSON.stringify(it)));
    for (const peer of released?.interpretations ?? []) {
      const k = JSON.stringify(peer);
      if (!seen.has(k)) { seen.add(k); merged.push(peer); }
    }
    return merged;
  })();
  const v3=releasedChartResource
    ?(natalUncertain
      ?{status:'uncertain',interpretations:[],undetermined:false}
      :!supportingFallback
        ?{status:batchStatus,interpretations:released?.interpretations??[],undetermined:released?.undetermined===true}
        :batchOnlyFormationPeers
          ?{status:single.status,interpretations:mergedSupportingInterpretations,undetermined:single.undetermined===true||released?.undetermined===true}
          :single)
    :natalUncertain
      ?{status:single.status==='loading'?'loading':'uncertain',interpretations:[],undetermined:false}
      :single;
  const retryContext = releasedChartResource && !supportingFallback ? releasedChartResource.retry : single.retry;
  const { knowledge, retry } = useStarKnowledge(star, Boolean(star && palace && generalOpen), client);
  const readings = natalUncertain ? [] : contextualForStar(contextualByPalace, palace, star);
  useEffect(() => {
    if (!pendingContextFocus.current) return;
    if (v3.interpretations.length > 0) {
      pendingContextFocus.current = false;
      releasedHeading.current?.focus();
    } else if (readings.length > 0) {
      pendingContextFocus.current = false;
      legacyHeading.current?.focus();
    }
  }, [v3.interpretations.length, readings.length]);
  if (!star || !palace) return null;
  const { available, status } = starKnowledgePresentation(star, knowledge);
  const legacyContextState=natalUncertain?'ready':contextualStatus(contextualByPalace);
  const legacyRetry=retryContextual(contextualByPalace);
  const v3Retryable=v3.status==='error'&&typeof retryContext==='function';
  const legacyRetryable=legacyContextState==='error'&&typeof legacyRetry==='function';
  const canRetryContext=v3Retryable||legacyRetryable;
  const handleContextRetry=()=>{
   // The retry button disappears during loading; retain focus inside the contextual section.
   const hasReading = v3.interpretations.length > 0 || readings.length > 0;
   pendingContextFocus.current = !hasReading;
   (hasReading ? (releasedHeading.current || legacyHeading.current) : contextHeading.current)?.focus();
   if(v3Retryable)retryContext();
   if(legacyRetryable)legacyRetry();
  };
  const contextState=v3.status==='error'||legacyContextState==='error'?'error':legacyContextState==='loading'||v3.status==='loading'?'loading':v3.status==='uncertain'?'uncertain':'ready';
  const hasContextReadings = v3.interpretations.length > 0 || readings.length > 0;
  const partialError = v3.status === 'error' || legacyContextState === 'error';
  const partialLoading = v3.status === 'loading' || legacyContextState === 'loading';
  const partialUncertain = v3.status === 'uncertain';
  const hasGeneralLibrary = Boolean(mapStarKnowledgeIdentity(star));
  const classification = CATEGORY_LABELS[star.category] || (star.list === 'major' ? 'Chính tinh' : 'Sao trên lá số');
  const retryable = RETRYABLE.includes(status);
  const related = formations.filter(formation => formationMatchesSelection(formation, { palaceId: palace.id, star }));
  const carriedHoa = (palace.stars || []).filter(item => item.tuHoa?.samePalace && (star.starId && item.tuHoa.sourceStarId
    ? star.starId === item.tuHoa.sourceStarId : star.name === item.tuHoa.sourceName)).map(item => item.name);
  const hoaFacts = [star.tuHoa?.sourceName ? `Gắn với ${star.tuHoa.sourceName}${star.tuHoa.samePalace ? ' (cùng cung)' : ''}` : null,
    carriedHoa.length ? `Mang ${carriedHoa.join(', ')} (cùng cung)` : null].filter(Boolean).join(' · ');
  const palaceName = palaceTitle(palace);
  return <section className="star-quick-view" aria-label={`Thông tin nhanh sao ${star.name}`}
    onKeyDown={event => {
      if (generalOpen && event.key === 'Escape') {
        event.preventDefault(); event.stopPropagation(); setGeneralOpen(false); toggle.current?.focus();
      }
    }}>
    <p className="star-quick-context">{classification}<span aria-hidden="true"> · </span>Cung {palaceName}{palace.canChi || palace.branchName ? ` · ${palace.canChi || palace.branchName}` : ''}</p>
    {(star.brightnessLabel || star.element || hoaFacts) && <dl className="star-quick-facts" aria-label="Thông tin trên lá số">
      {star.brightnessLabel && <div><dt>Độ sáng</dt><dd>{brightnessText(star)}</dd></div>}
      {star.element && <div><dt>Ngũ hành</dt><dd>{star.element}</dd></div>}
      {hoaFacts && <div><dt>Tứ Hóa</dt><dd>{hoaFacts}</dd></div>}
    </dl>}
    <ReleasedV3Readings interpretations={v3.interpretations} undetermined={v3.undetermined===true} starName={star.name} palaceName={palaceName} headingRef={releasedHeading}/>
    {readings.length > 0
      ? <ContextualReadings interpretations={readings} title={`${star.name} tại cung ${palaceName}`}
        context="Diễn giải theo sách cổ cho sao này tại cung này, kèm điều kiện áp dụng." showStarName={false} headingRef={legacyHeading} />
      : !v3.interpretations.length && <section className="star-quick-contextual-empty" aria-label={`${star.name} tại cung ${palaceName}`} aria-busy={partialLoading}>
        <h3 ref={contextHeading} tabIndex={-1} onBlur={() => { pendingContextFocus.current = false; }}>{star.name} tại cung {palaceName}</h3>
        <p className="star-quick-status" role={contextState === 'error' ? 'alert' : 'status'} aria-live={contextState === 'error' ? 'assertive' : 'polite'}>{CONTEXT_MESSAGES[contextState]}</p>
        {partialLoading && contextState !== 'loading' && <p className="star-quick-status" role="status">{CONTEXT_MESSAGES.loading}</p>}
        {partialUncertain && contextState !== 'uncertain' && <p className="star-quick-status" role="status">{CONTEXT_MESSAGES.uncertain}</p>}
        {contextState === 'error' && canRetryContext && (
          <button type="button" className="explorer-action" onClick={handleContextRetry}>Thử lại</button>
        )}
      </section>}
    {hasContextReadings && (partialError || partialLoading || partialUncertain) && <div className="star-quick-contextual-status" aria-busy={partialLoading}>
      {partialError && <p className="star-quick-status" role="alert">Một phần diễn giải chưa tải được.{canRetryContext && ' Bạn có thể thử lại.'}</p>}
      {partialLoading && <p className="star-quick-status" role="status">Đang tải thêm diễn giải theo sách cổ…</p>}
      {partialUncertain && <p className="star-quick-status" role="status">Một số diễn giải chưa đủ dữ liệu chắc chắn để xác định áp dụng.</p>}
      {partialError && canRetryContext && <button type="button" className="explorer-action" onClick={handleContextRetry}>Thử lại</button>}
    </div>}
    {!hasGeneralLibrary && <p className="star-quick-note">{MESSAGES.unsupported}</p>}
    {hasGeneralLibrary &&     <section className="star-quick-general" aria-labelledby={`${id}-general`} aria-busy={generalOpen && status === 'loading'}>
      <h3 id={`${id}-general`} ref={heading} tabIndex={-1} className="star-quick-general-heading">
        <button type="button" className="star-quick-expand" ref={toggle} aria-expanded={generalOpen} aria-controls={generalOpen ? `${id}-reading` : undefined}
          onClick={() => setGeneralOpen(!generalOpen)}>
          Kiến thức chung về sao<span aria-hidden="true"> {generalOpen ? '−' : '+'}</span>
        </button>
      </h3>
      {!generalOpen && <p className="star-quick-note">Tham khảo chung về sao, không riêng cho cung đang xem.</p>}
      {generalOpen && <div id={`${id}-reading`} className="star-quick-reading">
        {available && <PublicProvenanceNote provenance={knowledge.record.provenance} />}
        {!available && <p className="star-quick-status" role={retryable ? 'alert' : 'status'} aria-live={retryable ? 'assertive' : 'polite'}>{MESSAGES[status]}</p>}
        {retryable && <button type="button" className="explorer-action" onClick={() => { heading.current?.focus(); retry(); }}>Thử lại</button>}
        {available && <ReleasedStarKnowledge star={star} knowledge={knowledge} progressive showProvenance={false} />}
      </div>}
    </section>}
    {related.length > 0 && <details className="star-quick-relations" key={`${palace.id}:${star.key}`}>
      <summary>Liên hệ trên lá số</summary>
      <ul>{related.map(formation => <li key={formation.id}>{formation.name}
        {onHighlightFormation && <button type="button" className="explorer-action" aria-pressed={highlightedFormationId === formation.id}
          aria-label={`Đánh dấu cách cục ${formation.name}`} onClick={() => onHighlightFormation(highlightedFormationId === formation.id ? null : formation.id)}>
          {highlightedFormationId === formation.id ? 'Bỏ đánh dấu cách cục' : 'Đánh dấu trên lá số'}
        </button>}
      </li>)}</ul>
    </details>}
  </section>;
}
