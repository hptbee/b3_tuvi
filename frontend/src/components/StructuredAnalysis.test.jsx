import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StructuredAnalysis from './StructuredAnalysis';
import {validAnalysisBody, validMajorResponse, validMinorResponse} from './structuredAnalysisContract.js';

const birth = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };

function analysisBody(label = 'first') {
  return {
    ok: true,
    statements: [{
      statementId: 'palace:menh',
      functionId: 'menh',
      availabilityStatus: 'insufficient_evidence',
      runtimeMatchStatus: 'matched',
      formationConditions: 'unknown',
      breakingConditions: 'not_implemented',
      stars: [{ starId: 'tu_vi', displayName: 'Tử Vi', brightness: 'M' }],
      relations: { tamHop: [5, 9], xungChieu: 7 },
      ruleEvidence: [],
      formulaEvaluations: [{ name: `Formation-${label}`, catalogId: 'combo-test' }],
      claimIds: [],
      claimApplicability: [],
      sourceReferences: [],
      contradictoryEvidence: [],
      prose: null
    }],
    time: { capabilities: { tieu_han: { status: 'blocked' } } }
  };
}

describe('StructuredAnalysis', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows a palace detail without calling an unapproved claim a reading', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => analysisBody()
    })));
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    expect(screen.getByRole('status')).toHaveTextContent('Đang tải cấu trúc cung');
    expect(screen.getByRole('combobox', { name: 'Chi năm xem', exact: true })).toBeEnabled();
    const pick = await screen.findByRole('button', { name: 'Mệnh: lời luận chưa được phát hành' });
    await user.click(pick);
    expect(screen.getByText('Có dữ liệu cấu trúc. Lời luận chưa được phát hành.')).toBeTruthy();
    expect(screen.getByText(/Công thức chưa được duyệt nguồn/)).toBeTruthy();
    expect(screen.getByText('Tử Vi — độ sáng Miếu (M)')).toBeTruthy();
    expect(screen.getByText(/Formation-first — chỉ là khớp cấu trúc, không phải lời luận\./)).toBeTruthy();
    expect(screen.getByText(/Kết quả đối chiếu: Có khớp cấu trúc\. Điều kiện thành cách theo nguồn: Chưa xác định\. Điều kiện phá cách: Chưa kiểm tra \(chưa có công thức được duyệt\)\./)).toBeTruthy();
    expect(screen.getByText(/không kèm các nhận định nội bộ hay liên kết nguồn/)).toBeTruthy();
    expect(screen.queryByText(/luận giải đã duyệt/i)).toBeTruthy();
    // Raw enum values, English UI wording and private fields are never displayed.
    for (const raw of ['matched', 'unknown', 'not_implemented', 'formula_not_matched', 'insufficient_evidence', 'combo-test']) {
      expect(document.body.textContent).not.toContain(raw);
    }
    expect(document.body.textContent).not.toMatch(/Interpretation|withheld|structural match|Internal claims|Public analysis/i);
  });

  it('names relation targets by palace and never prints unknown raw enum values', async () => {
    const body = analysisBody();
    Object.assign(body.statements[0], {
      palaceId: '1', runtimeMatchStatus: 'RAW-MATCH', formationConditions: 'RAW-FORMATION', breakingConditions: 'checked_clear',
      stars: [{ starId: 'tu_vi', displayName: 'Tử Vi', brightness: 'RAW-BRIGHT' }, { starId: 'thien_phu', displayName: 'Thiên Phủ' }],
      relations: { tamHop: [5, 9], xungChieu: 7 }
    });
    body.statements.push({ statementId: 'palace:tai_bach', functionId: 'tai_bach', palaceId: '5', availabilityStatus: 'insufficient_evidence' });
    body.statements.push({ statementId: 'palace:quan_loc', functionId: 'quan_loc', palaceId: '9', availabilityStatus: 'insufficient_evidence' });
    body.statements.push({ statementId: 'palace:than', functionId: 'than', thanOverlay: true, palaceId: '7', availabilityStatus: 'insufficient_evidence' });
    body.statements.push({ statementId: 'palace:odd', functionId: 'RAW-FUNCTION', palaceId: '3', availabilityStatus: 'insufficient_evidence' });
    body.time.capabilities.RAW_CAPABILITY = { status: 'blocked' };
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => body })));
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await user.click(await screen.findByRole('button', { name: 'Mệnh: lời luận chưa được phát hành' }));
    expect(screen.getByRole('button', { name: 'Cung chưa xác định: lời luận chưa được phát hành' })).toBeVisible();
    expect(screen.getByText('Tam hợp: Tài bạch, Quan lộc. Xung chiếu: vị trí 7.')).toBeTruthy();
    expect(screen.getByText('Tử Vi — độ sáng chưa xác định')).toBeTruthy();
    expect(screen.getByText('Thiên Phủ — độ sáng chưa có dữ liệu')).toBeTruthy();
    expect(screen.getByText(/Kết quả đối chiếu: Chưa xác định\. Điều kiện thành cách theo nguồn: Chưa xác định\. Điều kiện phá cách: Đã kiểm tra, không bị phá\./)).toBeTruthy();
    expect(screen.getByText(/Chưa hỗ trợ cách tính này: Tiểu hạn, cách tính khác — chưa áp dụng vì chưa có công thức được duyệt/)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/RAW-|RAW_/);
  });

  it('shows an error from a failed response', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: false,
      json: async () => ({ error: 'Lá số không hợp lệ' })
    })));
    render(<StructuredAnalysis userInfo={birth} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa tải được thông tin. Vui lòng thử lại.');
  });

  it('shows an empty catalog when the response has no palaces', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => ({ statements: [] })
    })));
    render(<StructuredAnalysis userInfo={birth} />);
    expect(await screen.findByText('Chưa có dữ liệu về các cung trong lần tải này.')).toBeTruthy();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('ignores a stale response after the birth hour changes', async () => {
    let resolveFirst;
    const first = new Promise((resolve) => { resolveFirst = resolve; });
    const fetchMock = vi.fn((url, options) => {
      const hour = JSON.parse(options.body).hour;
      if (hour === 8) {
        return first.then(() => ({ ok: true, json: async () => analysisBody('old') }));
      }
      return Promise.resolve({ ok: true, json: async () => analysisBody('new') });
    });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    const view = render(<StructuredAnalysis userInfo={birth} />);
    view.rerender(<StructuredAnalysis userInfo={{ ...birth, hour: 9 }} />);
    const pick = await screen.findByRole('button', { name: /Mệnh/ });
    await user.click(pick);
    expect(screen.getByText(/Formation-new/)).toBeTruthy();
    resolveFirst();
    await waitFor(() => expect(screen.getByText(/Formation-new/)).toBeTruthy());
    expect(screen.queryByText(/Formation-old/)).toBeNull();
  });

  it('sends the selected view-year branch and does not call it a prediction', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        ...analysisBody(),
        time: {
          capabilities: {
            tieu_han: { status: 'blocked' },
            thien_duc: { status: 'branch_placed', branch: 'Dậu', interpretation: null },
            nguyet_duc: { status: 'branch_placed', branch: 'Tí', interpretation: null }
          },
          interpretation: null
        }
      })
    }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh/ });
    await user.selectOptions(screen.getByLabelText('Chi năm xem'), 'Tí');
    await waitFor(() => {
      const body = JSON.parse(fetchMock.mock.calls.at(-1)[1].body);
      expect(body.viewYearBranch).toBe('Tí');
    });
    expect(await screen.findByText('Thiên Đức: chi Dậu — chưa xác định cung.')).toBeVisible();
    expect(screen.getByText('Nguyệt Đức: chi Tí — chưa xác định cung.')).toBeVisible();
    expect(screen.queryByText(/dự đoán/i)).toBeNull();
    expect(screen.getByText(/Đã đối chiếu theo chi năm xem:/)).toHaveTextContent('Tí');
    expect(screen.getByText(/không phải một năm dương lịch cụ thể/)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Xóa chi năm xem', exact: true }));
    await waitFor(() => expect(JSON.parse(fetchMock.mock.calls.at(-1)[1].body).viewYearBranch).toBe(''));
    expect(screen.getByLabelText('Chi năm xem', { exact: true })).toHaveValue('');
    expect(screen.getByLabelText('Chi năm xem', { exact: true })).toHaveFocus();
    expect(screen.queryByText(/Đã đối chiếu theo chi năm xem:/)).not.toBeInTheDocument();
  });

  it('clears a viewing branch when the birth context changes without inventing a viewing year', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => analysisBody() }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    const view = render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ });
    await user.selectOptions(screen.getByLabelText('Chi năm xem', { exact: true }), 'Ngọ');
    await waitFor(() => expect(JSON.parse(fetchMock.mock.calls.at(-1)[1].body).viewYearBranch).toBe('Ngọ'));
    view.rerender(<StructuredAnalysis userInfo={{ ...birth, hour: 10 }} />);
    expect(screen.getByLabelText('Chi năm xem', { exact: true })).toHaveValue('');
    await waitFor(() => expect(JSON.parse(fetchMock.mock.calls.at(-1)[1].body)).toMatchObject({ hour: 10, viewYearBranch: '' }));
    expect(JSON.parse(fetchMock.mock.calls.at(-1)[1].body)).not.toHaveProperty('viewYear');
  });

  it('retries the committed input and selected branch, then focuses the evidence heading', async () => {
    const fetch = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => analysisBody() })
      .mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Lỗi phân tích lá số' }) })
      .mockResolvedValueOnce({ ok: true, json: async () => analysisBody('recovered') });
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ });
    await user.selectOptions(screen.getByLabelText('Chi năm xem'), 'Tí');
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa tải được thông tin. Vui lòng thử lại.');
    expect(screen.getByLabelText('Chi năm xem')).toHaveValue('Tí');
    await user.click(screen.getByRole('button', { name: 'Tải lại cấu trúc cung' }));
    const pick = await screen.findByRole('button', { name: /Mệnh:/ });
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ ...birth, viewYearBranch: 'Tí' });
    expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({ ...birth, viewYearBranch: 'Tí' });
    expect(screen.getByRole('heading', { name: 'Cấu trúc theo từng cung' })).toHaveFocus();
    await user.click(pick);
    await user.click(screen.getByText('Chi tiết kỹ thuật và nguồn đối chiếu', { selector: 'summary' }));
    expect(screen.getByText(/Formation-recovered/)).toBeVisible();
  });

  it('restores retry focus after a repeated network failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    const retry = await screen.findByRole('button', { name: 'Tải lại cấu trúc cung' });
    expect(screen.getByRole('alert')).toHaveTextContent('Không kết nối được máy chủ để tải cấu trúc cung. Vui lòng thử lại.');
    expect(document.body.textContent).not.toContain('offline');
    await user.click(retry);
    expect(await screen.findByRole('button', { name: 'Tải lại cấu trúc cung' })).toHaveFocus();
  });

  it('suppresses an old response with the same birth key after a newer attempt succeeds', async () => {
    let finish;
    const fetch = vi.fn().mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }))
      .mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Tạm thời chưa sẵn sàng' }) })
      .mockResolvedValueOnce({ ok: true, json: async () => analysisBody('new') });
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    const view = render(<StructuredAnalysis userInfo={birth} />);
    view.rerender(<StructuredAnalysis userInfo={{ ...birth }} />);
    await user.click(await screen.findByRole('button', { name: 'Tải lại cấu trúc cung' }));
    await user.click(await screen.findByRole('button', { name: /Mệnh:/ }));
    await user.click(screen.getByText('Chi tiết kỹ thuật và nguồn đối chiếu', { selector: 'summary' }));
    expect(screen.getByText(/Formation-new/)).toBeVisible();
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    await act(async () => finish({ ok: true, json: async () => analysisBody('old') }));
    expect(screen.queryByText(/Formation-old/)).not.toBeInTheDocument();
    expect(screen.getByText(/Formation-new/)).toBeVisible();
  });

  it.each([
    ['object statements', body => { body.statements = {}; }],
    ['null statement', body => { body.statements = [null]; }],
    ['object stars', body => { body.statements[0].stars = {}; }],
    ['object star name', body => { body.statements[0].stars[0].displayName = {}; }],
    ['object relations', body => { body.statements[0].relations.xungChieu = {}; }],
    ['object rules', body => { body.statements[0].ruleEvidence = [null]; }],
    ['object claim reasons', body => { body.statements[0].claimApplicability = [{ claimId: 'private', reasons: {} }]; }],
    ['object claim layer', body => { body.statements[0].claimApplicability = [{ claimId: 'private', layers: { sourceReview: {} } }]; }],
    ['object source', body => { body.statements[0].sourceReferences = [{ sourceId: {} }]; }],
    ['object contradiction', body => { body.statements[0].contradictoryEvidence = [null]; }],
    ['object time', body => { body.time.capabilities.thien_duc = { status: 'branch_placed', branch: {} }; }],
    ['oversized status', body => { body.statements[0].availabilityStatus = 'x'.repeat(1001); }]
  ])('rejects malformed successful %s with a recoverable bounded error', async (_name, mutate) => {
    const body = analysisBody(); mutate(body);
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => body })));
    render(<StructuredAnalysis userInfo={birth} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu cấu trúc cung nhận được không hợp lệ. Vui lòng thử lại.');
    expect(screen.getByRole('button', { name: 'Tải lại cấu trúc cung' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /Mệnh:/ })).not.toBeInTheDocument();
  });

  it.each([{}, 'x'.repeat(501)])('uses a constant message for nontext or oversized server errors', async error => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({ error }) })));
    render(<StructuredAnalysis userInfo={birth} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa tải được thông tin. Vui lòng thử lại.');
  });

  it('handles unreadable JSON and rejects unexpected public prose', async () => {
    const body = analysisBody();
    body.statements[0].prose = 'FORGED PUBLIC PROSE';
    body.statements[0].functionId = 'constructor';
    body.statements[0].availabilityStatus = 'constructor';
    const fetch = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => { throw new SyntaxError('private'); } })
      .mockResolvedValueOnce({ ok: true, json: async () => body });
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu cấu trúc cung nhận được không đọc được. Vui lòng thử lại.');
    expect(document.body.textContent).not.toContain('private');
    await user.click(screen.getByRole('button', { name: 'Tải lại cấu trúc cung' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu cấu trúc cung nhận được không hợp lệ');
    expect(screen.queryByRole('button', { name: /constructor:/ })).not.toBeInTheDocument();
    expect(screen.queryByText('FORGED PUBLIC PROSE')).not.toBeInTheDocument();
  });

  it('aborts a pending analysis on unmount and ignores its late rejection', async () => {
    let fail;
    const fetch = vi.fn(() => new Promise((_resolve, reject) => { fail = reject; }));
    vi.stubGlobal('fetch', fetch);
    const view = render(<StructuredAnalysis userInfo={birth} />);
    view.unmount();
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    await act(async () => fail(new Error('late private error')));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows source-scoped annual branches and palaces, then clears the selected year', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_url, request) => {
      const body = analysisBody();
      const selected = JSON.parse(request.body).viewYearBranch;
      body.time.capabilities.thien_duc = selected ? {
        status: 'branch_placed', branch: 'Dậu', palaceMapping: 'mapped', palaceId: '10', functionId: 'tai_bach'
      } : { status: 'not_applied', reason: 'missing_view_year_branch' };
      body.time.capabilities.nguyet_duc = selected ? {
        status: 'branch_placed', branch: 'Tí', palaceMapping: 'mapped', palaceId: '1', functionId: 'phuc_duc'
      } : { status: 'not_applied', reason: 'missing_view_year_branch' };
      return { ok: true, json: async () => body };
    }));
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    expect(await screen.findByText(/Chọn chi năm xem để xem vị trí/)).toBeVisible();
    expect(screen.getByText(/chưa áp dụng vì chưa có công thức/)).not.toHaveTextContent('Thiên Đức');
    await user.selectOptions(screen.getByLabelText('Chi năm xem'), 'Tí');
    expect(await screen.findByText('Thiên Đức: chi Dậu — cung Tài bạch.')).toBeVisible();
    expect(screen.getByText('Nguyệt Đức: chi Tí — cung Phúc đức.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Tử Vi Đẩu Số Toàn Thư, quyển 2' })).toHaveAttribute('href', expect.stringContaining('wikisource.org'));
    expect(screen.getByText(/chưa có lời luận vận hạn được duyệt/)).toBeVisible();
    await user.selectOptions(screen.getByLabelText('Chi năm xem'), '');
    expect(await screen.findByText(/Chọn chi năm xem để xem vị trí/)).toBeVisible();
    expect(screen.queryByText('Thiên Đức: chi Dậu — cung Tài bạch.')).not.toBeInTheDocument();
  });

  it('keeps an older branch-only response readable without inventing a palace', async () => {
    const body = analysisBody();
    body.time.capabilities.thien_duc = { status: 'branch_placed', branch: 'Dậu' };
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => body })));
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await user.selectOptions(await screen.findByLabelText('Chi năm xem'), 'Tí');
    expect(await screen.findByText('Thiên Đức: chi Dậu — chưa xác định cung.')).toBeVisible();
  });

  it.each([
    { palaceMapping: 'forged' },
    { palaceId: {} },
    { palaceId: 10 },
    { palaceId: '0' },
    { palaceId: '1' },
    { functionId: 'constructor' },
    { functionId: {} },
    { functionId: [] },
    { functionId: ['tai_bach'] },
    { status: 'not_applied' }
  ])('rejects inconsistent annual mapping %j', async patch => {
    const body = analysisBody();
    body.time.capabilities.thien_duc = {
      status: 'branch_placed', branch: 'Dậu', palaceMapping: 'mapped', palaceId: '10', functionId: 'tai_bach', ...patch
    };
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => body })));
    render(<StructuredAnalysis userInfo={birth} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu cấu trúc cung nhận được không hợp lệ');
  });

  it('ignores the late placement for a previously selected year', async () => {
    let finishOldYear;
    const fetch = vi.fn(async (_url, request) => {
      const branch = JSON.parse(request.body).viewYearBranch;
      if (branch === 'Tí') return new Promise(resolve => { finishOldYear = resolve; });
      const body = analysisBody();
      body.time.capabilities.nguyet_duc = { status: 'branch_placed', branch };
      return { ok: true, json: async () => body };
    });
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await user.selectOptions(await screen.findByLabelText('Chi năm xem'), 'Tí');
    await user.selectOptions(screen.getByLabelText('Chi năm xem'), 'Ngọ');
    expect(await screen.findByText('Nguyệt Đức: chi Ngọ — chưa xác định cung.')).toBeVisible();
    const stale = analysisBody();
    stale.time.capabilities.nguyet_duc = { status: 'branch_placed', branch: 'Tí' };
    await act(async () => finishOldYear({ ok: true, json: async () => stale }));
    expect(screen.getByText('Nguyệt Đức: chi Ngọ — chưa xác định cung.')).toBeVisible();
    expect(screen.queryByText('Nguyệt Đức: chi Tí — chưa xác định cung.')).not.toBeInTheDocument();
  });
});

