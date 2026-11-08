import {act, cleanup, render, screen, waitFor} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import userEvent from '@testing-library/user-event';
import StarQuickView from './StarQuickView';
import {normalizeSupportingStarKnowledge} from '../tuvi/starKnowledge';

// Entirely synthetic text; no research, canonical approvals or production publication changes.
const kd = {key: 'qa-kd', starId: 'kinh_duong', name: 'Kình Dương', list: 'bad', category: 'phu_tinh'};
const dl = {key: 'qa-dl', starId: 'da_la', name: 'Đà La', list: 'bad', category: 'phu_tinh'};
const palace = {id: 1, cungName: 'MỆNH', branchName: 'Tý'};
const text = 'QA_PREVIOUS_STAR_RELEASED_TEXT';
function available() {
    const keys = ['overview', 'favourable', 'unfavourable', 'conditions', 'limitations'];
    const titles = ['Tổng quan', 'Ý nghĩa cát', 'Ý nghĩa hung', 'Điều kiện và tương tác', 'Giới hạn'];
    const value = normalizeSupportingStarKnowledge({schema: 'b3.public-supporting-star-knowledge/1',
        starId: kd.starId, displayName: kd.name, scope: 'general', publication: {state: 'released', audience: 'public'},
        contentVersion: 'supporting-stars-v1', provenance: {sourceAuthentication: 'authenticated'},
        content: {sections: keys.map((key, i) => ({key, titleVi: titles[i], paragraphs: [i === 0 ? text : `QA_${key}`]})),
            facts: {classification: {value: 'sat_tinh', groupVi: null, disputed: false}, aliases: [], attributes: {},
                themes: [{key: 'qa_theme', labelVi: 'QA_THEME', polarity: 'unfavourable', conditional: true, disputed: false}]}}
    }, kd.starId);
    expect(value.status).toBe('available'); // a malformed positive fixture must not make privacy tests pass
    return value;
}
const deferred = () => {let resolve; const promise = new Promise(r => {resolve = r;}); return {promise, resolve};};
afterEach(cleanup);

it('a released response arriving after selection switches to WITHHELD cannot revive the previous star', async () => {
    const late = deferred(), calls = [];
    // Deliberately ignore cancellation in this supplied client: the view must independently reject stale completion.
    const client = {load: vi.fn((id, options) => {calls.push({id, signal: options.signal}); return id === kd.starId ? late.promise : Promise.resolve({status: 'withheld'});})};
    const view = render(<StarQuickView star={kd} palace={palace} client={client} />);
    await userEvent.click(screen.getByRole('button', {name: /Kiến thức chung về sao/}));
    await waitFor(() => expect(client.load).toHaveBeenCalledTimes(1));
    view.rerender(<StarQuickView star={dl} palace={palace} client={client} />);
    expect(view.container.textContent).not.toContain(text);
    await userEvent.click(screen.getByRole('button', {name: /Kiến thức chung về sao/}));
    expect(await screen.findByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
    expect(calls.map(c => c.id)).toEqual([kd.starId, dl.starId]);
    expect(calls[0].signal.aborted).toBe(true);
    await act(async () => {late.resolve(available()); await late.promise;});
    expect(view.container.textContent).not.toContain(text);
    expect(screen.getByText('Nội dung ý nghĩa sao này đang được hoàn thiện.')).toBeVisible();
});

it.each(['withheld', 'invalid_response', 'network_failure'])('already visible released text disappears immediately when the next star becomes %s', async status => {
    const next = deferred();
    const client = {load: vi.fn(id => id === kd.starId ? Promise.resolve(available()) : next.promise)};
    const view = render(<StarQuickView star={kd} palace={palace} client={client} />);
    await userEvent.click(screen.getByRole('button', {name: /Kiến thức chung về sao/}));
    expect(await screen.findByText(text)).toBeVisible();
    view.rerender(<StarQuickView star={dl} palace={palace} client={client} />);
    expect(view.container.textContent).not.toContain(text); // before the next request completes
    await userEvent.click(screen.getByRole('button', {name: /Kiến thức chung về sao/}));
    await waitFor(() => expect(client.load).toHaveBeenCalledTimes(2));
    await act(async () => {next.resolve({status}); await next.promise;});
    expect(view.container.textContent).not.toContain(text);
    const messages = {withheld: 'Nội dung ý nghĩa sao này đang được hoàn thiện.', invalid_response: 'Thông tin sao tạm chưa khả dụng.', network_failure: 'Chưa kết nối được máy chủ. Bạn có thể thử lại.'};
    expect(await screen.findByText(messages[status])).toBeVisible();
    if (status === 'network_failure') expect(screen.getByRole('button', {name: 'Thử lại'})).toBeVisible();
    else expect(screen.queryByRole('button', {name: 'Thử lại'})).toBeNull();
});
