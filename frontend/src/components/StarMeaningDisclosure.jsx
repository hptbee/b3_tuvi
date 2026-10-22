import { useRef, useState } from 'react';
import StarMeaningPanel from './StarMeaningPanel';
import useStarKnowledge from '../tuvi/useStarKnowledge';

// Local presentation state only; chart selection remains in its existing reducer.
export default function StarMeaningDisclosure({ star, palace, chart, formations, client }) {
  const [target, setTarget] = useState(null);
  const action = useRef(null);
  const open = target === star;
  const { knowledge, retry } = useStarKnowledge(star, open, client);
  const close = () => { setTarget(null); action.current?.focus(); };
  return <div className="star-meaning-disclosure" onKeyDown={event => {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  }}>
    <button type="button" className="explorer-action" ref={action} aria-expanded={open}
      onClick={() => setTarget(open ? null : star)}>Xem ý nghĩa sao {star.name}</button>
    {open && <StarMeaningPanel star={star} palace={palace} chart={chart} formations={formations}
      knowledge={knowledge} onRetry={retry} onClose={close} />}
  </div>;
}