const minorProfile = 'iztro-pinned-age1-sex-triad';
const minorPin = '2f00e2ab0c80b1632e55bc362f2ae26e121245cb';
function minorBody(request, patch = {}) {
  const body = analysisBody();
  const option = request.minorPeriod;
  body.statements[0].palaceId = '5';
  body.time.capabilities.tieu_han_modern = {
    id: 'tieu_han_modern', publicFortune: false, interpretation: null, interpretationStatus: 'blocked',
    profile: option?.profile ?? null, nominalAge: option?.nominalAge ?? null,
    sourceId: 'iztro-modern-software', sourcePin: minorPin,
    ageInput: 'caller_supplied', ageDerivation: 'not_applied',
    calendarCompatibility: 'branch_sex_age_projection_not_full_iztro_astrolabe',
    ...(option ? {
      status: 'branch_placed', branch: 'Thìn', branchPlacement: 'supported',
      palaceMapping: 'mapped', palaceId: '5', functionId: 'menh', functionLabel: 'MỆNH'
    } : {
      status: 'not_applied', reason: 'missing_explicit_profile_and_nominal_age', branch: null,
      branchPlacement: 'not_applied', palaceMapping: 'not_applied', palaceId: null, functionId: null, functionLabel: null
    }), ...patch
  };
  return body;
}
function stubMinorFetch(transform = body => body) {
  const fetch = vi.fn(async (_url, init) => {
    const request = JSON.parse(init.body);
    return { ok: true, json: async () => transform(minorBody(request), request) };
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}
async function applyMinorAge(user, age = '1') {
  await user.selectOptions(screen.getByLabelText('Hồ sơ Tiểu hạn'), minorProfile);
  const input = screen.getByLabelText('Tuổi mụ nhập trực tiếp');
  await user.clear(input);
  if (age) await user.type(input, age);
  await user.click(screen.getByRole('button', { name: 'Áp dụng tuổi mụ' }));
}

describe('explicit modern minor placement', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(['1', '120'])('only submits an explicitly applied numeric age %s, then clears the profile', async age => {
    const fetch = stubMinorFetch();
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ });
    expect(screen.getByLabelText('Hồ sơ Tiểu hạn')).toHaveValue('');
    expect(screen.getByLabelText('Tuổi mụ nhập trực tiếp')).toHaveValue(null);
    expect(JSON.parse(fetch.mock.calls[0][1].body)).not.toHaveProperty('minorPeriod');
    await user.selectOptions(screen.getByLabelText('Hồ sơ Tiểu hạn'), minorProfile);
    await user.type(screen.getByLabelText('Tuổi mụ nhập trực tiếp'), age);
    expect(fetch).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Áp dụng tuổi mụ' }));
    expect(await screen.findByText(`Tuổi mụ ${age}: chi Thìn — cung Mệnh.`)).toBeVisible();
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body).minorPeriod).toEqual({ profile: minorProfile, nominalAge: Number(age) });
    expect(screen.getByRole('link', { name: /iztro — mã nguồn Tiểu hạn/ })).toHaveAttribute('href', expect.stringContaining(minorPin));
    await user.selectOptions(screen.getByLabelText('Hồ sơ Tiểu hạn'), '');
    await waitFor(() => expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).not.toHaveProperty('minorPeriod'));
    expect(screen.queryByText(`Tuổi mụ ${age}: chi Thìn — cung Mệnh.`)).not.toBeInTheDocument();
    expect(screen.getByLabelText('Tuổi mụ nhập trực tiếp')).toHaveValue(null);
  });

  it.each(['', '0', '-1', '121', '1.5'])('rejects draft age %j without losing the existing analysis or sending it', async age => {
    const fetch = stubMinorFetch();
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMinorAge(user, age);
    expect(await screen.findByRole('alert')).toHaveTextContent('số nguyên từ 1 đến 120');
    expect(screen.getByRole('button', { name: /Mệnh:/ })).toBeVisible();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('Tuổi mụ nhập trực tiếp')).toHaveAttribute('aria-invalid', 'true');
  });

  it.each([
    { profile: 'another' }, { nominalAge: 2 }, { sourceId: 'forged' }, { sourcePin: 'changed' },
    { ageDerivation: 'automatic' }, { ageInput: 'calculated' }, { calendarCompatibility: 'full_iztro' },
    { publicFortune: true }, { interpretation: 'FORGED PUBLIC PROSE' }, { interpretationStatus: 'approved' },
    { palaceMapping: 'invalid_chart', palaceId: null, functionId: null, functionLabel: null },
    { functionId: 'tai_bach', functionLabel: 'TÀI BẠCH' }, { functionLabel: 'FAKE' },
    { branch: 'Dậu' }, { branchPlacement: 'unknown' }
  ])('withholds forged or unmapped capability %j', async patch => {
    stubMinorFetch((body, request) => {
      if (request.minorPeriod) Object.assign(body.time.capabilities.tieu_han_modern, patch);
      return body;
    });
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMinorAge(user);
    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu cấu trúc cung nhận được không hợp lệ');
    expect(screen.queryByText('Tuổi mụ 1: chi Thìn — cung Mệnh.')).not.toBeInTheDocument();
    expect(screen.queryByText('FORGED PUBLIC PROSE')).not.toBeInTheDocument();
  });

  it('rejects unexpected placement while omitted and missing capability while enabled', async () => {
    stubMinorFetch((body, request) => {
      if (!request.minorPeriod) return minorBody({ minorPeriod: { profile: minorProfile, nominalAge: 1 } });
      delete body.time.capabilities.tieu_han_modern;
      return body;
    });
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu cấu trúc cung nhận được không hợp lệ');
    await applyMinorAge(user);
    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu cấu trúc cung nhận được không hợp lệ');
  });

  it('preserves the chart when accepted-profile evidence is unavailable', async () => {
    stubMinorFetch((body, request) => {
      if (request.minorPeriod) Object.assign(body.time.capabilities.tieu_han_modern, {
        status: 'blocked', reason: 'modern_profile_not_approved', branch: null,
        branchPlacement: 'not_applied', palaceMapping: 'not_applied', palaceId: null, functionId: null, functionLabel: null
      });
      return body;
    });
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await applyMinorAge(user);
    expect(await screen.findByText(/Chưa thể đối chiếu vị trí theo hồ sơ này/)).toBeVisible();
    expect(screen.getByRole('button', { name: /Mệnh:/ })).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('hides an unapplied edit and immediately clears supplied age on birth changes', async () => {
    const fetch = stubMinorFetch();
    const user = userEvent.setup();
    const view = render(<StructuredAnalysis userInfo={birth} />);
    await applyMinorAge(user);
    expect(await screen.findByText('Tuổi mụ 1: chi Thìn — cung Mệnh.')).toBeVisible();
    await user.clear(screen.getByLabelText('Tuổi mụ nhập trực tiếp'));
    await user.type(screen.getByLabelText('Tuổi mụ nhập trực tiếp'), '2');
    expect(screen.queryByText('Tuổi mụ 1: chi Thìn — cung Mệnh.')).not.toBeInTheDocument();
    expect(screen.getByText(/Chưa áp dụng thay đổi/)).toBeVisible();
    expect(fetch).toHaveBeenCalledTimes(2);
    view.rerender(<StructuredAnalysis userInfo={{ ...birth, gender: -1 }} />);
    expect(screen.getByLabelText('Hồ sơ Tiểu hạn')).toHaveValue('');
    expect(screen.getByLabelText('Tuổi mụ nhập trực tiếp')).toHaveValue(null);
    await waitFor(() => expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).not.toHaveProperty('minorPeriod'));
    view.rerender(<StructuredAnalysis userInfo={birth} />);
    expect(screen.getByLabelText('Hồ sơ Tiểu hạn')).toHaveValue('');
    expect(screen.getByLabelText('Tuổi mụ nhập trực tiếp')).toHaveValue(null);
    await screen.findByRole('button', { name: /Mệnh:/ });
  });

  it('ignores delayed age responses after newer age, annual change and clear', async () => {
    let finishOld;
    const fetch = vi.fn(async (_url, init) => {
      const request = JSON.parse(init.body);
      if (request.minorPeriod?.nominalAge === 1) return new Promise(resolve => { finishOld = resolve; });
      return { ok: true, json: async () => minorBody(request) };
    });
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await applyMinorAge(user);
    await applyMinorAge(user, '2');
    expect(await screen.findByText('Tuổi mụ 2: chi Thìn — cung Mệnh.')).toBeVisible();
    await user.selectOptions(screen.getByLabelText('Chi năm xem'), 'Ngọ');
    expect(await screen.findByText('Tuổi mụ 2: chi Thìn — cung Mệnh.')).toBeVisible();
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).toMatchObject({ viewYearBranch: 'Ngọ', minorPeriod: { nominalAge: 2 } });
    await act(async () => finishOld({ ok: true, json: async () => minorBody({ minorPeriod: { profile: minorProfile, nominalAge: 1 } }) }));
    expect(screen.queryByText('Tuổi mụ 1: chi Thìn — cung Mệnh.')).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Hồ sơ Tiểu hạn'), '');
    expect(screen.queryByText('Tuổi mụ 2: chi Thìn — cung Mệnh.')).not.toBeInTheDocument();
    expect(fetch.mock.calls[1][1].signal.aborted).toBe(true);
  });

  it('retries committed input, ignores an invalid draft, then aborts on unmount', async () => {
    let rejectLate;
    const fetch = stubMinorFetch();
    const user = userEvent.setup();
    const view = render(<StructuredAnalysis userInfo={birth} />);
    await applyMinorAge(user);
    await screen.findByText('Tuổi mụ 1: chi Thìn — cung Mệnh.');
    fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Tạm lỗi' }) });
    await user.selectOptions(screen.getByLabelText('Chi năm xem'), 'Tí');
    await screen.findByRole('alert');
    await user.clear(screen.getByLabelText('Tuổi mụ nhập trực tiếp'));
    await user.type(screen.getByLabelText('Tuổi mụ nhập trực tiếp'), '121');
    fetch.mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectLate = reject; }));
    await user.click(screen.getByRole('button', { name: 'Tải lại cấu trúc cung' }));
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).toMatchObject({ viewYearBranch: 'Tí', minorPeriod: { profile: minorProfile, nominalAge: 1 } });
    view.unmount();
    expect(fetch.mock.calls.at(-1)[1].signal.aborted).toBe(true);
    await act(async () => rejectLate(new Error('private late error')));
  });
});

