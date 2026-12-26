import { vi } from 'vitest';
import { chartExportDocument, downloadChartJson } from './chartExport';

it('exports the visible chart without an approved reading', () => {
  const doc = chartExportDocument({
    lunarInfo: { lunarYear: 1990 },
    tuviInfo: { menh: 1, than: 2, boxes: { 1: { cungName: 'MỆNH' } } },
    prose: 'không được đưa vào'
  });
  assertNoReading(doc);
  expect(doc.calendar).toBeNull();
});

function assertNoReading(doc) {
  expect(doc.approvedInterpretation).toBe(false);
  expect(doc.prose).toBeNull();
  expect(doc.boxes[1].cungName).toBe('MỆNH');
  expect(JSON.stringify(doc)).not.toContain('không được đưa vào');
}

it('omits boxes when the chart is missing', () => {
  expect(chartExportDocument(null).boxes).toBeNull();
  expect(chartExportDocument(null).calendar).toBeNull();
});

it('exports whitelisted BOUNDARY_UNCERTAIN calendar metadata without leaking private calendar fields', () => {
  const doc = chartExportDocument({
    calendar: {
      convention: 'b3-vietnamese-utc7/v1',
      certainty: 'BOUNDARY_UNCERTAIN',
      reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
      internalDebugSecret: 'NEVER_EXPORT',
    },
    lunarInfo: { lunarYear: 1967 },
    tuviInfo: { menh: 1, than: 2, boxes: { 1: { cungName: 'MỆNH' } } },
  });
  expect(doc.calendar).toEqual({
    convention: 'b3-vietnamese-utc7/v1',
    certainty: 'BOUNDARY_UNCERTAIN',
    reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
  });
  expect(JSON.stringify(doc)).not.toContain('NEVER_EXPORT');
});

it('ignores inherited prototype properties on calendar and revokes object URL if appendChild throws', () => {
  const protoCal = Object.create({ convention: 'PROTO_CONV', certainty: 'COMPUTED', reason: 'PROTO_REASON' });
  const doc = chartExportDocument({ calendar: protoCal, tuviInfo: { menh: 1, boxes: {} } });
  expect(doc.calendar).toEqual({ convention: null, certainty: null, reason: null });

  const revokeUrl = vi.fn();
  const prevCreate = URL.createObjectURL;
  const prevRevoke = URL.revokeObjectURL;
  URL.createObjectURL = () => 'blob:chart-append-err';
  URL.revokeObjectURL = revokeUrl;
  vi.spyOn(document.body, 'appendChild').mockImplementationOnce(() => { throw new Error('append blocked'); });
  try {
    expect(() => downloadChartJson({ tuviInfo: { menh: 1, boxes: {} } })).toThrow('append blocked');
    expect(revokeUrl).toHaveBeenCalledWith('blob:chart-append-err');
  } finally {
    URL.createObjectURL = prevCreate;
    URL.revokeObjectURL = prevRevoke;
    vi.restoreAllMocks();
  }
});

it('cleans up anchor element and object URL even when link.click() throws', () => {
  const originalCreate = document.createElement.bind(document);
  let createdLink = null;
  vi.spyOn(document, 'createElement').mockImplementation((tag) => {
    const el = originalCreate(tag);
    if (tag === 'a') {
      createdLink = el;
      el.click = () => { throw new Error('click blocked'); };
    }
    return el;
  });
  const createUrl = vi.fn(() => 'blob:chart-test');
  const revokeUrl = vi.fn();
  const prevCreate = URL.createObjectURL;
  const prevRevoke = URL.revokeObjectURL;
  URL.createObjectURL = createUrl;
  URL.revokeObjectURL = revokeUrl;
  try {
    expect(() => downloadChartJson({ tuviInfo: { menh: 1, boxes: {} } })).toThrow('click blocked');
    expect(createdLink.isConnected).toBe(false);
    expect(revokeUrl).toHaveBeenCalledWith('blob:chart-test');
  } finally {
    URL.createObjectURL = prevCreate;
    URL.revokeObjectURL = prevRevoke;
    vi.restoreAllMocks();
  }
});
