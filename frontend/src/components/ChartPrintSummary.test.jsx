import { render, screen, within } from '@testing-library/react';
import ChartPrintSummary from './ChartPrintSummary';
import { mapChart } from '../tuvi/chartModel';

const chart = mapChart({ tuviInfo: { menh: 1, than: 1, boxes: {
    1: { cungName: 'MỆNH', chiName: 'Tý', majorStars: ['Tử Vi (M)'], goodStars: ['Hóa Quyền (H)', 'Văn Xương'], badStars: ['Kình Dương'], isTuan: true, isTriet: true },
    2: { cungName: 'PHỤ MẪU', chiName: 'Sửu', majorStars: [], goodStars: [], badStars: [] }
} } });

it('prints complete mapped star text and natal markers without interactive controls', () => {
    const { container } = render(<ChartPrintSummary chart={chart} calendarConvention="Việt Nam · UTC+7" />);
    const inventory = container.querySelector('.print-palace-inventory');
    ['Tử Vi (M)', 'Hóa Quyền (H)', 'Văn Xương', 'Kình Dương'].forEach(name => expect(within(inventory).getByText(name)).toBeInTheDocument());
    expect(inventory).toHaveTextContent('Mệnh · Thân cư · Tuần · Triệt');
    expect(screen.getByText('Quy ước lịch: Việt Nam · UTC+7')).toBeInTheDocument();
    expect(screen.getByText('Chưa có dữ liệu sao.')).toBeInTheDocument();
    expect(container.querySelector('button, input, select, dialog, a')).toBeNull();
});

it.each(['idle', 'loading', 'error'])('distinguishes unavailable formations (%s) from a successful empty result', status => {
    render(<ChartPrintSummary chart={chart} formationsStatus={status} />);
    expect(screen.getByText('Thông tin cách cục chưa có sẵn cho bản in.')).toBeInTheDocument();
    expect(screen.queryByText('Không ghi nhận cách cục cấu trúc trong kết quả hiện tại.')).toBeNull();
});

it('reports a successful empty structural result', () => {
    render(<ChartPrintSummary chart={chart} formationsStatus="ready" />);
    expect(screen.getByText('Không ghi nhận cách cục cấu trúc trong kết quả hiện tại.')).toBeInTheDocument();
});

it('whitelists formation labels and resolves placement text against the actual chart', () => {
    const formation = {
        id: 'INTERNAL-ID', name: 'Tử Vi tại Mệnh', anchorPalaceId: 1,
        sourceProfile: 'PRIVATE-SOURCE', catalogId: 'CATALOG-ID', formulaVersion: 'EXPERIMENTAL-VERSION',
        description: 'WITHHELD-PROSE', interpretation: 'UNAPPROVED', metadata: { debug: 'DEBUG-ID' },
        placements: [{ star: 'Tử Vi', palaces: [1, 2] }, { star: 'NOT-IN-CHART', palaces: [1] }],
    };
    const { container } = render(<ChartPrintSummary chart={chart} formations={[formation]} formationsStatus="ready" />);
    const output = container.querySelector('.print-formations');
    expect(output).toHaveTextContent('Tử Vi tại Mệnh');
    expect(output).toHaveTextContent('Cung neo: MỆNH (Tý)');
    expect(output).toHaveTextContent('Tử Vi (M) tại MỆNH (Tý)');
    ['INTERNAL-ID', 'PRIVATE-SOURCE', 'CATALOG-ID', 'EXPERIMENTAL-VERSION', 'WITHHELD-PROSE', 'UNAPPROVED', 'DEBUG-ID', 'NOT-IN-CHART'].forEach(text => expect(container).not.toHaveTextContent(text));
    expect(output).not.toHaveTextContent('Tử Vi (M) tại PHỤ MẪU');
});

it('prints no chart appendix before a chart exists', () => {
    const { container } = render(<ChartPrintSummary chart={null} />);
    expect(container).toBeEmptyDOMElement();
});

it('keeps all stars in an unusually dense palace inventory', () => {
    const names = Array.from({ length: 40 }, (_, index) => `Sao kiểm thử ${index} (Đ)`);
    const dense = mapChart({ tuviInfo: { boxes: { 1: { cungName: 'MỆNH', goodStars: names } } } });
    const { container } = render(<ChartPrintSummary chart={dense} />);
    expect(container.querySelectorAll('.print-star-group li')).toHaveLength(40);
    names.forEach(name => expect(screen.getByText(name)).toBeInTheDocument());
});

it('preserves mapped same-palace Tứ Hóa associations without printing identity metadata', () => {
    const mapped = mapChart({ tuviInfo: { boxes: { 1: { cungName: 'MỆNH', goodStars: ['Hóa Quyền (H)'] } } }, normalizedChart: {
        ok: true, palaces: [{ id: '1', stars: [{ instanceId: 'PRIVATE-INSTANCE', starId: 'hoa_quyen', canonicalName: 'Hóa Quyền', displayName: 'Hóa Quyền (H)', list: 'good', category: 'tu_hoa', brightness: 'H',
            association: { type: 'tu_hoa', sourceStarId: 'vu_khuc', sourceName: 'Vũ Khúc', status: 'same_palace' } }] }]
    } });
    const { container } = render(<ChartPrintSummary chart={mapped} />);
    expect(container).toHaveTextContent('Hóa Quyền (H) — gắn với Vũ Khúc');
    expect(container.innerHTML).not.toContain('PRIVATE-INSTANCE');
    expect(container.innerHTML).not.toContain('hoa_quyen');
    expect(container.innerHTML).not.toContain('vu_khuc');
});

it('does not replace a mismatched stable star identity with a matching name', () => {
    const mapped = mapChart({ tuviInfo: { boxes: { 1: { cungName: 'MỆNH', majorStars: ['Tử Vi (M)'] } } }, normalizedChart: {
        ok: true, palaces: [{ id: '1', stars: [{ instanceId: 'a', starId: 'tu_vi', canonicalName: 'Tử Vi', displayName: 'Tử Vi (M)', list: 'major' }] }]
    } });
    const { container } = render(<ChartPrintSummary chart={mapped} formationsStatus="ready" formations={[{
        name: 'Cấu trúc thử', placements: [{ starId: 'different_star', star: 'Tử Vi', palaces: [1] }]
    }]} />);
    expect(container.querySelector('.print-formations')).toHaveTextContent('Chưa có vị trí sao đối chiếu được trên lá số.');
});