const majorProfile = 'iztro-pinned-menh-cuc-decadal';
const stemProfile = 'iztro-pinned-menh-cuc-decadal-stem';
function majorBody(request, patch = {}) {
  const body = minorBody(request);
  const option = request.majorPeriod;
  const age = option?.nominalAge;
  body.time.capabilities.dai_han_modern = {
    id: 'dai_han_modern', profile: option?.profile ?? null, nominalAge: age ?? null,
    sourceId: 'iztro-modern-software', sourcePin: minorPin,
    calendarCompatibility: 'server_natal_menh_cuc_branch_sex_age_projection_not_full_iztro_astrolabe',
    ageInput: 'caller_supplied', ageDerivation: 'not_applied', publicFortune: false,
    interpretation: null, interpretationStatus: 'blocked',
    branch: null, branchPlacement: 'not_applied', palaceMapping: 'not_applied',
    palaceId: null, functionId: null, functionLabel: null,
    decadeIndex: null, decadeStartAge: null, decadeEndAge: null,
    status: 'not_applied', reason: option ? 'before_first_period' : 'missing_explicit_profile_and_nominal_age',
    ...(option && age >= 6 ? { status: 'branch_placed', reason: null, branch: 'Thìn', branchPlacement: 'supported',
      palaceMapping: 'mapped', palaceId: '5', functionId: 'menh', functionLabel: 'MỆNH',
      decadeIndex: age === 125 ? 11 : age >= 16 ? 1 : 0,
      decadeStartAge: age === 125 ? 116 : age >= 16 ? 16 : 6,
      decadeEndAge: age === 125 ? 125 : age >= 16 ? 25 : 15 } : {}), ...patch
  };
  if (option?.profile === stemProfile) Object.assign(body.time.capabilities.dai_han_modern, {
    calendarCompatibility: 'server_natal_menh_cuc_stem_branch_sex_age_projection_not_full_iztro_astrolabe',
    heavenlyStem: age >= 6 ? 'Bính' : null, stemPlacement: age >= 6 ? 'supported' : 'not_applied'
  }, patch);
  return body;
}
function stubMajorFetch(transform = body => body) {
  const fetch = vi.fn(async (_url, init) => {
    const request = JSON.parse(init.body);
    return { ok: true, json: async () => transform(majorBody(request), request) };
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}
async function applyMajorAge(user, age = '6', profile = majorProfile) {
  await user.selectOptions(screen.getByLabelText('Hồ sơ Đại hạn'), profile);
  const input = screen.getByLabelText('Tuổi mụ cho Đại hạn');
  await user.clear(input);
  if (age) await user.type(input, age);
  await user.click(screen.getByRole('button', { name: 'Áp dụng tuổi mụ Đại hạn' }));
}

describe('explicit modern major placement', () => {
  afterEach(() => vi.unstubAllGlobals());
  it.each(['6', '125'])('submits explicit age %s and clears the profile', async age => {
    const fetch = stubMajorFetch(); const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ });
    expect(JSON.parse(fetch.mock.calls[0][1].body)).not.toHaveProperty('majorPeriod');
    await applyMajorAge(user, age);
    expect(await screen.findByText(new RegExp(`Đại hạn tuổi mụ ${age}: chi Thìn`))).toBeVisible();
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body).majorPeriod).toEqual({ profile: majorProfile, nominalAge: Number(age) });
    await user.selectOptions(screen.getByLabelText('Hồ sơ Đại hạn'), '');
    await screen.findByText('Chọn hồ sơ và nhập tuổi mụ để đối chiếu vị trí Đại hạn.');
    expect(screen.getByLabelText('Tuổi mụ cho Đại hạn')).toHaveValue(null);
    expect(screen.queryByText(new RegExp(`Đại hạn tuổi mụ ${age}:`))).not.toBeInTheDocument();
    await waitFor(() => expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).not.toHaveProperty('majorPeriod'));
  });
  it.each(['', '0', '-1', '126', '1.5'])('rejects invalid draft %j without sending it', async age => {
    const fetch = stubMajorFetch(); const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user); await screen.findByText(/Đại hạn tuổi mụ 6:/);
    const count = fetch.mock.calls.length;
    const input = screen.getByLabelText('Tuổi mụ cho Đại hạn'); await user.clear(input); if (age) await user.type(input, age);
    expect(screen.queryByText(/Đại hạn tuổi mụ 6:/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Áp dụng tuổi mụ Đại hạn' }));
    expect(screen.getByRole('alert')).toHaveTextContent('số nguyên từ 1 đến 125');
    expect(fetch).toHaveBeenCalledTimes(count);
  });
  it('shows before-first and after-last nonplacements distinctly', async () => {
    stubMajorFetch((body, request) => {
      if (request.majorPeriod?.nominalAge === 125) body.time.capabilities.dai_han_modern = {
        ...majorBody({ majorPeriod: { profile: majorProfile, nominalAge: 1 } }).time.capabilities.dai_han_modern,
        nominalAge: 125, reason: 'after_last_period' };
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ }); await applyMajorAge(user, '1');
    expect(await screen.findByText(/Tuổi mụ 1 chưa đến khoảng Đại hạn đầu tiên/)).toBeVisible();
    await applyMajorAge(user, '125');
    expect(await screen.findByText(/Tuổi mụ 125 vượt khoảng Đại hạn cuối cùng/)).toBeVisible();
    expect(screen.queryByText(/Đại hạn tuổi mụ 125: chi/)).not.toBeInTheDocument();
  });
  it.each([
    { profile: 'classical' }, { nominalAge: 7 }, { sourceId: 'forged' }, { sourcePin: 'changed' },
    { calendarCompatibility: 'whole_iztro' }, { ageDerivation: 'calendar' }, { ageInput: 'inferred' },
    { publicFortune: true }, { interpretation: 'prediction' }, { interpretationStatus: 'released' },
    { reason: 'invented' }, { palaceId: '6' }, { functionId: 'tai_bach' }, { functionLabel: 'UNKNOWN' },
    { decadeIndex: 12 }, { decadeIndex: -1 }, { decadeStartAge: 7 }, { decadeEndAge: 16 },
    { decadeIndex: 0.5 }, { decadeStartAge: null }, { decadeEndAge: '15' },
    { status: 'not_applied', reason: 'before_first_period' }, { status: 'not_applied', reason: 'after_last_period' }
  ])('rejects forged response %j', async patch => {
    stubMajorFetch((body, request) => { if (request.majorPeriod) Object.assign(body.time.capabilities.dai_han_modern, patch); return body; });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ }); await applyMajorAge(user);
    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu cấu trúc cung nhận được không hợp lệ');
    expect(screen.queryByText(/Đại hạn tuổi mụ 6: chi/)).not.toBeInTheDocument();
  });
  it.each([['modern_profile_not_approved', 'not_applied'], ['invalid_chart', 'invalid_chart']])('accepts blocked reason %s with empty placement', async (reason, palaceMapping) => {
    stubMajorFetch((body, request) => {
      if (request.majorPeriod) body.time.capabilities.dai_han_modern = {
        ...majorBody({ majorPeriod: { profile: majorProfile, nominalAge: 1 } }).time.capabilities.dai_han_modern,
        nominalAge: 6, status: 'blocked', reason, palaceMapping };
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ }); await applyMajorAge(user);
    await screen.findByRole('button', { name: /Mệnh:/ });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText(/Đại hạn tuổi mụ 6: chi/)).not.toBeInTheDocument();
  });
  it('rejects a missing capability on an explicit request', async () => {
    stubMajorFetch((body, request) => { if (request.majorPeriod) delete body.time.capabilities.dai_han_modern; return body; });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ }); await applyMajorAge(user);
    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu cấu trúc cung nhận được không hợp lệ');
  });
  it('keeps both periods and year independent and rejects an old major response', async () => {
    let finishOld;
    const fetch = vi.fn(async (_url, init) => { const request = JSON.parse(init.body);
      if (request.majorPeriod?.nominalAge === 6) return new Promise(resolve => { finishOld = resolve; });
      return { ok: true, json: async () => majorBody(request) }; });
    vi.stubGlobal('fetch', fetch); const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ }); await applyMinorAge(user, '2');
    await screen.findByText('Tuổi mụ 2: chi Thìn — cung Mệnh.');
    await applyMajorAge(user, '6'); await applyMajorAge(user, '16'); await screen.findByText(/Đại hạn tuổi mụ 16:/);
    await user.selectOptions(screen.getByLabelText('Chi năm xem'), 'Ngọ'); await screen.findByText(/Đại hạn tuổi mụ 16:/);
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).toMatchObject({ viewYearBranch: 'Ngọ', minorPeriod: { nominalAge: 2 }, majorPeriod: { nominalAge: 16 } });
    await act(async () => finishOld({ ok: true, json: async () => majorBody({ majorPeriod: { profile: majorProfile, nominalAge: 6 } }) }));
    expect(screen.getByText(/Đại hạn tuổi mụ 16:/)).toBeVisible(); expect(screen.queryByText(/Đại hạn tuổi mụ 6:/)).not.toBeInTheDocument();
  });
  it('clears both period options on birth change and navigation back', async () => {
    const fetch = stubMajorFetch(); const user = userEvent.setup();
    const { rerender } = render(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMinorAge(user); await screen.findByText('Tuổi mụ 1: chi Thìn — cung Mệnh.');
    await applyMajorAge(user); await screen.findByText(/Đại hạn tuổi mụ 6:/);
    rerender(<StructuredAnalysis userInfo={{ ...birth, gender: -1 }} />); await screen.findByRole('button', { name: /Mệnh:/ });
    rerender(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    for (const label of ['Hồ sơ Đại hạn', 'Hồ sơ Tiểu hạn']) expect(screen.getByLabelText(label)).toHaveValue('');
    for (const label of ['Tuổi mụ cho Đại hạn', 'Tuổi mụ nhập trực tiếp']) expect(screen.getByLabelText(label)).toHaveValue(null);
    const request = JSON.parse(fetch.mock.calls.at(-1)[1].body); expect(request).not.toHaveProperty('minorPeriod'); expect(request).not.toHaveProperty('majorPeriod');
  });
  it('retries the committed major option and restores heading focus', async () => {
    let failed = false;
    const fetch = stubMajorFetch((body, request) => { if (request.majorPeriod && !failed) { failed = true; body.time.capabilities.dai_han_modern.sourcePin = 'forged'; } return body; });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user); await screen.findByRole('alert'); await user.click(screen.getByRole('button', { name: 'Tải lại cấu trúc cung' }));
    await screen.findByText(/Đại hạn tuổi mụ 6:/); expect(JSON.parse(fetch.mock.calls.at(-1)[1].body).majorPeriod).toEqual({ profile: majorProfile, nominalAge: 6 });
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Cấu trúc theo từng cung' })).toHaveFocus());
  });
});

