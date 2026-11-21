import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import './ChartInspector.css';

// A close traversal is asynchronous. Reopening must wait for it rather than
// cancelling it with pushState and leaving a closed inspector in history.
let pendingBack = Promise.resolve();
const closedSessions = new Set();
function skipClosedSession() {
  const token = window.history.state?.b3Inspector;
  if (!closedSessions.delete(token)) return;
  if (!closedSessions.size) window.removeEventListener('popstate', skipClosedSession);
  window.history.back();
}

let fallbackTokenCounter = 0;
function createInspectorToken() {
  return globalThis.crypto?.randomUUID?.() ?? `b3-inspector-${Date.now()}-${++fallbackTokenCounter}`;
}

/** Nonmodal: the chart remains operable while this single inspector changes selection. */
export default function ChartInspector({ title, selection, onClose, children, kind = 'palace' }) {
  const id = useId();
  const heading = useRef(null);
  const body = useRef(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [selection]);
  useEffect(() => {
    // Keep the URL and router state intact. One history entry belongs to the
    // inspector session; changing the selected chart instance adds no entries.
    const token = createInspectorToken();
    let cancelled = false;
    let active = false;
    pendingBack.then(() => {
      if (cancelled) return;
      const state = window.history.state || {};
      window.history.pushState({ ...state, ...(typeof state.idx === 'number' ? { idx: state.idx + 1 } : {}), b3Inspector: token }, '');
      active = true;
    });
    const pop = () => {
      if (active && window.history.state?.b3Inspector !== token) {
        active = false;
        close.current();
      }
    };
    window.addEventListener('popstate', pop);
    return () => {
      cancelled = true;
      window.removeEventListener('popstate', pop);
      if (active && window.history.state?.b3Inspector === token) {
        pendingBack = new Promise(resolve => {
          window.addEventListener('popstate', resolve, { once: true });
          window.history.back();
        });
      } else if (active) {
        // A router link has already pushed its destination. Skip this closed
        // overlay entry when Back reaches it, then let the chart entry render.
        closedSessions.add(token);
        window.addEventListener('popstate', skipClosedSession);
      }
    };
  }, []);
  useEffect(() => {
    const escape = event => {
      if (event.key === 'Escape' && !event.defaultPrevented) close.current();
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
  return createPortal(<section className={`chart-inspector chart-inspector--${kind}`} role="dialog" aria-labelledby={id}>
    <header role="presentation" className="chart-inspector-header">
      <div><p>Khám phá lá số</p><h2 id={id} ref={heading} tabIndex={-1}>{title}</h2></div>
      <button type="button" aria-label="Đóng thông tin" onClick={onClose}>×</button>
    </header>
    <div ref={body} className="chart-inspector-body">{children}</div>
    <footer role="presentation"><button type="button" onClick={onClose}>Về lá số</button></footer>
  </section>, document.body);
}
