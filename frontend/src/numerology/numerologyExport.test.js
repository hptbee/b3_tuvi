import { numerologyExportDocument, numerologyExportFilename, parseNumerologyImport } from './numerologyExport';
import { calculateNumerology } from '../../../backend/src/numerology/calculate.js';

const birthDate = { year: 1990, month: 6, day: 15 };
const result = {
  schemaVersion: '1.2.0',
  profile: { id: 'pythagorean-vn-v1', version: '1.2.0' },
  contentVersion: '1.1.0',
  referenceDate: '2026-10-13',
  metrics: { lifePath: { value: 4 } },
  birthGrid: { counts: {} },
  cycles: { targetDate: '2026-10-13' },
  pinnacles: { periods: [{ pinnacle: { value: 3 } }] },
  nameAnalysis: { normalized: 'AN' },
  nameChart: { status: 'available', counts: { 1: 1, 5: 1 }, normalized: 'AN', letters: [{ letter: 'A', value: 1 }, { letter: 'N', value: 5 }] },
  combinedChart: { status: 'available', digits: [{ digit: 1, birth: 2, name: 1, presence: 'both' }] },
  indicators: { version: '1.0.0', hiddenPassion: { status: 'available', values: [1, 5], counts: { 1: 1, 5: 1 } },
    balance: { status: 'available', value: 1, initials: [{ letter: 'A', value: 1 }], parts: [{ values: [1], total: 1 }] },
    rationalThought: { status: 'available', value: 3, token: 'AN', parts: [{ values: [1, 5], total: 6 }] },
    bridges: [{ id: 'lifePath-expression', value: 2 }] }
};

it('exports the submitted date without the raw name unless opted in', () => {
  const hidden = numerologyExportDocument(result, { birthDate, fullName: 'Nguyễn Văn An' });
  expect(hidden.fullName).toBeNull();
  expect(hidden.nameAnalysis).toBeUndefined();
  expect(hidden.metrics.lifePath.value).toBe(4);
  expect(hidden.profile).toEqual({ id: 'pythagorean-vn-v1', version: '1.2.0' });
  expect(numerologyExportFilename(birthDate)).toBe('than-so-hoc-1990-06-15.json');
  const shared = numerologyExportDocument(result, { birthDate, fullName: 'Nguyễn Văn An' }, { includeName: true });
  expect(shared.fullName).toBe('Nguyễn Văn An');
  expect(shared.nameAnalysis.normalized).toBe('AN');
});

it('exports all structured chapters with name traces omitted by default and preserves the source', () => {
  const before = JSON.stringify(result);
  const hidden = numerologyExportDocument(result, { birthDate, fullName: 'An' });
  expect(hidden.nameChart.counts).toEqual({ 1: 1, 5: 1 });
  expect(hidden.nameChart.normalized).toBeUndefined();
  expect(hidden.nameChart.letters).toBeUndefined();
  expect(hidden.combinedChart).toEqual(result.combinedChart);
  expect(hidden.indicators.hiddenPassion).toEqual(result.indicators.hiddenPassion);
  expect(hidden.indicators.bridges).toEqual(result.indicators.bridges);
  expect(hidden.indicators.balance.initials).toBeUndefined();
  expect(hidden.indicators.balance.parts).toEqual([{ values: [1], total: 1 }]);
  expect(hidden.indicators.rationalThought.token).toBeUndefined();
  expect(hidden.indicators.rationalThought.value).toBe(3);
  expect(JSON.stringify(hidden)).not.toContain('AN');
  expect(JSON.stringify(result)).toBe(before);
  hidden.metrics.lifePath.value = 99;
  hidden.nameChart.counts[1] = 99;
  hidden.indicators.hiddenPassion.values.push(9);
  hidden.combinedChart.digits[0].name = 99;
  expect(JSON.stringify(result)).toBe(before);
  const shared = numerologyExportDocument(result, { birthDate, fullName: 'An' }, { includeName: true });
  expect(shared.nameChart).toEqual(result.nameChart);
  expect(shared.indicators.balance.initials).toEqual([{ letter: 'A', value: 1 }]);
  expect(shared.indicators.rationalThought.token).toBe('AN');
});