describe('explicit modern major stem projection', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('commits same-age profile changes, hides drafts and preserves old display', async () => {
    const fetch = stubMajorFetch(); const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user); await screen.findByText(/Đại hạn tuổi mụ 6: chi Thìn/);
    const count = fetch.mock.calls.length;
    await user.selectOptions(screen.getByLabelText('Hồ sơ Đại hạn'), stemProfile);
    expect(screen.getByText(/Chưa áp dụng thay đổi Đại hạn/)).toBeVisible();
    expect(screen.queryByText(/Đại hạn tuổi mụ 6:/)).not.toBeInTheDocument(); expect(fetch).toHaveBeenCalledTimes(count);
    await user.selectOptions(screen.getByLabelText('Hồ sơ Đại hạn'), majorProfile);
    expect(screen.getByText(/Đại hạn tuổi mụ 6: chi Thìn/)).toBeVisible();
    await applyMajorAge(user, '6', stemProfile);
    expect(await screen.findByText(/Đại hạn tuổi mụ 6: can Bính, chi Thìn/)).toBeVisible();
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body).majorPeriod).toEqual({ profile: stemProfile, nominalAge: 6 });
    await applyMajorAge(user); expect(await screen.findByText(/Đại hạn tuổi mụ 6: chi Thìn/)).toBeVisible();
    expect(screen.queryByText(/can Bính, chi/)).not.toBeInTheDocument();
    await applyMajorAge(user, '6', stemProfile); await screen.findByText(/can Bính, chi/);
    await user.selectOptions(screen.getByLabelText('Hồ sơ Đại hạn'), '');
    await screen.findByText('Chọn hồ sơ và nhập tuổi mụ để đối chiếu vị trí Đại hạn.');
    await waitFor(() => expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).not.toHaveProperty('majorPeriod'));
    expect(screen.getByLabelText('Tuổi mụ cho Đại hạn')).toHaveValue(null);
  });
  it.each([
    { heavenlyStem: undefined }, { heavenlyStem: null }, { heavenlyStem: 'Kỉ' }, { heavenlyStem: 2 },
    { heavenlyStem: 'Unknown' }, { stemPlacement: undefined }, { stemPlacement: 'not_applied' },
    { profile: majorProfile }, { calendarCompatibility: 'server_natal_menh_cuc_branch_sex_age_projection_not_full_iztro_astrolabe' },
    { sourcePin: 'forged' }, { palaceId: '9' }, { decadeStartAge: 7 }
  ])('rejects malformed or wrong-profile stem evidence %j', async patch => {
    stubMajorFetch((body, request) => { if (request.majorPeriod) Object.assign(body.time.capabilities.dai_han_modern, patch); return body; });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '6', stemProfile);
    expect(await screen.findByRole('alert')).toHaveTextContent('Dữ liệu cấu trúc cung nhận được không hợp lệ');
    expect(screen.queryByText(/Đại hạn tuổi mụ 6:/)).not.toBeInTheDocument();
  });
  it.each(['modern_profile_not_approved', 'modern_stem_profile_not_approved', 'invalid_chart', 'before_first_period', 'after_last_period'])('accepts closed new state %s only without a stem', async reason => {
    stubMajorFetch((body, request) => {
      if (request.majorPeriod) body.time.capabilities.dai_han_modern = {
        ...majorBody({ majorPeriod: { profile: stemProfile, nominalAge: 1 } }).time.capabilities.dai_han_modern,
        nominalAge: request.majorPeriod.nominalAge, reason,
        status: reason.includes('period') ? 'not_applied' : 'blocked',
        palaceMapping: reason === 'invalid_chart' ? 'invalid_chart' : 'not_applied' };
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, reason === 'after_last_period' ? '125' : '1', stemProfile);
    await screen.findByRole('button', { name: /Mệnh:/ }); expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText(/can Bính, chi/)).not.toBeInTheDocument();
  });
  it.each([{ heavenlyStem: 'Bính', stemPlacement: 'supported' }, { heavenlyStem: 'Bính', stemPlacement: 'not_applied' }, { heavenlyStem: null, stemPlacement: 'supported' }, { heavenlyStem: undefined, stemPlacement: 'not_applied' }])('rejects leaking/missing closed stem fields %j', async patch => {
    stubMajorFetch((body, request) => { if (request.majorPeriod) Object.assign(body.time.capabilities.dai_han_modern, patch); return body; });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '1', stemProfile); await screen.findByRole('alert');
    expect(screen.queryByText(/Đại hạn tuổi mụ 1:/)).not.toBeInTheDocument();
  });
  it('rejects unexpected stem fields on the old profile', async () => {
    stubMajorFetch((body, request) => { if (request.majorPeriod) body.time.capabilities.dai_han_modern.heavenlyStem = 'Bính'; return body; });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user); await screen.findByRole('alert');
  });
  it('discards a late same-age old-profile response and keeps minor/year options', async () => {
    let finishOld;
    const fetch = vi.fn(async (_url, init) => { const request = JSON.parse(init.body);
      if (request.majorPeriod?.profile === majorProfile) return new Promise(resolve => { finishOld = resolve; });
      return { ok: true, json: async () => majorBody(request) }; });
    vi.stubGlobal('fetch', fetch); const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ }); await applyMinorAge(user, '2'); await screen.findByText('Tuổi mụ 2: chi Thìn — cung Mệnh.');
    await applyMajorAge(user); await applyMajorAge(user, '6', stemProfile); await screen.findByText(/can Bính, chi Thìn/);
    await user.selectOptions(screen.getByLabelText('Chi năm xem'), 'Ngọ'); await screen.findByText(/can Bính, chi Thìn/);
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).toMatchObject({ viewYearBranch: 'Ngọ', minorPeriod: { nominalAge: 2 }, majorPeriod: { profile: stemProfile, nominalAge: 6 } });
    await act(async () => finishOld({ ok: true, json: async () => majorBody({ majorPeriod: { profile: majorProfile, nominalAge: 6 } }) }));
    expect(screen.getByText(/can Bính, chi Thìn/)).toBeVisible(); expect(screen.queryByText(/Đại hạn tuổi mụ 6: chi/)).not.toBeInTheDocument();
  });
  it('clears the stem profile on birth A to B to A and retries the exact committed profile', async () => {
    let failed = false;
    const fetch = stubMajorFetch((body, request) => { if (request.majorPeriod && !failed) { failed = true; body.time.capabilities.dai_han_modern.stemPlacement = 'forged'; } return body; });
    const user = userEvent.setup(); const { rerender } = render(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '6', stemProfile); await screen.findByRole('alert'); await user.click(screen.getByRole('button', { name: 'Tải lại cấu trúc cung' }));
    await screen.findByText(/can Bính, chi Thìn/); expect(JSON.parse(fetch.mock.calls.at(-1)[1].body).majorPeriod).toEqual({ profile: stemProfile, nominalAge: 6 });
    rerender(<StructuredAnalysis userInfo={{ ...birth, gender: -1 }} />); await screen.findByRole('button', { name: /Mệnh:/ });
    rerender(<StructuredAnalysis userInfo={birth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    expect(screen.getByLabelText('Hồ sơ Đại hạn')).toHaveValue(''); expect(screen.getByLabelText('Tuổi mụ cho Đại hạn')).toHaveValue(null);
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).not.toHaveProperty('majorPeriod'); expect(screen.queryByText(/can Bính, chi/)).not.toBeInTheDocument();
  });
});

