// Chart exploration state only. Relationships, formations and time placements
// remain derived from the mapped public data rather than copied into this state.
export const INITIAL_INTERACTION = Object.freeze({
  chart: null, palaceId: null, starKey: null, focusedPosition: null, open: false
});

function palaceAt(chart, palaceId) {
  return Number.isInteger(palaceId) && palaceId >= 1 && palaceId <= 12
    && chart?.palaces && Object.hasOwn(chart.palaces, palaceId) ? chart.palaces[palaceId] : null;
}

export function chartInteractionReducer(state, action) {
  if (!action || typeof action !== 'object') return state;
  if (action.type === 'clear_star') {
    return action.chart && action.chart === state.chart && action.palaceId === state.palaceId && state.starKey !== null
      ? { ...state, starKey: null } : state;
  }
  if (action.type === 'close' || action.type === 'clear_selection') {
    if (!action.chart || action.chart !== state.chart) return state;
    if (action.type === 'close') return state.open ? { ...state, open: false } : state;
    return state.palaceId !== null || state.starKey !== null || state.open
      ? { ...state, palaceId: null, starKey: null, open: false } : state;
  }
  if (action.type !== 'select' && action.type !== 'focus') return state;
  const palace = palaceAt(action.chart, action.palaceId);
  if (!palace) return state;
  const base = action.chart === state.chart ? state : { ...INITIAL_INTERACTION, chart: action.chart };
  if (action.type === 'focus') return base.focusedPosition === action.palaceId
    ? base : { ...base, focusedPosition: action.palaceId };
  const starKey = action.starKey ?? null;
  if (starKey !== null && !palace.stars?.some(star => star.key === starKey)) return state;
  const open = action.open !== false;
  return base.palaceId === action.palaceId && base.starKey === starKey
    && base.focusedPosition === action.palaceId && base.open === open ? base
    : { ...base, palaceId: action.palaceId, starKey, focusedPosition: action.palaceId, open };
}
