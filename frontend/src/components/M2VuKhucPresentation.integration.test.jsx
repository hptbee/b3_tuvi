/* global Buffer */
// Actual HTTP from the CANONICAL committed release -> strict public adapter -> chart-selected star. No fabricated DTOs.
import {beforeAll, afterAll, afterEach, it, expect, vi} from 'vitest';
import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {fork} from 'node:child_process';
import {fileURLToPath, URL as NodeURL} from 'node:url';
import http from 'node:http';
import TuViChart from './TuViChart';
import {committedAuthorizedReleasedCount} from '../test/v3CommittedArtifact';

let child, host;
beforeAll(async () => {
    host = await new Promise((resolve, reject) => {
        child = fork(fileURLToPath(new NodeURL('../test/m2PrerequisiteHost.mjs', import.meta.url)), [], {stdio: ['ignore','ignore','pipe','ipc'], execArgv: []});
        const timer = setTimeout(() => {child.kill(); reject(Error('M2 host startup deadline'));}, 90000);
        child.once('message', data => {clearTimeout(timer); resolve(data);});
        child.once('exit', code => {clearTimeout(timer); reject(Error(`M2 host exited ${code}`));});
    });
}, 95000);
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
    if (child && !child.killed && child.connected) {try {const exited = new Promise(resolve => child.once('exit', resolve)); child.send('close'); await exited;} catch { /* IPC already closed */ }}
});
function transport(base = host.url, responses = null) {
    const requests = [];
    vi.stubGlobal('fetch', (url, options = {}) => {
        if (!String(url).endsWith('/api/released-interpretations/v3')) return Promise.resolve(new Response('{}', {status: 404}));
        requests.push(JSON.parse(options.body));
        return new Promise((resolve, reject) => {
            const request = http.request(base + '/api/released-interpretations/v3', {method: 'POST', headers: options.headers, signal: options.signal}, response => {
                const chunks = [];
                response.on('data', chunk => chunks.push(chunk));
                response.on('end', () => {
                    const text = Buffer.concat(chunks).toString();
                    if (responses) responses.push({status: response.statusCode, cacheControl: response.headers['cache-control'], text});
                    resolve(new Response(text, {status: response.statusCode}));
                });
            });
            request.on('error', reject); request.end(options.body);
        });
    });
    return requests;
}
const fixture = id => host.cases.find(f => f.id === id);
const props = id => ({...host.charts[id], userInfo: {...fixture(id).input, name: 'M2_PRIVATE_NAME_SENTINEL'}});
const clickVuKhuc = async view => userEvent.click(view.container.querySelector('[data-star-key*=":vu_khuc:"]'));
const panelName = /Vũ Khúc tại cung.*diễn giải đã phát hành/;

it.each(['positive-that-sat','positive-pha-quan'])('%s renders the RELEASED Vũ Khúc / Thiên Di reading with its OR condition, cautions and provenance', async id => {
    expect(host.realReleased).toBe(committedAuthorizedReleasedCount);
    const requests = transport(), view = render(<TuViChart {...props(id)}/>);
    await clickVuKhuc(view);
    const panel = await screen.findByRole('region', {name: panelName});
    expect(within(panel).getByText('Hung')).toBeVisible();
    expect(within(panel).getByText('Sao nêu trong điều kiện: Thất Sát, Phá Quân.')).toBeVisible();
    expect(within(panel).getByText(/thân tâm bất đắc tĩnh thủ/)).toBeVisible();
    expect(within(panel).getByText(/có Thất Sát, hoặc cùng cung đó có Phá Quân\. Chỉ cần một trong hai sao/)).toBeVisible();
    for (const label of ['Điều kiện:', 'Loại trừ:', 'Lưu ý:']) expect(within(panel).getByText(label)).toBeVisible();
    expect(within(panel).getByText(/không phải khẳng định chắc chắn về sức khỏe/)).toBeVisible();
    expect(within(panel).getByText(/Mục Thất Sát ở cung Thiên Di có một câu riêng/)).toBeVisible();
    expect(within(panel).getByText(/bản chép nguồn chưa được đối chiếu/)).toBeVisible();
    expect(panel.textContent).not.toMatch(/MIXED|hồ sơ|đơn vị|danh tính|sao chủ quản|P2:|v3u-|CSI-v|docs\/|reviewer|claude|七殺破軍同身心不得靜守/u);
    expect(requests[0]).toEqual({input: fixture(id).input, selection: {starId: 'vu_khuc', palaceId: 'thien_di'}});
    expect(screen.getByRole('button', {name: /Kiến thức chung về sao/})).toHaveAttribute('aria-expanded', 'false');
    view.unmount();
});

