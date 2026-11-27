// Physical presentation order only; calculation and palace identity remain server-owned.
export const CHART_GRID = Object.freeze([6, 7, 8, 9, 5, 'center', 10, 4, 11, 3, 2, 1, 12]);
export const CHART_NAV_ORDER = Object.freeze(CHART_GRID.filter(position => position !== 'center'));
