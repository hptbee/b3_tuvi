import { INITIAL_INTERACTION, chartInteractionReducer as reduce } from './chartInteraction';

// Synthetic mapped chart: identity is deliberately reused between actions.
const chart = { palaces: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, { stars: [{ key: `star-${i + 1}` }] }])) };
const act = (type, palaceId, extra = {}) => ({ type, chart, palaceId, ...extra });

it('selects a star at its actual palace, then closes without losing the selection', () => {
  const selected = reduce(INITIAL_INTERACTION, act('select', 3, { starKey: 'star-3' }));
  expect(selected).toEqual({ chart, palaceId: 3, starKey: 'star-3', focusedPosition: 3, open: true, knowledgeOpen: false });
  expect(reduce(selected, { type: 'close', chart })).toEqual({ ...selected, open: false, knowledgeOpen: false });
  expect(INITIAL_INTERACTION).toEqual({ chart: null, palaceId: null, starKey: null, focusedPosition: null, open: false, knowledgeOpen: false });
});

it('keeps browsing focus and selection independently clearable', () => {
  const selected = reduce(INITIAL_INTERACTION, act('select', 2, { starKey: 'star-2' }));
  const focused = reduce(selected, act('focus', 8));
  expect(focused).toMatchObject({ palaceId: 2, starKey: 'star-2', focusedPosition: 8, open: true, knowledgeOpen: false });
  const cleared = reduce(focused, { type: 'clear_selection', chart });
  expect(cleared).toEqual({ chart, palaceId: null, starKey: null, focusedPosition: 8, open: false, knowledgeOpen: false });
  expect(reduce(cleared, { type: 'clear_selection', chart })).toBe(cleared);
});

it('clears only the selected star while preserving a different reading focus and open palace details', () => {
  const selected = reduce(INITIAL_INTERACTION, act('select', 2, { starKey: 'star-2' }));
  const focused = reduce(selected, act('focus', 8));
  const cleared = reduce(focused, act('clear_star', 2));
  expect(cleared).toEqual({ chart, palaceId: 2, starKey: null, focusedPosition: 8, open: true, knowledgeOpen: false });
  expect(reduce(cleared, act('clear_star', 2))).toBe(cleared);
  expect(reduce(focused, act('clear_star', 8))).toBe(focused);
  expect(reduce(focused, { type: 'clear_star', chart: { palaces: chart.palaces }, palaceId: 2 })).toBe(focused);
  expect(reduce(focused, { type: 'clear_star', palaceId: 2 })).toBe(focused);
});

it.each([null, 0, 13, -1, 1.5, '1', undefined])('rejects an invalid palace %j', palaceId => {
  for (const type of ['select', 'focus']) expect(reduce(INITIAL_INTERACTION, act(type, palaceId))).toBe(INITIAL_INTERACTION);
});

it('rejects unknown or differently located star keys rather than silently selecting a different star', () => {
  for (const starKey of ['absent', 'star-2', {}, 1]) expect(reduce(INITIAL_INTERACTION, act('select', 1, { starKey }))).toBe(INITIAL_INTERACTION);
  expect(reduce(INITIAL_INTERACTION, { type: 'select', chart: { palaces: {} }, palaceId: 1 })).toBe(INITIAL_INTERACTION);
  expect(reduce(INITIAL_INTERACTION, { type: 'select', palaceId: 1 })).toBe(INITIAL_INTERACTION);
});

it('resets a new chart and ignores late close/clear actions from the previous chart', () => {
  const previous = reduce(INITIAL_INTERACTION, act('select', 2));
  const nextChart = { palaces: chart.palaces };
  const next = reduce(previous, { type: 'focus', chart: nextChart, palaceId: 7 });
  expect(next).toEqual({ chart: nextChart, palaceId: null, starKey: null, focusedPosition: 7, open: false, knowledgeOpen: false });
  for (const type of ['close', 'clear_selection']) expect(reduce(next, { type, chart })).toBe(next);
  expect(reduce(previous, { type: 'select', chart: nextChart, palaceId: 1, open: false })).toEqual({ chart: nextChart, palaceId: 1, starKey: null, focusedPosition: 1, open: false, knowledgeOpen: false });
});

it('keeps redundant actions referentially stable and ignores unknown commands', () => {
  const selected = reduce(INITIAL_INTERACTION, act('select', 3));
  expect(reduce(selected, act('select', 3))).toBe(selected);
  expect(reduce(selected, act('focus', 3))).toBe(selected);
  for (const action of [null, undefined, { type: 'unknown' }, { type: 'close' }]) expect(reduce(selected, action)).toBe(selected);
  const closed = reduce(selected, { type: 'close', chart });
  expect(reduce(closed, { type: 'close', chart })).toBe(closed);
});

