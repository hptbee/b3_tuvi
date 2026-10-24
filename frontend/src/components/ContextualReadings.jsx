import { CONTEXT_POLARITIES } from '../tuvi/contextualInterpretations';
import './ContextualReadings.css';

export default function ContextualReadings({ interpretations = [] }) {
  if (!interpretations.length) return null;
  const disclosure = interpretations.find(item => item.provenance.sourceAuthentication === 'unverified')?.provenance.noteVi;
  return <section className="contextual-readings" aria-label="Diễn giải theo sách cổ">
    <h3>Diễn giải theo sách cổ</h3>
    <p className="contextual-context">Diễn giải theo điều kiện của cung trong lá số này, khác với kiến thức chung về từng sao.</p>
    {disclosure && <p className="contextual-provenance">{disclosure}</p>}
    {interpretations.map((item, index) => <article key={index} className="contextual-reading">
      <h4>{item.starName} <span className="contextual-polarity">{CONTEXT_POLARITIES[item.polarity]}</span></h4>
      {item.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      <div className="contextual-condition"><h5>Điều kiện áp dụng</h5><p>{item.conditionVi}</p></div>
      {item.cautionVi !== null && <div className="contextual-caution"><h5>Lưu ý theo sách cổ</h5><p>{item.cautionVi}</p></div>}
    </article>)}
  </section>;
}