const mutagenProfile = 'iztro-pinned-menh-cuc-decadal-mutagen';
// Source-comparative literals from independent T032-F01 decade 2; not expert golden.
// Component/HTTP envelopes and malformed mutations below are synthetic contracts.
const mutagenBirth = { day: 1, month: 1, year: 1984, hour: 0, gender: 1 };
const sourceAssociationRows = [
  { mutagenId: 'hoa_loc', mutagenLabel: 'Hóa Lộc', sourceStarId: 'thien_luong', sourceStarName: 'Thiên Lương', palaceId: '4', functionId: 'dien_trach', functionLabel: 'ĐIỀN TRẠCH' },
  { mutagenId: 'hoa_quyen', mutagenLabel: 'Hóa Quyền', sourceStarId: 'tu_vi', sourceStarName: 'Tử Vi', palaceId: '7', functionId: 'thien_di', functionLabel: 'THIÊN DI' },
  { mutagenId: 'hoa_khoa', mutagenLabel: 'Hóa Khoa', sourceStarId: 'ta_phu', sourceStarName: 'Tả Phù', palaceId: '3', functionId: 'phuc_duc', functionLabel: 'PHÚC ĐỨC' },
  { mutagenId: 'hoa_ky', mutagenLabel: 'Hóa Kỵ', sourceStarId: 'vu_khuc', sourceStarName: 'Vũ Khúc', palaceId: '3', functionId: 'phuc_duc', functionLabel: 'PHÚC ĐỨC' }
];
function mutagenBody(request) {
  const body = majorBody(request);
  if (request.majorPeriod?.profile !== mutagenProfile) return body;
  const age = request.majorPeriod.nominalAge;
  const cap = body.time.capabilities.dai_han_modern;
  // Empty source states reuse age-1 placement; only the independent age-24 witness is open.
  Object.assign(cap, majorBody({ majorPeriod: { profile: stemProfile, nominalAge: 1 } }).time.capabilities.dai_han_modern, {
    profile: mutagenProfile, nominalAge: age,
    calendarCompatibility: 'server_natal_menh_cuc_stem_branch_sex_age_and_default_mutagen_projection_not_full_iztro_astrolabe',
    mutagenScope: 'natal_physical_palaces', mutagenPlacement: 'not_applied', mutagens: []
  });
  if (age === 24) Object.assign(cap, {
    status: 'branch_placed', reason: null, branch: 'Tuất', branchPlacement: 'supported', palaceMapping: 'mapped',
    palaceId: '11', functionId: 'phu_the', functionLabel: 'PHU THÊ', decadeIndex: 2, decadeStartAge: 24, decadeEndAge: 33,
    heavenlyStem: 'Nhâm', stemPlacement: 'supported', mutagenPlacement: 'supported', mutagens: structuredClone(sourceAssociationRows)
  });
  const base = analysisBody().statements[0];
  body.statements = [
    { ...base, statementId: 'palace:menh', palaceId: '1', stars: [] },
    { ...base, statementId: 'palace:phu_the', palaceId: '11', functionId: 'phu_the', stars: [] },
    { ...base, statementId: 'palace:dien_trach', palaceId: '4', functionId: 'dien_trach', stars: [{ starId: 'thien_luong', displayName: 'Thiên Lương' }] },
    { ...base, statementId: 'palace:thien_di', palaceId: '7', functionId: 'thien_di', stars: [{ starId: 'tu_vi', displayName: 'Tử Vi' }] },
    { ...base, statementId: 'palace:phuc_duc', palaceId: '3', functionId: 'phuc_duc', stars: [{ starId: 'ta_phu', displayName: 'Tả Phù' }, { starId: 'vu_khuc', displayName: 'Vũ Khúc' }] }
  ];
  // Synthetic minor response for request-state composition, not a domain oracle.
  if (request.minorPeriod) Object.assign(body.time.capabilities.tieu_han_modern, { branch: 'Tí', palaceId: '1' });
  return body;
}
function stubMutagenFetch(transform = body => body) {
  const fetch = vi.fn(async (_url, init) => {
    const request = JSON.parse(init.body);
    return { ok: true, json: async () => transform(mutagenBody(request), request) };
  });
  vi.stubGlobal('fetch', fetch); return fetch;
}
const associationList = () => screen.queryByRole('list', { name: 'Liên kết Tứ Hóa Đại hạn với sao gốc' });

