import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import ContextualReadings from './ContextualReadings';
import { normalizeContextualInterpretations } from '../tuvi/contextualInterpretations';
import { contextualItem, contextualPayload, provenanceNote } from '../test/contextualFixtures';

it('shows complete ordered readings, conditions and equally visible adverse counter-readings', () => {
  const items = [contextualItem({ polarity: 'favourable' }), contextualItem({ starId: 'thien_phu', polarity: 'unfavourable', conditionVi: 'Second condition' })];
  const normalized = normalizeContextualInterpretations(contextualPayload(...items));
  const view = render(<ContextualReadings interpretations={normalized.interpretations} />);
  expect(screen.getAllByText(provenanceNote)).toHaveLength(1);
  expect([...view.container.querySelectorAll('h4')].map(node => node.textContent)).toEqual(['Tử Vi Cát', 'Thiên Phủ Hung']);
  for (const item of items) {
    for (const paragraph of item.paragraphs) for (const element of screen.getAllByText(paragraph)) expect(element).toBeVisible();
    expect(screen.getByText(item.conditionVi)).toBeVisible();
  }
  for (const caution of screen.getAllByText(items[0].cautionVi)) {
    expect(caution).toBeVisible(); expect(caution.closest('details')).toBeNull();
    expect(caution.tagName).toBe('P');
  }
  expect(view.container.textContent).not.toMatch(/tu_vi|thien_phu|menh|candidate|reviewer|digest|rights/);
});
it('does not create placeholders, source notes or cautions when there is no applicable content', () => {
  const view = render(<ContextualReadings />);
  expect(view.container).toBeEmptyDOMElement();
});
it('authenticated-only content shows no unverified disclosure', () => {
  const item = contextualItem({ cautionVi: null, provenance: { sourceAuthentication: 'authenticated' }, polarity: 'neutral' });
  render(<ContextualReadings interpretations={normalizeContextualInterpretations(contextualPayload(item)).interpretations} />);
  expect(screen.queryByText(provenanceNote)).not.toBeInTheDocument();
  expect(screen.getByText('Trung tính')).toBeVisible();
  expect(screen.queryByText('Lưu ý theo sách cổ')).not.toBeInTheDocument();
});
