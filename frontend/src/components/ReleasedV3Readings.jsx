import {useId} from 'react';
import {CONTEXT_POLARITIES} from '../tuvi/contextualInterpretations.js';
import {CONTEXT_STAR_NAMES} from '../tuvi/publicStarIdentities.js';
import {resolveFormationLifecycle} from '../tuvi/readingLayers.js';
import PublicProvenanceNote from './PublicProvenanceNote';
import './ReleasedV3Readings.css';
// All text here comes from the strict released-only public DTO. No private payload/fallback rendering.
export const UNDETERMINED_NOTE='Sách cổ còn có diễn giải khác cho sao này tại cung này, nhưng với lá số này chưa xác định được có áp dụng hay không, nên chưa đưa ra ở đây.';
export const SCOPE_NOTE='Đây là diễn giải cho sao tại cung này; không phải kết luận cho toàn cung hay toàn lá số.';
export const FORMATION_PEER_SCOPE_NOTE='Đây là diễn giải cách cục theo sách cổ, hiển thị song song với đơn tinh mà không cộng trừ điểm số hay triệt tiêu cát hung.';
// Some released attributions already begin with “Nguồn:”; never print the label twice.
const hasSourceLabel=text=>/^\s*Nguồn\s*:/u.test(text);
function headingTagsFor(level){
 if(level===5)return {Section:'h5',Title:'h6',Source:'p'};
 if(level===4)return {Section:'h4',Title:'h5',Source:'h6'};
 return {Section:'h3',Title:'h4',Source:'h5'};
}
function FormationPeerReading({c,index,total,tags}){
 const id=useId();
 const TitleTag=tags.Title,SourceTag=tags.Source;
 const position=total>1?`Mục ${index+1}/${total}`:null;
 const cohosts=(c.cohostStarIds||[]).map(starId=>CONTEXT_STAR_NAMES[starId]).filter(Boolean);
 const ownDisclosure=c.sourceDisclosureVi!==c.provenance.noteVi;
 const lifecycle=c.lifecycle?resolveFormationLifecycle(c):null;
 return <article className="released-v3-reading released-v3-formation-peer" aria-labelledby={`${id}-title`}>
  <TitleTag id={`${id}-title`} className="released-v3-reading-title">
   {position&&<><span className="released-v3-position">{position}</span>{' '}</>}
   <span className="released-v3-formation-badge">Cách cục · {c.formationName}</span>
   <strong className="contextual-polarity">{CONTEXT_POLARITIES[c.polarity]}</strong>
   {lifecycle&&<span className={`released-v3-lifecycle-badge released-v3-lifecycle--${lifecycle.tone}`}>Trạng thái: {lifecycle.label}</span>}
   <span className="released-v3-kind"> · Hiển thị song song cùng đơn tinh — không cộng trừ hay triệt tiêu</span>
  </TitleTag>
  {lifecycle?.heldAxes?.length>0&&<p className="released-v3-lifecycle-qualifiers">
   {lifecycle.heldAxes.map(ax=>ax.shortPillVi).join(' · ')}
  </p>}
  <div className="released-v3-source">
   <SourceTag className="released-v3-source-heading">Nguồn và phạm vi</SourceTag>
   <p className="released-v3-attribution">{hasSourceLabel(c.attributionVi)?c.attributionVi:<><strong>Nguồn: </strong>{c.attributionVi}</>}</p>
   <PublicProvenanceNote provenance={c.provenance}/>
   {ownDisclosure&&<p className="released-v3-disclosure">{c.sourceDisclosureVi}</p>}
   <p className="released-v3-relation"><strong>Phạm vi và điểm chưa thống nhất: </strong>{c.relationNoticeVi}</p>
  </div>
  <details className="released-v3-details released-v3-formation-details" key={`${c.starId}:${c.palace}:${c.formationName}`}>
   <summary>Xem diễn giải cách cục {c.formationName}</summary>
   {cohosts.length>0&&<p className="released-v3-cohosts">Sao nêu trong điều kiện: {cohosts.join(', ')}.</p>}
   <div className="released-v3-text">{c.paragraphs.map((text,i)=><p key={i}>{text}</p>)}</div>
   <dl className="released-v3-qualifiers">
    <div className="released-v3-condition"><dt>Điều kiện:</dt><dd>{c.conditionVi}</dd></div>
    <div className="released-v3-exclusion"><dt>Loại trừ:</dt><dd>{c.exclusionVi}</dd></div>
    <div className="released-v3-caution"><dt>Lưu ý:</dt><dd>{c.cautionVi}</dd></div>
   </dl>
   <p>{c.sourceExplanationVi}</p>
   <p>{FORMATION_PEER_SCOPE_NOTE}</p>
  </details>
 </article>;
}
function Reading({c,index,total,tags}){
 const id=useId();
 const TitleTag=tags.Title,SourceTag=tags.Source;
 const position=total>1?`Mục ${index+1}/${total}`:null;
 const cohosts=(c.cohostStarIds||[]).map(starId=>CONTEXT_STAR_NAMES[starId]).filter(Boolean);
 const ownDisclosure=c.sourceDisclosureVi!==c.provenance.noteVi;
 return <article className="released-v3-reading" aria-labelledby={`${id}-title`}>
  <TitleTag id={`${id}-title`} className="released-v3-reading-title">
   {position&&<><span className="released-v3-position">{position}</span>{' '}</>}
   <strong className="contextual-polarity">{CONTEXT_POLARITIES[c.polarity]}</strong>
   <span className="released-v3-kind">{c.regime==='derived_fallback'?' · Diễn giải suy dẫn bổ sung có kiểm soát — điều kiện sách cổ riêng tại cung này không áp dụng trên lá số đang xem':c.regime==='derived_rule'?' · Diễn giải suy dẫn có kiểm soát — chưa có diễn giải sách cổ riêng được phát hành tại cung này':' · Diễn giải theo sách cổ tại cung đang xem'}</span>
  </TitleTag>
  {cohosts.length>0&&<p className="released-v3-cohosts">Sao nêu trong điều kiện: {cohosts.join(', ')}.</p>}
  <div className="released-v3-text">{c.paragraphs.map((text,i)=><p key={i}>{text}</p>)}</div>
  <dl className="released-v3-qualifiers">
   <div className="released-v3-condition"><dt>Điều kiện:</dt><dd>{c.conditionVi}</dd></div>
   <div className="released-v3-exclusion"><dt>Loại trừ:</dt><dd>{c.exclusionVi}</dd></div>
   <div className="released-v3-caution"><dt>Lưu ý:</dt><dd>{c.cautionVi}</dd></div>
  </dl>
  <div className="released-v3-source">
   <SourceTag className="released-v3-source-heading">Nguồn và phạm vi</SourceTag>
   <p className="released-v3-attribution">{hasSourceLabel(c.attributionVi)?c.attributionVi:<><strong>Nguồn: </strong>{c.attributionVi}</>}</p>
   <PublicProvenanceNote provenance={c.provenance}/>
   {ownDisclosure&&<p className="released-v3-disclosure">{c.sourceDisclosureVi}</p>}
   <p className="released-v3-relation"><strong>Phạm vi và điểm chưa thống nhất: </strong>{c.relationNoticeVi}</p>
  </div>
  <details className="released-v3-details">
   <summary>Chi tiết và nguồn</summary>
   <p>{c.sourceExplanationVi}</p>
   <p>{SCOPE_NOTE}</p>
  </details>
 </article>;
}
export default function ReleasedV3Readings({interpretations,starName,palaceName,undetermined=false,headingRef=null,headingLevel=3}){
 if(!interpretations?.length)return null;
 const tags=headingTagsFor(headingLevel);
 const SectionTag=tags.Section;
 const hasFavourable=interpretations.some(c=>c.polarity==='favourable');
 const hasUnfavourable=interpretations.some(c=>c.polarity==='unfavourable');
 return <section className="released-v3-readings" aria-label={`${starName} tại cung ${palaceName} — diễn giải đã phát hành`}>
  <SectionTag ref={headingRef} tabIndex={headingRef?-1:undefined}>{starName} tại cung {palaceName}</SectionTag>
  <p className="released-v3-context">Diễn giải riêng cho sao này tại cung này, kèm điều kiện, loại trừ và nguồn.</p>
  {hasFavourable&&hasUnfavourable&&<p role="note" className="released-v3-non-netting">Các mục thuận lợi (Cát) và bất lợi (Hung) của {starName} tại cung {palaceName} được giữ song song theo nguồn sách cổ; không cộng trừ điểm số và không chọn bên thắng thế.</p>}
  {interpretations.map((c,index)=>c.regime==='formation_peer'
   ?<FormationPeerReading key={`${c.starId}:${c.palace}:formation:${c.formationName}:${index}`} c={c} index={index} total={interpretations.length} tags={tags}/>
   :<Reading key={`${c.starId}:${c.palace}:${index}`} c={c} index={index} total={interpretations.length} tags={tags}/>)}
  {undetermined&&<p role="note" className="released-v3-undetermined">{UNDETERMINED_NOTE}</p>}
 </section>;
}
