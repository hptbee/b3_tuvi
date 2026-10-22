import { useRef, useState } from 'react';
import StarMeaningPanel from './StarMeaningPanel';
import useStarKnowledge from '../tuvi/useStarKnowledge';

// The chart owns visibility in its existing reducer. Standalone consumers may
// use local disclosure state; neither path owns a second star selection.
export default function StarMeaningDisclosure({ star, palace, chart, formations, client, open: controlledOpen, onOpenChange }) {
  const [target, setTarget] = useState(null);
  const action = useRef(null);
  const controlled = typeof controlledOpen === 'boolean' && typeof onOpenChange === 'function';
  const open = controlled ? controlledOpen : target === star;
  const changeOpen = value => controlled ? onOpenChange(value) : setTarget(value ? star : null);
  const { knowledge, retry } = useStarKnowledge(star, open, client);
  const close = () => { changeOpen(false); action.current?.focus(); };
  return <div className="star-meaning-disclosure" onKeyDown={event => {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  }}>
    <button type="button" className="explorer-action" ref={action} aria-expanded={open}
      onClick={() => changeOpen(!open)}>Xem ý nghĩa sao {star.name}</button>
    {open && <StarMeaningPanel star={star} palace={palace} chart={chart} formations={formations}
      knowledge={knowledge} onRetry={retry} onClose={close} />}
  </div>;
}
