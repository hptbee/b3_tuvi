// Published astronomy, manually transcribed; no production calendar output.
// Source: Fred Espenak, AstroPixels Sky Event Almanacs, GMT (=UTC), accessed 2026-10-21.
// INDEPENDENT_SOURCE_ORACLE for instants; RULE_DERIVED_ORACLE for local month-start
// days under the documented new-moon-day convention. Not month/year/leap labels.
export const sources = {
    2007: 'https://www.astropixels.com/almanac/almanac01/almanac2007gmt.html',
    2023: 'https://www.astropixels.com/almanac/almanac21/almanac2023gmt.html'
};
export const newMoons = {
    2007: ['01-19T04:01', '02-17T16:14', '03-19T02:43', '04-17T11:36', '05-16T19:27', '06-15T03:13',
        '07-14T12:04', '08-12T23:03', '09-11T12:44', '10-11T05:01', '11-09T23:03', '12-09T17:40'],
    2023: ['01-21T20:53', '02-20T07:06', '03-21T17:23', '04-20T04:12', '05-19T15:53', '06-18T04:37',
        '07-17T18:32', '08-16T09:38', '09-15T01:40', '10-14T17:55', '11-13T09:27', '12-12T23:32']
};
export function localDay(utc, offsetHours) {
    const shifted = new Date(Date.parse(utc) + offsetHours * 3600000);
    return Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
}
