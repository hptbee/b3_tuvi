// E-04 print gate. jsdom has no print layout, so this parses the real @media print rules from the shipped CSS.
// The real-browser print keyboard check is e2e/chart.spec.js ("keyboard reaches and activates the print control").
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = name => readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), name), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

// Returns the body of every top-level `@media print { ... }` block (brace matched).
function printBlocks(css) {
  const blocks = [];
  const re = /@media\s+print\s*\{/g;
  while (re.exec(css)) {
    let depth = 1; let i = re.lastIndex;
    while (depth && i < css.length) { if (css[i] === '{') depth += 1; else if (css[i] === '}') depth -= 1; i += 1; }
    blocks.push(css.slice(re.lastIndex, i - 1));
  }
  return blocks;
}
// Selectors that a print rule sets to `display: none`.
function hiddenSelectors(css) {
  const hidden = new Set();
  for (const block of printBlocks(css)) {
    for (const [, selectors, body] of block.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/display\s*:\s*none/.test(body)) selectors.split(',').map(s => s.trim()).forEach(s => hidden.add(s));
    }
  }
  return hidden;
}
const printText = css => printBlocks(css).join('\n');

describe('print stylesheet', () => {
  const app = read('App.css');
  const experience = read('TuViExperience.css');

  it('hides site navigation, footer and skip links', () => {
    const hidden = hiddenSelectors(app);
    for (const selector of ['.site-nav', '.app-footer', '.skip-link']) expect(hidden.has(selector), selector).toBe(true);
  });

  it('hides actions, forms and secondary panels on the chart page', () => {
    const hidden = hiddenSelectors(experience);
    for (const selector of ['.results-heading', '.tuvi-flow-nav', '.input-column', '.chart-actions', '.cach-cuc-panel', '.evidence-panel', '.eleven-layer-hub', '.chart-skip-link']) {
      expect(hidden.has(selector), selector).toBe(true);
    }
  });

  it('scopes numerology print details expansion to .num-page and keeps birth-hour print clean', () => {
    const numerology = printText(read('numerology/numerology.css'));
    expect(numerology).toMatch(/\.num-page\s+details\s*>\s*\*:not\(summary\)\s*\{[^}]*display\s*:\s*block/);
    expect(numerology).not.toMatch(/(^|[{;}\n])\s*details\s*>\s*\*:not\(summary\)/);

    const birthHourCss = read('features/birth-hour-comparison/birth-hour.css');
    const bhHidden = hiddenSelectors(birthHourCss);
    expect(bhHidden.has('.birth-hours .bh-full-chart > button')).toBe(true);

    const birthHourPage = read('features/birth-hour-comparison/BirthHourPage.jsx');
    expect(birthHourPage).not.toContain('approvedInterpretation: false');
    expect(birthHourPage).toContain('Chưa kèm luận giải đã duyệt');
  });

  it('keeps the chart: chart view and scroll frame are never hidden and are made printable', () => {
    for (const css of [app, experience]) {
      const hidden = hiddenSelectors(css);
      for (const selector of ['.chart-view', '.chart-scroll', '.tuvi-results-layout', '.app-main', '.result-column']) expect(hidden.has(selector), selector).toBe(false);
    }
    const text = printText(experience);
    expect(text).toMatch(/\.chart-view\s*\{[^}]*display\s*:\s*block/);
    expect(text).toMatch(/\.chart-scroll\s*\{[^}]*overflow\s*:\s*visible/);
  });

  it('is not defeated by a screen-only shell: the printed shell is a plain white block', () => {
    const text = printText(app);
    expect(text).toMatch(/\.app-container[^{]*\{[^}]*display\s*:\s*block/);
    expect(text).toMatch(/body\s*\{[^}]*background\s*:\s*#fff/);
  });
});
