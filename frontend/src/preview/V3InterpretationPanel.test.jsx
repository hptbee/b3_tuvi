import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import V3InterpretationPanel from './V3InterpretationPanel';
import { syntheticProps, syntheticUnit } from './test/syntheticFixtures';
import { CONTEXT_STAR_NAMES } from '../tuvi/publicStarIdentities';

afterEach(() => vi.unstubAllEnvs());
const panel = props => <V3InterpretationPanel {...props} />;

describe('internal V3 presentation using synthetic UI examples only', () => {
  it('requires explicit opt-in and is absent when production disables DEV', () => {
    const props = syntheticProps();
    const view = render(panel({ ...props, enabled: false }));
    expect(view.container).toBeEmptyDOMElement();
    vi.stubEnv('DEV', false);
    view.rerender(panel(props));
    expect(view.container).toBeEmptyDOMElement();
  });
  it.each(Object.keys(CONTEXT_STAR_NAMES).slice(0, 14))('supports identity %s without a star-specific interpretation fallback', starId => {
    render(panel(syntheticProps(starId)));
    expect(screen.getByRole('region', { name: 'Dữ kiện lá số' })).toHaveTextContent(CONTEXT_STAR_NAMES[starId]);
    expect(screen.getByText(syntheticUnit().text)).toBeInTheDocument();
    expect(screen.queryByText('Kiến thức chung về sao')).not.toBeInTheDocument();
  });
  it('keeps favourable and unfavourable clauses, complete conditions, exclusions and cautions visible', () => {
    const unit = syntheticUnit();
    render(panel(syntheticProps('thien_phu', 'menh', [unit])));
    const applicable = screen.getByRole('region', { name: 'Diễn giải áp dụng' });
    expect(applicable).toHaveTextContent(unit.text);
    for (const text of [...unit.conditions, ...unit.exclusions, ...unit.conventions, ...unit.cautions]) expect(within(applicable).getByText(text)).toBeVisible();
    expect(within(applicable).getByText('Chưa được cung cấp chứng cứ nguồn.')).toBeVisible();
  });
  it('retains both disputed source readings and relationship without choosing a winner', () => {
    const units = [syntheticUnit({ id: 'SYNTHETIC-TUVI', status: 'CONTESTED', relationLabel: 'Quan hệ giả lập: hai cách đọc nguồn đối nghịch.', relatedUnitIds: ['SYNTHETIC-PHAQUAN'], text: 'SYNTHETIC: cách đọc thuận lợi.' }),
      syntheticUnit({ id: 'SYNTHETIC-PHAQUAN', status: 'CONTESTED', relationLabel: 'Quan hệ giả lập: hai cách đọc nguồn đối nghịch.', relatedUnitIds: ['SYNTHETIC-TUVI'], text: 'SYNTHETIC: cách đọc bất lợi.', polarity: 'unfavourable' })];
    render(panel(syntheticProps('tu_vi', 'phu_the', units)));
    const contested = screen.getByRole('region', { name: 'Diễn giải còn tranh luận' });
    for (const unit of units) expect(within(contested).getByText(unit.text)).toBeVisible();
    expect(contested).toHaveTextContent('Liên hệ với đơn vị: SYNTHETIC-PHAQUAN');
    expect(within(contested).getAllByText(/Quan hệ giả lập: hai cách đọc nguồn đối nghịch\./)).toHaveLength(2);
    expect(screen.queryByRole('region', { name: 'Diễn giải áp dụng' })).not.toBeInTheDocument();
  });
  it('keeps unresolved and excluded readings separate from applicable results', async () => {
    const user = userEvent.setup();
    const units = [syntheticUnit({ id: 'SYNTHETIC-VUKHUC', status: 'UNRESOLVED', reasons: ['Thiếu toán hạng giả lập.'] }),
      syntheticUnit({ id: 'SYNTHETIC-THATSAT', status: 'EXCLUDED', reasons: ['Khớp ngoại lệ giả lập.'] })];
    render(panel(syntheticProps('vu_khuc', 'thien_di', units)));
    expect(screen.getByRole('region', { name: 'Diễn giải chưa xác định' })).toHaveTextContent('Thiếu toán hạng giả lập.');
    expect(screen.queryByRole('region', { name: 'Diễn giải áp dụng' })).not.toBeInTheDocument();
    const disclosure = screen.getByText('Giải thích kỹ thuật: không áp dụng / bị loại trừ');
    disclosure.focus();
    expect(disclosure).toHaveFocus();
    await user.keyboard('{Enter}');
    // JSDOM has no native summary keyboard default action; user click exercises native details.
    await user.click(disclosure);
    expect(disclosure.closest('details')).toHaveAttribute('open');
    expect(screen.getByText('Khớp ngoại lệ giả lập.')).toBeVisible();
  });
  it('updates selection and immediately rejects old star/palace/committed-chart responses', () => {
    const old = syntheticProps();
    const view = render(panel(old));
    for (const next of [syntheticProps('liem_trinh', 'phuc_duc'), syntheticProps('thien_phu', 'phu_the'), { ...old, selection: { ...old.selection, chartId: 'synthetic-new-committed-chart' } }]) {
      view.rerender(panel({ ...next, resource: old.resource }));
      expect(screen.getByRole('alert')).toHaveTextContent('không hợp lệ');
      expect(screen.queryByText(syntheticUnit().text)).not.toBeInTheDocument();
    }
    const next = syntheticProps('liem_trinh', 'phuc_duc', [syntheticUnit({ text: 'SYNTHETIC: Liêm Trinh và Tham Lang — kết quả mới.' })]);
    view.rerender(panel(next));
    expect(screen.getByText('SYNTHETIC: Liêm Trinh và Tham Lang — kết quả mới.')).toBeInTheDocument();
    expect(screen.queryByText(syntheticUnit().text)).not.toBeInTheDocument();
  });
  it('does not let a draft response replace a committed-chart result', () => {
    const props = syntheticProps();
    props.resource.response.selection = { ...props.selection, chartId: 'synthetic-unsent-draft' };
    render(panel(props));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText(syntheticUnit().text)).not.toBeInTheDocument();
  });
  it('distinguishes loading, unavailable, evaluation failure, withheld, invalid, and empty', () => {
    const props = syntheticProps();
    const view = render(panel({ ...props, resource: { state: 'loading', selection: props.selection } }));
    expect(screen.getByRole('status')).toHaveTextContent('Đang đánh giá');
    view.rerender(panel({ ...props, resource: undefined }));
    expect(screen.getByRole('status')).toHaveTextContent('Chưa có kết nối');
    for (const [state, message] of [['evaluation_failure', 'thất bại'], ['withheld', 'hạn chế'], ['unavailable', 'Chưa có kết nối'], ['ready', 'Không có diễn giải áp dụng']]) {
      view.rerender(panel({ ...props, resource: { state: 'response', response: { ...props.resource.response, state, units: [] } } }));
      expect(screen.getByText(new RegExp(message))).toBeInTheDocument();
    }
    view.rerender(panel({ ...props, resource: { state: 'response', response: { ...props.resource.response, units: [syntheticUnit({ status: 'UNKNOWN' })] } } }));
    expect(screen.getByRole('alert')).toHaveTextContent('không hợp lệ');
  });
  it('shows supplied citations as plain text and discloses missing node evidence', async () => {
    const unit = syntheticUnit({ sources: [{ id: 'SYNTHETIC-SOURCE', label: 'Nguồn giả lập', citation: 'Trang giả lập 1', locator: 'javascript:synthetic-locator' }] });
    render(panel(syntheticProps('liem_trinh', 'phuc_duc', [unit])));
    await userEvent.click(screen.getByText('Định vị và chứng cứ nút'));
    expect(screen.getByText('Chưa được cung cấp chứng cứ cấp nút.')).toBeVisible();
    expect(screen.getByText('javascript:synthetic-locator')).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});


it('keeps NOT_EVALUABLE distinct from unresolved and applicable', () => {
  const units = [syntheticUnit({ id: 'missing', status: 'NOT_EVALUABLE', reasons: ['Thiếu giờ sinh bắt buộc.'] }),
    syntheticUnit({ id: 'unknown', status: 'UNRESOLVED', reasons: ['Quy ước chưa quyết định.'] })];
  render(panel(syntheticProps('thien_phu', 'menh', units)));
  const section = screen.getByRole('region', { name: 'Diễn giải không thể đánh giá' });
  expect(section).toHaveTextContent('Thiếu giờ sinh bắt buộc.');
  expect(section).not.toHaveTextContent('Quy ước chưa quyết định.');
  expect(screen.getByRole('region', { name: 'Diễn giải chưa xác định' })).not.toHaveTextContent('Thiếu giờ sinh bắt buộc.');
  expect(screen.queryByRole('region', { name: 'Diễn giải áp dụng' })).not.toBeInTheDocument();
});