describe('explicit modern major source-star associations', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('accepts the brightness display names observed in the real T032-F01 API response (R3501)', async () => {
    // Engineering regression: exact observed display fields, compact synthetic envelope.
    // These labels are presentation metadata, not additional formula conditions.
    const observedNames = { thien_luong: 'Thiên Lương (V)', tu_vi: 'Tử Vi (M)', ta_phu: 'Tả Phù', vu_khuc: 'Vũ Khúc (V)' };
    stubMutagenFetch(body => {
      for (const statement of body.statements) for (const star of statement.stars) {
        if (observedNames[star.starId]) star.displayName = observedNames[star.starId];
      }
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />);
    await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '24', mutagenProfile);
    expect(await screen.findByRole('list', { name: 'Liên kết Tứ Hóa Đại hạn với sao gốc' })).toBeVisible();
    expect(associationList().children).toHaveLength(4);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it.each(['M', 'V', 'Đ', 'B', 'H'])('accepts known presentation suffix %s without changing source rows', async suffix => {
    // Synthetic presentation variants, not independent brightness calculations.
    stubMutagenFetch((body, request) => {
      if (request.majorPeriod) for (const statement of body.statements) for (const star of statement.stars) {
        star.displayName += ` (${suffix})`;
      }
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />);
    await screen.findByRole('button', { name: /Mệnh:/ }); await applyMajorAge(user, '24', mutagenProfile);
    expect(await screen.findByRole('list', { name: 'Liên kết Tứ Hóa Đại hạn với sao gốc' })).toBeVisible();
    expect(associationList().children[0]).toHaveTextContent('sao gốc Thiên Lương —');
  });
  it.each(['Thiên Lương (X)', 'Thiên Lương (v)', 'Thiên Lương (Miếu)', 'Thiên Lương (V) (M)', 'Tử Vi (M)', 'Thiên Lương (V) forged'])('rejects unknown or forged display identity %s', async displayName => {
    stubMutagenFetch((body, request) => {
      if (request.majorPeriod) body.statements.find(statement => statement.functionId === 'dien_trach').stars[0].displayName = displayName;
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />);
    await screen.findByRole('button', { name: /Mệnh:/ }); await applyMajorAge(user, '24', mutagenProfile);
    await screen.findByRole('alert'); expect(associationList()).not.toBeInTheDocument();
  });
  it.each(['same-id', 'different-id'])('rejects suffixed physical duplicate %s across palaces', async identity => {
    stubMutagenFetch((body, request) => {
      if (request.majorPeriod) body.statements[0].stars.push({
        starId: identity === 'same-id' ? 'thien_luong' : 'unknown', displayName: 'Thiên Lương (V)'
      });
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />);
    await screen.findByRole('button', { name: /Mệnh:/ }); await applyMajorAge(user, '24', mutagenProfile);
    await screen.findByRole('alert'); expect(associationList()).not.toBeInTheDocument();
  });
  it('keeps all four ordered associations when two source stars share a palace; applies same-age profiles and clears', async () => {
    const fetch = stubMutagenFetch(); const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '24', mutagenProfile); await screen.findByText(/can Nhâm, chi Tuất/);
    expect([...associationList().children].map(row => row.textContent)).toEqual([
      'Hóa Lộc: sao gốc Thiên Lương — cung Điền trạch (vị trí 4).',
      'Hóa Quyền: sao gốc Tử Vi — cung Thiên di (vị trí 7).',
      'Hóa Khoa: sao gốc Tả Phù — cung Phúc đức (vị trí 3).',
      'Hóa Kỵ: sao gốc Vũ Khúc — cung Phúc đức (vị trí 3).'
    ]);
    expect(screen.getByText(/Không thêm sao hoặc đổi vai trò cung/)).toBeVisible();
    const count = fetch.mock.calls.length;
    await user.selectOptions(screen.getByLabelText('Hồ sơ Đại hạn'), stemProfile);
    expect(associationList()).not.toBeInTheDocument(); expect(fetch).toHaveBeenCalledTimes(count);
    await user.selectOptions(screen.getByLabelText('Hồ sơ Đại hạn'), mutagenProfile); expect(associationList()).toBeVisible();
    await applyMajorAge(user, '24', stemProfile); await screen.findByText(/can Bính, chi Thìn/); expect(associationList()).not.toBeInTheDocument();
    await applyMajorAge(user, '24', mutagenProfile); await screen.findByText(/can Nhâm, chi Tuất/);
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body).majorPeriod).toEqual({ profile: mutagenProfile, nominalAge: 24 });
    await user.selectOptions(screen.getByLabelText('Hồ sơ Đại hạn'), '');
    await waitFor(() => expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).not.toHaveProperty('majorPeriod'));
    expect(associationList()).not.toBeInTheDocument(); expect(screen.getByLabelText('Tuổi mụ cho Đại hạn')).toHaveValue(null);
  });
  it.each([
    { mutagens: undefined }, { mutagens: null }, { mutagens: {} }, { mutagens: [] },
    { mutagens: sourceAssociationRows.slice(0, 3) }, { mutagens: [...sourceAssociationRows, sourceAssociationRows[0]] },
    { mutagenScope: undefined }, { mutagenScope: 'rotated_decadal_palaces' }, { mutagenPlacement: undefined }, { mutagenPlacement: 'not_applied' },
    { heavenlyStem: null }, { stemPlacement: 'not_applied' }, { profile: stemProfile }, { sourcePin: 'forged' },
    { calendarCompatibility: 'server_natal_menh_cuc_stem_branch_sex_age_projection_not_full_iztro_astrolabe' }
  ])('rejects malformed capability %j', async patch => {
    stubMutagenFetch((body, request) => { if (request.majorPeriod) Object.assign(body.time.capabilities.dai_han_modern, patch); return body; });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '24', mutagenProfile); await screen.findByRole('alert'); expect(associationList()).not.toBeInTheDocument();
  });
  it.each([
    null, { mutagenId: 'hoa_quyen' }, { mutagenLabel: 'Lộc' }, { mutagenId: 'unknown' },
    { sourceStarId: 'thien_phu' }, { sourceStarId: 'tu_vi' }, { sourceStarName: 'Tử Vi' },
    { sourceStarName: undefined }, { sourceStarName: 1 }, { palaceId: 4 }, { palaceId: '13' },
    { palaceId: '7' }, { functionId: 'phuc_duc' }, { functionLabel: 'Điền trạch' }, { extra: 'unapproved' }
  ])('rejects malformed row/category/canonical source identity %j', async patch => {
    stubMutagenFetch((body, request) => { if (request.majorPeriod) {
      const rows = body.time.capabilities.dai_han_modern.mutagens; rows[0] = patch === null ? null : { ...rows[0], ...patch };
    } return body; });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '24', mutagenProfile); await screen.findByRole('alert'); expect(associationList()).not.toBeInTheDocument();
  });
  it.each(['missing-star', 'missing-id', 'wrong-name', 'duplicate-star', 'conflicting-name', 'wrong-location', 'missing-origin', 'duplicate-origin', 'overlay-only'])('rejects physical source correspondence defect %s', async defect => {
    stubMutagenFetch((body, request) => {
      if (!request.majorPeriod) return body;
      const origin = body.statements.find(statement => statement.functionId === 'dien_trach');
      if (defect === 'missing-star') origin.stars = [];
      if (defect === 'missing-id') delete origin.stars[0].starId;
      if (defect === 'wrong-name') origin.stars[0].displayName = 'Tử Vi';
      if (defect === 'duplicate-star') origin.stars.push({ ...origin.stars[0] });
      if (defect === 'conflicting-name') body.statements[0].stars.push({ starId: 'unknown', displayName: 'Thiên Lương' });
      if (defect === 'wrong-location') { body.statements[0].stars.push(origin.stars[0]); origin.stars = []; }
      if (defect === 'missing-origin') body.statements = body.statements.filter(statement => statement !== origin);
      if (defect === 'duplicate-origin') body.statements.push({ ...origin, statementId: 'palace:duplicate' });
      if (defect === 'overlay-only') origin.thanOverlay = true;
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '24', mutagenProfile); await screen.findByRole('alert'); expect(associationList()).not.toBeInTheDocument();
  });
  it.each(['modern_profile_not_approved', 'modern_stem_profile_not_approved', 'modern_mutagen_profile_not_approved', 'invalid_chart', 'before_first_period', 'after_last_period'])('accepts empty closed state %s', async reason => {
    stubMutagenFetch((body, request) => {
      if (request.majorPeriod) Object.assign(body.time.capabilities.dai_han_modern, { reason,
        status: reason.includes('period') ? 'not_applied' : 'blocked', palaceMapping: reason === 'invalid_chart' ? 'invalid_chart' : 'not_applied' });
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, reason === 'after_last_period' ? '125' : '1', mutagenProfile);
    await screen.findByRole('button', { name: /Mệnh:/ }); expect(screen.queryByRole('alert')).not.toBeInTheDocument(); expect(associationList()).not.toBeInTheDocument();
  });
  it.each([{ mutagens: sourceAssociationRows }, { mutagens: undefined }, { mutagenPlacement: 'supported' }, { mutagenScope: undefined }, { heavenlyStem: 'Nhâm' }, { branch: 'Tuất' }])('rejects leaking/missing closed fields %j', async patch => {
    stubMutagenFetch((body, request) => { if (request.majorPeriod) Object.assign(body.time.capabilities.dai_han_modern, patch); return body; });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '1', mutagenProfile); await screen.findByRole('alert'); expect(associationList()).not.toBeInTheDocument();
  });
  it.each([majorProfile, stemProfile, null].flatMap(profile => ['mutagens', 'mutagenScope', 'mutagenPlacement'].map(field => [profile, field])))('rejects new field leakage on existing/omitted profile %s: %s', async (profile, field) => {
    stubMutagenFetch((body, request) => { if ((request.majorPeriod?.profile ?? null) === profile) body.time.capabilities.dai_han_modern[field] = field === 'mutagens' ? [] : 'not_applied'; return body; });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />);
    if (profile) { await screen.findByRole('button', { name: /Mệnh:/ }); await applyMajorAge(user, '24', profile); }
    await screen.findByRole('alert'); expect(associationList()).not.toBeInTheDocument();
  });
  it('ignores the Thân overlay when checking unique physical source placement', async () => {
    stubMutagenFetch((body, request) => {
      if (request.majorPeriod) body.statements.push({ ...body.statements.find(statement => statement.functionId === 'phuc_duc'), statementId: 'than:3', thanOverlay: true });
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '24', mutagenProfile); await screen.findByText(/can Nhâm, chi Tuất/);
    expect(associationList().children).toHaveLength(4); expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it('rejects a repeated source star across distinct transform categories', async () => {
    stubMutagenFetch((body, request) => {
      if (request.majorPeriod) Object.assign(body.time.capabilities.dai_han_modern.mutagens[0], {
        sourceStarId: 'tu_vi', sourceStarName: 'Tử Vi', palaceId: '7', functionId: 'thien_di', functionLabel: 'THIÊN DI'
      });
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '24', mutagenProfile); await screen.findByRole('alert'); expect(associationList()).not.toBeInTheDocument();
  });
  // Synthetic identity-contract cases covering all 15 approved canonical names.
  // These groups do not claim to be rows of the source's transform formula.
  it.each([
    [['cu_mon', 'Cự Môn'], ['liem_trinh', 'Liêm Trinh'], ['pha_quan', 'Phá Quân'], ['thai_duong', 'Thái Dương']],
    [['thai_am', 'Thái Âm'], ['tham_lang', 'Tham Lang'], ['thien_co', 'Thiên Cơ'], ['thien_luong', 'Thiên Lương']],
    [['thien_dong', 'Thiên Đồng'], ['van_xuong', 'Văn Xương'], ['van_khuc', 'Văn Khúc'], ['vu_khuc', 'Vũ Khúc']],
    [['huu_bat', 'Hữu Bật'], ['tu_vi', 'Tử Vi'], ['ta_phu', 'Tả Phù'], ['cu_mon', 'Cự Môn']]
  ].map(group => [group]))('accepts canonical identity group %j without duplicating the formula', async group => {
    stubMutagenFetch((body, request) => {
      if (request.majorPeriod) {
        const rows = body.time.capabilities.dai_han_modern.mutagens;
        group.forEach(([sourceStarId, sourceStarName], index) => Object.assign(rows[index], {
          sourceStarId, sourceStarName, palaceId: '3', functionId: 'phuc_duc', functionLabel: 'PHÚC ĐỨC'
        }));
        body.statements.forEach(statement => { statement.stars = statement.functionId === 'phuc_duc'
          ? group.map(([starId, displayName]) => ({ starId, displayName })) : []; });
      }
      return body;
    });
    const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '24', mutagenProfile); await screen.findByText(/can Nhâm, chi Tuất/);
    expect(associationList().children).toHaveLength(4); expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it('discards stale same-age profiles and preserves combined minor and view-year options', async () => {
    let finishOld;
    const fetch = vi.fn(async (_url, init) => { const request = JSON.parse(init.body);
      if (request.majorPeriod?.profile === stemProfile) return new Promise(resolve => { finishOld = resolve; });
      return { ok: true, json: async () => mutagenBody(request) }; });
    vi.stubGlobal('fetch', fetch); const user = userEvent.setup(); render(<StructuredAnalysis userInfo={mutagenBirth} />);
    await screen.findByRole('button', { name: /Mệnh:/ }); await applyMinorAge(user, '2'); await screen.findByText('Tuổi mụ 2: chi Thìn — cung Mệnh.');
    await applyMajorAge(user, '24', stemProfile); await applyMajorAge(user, '24', mutagenProfile); await screen.findByText(/can Nhâm, chi Tuất/);
    await user.selectOptions(screen.getByLabelText('Chi năm xem'), 'Ngọ'); await screen.findByText(/can Nhâm, chi Tuất/);
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).toMatchObject({ viewYearBranch: 'Ngọ', minorPeriod: { nominalAge: 2 }, majorPeriod: { profile: mutagenProfile, nominalAge: 24 } });
    await act(async () => finishOld({ ok: true, json: async () => majorBody({ majorPeriod: { profile: stemProfile, nominalAge: 24 } }) }));
    expect(associationList()).toBeVisible(); expect(screen.queryByText(/can Bính, chi Thìn/)).not.toBeInTheDocument();
  });
  it('retries the exact committed profile and clears birth A to B to A', async () => {
    let failed = false;
    const fetch = stubMutagenFetch((body, request) => { if (request.majorPeriod && !failed) { failed = true; body.time.capabilities.dai_han_modern.mutagens = []; } return body; });
    const user = userEvent.setup(); const { rerender } = render(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMajorAge(user, '24', mutagenProfile); await screen.findByRole('alert'); await user.click(screen.getByRole('button', { name: 'Tải lại cấu trúc cung' }));
    await screen.findByText(/can Nhâm, chi Tuất/); expect(JSON.parse(fetch.mock.calls.at(-1)[1].body).majorPeriod).toEqual({ profile: mutagenProfile, nominalAge: 24 });
    rerender(<StructuredAnalysis userInfo={{ ...mutagenBirth, gender: -1 }} />); await screen.findByRole('button', { name: /Mệnh:/ });
    rerender(<StructuredAnalysis userInfo={mutagenBirth} />); await screen.findByRole('button', { name: /Mệnh:/ });
    expect(screen.getByLabelText('Hồ sơ Đại hạn')).toHaveValue(''); expect(screen.getByLabelText('Tuổi mụ cho Đại hạn')).toHaveValue(null);
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).not.toHaveProperty('majorPeriod'); expect(associationList()).not.toBeInTheDocument();
  });
});

// Synthetic API fixture: tests disclosure and ordering, not domain correctness.
it('prioritizes palace exploration and keeps source metadata behind a disclosure', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => analysisBody() })));
  const user = userEvent.setup();
  render(<StructuredAnalysis userInfo={birth} />);
  const pick = await screen.findByRole('button', { name: /Mệnh:/ });
  expect(screen.getByText(/Chọn một cung bên dưới/)).toBeVisible();
  const tools = screen.getByRole('heading', { name: 'Công cụ đối chiếu vị trí theo thời gian' });
  expect(pick.compareDocumentPosition(tools) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  await user.click(pick);
  expect(screen.getByText('Tử Vi — độ sáng Miếu (M)')).toBeVisible();
  expect(screen.getByText(/Formation-first/)).not.toBeVisible();
  const disclosure = screen.getByText('Chi tiết kỹ thuật và nguồn đối chiếu', { selector: 'summary' });
  await user.click(disclosure);
  expect(screen.getByText(/Formation-first/)).toBeVisible();
});