it('a newly committed host-present negative chart clears old prose and cannot inherit the prior positive result', async () => {
    const requests = transport(), view = render(<TuViChart {...props('positive-that-sat')}/>);
    await clickVuKhuc(view); await screen.findByRole('region', {name: panelName});
    view.rerender(<TuViChart {...props('negative-no-cohost')}/>);
    expect(screen.queryByRole('region', {name: panelName})).not.toBeInTheDocument();
    await clickVuKhuc(view);
    await waitFor(() => expect(requests.some(r => r.input.day === 1 && r.selection.starId === 'vu_khuc')).toBe(true));
    await screen.findByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.');
    expect(screen.queryByRole('region', {name: panelName})).not.toBeInTheDocument();
    expect(view.container.textContent).not.toContain('thân tâm bất đắc tĩnh thủ');
    view.unmount();
});

it('an uncertain real nominal-positive chart never displays the released prose', async () => {
    const requests = transport(), view = render(<TuViChart {...props('unknown-natal-calendar')}/>);
    await clickVuKhuc(view);
    await waitFor(() => expect(requests).toHaveLength(1));
    await screen.findByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.');
    expect(screen.queryByText('Chưa tải được diễn giải theo sách cổ cho lá số này.')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', {name: panelName})).not.toBeInTheDocument();
    expect(view.container.textContent).not.toContain('thân tâm bất đắc tĩnh thủ');
    view.unmount();
});

it('another star of the matching chart does not borrow the Vũ Khúc reading', async () => {
    const id = 'positive-that-sat', selection = {starId: 'that_sat', palaceId: 'thien_di'};
    // Match the real source-bound backend M2 DoD control. Phase 12B
    // (a1db02c5), J2:700, added P2:that_sat:thien_di:7 for Thất Sát +
    // Vũ Khúc; this COMPUTED chart's opposite Hỏa Tinh leaves its
    // formation exclusion unresolved. It is not an absent reading,
    // calendar hold, or permission to borrow the Vũ Khúc prose.
    expect(fixture(id).input).toEqual({year: 1993, month: 3, day: 10, hour: 12, gender: 1});
    expect(host.charts[id].calendar.certainty).toBe('COMPUTED');
    const palaces = host.charts[id].normalizedChart.palaces;
    const palace = palaces.find(p => p.functionId === 'thien_di');
    expect(palace.branchId).toBe(4);
    expect(palace.stars.filter(s => s.list === 'major').map(s => s.starId).sort()).toEqual(['that_sat', 'vu_khuc']);
    expect(palaces.find(p => p.branchId === 10).stars.some(s => s.starId === 'hoa_tinh')).toBe(true);

    const responses = [], requests = transport(host.url, responses);
    const view = render(<TuViChart {...props(id)}/>);
    await userEvent.click(view.container.querySelector('[data-star-key*=":that_sat:"]'));
    expect(await screen.findByText('Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho sao này tại cung này.')).toBeVisible();
    expect(screen.queryByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.')).not.toBeInTheDocument();
    expect(screen.queryByText('Chưa tải được diễn giải theo sách cổ cho lá số này.')).not.toBeInTheDocument();
    expect(requests).toEqual([{input: fixture(id).input, selection}]);
    expect(responses).toHaveLength(1);
    expect(responses[0].status).toBe(200);
    expect(responses[0].cacheControl).toMatch(/no-store/);
    expect(JSON.parse(responses[0].text)).toEqual({
        schema: 'b3.v3-public-interpretations/2',
        availability: 'not_evaluable',
        selection,
        interpretations: [],
        undetermined: false,
    });
    expect(responses[0].text).not.toMatch(/M2_PRIVATE_NAME_SENTINEL|P2:|v3u-|contentDigest|sourceRevision|reviewer|docs\//u);
    expect(screen.queryByRole('region', {name: /diễn giải đã phát hành/})).not.toBeInTheDocument();
    expect(view.container.textContent).not.toContain('thân tâm bất đắc tĩnh thủ');
    view.unmount();
});