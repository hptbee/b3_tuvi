import { useEffect, useRef } from 'react';

// Print must include sources and calculation details without changing the
// disclosures the reader chose to leave open on screen.
export default function usePrintDisclosures() {
  const anchor = useRef(null);

  useEffect(() => {
    let openedForPrint = null;
    const restore = () => {
      if (!openedForPrint) return;
      for (const detail of openedForPrint) detail.open = false;
      openedForPrint = null;
    };
    const prepare = () => {
      if (openedForPrint) return;
      const results = anchor.current?.closest('.num-results');
      if (!results) return;
      openedForPrint = [...results.querySelectorAll('details')].filter(detail =>
        !detail.open && !detail.closest('.num-omit-print')
      );
      for (const detail of openedForPrint) detail.open = true;
    };
    window.addEventListener('beforeprint', prepare);
    window.addEventListener('afterprint', restore);
    return () => {
      window.removeEventListener('beforeprint', prepare);
      window.removeEventListener('afterprint', restore);
      restore();
    };
  }, []);

  return anchor;
}