it('refuses nonempty private metadata instead of rendering or joining it', async () => {
  const body = analysisBody();
  body.statements[0].claimIds = ['PRIVATE-CLAIM'];
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => body })));
  render(<StructuredAnalysis userInfo={birth} />);
  await screen.findByRole('alert');
  expect(document.body.textContent).not.toContain('PRIVATE-CLAIM');
  expect(screen.queryByRole('button', { name: /Mệnh:/ })).not.toBeInTheDocument();
});

it('does not display a retry loop for an explicitly withheld analysis response', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 403, json: async () => ({ code: 'INTERPRETATION_WITHHELD', error: 'PRIVATE' }) })));
  render(<StructuredAnalysis userInfo={birth} />);
  expect(await screen.findByText('Phần cấu trúc theo từng cung hiện chưa được cung cấp công khai. Lá số của bạn vẫn hiển thị đầy đủ.')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Tải lại cấu trúc cung' })).not.toBeInTheDocument();
  expect(document.body.textContent).not.toContain('PRIVATE');
});

it('restores heading focus when a delayed retry ends in withholding', async () => {
  let finishRetry;
  const fetch = vi.fn()
    .mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({ error: 'PRIVATE-INITIAL-ERROR' }) })
    .mockImplementationOnce(() => new Promise(resolve => { finishRetry = resolve; }));
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup();
  render(<StructuredAnalysis userInfo={birth} />);
  await screen.findByRole('alert');
  const retry = screen.getByRole('button', { name: 'Tải lại cấu trúc cung' });
  await user.click(retry);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(screen.getByRole('status')).toHaveTextContent('Đang tải cấu trúc cung');
  await act(async () => finishRetry({
    ok: false, status: 403,
    json: async () => ({ code: 'INTERPRETATION_WITHHELD', error: 'PRIVATE-WITHHELD-ERROR' })
  }));
  expect(await screen.findByText('Phần cấu trúc theo từng cung hiện chưa được cung cấp công khai. Lá số của bạn vẫn hiển thị đầy đủ.')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Tải lại cấu trúc cung' })).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Cấu trúc theo từng cung' })).toHaveFocus();
  expect(document.body.textContent).not.toContain('PRIVATE');
});

