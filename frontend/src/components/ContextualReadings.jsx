import { CONTEXT_POLARITIES } from '../tuvi/contextualInterpretations';
import './ContextualReadings.css';

const DEFAULT_CONTEXT = 'Diễn giải theo điều kiện của cung trong lá số này, khác với kiến thức chung về từng sao.';

/** Released contextual readings in server order. Callers pass only items already scoped to one palace (and star). */
export default function ContextualReadings({ interpretations = [], title = 'Diễn giải theo sách cổ', context = DEFAULT_CONTEXT, showStarName = true, headingRef = null }) {
  if (!interpretations.length) return null;
  const disclosure = interpretations.find(item => item.provenance.sourceAuthentication === 'unverified')?.provenance.noteVi;
  return <section className="contextual-readings" aria-label={title}>
    <h3 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{title}</h3>
    <p className="contextual-context">{context}</p>
    {disclosure && <p className="contextual-provenance">{disclosure}</p>}
    {interpretations.map((item, index) => <article key={index} className="contextual-reading">
      <h4>{showStarName && `${item.starName} `}<span className="contextual-polarity">{CONTEXT_POLARITIES[item.polarity]}</span></h4>
      {item.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      <div className="contextual-condition"><h5>Điều kiện áp dụng</h5><p>{item.conditionVi}</p></div>
      {item.cautionVi !== null && <div className="contextual-caution"><h5>Lưu ý theo sách cổ</h5><p>{item.cautionVi}</p></div>}
    </article>)}
  </section>;
}
