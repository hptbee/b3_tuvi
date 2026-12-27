import { render, screen, within } from '@testing-library/react';
import ChartPrintSummary from './ChartPrintSummary';
import { UNDETERMINED_NOTE } from './ReleasedV3Readings';
import { mapChart } from '../tuvi/chartModel';
import { computePalaceCoverageByFnId } from '../tuvi/readingLayers';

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

describe('PrintV3Readings', () => {
    const baseItem = {
        starId: 'tu_vi',
        palace: 'menh',
        cohostStarIds: ['thien_phu'],
        polarity: 'favourable',
        paragraphs: ['Đoạn luận giải mẫu phục vụ bản in.'],
        conditionVi: 'Điều kiện mẫu hiển thị trực tiếp.',
        exclusionVi: 'Loại trừ mẫu hiển thị trực tiếp.',
        cautionVi: 'Lưu ý mẫu hiển thị trực tiếp.',
        sourceExplanationVi: 'Giải thích phạm vi nguồn mẫu.',
        relationNoticeVi: 'Điểm chưa thống nhất mẫu giữa các nguồn.',
        attributionVi: 'Tài liệu mẫu',
        sourceDisclosureVi: 'Công bố nguồn riêng của mục mẫu.',
        applicability: 'APPLIES',
        provenance: { sourceAuthentication: 'unverified', noteVi: 'Ghi chú chưa xác minh nguồn gốc.' }
    };

    it('prints uncollapsed released V3 readings with zero interactive controls, zero details caveats, and zero raw IDs', () => {
        const peer = {
            ...baseItem,
            cohostStarIds: [],
            polarity: 'mixed',
            regime: 'formation_peer',
            formationId: 'sample-formation-id',
            formationName: 'Cách cục mẫu in',
            paragraphs: ['Đoạn cách cục mẫu duy nhất.'],
            lifecycle: { thanhCach: 'SOURCE_BACKED', phaCach: 'UNRESOLVED', bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED' }
        };
        const resource = {
            status: 'available',
            availability: 'released',
            palaces: [{
                palaceId: 'menh',
                readings: [
                    { selection: { starId: 'tu_vi', palaceId: 'menh' }, availability: 'released', undetermined: true, interpretations: [baseItem, peer] },
                    { selection: { starId: 'thien_phu', palaceId: 'menh' }, availability: 'released', undetermined: false, interpretations: [{ ...peer, starId: 'thien_phu' }] }
                ],
                supportingSummary: { releasedCount: 2, explicitCount: 1, derivedCount: 1, favourableCount: 1, unfavourableCount: 0, mixedOrNeutralCount: 1, notEvaluableCount: 0, stars: [{ starId: 'loc_ton', releasedCount: 2, regimes: ['explicit_rule', 'derived_rule'] }] }
            }]
        };
        const { container } = render(<ChartPrintSummary chart={chart} releasedChartResource={resource} />);
        const v3 = container.querySelector('.print-v3-readings');
        expect(v3).not.toBeNull();
        expect(v3).toHaveTextContent('Tử Vi tại cung Mệnh — Cát');
        expect(v3).toHaveTextContent('Sao nêu trong điều kiện: Thiên Phủ.');
        expect(v3).toHaveTextContent('Đoạn luận giải mẫu phục vụ bản in.');
        expect(v3).toHaveTextContent('Điều kiện mẫu hiển thị trực tiếp.');
        expect(v3).toHaveTextContent('Loại trừ mẫu hiển thị trực tiếp.');
        expect(v3).toHaveTextContent('Lưu ý mẫu hiển thị trực tiếp.');
        expect(v3).toHaveTextContent('Nguồn: Tài liệu mẫu');
        expect(v3).toHaveTextContent('Công bố nguồn riêng của mục mẫu.');
        expect(v3).toHaveTextContent('Điểm chưa thống nhất mẫu giữa các nguồn.');
        expect(v3).toHaveTextContent('Giải thích phạm vi nguồn mẫu.');
        expect(v3).toHaveTextContent('Cách cục mẫu in');
        expect(v3).toHaveTextContent('Trạng thái: Thành Cách');
        expect(v3).toHaveTextContent('còn ghi nhận 2 diễn giải phụ tinh đã phát hành');
        expect(v3.textContent.match(/Đoạn cách cục mẫu duy nhất\./g)).toHaveLength(1);
        expect(container.querySelector('button, input, select, dialog, a, details, summary')).toBeNull();
        for (const forbidden of ['tu_vi', 'thien_phu', 'menh', 'loc_ton', 'sample-formation-id', 'formation_peer', 'explicit_rule', 'derived_rule']) {
            expect(v3.innerHTML).not.toContain(forbidden);
        }
    });

    it('renders neutral boundary notice when calendarUncertain or not_evaluable without leaking readings', () => {
        const resource = {
            status: 'available',
            availability: 'released',
            palaces: [{
                palaceId: 'menh',
                readings: [{ selection: { starId: 'tu_vi', palaceId: 'menh' }, availability: 'released', undetermined: false, interpretations: [baseItem] }]
            }]
        };
        const first = render(<ChartPrintSummary chart={chart} releasedChartResource={resource} calendarUncertain />);
        expect(first.container.querySelector('.print-v3-readings')).toHaveTextContent('Chưa đủ dữ liệu chắc chắn về ranh giới lịch để in luận giải đã phát hành.');
        expect(first.container).not.toHaveTextContent('Đoạn luận giải mẫu phục vụ bản in.');

        first.rerender(<ChartPrintSummary chart={chart} releasedChartResource={{ status: 'available', availability: 'not_evaluable', palaces: [] }} />);
        expect(first.container.querySelector('.print-v3-readings')).toHaveTextContent('Chưa đủ dữ liệu chắc chắn về ranh giới lịch để in luận giải đã phát hành.');
    });

    it('matches canonical computePalaceCoverageByFnId aggregation for formation_peer dedupe, supportingSummary, and hasNotEvaluable', () => {
        const peer = {
            ...baseItem,
            cohostStarIds: [],
            polarity: 'mixed',
            regime: 'formation_peer',
            formationId: 'deduped-formation-id',
            formationName: 'Cách cục đếm một lần',
            paragraphs: ['Đoạn cách cục kiểm thử đếm.'],
        };
        const resource = {
            status: 'available',
            availability: 'released',
            palaces: [{
                palaceId: 'menh',
                readings: [
                    { selection: { starId: 'tu_vi', palaceId: 'menh' }, availability: 'released', undetermined: false, interpretations: [baseItem, peer] },
                    { selection: { starId: 'thien_phu', palaceId: 'menh' }, availability: 'released', undetermined: false, interpretations: [{ ...peer, starId: 'thien_phu' }] },
                    { selection: { starId: 'loc_ton', palaceId: 'menh' }, availability: 'released', undetermined: false, interpretations: [{ ...baseItem, starId: 'loc_ton', cohostStarIds: [], paragraphs: ['Phụ tinh đã in.'] }] },
                    { selection: { starId: 'thien_co', palaceId: 'menh' }, availability: 'not_evaluable', undetermined: true, interpretations: [] },
                ],
                supportingSummary: {
                    releasedCount: 3,
                    explicitCount: 2,
                    derivedCount: 1,
                    favourableCount: 2,
                    unfavourableCount: 0,
                    mixedOrNeutralCount: 1,
                    notEvaluableCount: 0,
                    stars: [{ starId: 'loc_ton', releasedCount: 1, regimes: ['explicit_rule'] }],
                },
            }],
        };

        const cov = computePalaceCoverageByFnId(resource).get('menh');
        expect(cov).toEqual({
            majorCount: 1,
            supportingCount: 3,
            formationCount: 1,
            totalCount: 5,
            hasNotEvaluable: true,
        });

        const { container } = render(<ChartPrintSummary chart={chart} releasedChartResource={resource} />);
        const v3 = container.querySelector('.print-v3-readings');
        expect(v3.textContent.match(/Đoạn cách cục kiểm thử đếm\./g)).toHaveLength(1);
        expect(v3).toHaveTextContent('Phụ tinh đã in.');
        expect(v3).toHaveTextContent('còn ghi nhận 2 diễn giải phụ tinh đã phát hành');
        expect(v3).toHaveTextContent(UNDETERMINED_NOTE);

        expect(computePalaceCoverageByFnId(resource, { calendarUncertain: true }).size).toBe(0);
        expect(computePalaceCoverageByFnId(resource, { readingsStatus: 'loading' }).size).toBe(0);
    });
});
