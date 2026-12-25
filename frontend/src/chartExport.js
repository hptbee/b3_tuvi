const ownField = (obj, key) => (obj && typeof obj === 'object' && Object.hasOwn(obj, key) ? (obj[key] ?? null) : null);

export function chartExportDocument(chartData) {
  const cal = chartData?.calendar;
  return {
    usage: 'user_requested_chart_export',
    approvedInterpretation: false,
    prose: null,
    calendar: cal && typeof cal === 'object' && !Array.isArray(cal)
      ? {
        convention: ownField(cal, 'convention'),
        certainty: ownField(cal, 'certainty'),
        reason: ownField(cal, 'reason'),
      }
      : null,
    lunarInfo: chartData?.lunarInfo || null,
    menh: chartData?.tuviInfo?.menh ?? null,
    than: chartData?.tuviInfo?.than ?? null,
    boxes: chartData?.tuviInfo?.boxes || null
  };
}

export function downloadChartJson(chartData) {
  const blob = new Blob([JSON.stringify(chartExportDocument(chartData), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  try {
    link.href = url;
    link.download = 'la-so.json';
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    URL.revokeObjectURL(url);
  }
}