it('preserves unavailable name chapters and imports both prior and additive export 1.0.0 files', () => {
  const missing = { status: 'unavailable', reason: 'missing_name' };
  const file = numerologyExportDocument({ ...result, nameChart: { ...missing, letters: null, counts: null }, combinedChart: missing,
    indicators: { balance: missing, rationalThought: missing } }, { birthDate });
  expect(file.nameChart.status).toBe('unavailable');
  expect(file.nameChart.counts).toBeNull();
  expect(file.combinedChart).toEqual(missing);
  expect(file.indicators.balance).toEqual(missing);
  expect(parseNumerologyImport(JSON.stringify(file)).input).toEqual({ birthDate, targetDate: '2026-10-13' });
  delete file.nameChart;
  delete file.combinedChart;
  delete file.indicators;
  expect(parseNumerologyImport(JSON.stringify(file)).input).toEqual({ birthDate, targetDate: '2026-10-13' });
});

it('reimports only inputs and ignores tampered calculated values', () => {
  const file = numerologyExportDocument(result, { birthDate, fullName: 'An', targetDate: '2026-10-13' }, { includeName: true });
  file.metrics.lifePath.value = 33;
  file.pinnacles.periods[0].pinnacle.value = 11;
  file.extra = '<script>alert(1)</script>';
  const parsed = parseNumerologyImport(JSON.stringify(file));
  expect(parsed).toEqual({
    ok: true,
    input: { birthDate, fullName: 'An', targetDate: '2026-10-13' }
  });
  expect(JSON.stringify(parsed.input)).not.toContain('33');
  expect(JSON.stringify(parsed.input)).not.toContain('script');
});

it('reimports decomposed Vietnamese names within the server NFC codepoint limit', () => {
  const fullName = 'a\u0301'.repeat(100);
  const file = numerologyExportDocument(result, { birthDate, fullName }, { includeName: true });
  expect(parseNumerologyImport(JSON.stringify(file)).input.fullName).toBe(fullName);
  file.fullName += 'a\u0301';
  expect(parseNumerologyImport(JSON.stringify(file)).ok).toBe(false);
});

it.each(['\uFEFF', '\t', '\uFEFFAn', 'An\uFEFF', '\tAn', 'An\n'])('preserves hidden or control characters in imported names for server validation: %j', fullName => {
  const file = numerologyExportDocument(result, { birthDate });
  file.fullName = fullName;
  const parsed = parseNumerologyImport(JSON.stringify(file));
  expect(parsed).toEqual({ ok: true, input: { birthDate, fullName, targetDate: '2026-10-13' } });
  expect(() => calculateNumerology(parsed.input, '2026-10-13')).toThrow(expect.objectContaining({ code: 'UNSUPPORTED_NAME_CHARACTER' }));
});

it('preserves surrounding ordinary spaces in an imported name', () => {
  const file = numerologyExportDocument(result, { birthDate });
  file.fullName = ' An ';
  expect(parseNumerologyImport(JSON.stringify(file)).input.fullName).toBe(' An ');
});

it('refuses to export a result outside the published profile', () => {
  expect(() => numerologyExportDocument({ ...result, schemaVersion: '1.0.0' }, { birthDate })).toThrow(/quy ước/);
  expect(() => numerologyExportDocument({ ...result, profile: { id: 'other', version: '1.2.0' } }, { birthDate })).toThrow(/quy ước/);
  expect(() => numerologyExportDocument(result, { birthDate: { year: '1990', month: 6, day: 15 } })).toThrow(/ngày sinh/);
  expect(() => numerologyExportDocument(result, null)).toThrow(/ngày sinh/);
});

it('keeps an omitted target date from the calculated cycles and ignores a blank name', () => {
  const doc = numerologyExportDocument({ ...result, contentVersion: null }, { birthDate, fullName: '   ' }, { includeName: true });
  expect(doc.fullName).toBeNull();
  expect(doc.nameAnalysis).toBeUndefined();
  expect(doc.targetDate).toBe('2026-10-13');
  expect(doc.contentVersion).toBeNull();
  const chosen = numerologyExportDocument(result, { birthDate, targetDate: '2027-01-01' });
  expect(chosen.targetDate).toBe('2027-01-01');
});

