/* global Buffer */
// Real HTTP -> existing strict /2 adapter -> selected chart star. Synthetic
// authorization is labeled and kept separate from the committed withheld case.
import {beforeAll, afterAll, afterEach, it, expect, vi} from 'vitest';
import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {fork} from 'node:child_process';
import {fileURLToPath, URL as NodeURL} from 'node:url';
import http from 'node:http';
import TuViChart from './TuViChart';

let child, host;
beforeAll(async () => {
    host = await new Promise((resolve, reject) => {
        child = fork(fileURLToPath(new NodeURL('../test/p2ThienTuongHost.mjs', import.meta.url)), [], {stdio: ['ignore', 'ignore', 'pipe', 'ipc'], execArgv: []});
        const timer = setTimeout(() => {child.kill(); reject(Error('TT host startup deadline'));}, 30000);
        child.once('message', data => {clearTimeout(timer); resolve(data);});
        child.once('exit', code => {clearTimeout(timer); reject(Error(`TT host exited ${code}`));});
    });
}, 35000);
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
    if (child?.connected) {const exited = new Promise(resolve => child.once('exit', resolve)); child.send('close'); await exited;}
});
function transport(base) {
    const requests = [];
    vi.stubGlobal('fetch', (url, options = {}) => {
        if (!String(url).endsWith('/api/released-interpretations/v3')) return Promise.resolve(new Response('{}', {status: 404}));
        requests.push(JSON.parse(options.body));
        return new Promise((resolve, reject) => {
            const request = http.request(base + '/api/released-interpretations/v3', {method: 'POST', headers: options.headers, signal: options.signal}, response => {
                const chunks = [];
                response.on('data', chunk => chunks.push(chunk));
                response.on('end', () => resolve(new Response(Buffer.concat(chunks).toString(), {status: response.statusCode})));
            });
            request.on('error', reject); request.end(options.body);
        });
    });
    return requests;
}
const props = id => ({...host.charts[id], userInfo: {...host.cases.find(f => f.id === id).input, name: 'TT_PRIVATE_BIRTH_SENTINEL'}});
const clickStar = view => userEvent.click(view.container.querySelector('[data-star-key*=":thien_tuong:"]'));
const regionName = /Thiên Tướng tại cung.*diễn giải đã phát hành/;

it('committed positive chart shows honest unavailable state, never the withheld draft', async () => {
    const requests = transport(host.committed), view = render(<TuViChart {...props('positive-cohost')}/>);
    await clickStar(view);
    await screen.findByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.');
    expect(screen.queryByRole('region', {name: regionName})).not.toBeInTheDocument();
    expect(view.container.textContent).not.toMatch(/biên di|biên viễn/);
    expect(requests[0]).toEqual({input: host.cases[0].input, selection: {starId: 'thien_tuong', palaceId: 'quan_loc'}});
    view.unmount();
});

it('SYNTHETIC authorization control: matching chart renders mixed source-bound text; changing chart clears it', async () => {
    const requests = transport(host.synthetic), view = render(<TuViChart {...props('positive-cohost')}/>);
    await clickStar(view);
    const panel = await screen.findByRole('region', {name: regionName});
    expect(within(panel).getByText(/ứng với chức vụ nơi “biên di”/)).toBeVisible();
    expect(within(panel).getByText(/Thiên Tướng và Vũ Khúc phải cùng ở cung Quan Lộc/)).toBeVisible();
    expect(panel.textContent).not.toMatch(/MIXED|hồ sơ|đơn vị|danh tính|P2:|v3u-|docs\/|reviewer|claude|武曲同邊夷之職/);
    expect(screen.getByRole('button', {name: /Kiến thức chung về sao/})).toHaveAttribute('aria-expanded', 'false');
    view.rerender(<TuViChart {...props('negative-host-alone')}/>);
    expect(screen.queryByRole('region', {name: regionName})).not.toBeInTheDocument();
    await clickStar(view);
    await waitFor(() => expect(requests.some(r => r.input.day === 10)).toBe(true));
    await screen.findByText('Chưa có diễn giải theo sách cổ cho sao này tại cung này.');
    expect(view.container.textContent).not.toContain('ứng với chức vụ nơi “biên di”');
    view.unmount();
});

it('SYNTHETIC authorization control: real uncertain nominal-positive cast never displays candidate prose', async () => {
    transport(host.synthetic);
    const view = render(<TuViChart {...props('unknown-calendar')}/>);
    await clickStar(view);
    // The existing single-selection hook maps not_evaluable to its generic
    // unavailable state. Preserve that behavior; API tests assert the exact code.
    await screen.findByText('Chưa tải được diễn giải theo sách cổ cho lá số này.');
    expect(screen.queryByRole('region', {name: regionName})).not.toBeInTheDocument();
    expect(view.container.textContent).not.toMatch(/biên di|biên viễn/);
    view.unmount();
});
