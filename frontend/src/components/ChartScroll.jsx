import { useLayoutEffect, useRef, useState } from 'react';

// Horizontal scroll frame for the twelve-palace chart. It joins the tab order only
// while its content actually overflows, so desktop keyboard users skip a no-op stop.
// The skip link lets keyboard users jump past the ~100 star and palace buttons.
export default function ChartScroll({ skipTargetId, children }) {
  const frame = useRef(null);
  const [scrollable, setScrollable] = useState(false);

  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return undefined;
    const measure = () => setScrollable(element.scrollWidth > element.clientWidth + 1);
    measure();
    if (typeof ResizeObserver !== 'function') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    // The frame keeps its width when the board inside switches mode, so watch the board too.
    [element, ...element.querySelectorAll('.grid-container')].forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const skip = event => {
    const target = document.getElementById(skipTargetId);
    if (!target) return;
    event.preventDefault();
    if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus();
    target.scrollIntoView?.({ block: 'start' });
  };

  return (
    <>
      <a className="chart-skip-link" href={`#${skipTargetId}`} onClick={skip}>Bỏ qua lá số</a>
      <div
        ref={frame}
        className="chart-scroll"
        {...(scrollable ? { tabIndex: 0, role: 'region', 'aria-label': 'Lá số 12 cung, có thể cuộn ngang' } : {})}
      >
        {children}
      </div>
    </>
  );
}
