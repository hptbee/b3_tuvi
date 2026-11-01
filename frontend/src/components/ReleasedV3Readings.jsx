import {CONTEXT_POLARITIES} from '../tuvi/contextualInterpretations.js';
import {CONTEXT_STAR_NAMES} from '../tuvi/publicStarIdentities.js';
import PublicProvenanceNote from './PublicProvenanceNote';
// All text here comes from the strict released-only public DTO. No private payload/fallback rendering.
export const UNDETERMINED_NOTE='Sách cổ còn có diễn giải khác cho sao này tại cung này, nhưng với lá số này chưa xác định được có áp dụng hay không, nên chưa đưa ra ở đây.';
export default function ReleasedV3Readings({interpretations,starName,palaceName,undetermined=false}){
 if(!interpretations?.length)return null;
 return <section aria-label={`${starName} tại cung ${palaceName} — diễn giải đã phát hành`}>
  <h3>{starName} tại cung {palaceName}</h3>
  {interpretations.map((c,index)=><article key={index}>
   <p><strong>{CONTEXT_POLARITIES[c.polarity]}</strong> · Diễn giải theo sách cổ tại cung đang xem</p>
   {c.cohostStarIds.length>0&&<p>Sao nêu trong điều kiện: {c.cohostStarIds.map(id=>CONTEXT_STAR_NAMES[id]).join(', ')}.</p>}
   {c.paragraphs.map((text,i)=><p key={i}>{text}</p>)}
   <p><strong>Điều kiện: </strong>{c.conditionVi}</p>
   <p><strong>Loại trừ: </strong>{c.exclusionVi}</p>
   <p><strong>Lưu ý: </strong>{c.cautionVi}</p>
   <p><strong>Nguồn: </strong>{c.attributionVi}</p>
   <p><strong>Phạm vi và điểm chưa thống nhất: </strong>{c.relationNoticeVi}</p>
   <PublicProvenanceNote provenance={c.provenance}/>
   {c.sourceDisclosureVi!==c.provenance.noteVi&&<p>{c.sourceDisclosureVi}</p>}
   <details><summary>Chi tiết và nguồn</summary><p>{c.sourceExplanationVi}</p><p>{c.attributionVi}</p><p>Đây là diễn giải cho sao tại cung này; không phải kết luận cho toàn cung hay toàn lá số.</p></details>
  </article>)}
  {undetermined&&<p role="note">{UNDETERMINED_NOTE}</p>}
 </section>;
}