it('uses a safe quota hint and supports an explicit analysis retry', async () => {
  const fetch = vi.fn().mockResolvedValueOnce({ ok: false, status: 429, headers: { get: () => '3' }, json: async () => ({ error: { code: 'RATE_LIMITED', message: 'PRIVATE' } }) }).mockResolvedValueOnce({ ok: true, json: async () => analysisBody() });
  vi.stubGlobal('fetch', fetch);
  const user = userEvent.setup(); render(<StructuredAnalysis userInfo={birth} />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Vui lòng chờ 3 giây');
  await user.click(screen.getByRole('button', { name: 'Tải lại cấu trúc cung' }));
  expect(await screen.findByRole('button', { name: /Mệnh:/ })).toBeVisible();
  expect(fetch).toHaveBeenCalledTimes(2);
});

it.each([
  [400, 'Thông tin gửi lên chưa hợp lệ'],
  [429, 'Vui lòng chờ một lát'],
  [503, 'Chưa tải được thông tin']
])('handles non-JSON HTTP %s without exposing parser or server content', async (status, message) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status, json: async () => { throw new SyntaxError('<html>PRIVATE</html>'); } }));
  render(<StructuredAnalysis userInfo={birth} />);
  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  expect(document.body.textContent).not.toContain('PRIVATE');
  expect(screen.queryByRole('button', { name: /Xem .* hạn trên lá số/ })).not.toBeInTheDocument();
});

describe('explicit public time focus and clearing', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('focuses only an applied minor placement and invalidates it on draft edits and reset', async () => {
    const fetch = stubMajorFetch(); const onTimeFocus = vi.fn(); const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} onTimeFocus={onTimeFocus} />);
    await screen.findByRole('button', { name: /Mệnh:/ });
    expect(screen.queryByRole('button', { name: 'Xem Tiểu hạn trên lá số' })).not.toBeInTheDocument();
    await applyMinorAge(user, '2');
    await user.click(await screen.findByRole('button', { name: 'Xem Tiểu hạn trên lá số' }));
    expect(onTimeFocus).toHaveBeenLastCalledWith('tieu_han_modern');
    await user.type(screen.getByLabelText('Tuổi mụ nhập trực tiếp'), '3');
    expect(onTimeFocus).toHaveBeenLastCalledWith(null);
    expect(screen.queryByRole('button', { name: 'Xem Tiểu hạn trên lá số' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Xóa lựa chọn Tiểu hạn' }));
    await waitFor(() => expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).not.toHaveProperty('minorPeriod'));
    expect(screen.getByLabelText('Tuổi mụ nhập trực tiếp')).toHaveValue(null);
    expect(screen.getByLabelText('Hồ sơ Tiểu hạn')).toHaveValue('');
    expect(onTimeFocus.mock.calls.every(([id]) => id === null || id === 'tieu_han_modern')).toBe(true);
  });

  it('focuses a validated major placement, preserves independent minor input when clearing, and rejects pre-period focus', async () => {
    const fetch = stubMajorFetch(); const onTimeFocus = vi.fn(); const user = userEvent.setup();
    render(<StructuredAnalysis userInfo={birth} onTimeFocus={onTimeFocus} />);
    await screen.findByRole('button', { name: /Mệnh:/ });
    await applyMinorAge(user, '2');
    await applyMajorAge(user, '6');
    await user.click(await screen.findByRole('button', { name: 'Xem Đại hạn trên lá số' }));
    expect(onTimeFocus).toHaveBeenLastCalledWith('dai_han_modern');
    expect(screen.getByText('Đã áp dụng: Đại hạn, tuổi mụ 6.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Xóa lựa chọn Đại hạn' }));
    await waitFor(() => expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).not.toHaveProperty('majorPeriod'));
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body).minorPeriod).toEqual({ profile: minorProfile, nominalAge: 2 });
    expect(screen.getByLabelText('Tuổi mụ cho Đại hạn')).toHaveValue(null);
    expect(onTimeFocus).toHaveBeenLastCalledWith(null);
    await applyMajorAge(user, '1');
    await screen.findByText(/chưa đến khoảng Đại hạn đầu tiên/);
    expect(screen.queryByRole('button', { name: 'Xem Đại hạn trên lá số' })).not.toBeInTheDocument();
  });
});

// /2 engineering contract fixtures; uncertainty is supplied by the server, never
// inferred from dates in the UI. Actual casts and HTTP shapes are covered in backend.
function uncertainTimeBody(request) {
  const body = majorBody(request);
  body.calendar = {convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT'};
  Object.assign(body.time, {schemaVersion: 'b3.time-overlay/2', natalCalendar: {...body.calendar}});
  for (const [id, option] of [['dai_han_modern', request.majorPeriod], ['tieu_han_modern', request.minorPeriod]]) {
    if (!option) continue;
    Object.assign(body.time.capabilities[id], {status: 'blocked', reason: 'natal_calendar_uncertain', branch: null,
      branchPlacement: 'not_applied', palaceMapping: 'not_applied', palaceId: null, functionId: null, functionLabel: null});
    if (id === 'dai_han_modern') Object.assign(body.time.capabilities[id], {decadeIndex: null, decadeStartAge: null, decadeEndAge: null});
  }
  return body;
}

describe('calendar safety overlay /2', () => {
  afterEach(() => vi.unstubAllGlobals());
  it.each([[1967,7,20],[2031,5,1],[2054,5,20]])('discloses uncertain natal %i-%i-%i and never offers a period focus', async (year,month,day) => {
    vi.stubGlobal('fetch', vi.fn(async (_url, init) => ({ok: true, json: async () => uncertainTimeBody(JSON.parse(init.body))})));
    const focus = vi.fn(), user = userEvent.setup();
    render(<StructuredAnalysis userInfo={{year,month,day,hour:12,gender:1}} onTimeFocus={focus}/>);
    expect(await screen.findByText(/Ngày sinh gần ranh giới lịch chưa chắc chắn/)).toBeVisible();
    await applyMajorAge(user, '16');
    await waitFor(() => expect(screen.queryByText(/Đang tải/)).not.toBeInTheDocument());
    expect(screen.queryByText(/Đại hạn tuổi mụ 16:/)).not.toBeInTheDocument();
    await applyMinorAge(user, '16');
    await waitFor(() => expect(screen.getByText(/Ngày sinh gần ranh giới lịch chưa chắc chắn/)).toBeVisible());
    expect(screen.queryByText(/^Tuổi mụ 16: chi/)).not.toBeInTheDocument();
    expect(focus.mock.calls.every(([id]) => id === null)).toBe(true);
    expect(screen.queryByRole('button', {name:/Xem vị trí.*trên lá số/})).not.toBeInTheDocument();
  });
  it('accepts the versioned empty closure and rejects uncertainty metadata mismatch or placed periods', () => {
    const request = {majorPeriod:{profile:majorProfile,nominalAge:16},minorPeriod:{profile:minorProfile,nominalAge:16}};
    const body = uncertainTimeBody(request);
    expect(validAnalysisBody(body)).toBe(true);
    expect(validMajorResponse(body,request.majorPeriod)).toBe(true);
    expect(validMinorResponse(body,request.minorPeriod)).toBe(true);
    for (const mutate of [b=>delete b.time.schemaVersion,b=>b.time.natalCalendar.certainty='COMPUTED',b=>b.calendar.reason='forged',
      b=>b.time.capabilities.dai_han_modern.status='branch_placed']) {
      const changed=structuredClone(body);mutate(changed);expect(validAnalysisBody(changed)).toBe(false);
    }
    for (const id of ['dai_han_modern','tieu_han_modern']) {
      const changed=structuredClone(body);changed.time.capabilities[id].branch='Tí';
      expect(id==='dai_han_modern'?validMajorResponse(changed,request.majorPeriod):validMinorResponse(changed,request.minorPeriod)).toBe(false);
    }
    const certain=majorBody(request);
    certain.calendar={convention:'b3-vietnamese-utc7/v1',certainty:'COMPUTED',reason:null};
    Object.assign(certain.time,{schemaVersion:'b3.time-overlay/2',natalCalendar:{...certain.calendar}});
    expect(validAnalysisBody(certain)).toBe(true);
    for (const mutate of [b=>b.time.natalCalendar={...body.calendar}, b=>b.time.natalCalendar.certainty='UNKNOWN',
      b=>b.time.natalCalendar.reason='NEW_MOON_NEAR_LOCAL_MIDNIGHT', b=>delete b.calendar,
      b=>b.calendar.private='forged']) {
      const changed=structuredClone(certain);mutate(changed);expect(validAnalysisBody(changed)).toBe(false);
    }
  });

  it('matches backend minor invalid_chart contract, avoids redundant refetches, and stays idle without valid birth fields', async () => {
    const minorReq = { minorPeriod: { profile: minorProfile, nominalAge: 16 } };
    const invalidMinor = majorBody(minorReq);
    Object.assign(invalidMinor.time.capabilities.tieu_han_modern, {
      status: 'blocked', reason: 'invalid_chart', branch: null,
      branchPlacement: 'not_applied', palaceMapping: 'invalid_chart',
      palaceId: null, functionId: null, functionLabel: null
    });
    expect(validMinorResponse(invalidMinor, minorReq.minorPeriod)).toBe(true);
    invalidMinor.time.capabilities.tieu_han_modern.palaceMapping = 'not_applied';
    expect(validMinorResponse(invalidMinor, minorReq.minorPeriod)).toBe(false);

    const fetchMock = vi.fn(async (_url, init) => ({ ok: true, json: async () => majorBody(JSON.parse(init.body)) }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    const view = render(<StructuredAnalysis userInfo={birth} />);
    await screen.findByRole('button', { name: /Mệnh:/ });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await applyMinorAge(user, '2');
    await screen.findByText('Tuổi mụ 2: chi Thìn — cung Mệnh.');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await user.click(screen.getByRole('button', { name: 'Áp dụng tuổi mụ' }));
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await applyMajorAge(user, '6');
    await screen.findByText(/Đại hạn tuổi mụ 6:/);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    await user.click(screen.getByRole('button', { name: 'Áp dụng tuổi mụ Đại hạn' }));
    expect(fetchMock).toHaveBeenCalledTimes(3);

    view.rerender(<StructuredAnalysis userInfo={{}} />);
    expect(screen.queryByText(/Đang tải cấu trúc cung/)).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