it('rejects arrays, missing dates and unsafe target dates', () => {
  const file = numerologyExportDocument(result, { birthDate });
  expect(parseNumerologyImport('').message).toMatch(/256 KB/);
  expect(parseNumerologyImport('[]').ok).toBe(false);
  expect(parseNumerologyImport('null').ok).toBe(false);
  expect(parseNumerologyImport(JSON.stringify({ ...file, birthDate: [1990, 6, 15] })).message).toMatch(/ngày sinh/);
  expect(parseNumerologyImport(JSON.stringify({ ...file, birthDate: { year: 1990, month: 6, day: 15.5 } })).ok).toBe(false);
  expect(parseNumerologyImport(JSON.stringify({ ...file, targetDate: '13/10/2026' })).message).toMatch(/Ngày xem/);
  expect(parseNumerologyImport(JSON.stringify({ ...file, fullName: '   ' })).input).toEqual({ birthDate, targetDate: '2026-10-13' });
  expect(parseNumerologyImport(JSON.stringify({ ...file, fullName: 12 })).ok).toBe(false);
  expect(parseNumerologyImport(JSON.stringify({ ...file, fullName: 'A'.repeat(101) })).ok).toBe(false);
  expect(parseNumerologyImport(JSON.stringify({ ...file, schemaVersion: '1.1.0' })).ok).toBe(false);
});

it('rejects unsupported versions, markup names and oversized files', () => {
  const file = numerologyExportDocument(result, { birthDate });
  expect(parseNumerologyImport(JSON.stringify({ ...file, exportVersion: '0.9.0' })).ok).toBe(false);
  expect(parseNumerologyImport(JSON.stringify({ ...file, profile: { id: 'pythagorean-vn-v1', version: '1.1.0' } })).message).toMatch(/1\.2\.0/);
  expect(parseNumerologyImport(JSON.stringify({ ...file, fullName: '<b>An</b>' })).ok).toBe(false);
  expect(parseNumerologyImport('{').ok).toBe(false);
  expect(parseNumerologyImport('x'.repeat(256 * 1024 + 1)).message).toMatch(/256 KB/);
});

it('preserves factual calculation policies, capabilities and warnings without sharing names', () => {
  const metadata = {
    ...result,
    profile: { ...result.profile, status: 'experimental', sourceStatus: 'product_specification_only', locale: 'vi-VN',
      lifePathMethod: 'all-date-digits', masterNumbers: [11, 22, 33], namePolicy: 'latin-vn-nfd-v1', yPolicy: 'consonant',
      cyclePolicy: 'calendar-year-v1', birthGridPolicy: 'ddmmyyyy-zero-excluded-v1', pinnaclePolicy: 'component-reduce-root-age-v1',
      capabilities: { core: 'available', meanings: 'withheld' } },
    capabilities: { core: 'available', meanings: 'withheld' },
    warnings: [{ code: 'Y_AS_CONSONANT', field: 'fullName' }]
  };
  const before = JSON.stringify(metadata);
  const hidden = numerologyExportDocument(metadata, { birthDate, fullName: 'Nguyễn Văn An' });
  for (const key of ['profile', 'capabilities', 'warnings', 'metrics', 'birthGrid', 'combinedChart', 'cycles', 'pinnacles']) {
    expect(hidden[key]).toEqual(metadata[key]);
  }
  expect(hidden.nameChart).not.toHaveProperty('normalized');
  expect(hidden.nameChart).not.toHaveProperty('letters');
  expect(hidden.indicators.balance).not.toHaveProperty('initials');
  expect(hidden.indicators.rationalThought).not.toHaveProperty('token');
  expect(hidden).not.toHaveProperty('nameAnalysis');
  expect(hidden.fullName).toBeNull();
  expect(JSON.stringify(hidden)).not.toContain('Nguyễn Văn An');
  hidden.profile.masterNumbers.push(44);
  hidden.capabilities.core = 'unavailable';
  hidden.warnings[0].code = 'changed';
  expect(JSON.stringify(metadata)).toBe(before);
  expect(parseNumerologyImport(JSON.stringify(hidden)).input).toEqual({ birthDate, targetDate: '2026-10-13' });
});

it.each([
  { exportVersion: '2.0.0' }, { schemaVersion: '1.3.0' },
  { profile: { id: 'pythagorean-vn-v1', version: '2.0.0' } }
])('rejects unsupported future versions: %j', changed => {
  const file = { ...numerologyExportDocument(result, { birthDate }), ...changed };
  expect(parseNumerologyImport(JSON.stringify(file)).ok).toBe(false);
});
