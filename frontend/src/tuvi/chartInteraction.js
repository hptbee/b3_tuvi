// Chart exploration state only. Relationships, formations and time placements
// remain derived from the mapped public data rather than copied into this state.
export const INITIAL_INTERACTION = Object.freeze({
  chart: null, palaceId: null, starKey: null, focusedPosition: null, open: false, knowledgeOpen: false
});

function palaceAt(chart, palaceId) {
  return Number.isInteger(palaceId) && palaceId >= 1 && palaceId <= 12
    && chart?.palaces && Object.hasOwn(chart.palaces, palaceId) ? chart.palaces[palaceId] : null;
}

export function chartInteractionReducer(state, action) {
  if (!action || typeof action !== 'object') return state;
  // Private period inputs share this owner; results and birth inputs never enter selection state.
  if (action.type === 'internal_period_selection') {
    return action.chart === state.chart && state.wholeChart && state.open
      ? { ...state, internalPeriod: action.value } : state;
  }
  if (action.type === 'knowledge_visibility') {
    return action.chart === state.chart && state.starKey !== null && typeof action.open === 'boolean' && state.knowledgeOpen !== action.open
      ? { ...state, knowledgeOpen: action.open } : state;
  }
  if (action.type === 'clear_star') {
    return action.chart && action.chart === state.chart && action.palaceId === state.palaceId && state.starKey !== null
      ? { ...state, starKey: null, knowledgeOpen: false, open: action.close ? false : state.open } : state;
  }
  if (action.type === 'close' || action.type === 'clear_selection') {
    if (!action.chart || action.chart !== state.chart) return state;
    if (action.type === 'close') return state.open || state.knowledgeOpen ? { ...state, open: false, knowledgeOpen: false } : state;
    return state.palaceId !== null || state.starKey !== null || state.open || state.wholeChart
      ? { ...state, palaceId: null, starKey: null, open: false, knowledgeOpen: false, ...(state.wholeChart ? {wholeChart:false} : {}) } : state;
  }
  if (action.type === 'select_chart') {
    if (!action.chart?.palaces || Object.keys(action.chart.palaces).length !== 12) return state;
    const base = action.chart === state.chart ? state : { ...INITIAL_INTERACTION, chart: action.chart };
    return { ...base, palaceId: null, starKey: null, wholeChart: true, open: true, knowledgeOpen: false };
  }
  if (action.type !== 'select' && action.type !== 'focus') return state;
  const palace = palaceAt(action.chart, action.palaceId);
  if (!palace) return state;
  let base = action.chart === state.chart ? state : { ...INITIAL_INTERACTION, chart: action.chart };
  if (action.type === 'focus') return base.focusedPosition === action.palaceId
    ? base : { ...base, focusedPosition: action.palaceId };
  if (base.wholeChart) { base = { ...base }; delete base.wholeChart; }
  const starKey = action.starKey ?? null;
  if (starKey !== null && !palace.stars?.some(star => star.key === starKey)) return state;
  const open = action.open !== false;
  const knowledgeOpen = starKey !== null && action.knowledge === true;
  return base.palaceId === action.palaceId && base.starKey === starKey
    && base.focusedPosition === action.palaceId && base.open === open && base.knowledgeOpen === knowledgeOpen ? base
    : { ...base, palaceId: action.palaceId, starKey, focusedPosition: action.palaceId, open, knowledgeOpen };
}