it('preserves bounded invariants for every pair of physical palace transitions', () => {
  for (let from = 1; from <= 12; from++) for (let to = 1; to <= 12; to++) {
    const selected = reduce(INITIAL_INTERACTION, act('select', from, { starKey: `star-${from}` }));
    const browsed = reduce(selected, act('focus', to));
    expect(browsed.palaceId).toBe(from);
    expect(browsed.starKey).toBe(`star-${from}`);
    expect(browsed.focusedPosition).toBe(to);
    const next = reduce(browsed, act('select', to));
    expect(next).toMatchObject({ palaceId: to, starKey: null, focusedPosition: to, open: true, knowledgeOpen: false });
  }
});


it('owns knowledge visibility with the selected physical star and rejects obsolete chart actions', () => {
  const selected = reduce(INITIAL_INTERACTION, act('select', 3, { starKey: 'star-3', knowledge: true }));
  expect(selected).toMatchObject({ palaceId: 3, starKey: 'star-3', knowledgeOpen: true });
  const focused = reduce(selected, act('focus', 7));
  expect(focused.knowledgeOpen).toBe(true);
  const closed = reduce(focused, { type: 'knowledge_visibility', chart, open: false });
  expect(closed).toEqual({ ...focused, knowledgeOpen: false });
  expect(reduce(closed, { type: 'knowledge_visibility', chart, open: false })).toBe(closed);
  expect(reduce(closed, { type: 'knowledge_visibility', chart: { palaces: chart.palaces }, open: true })).toBe(closed);
  expect(reduce(closed, { type: 'knowledge_visibility', chart, open: 'true' })).toBe(closed);
  expect(reduce(selected, act('clear_star', 3)).knowledgeOpen).toBe(false);
  expect(reduce(selected, { type: 'close', chart }).knowledgeOpen).toBe(false);
  expect(reduce(selected, act('select', 3, { starKey: 'star-3' })).knowledgeOpen).toBe(false);
  expect(reduce(INITIAL_INTERACTION, act('select', 3, { knowledge: true })).knowledgeOpen).toBe(false);
});

it('whole-chart mode shares selection ownership, preserves independent focus and returns to ordinary palace/star shapes',()=>{
 const previous=reduce(INITIAL_INTERACTION,act('select',3,{starKey:'star-3'}));
 const whole=reduce(previous,{type:'select_chart',chart});
 expect(whole).toMatchObject({chart,wholeChart:true,palaceId:null,starKey:null,open:true,knowledgeOpen:false});
 const focused=reduce(whole,act('focus',8));expect(focused.wholeChart).toBe(true);expect(focused.open).toBe(true);
 const palace=reduce(focused,act('select',2));expect(palace).not.toHaveProperty('wholeChart');expect(palace.palaceId).toBe(2);
 const star=reduce(palace,act('select',2,{starKey:'star-2'}));expect(star.starKey).toBe('star-2');
 expect(reduce(star,act('clear_star',2))).toMatchObject({palaceId:2,starKey:null,open:true});
 expect(reduce(whole,{type:'close',chart}).open).toBe(false);
 expect(reduce(whole,{type:'clear_selection',chart})).toMatchObject({wholeChart:false,palaceId:null,open:false});
});
it('whole-chart mode rejects partial charts and resets when the committed chart identity changes',()=>{
 expect(reduce(INITIAL_INTERACTION,{type:'select_chart',chart:{palaces:{1:chart.palaces[1]}}})).toBe(INITIAL_INTERACTION);
 const old=reduce(INITIAL_INTERACTION,{type:'select_chart',chart}),nextChart={palaces:chart.palaces};
 const current=reduce(old,{type:'select_chart',chart:nextChart});expect(current.chart).toBe(nextChart);
 expect(reduce(current,{type:'close',chart})).toBe(current);
});

it('keeps private period inputs in the same chart owner across palace navigation and drops them on a new chart',()=>{
 const overview=reduce(INITIAL_INTERACTION,{type:'select_chart',chart});
 const value={chartId:'opaque-revision',draft:{profile:'explicit-profile',age:'13',date:''},selection:{requestId:'request-1'}};
 const chosen=reduce(overview,{type:'internal_period_selection',chart,value});
 expect(chosen.internalPeriod).toBe(value);
 const palace=reduce(chosen,act('select',3));expect(palace.internalPeriod).toBe(value);
 expect(reduce(palace,{type:'internal_period_selection',chart,value:{}})).toBe(palace);
 expect(reduce(palace,{type:'select_chart',chart}).internalPeriod).toBe(value);
 const other={palaces:chart.palaces};expect(reduce(chosen,{type:'select_chart',chart:other})).not.toHaveProperty('internalPeriod');
 expect(reduce(overview,{type:'internal_period_selection',chart:other,value})).toBe(overview);
});
