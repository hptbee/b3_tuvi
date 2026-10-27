import{expectedOn}from'../../../../backend/test/fixtures/b3Utc7References.mjs';import{local}from'./common.mjs';
export {expectedOn};
export function contexts(){return local('fixtures.authored.json').map(f=>{if(f.timezone!=='UTC+07:00'||f.calendarConvention!=='b3-vietnamese-utc7/v1'||f.yearBoundary!=='LUNAR_NEW_YEAR')throw Error('INPUT_NOT_EVALUABLE:convention');const c=expectedOn(f.solar);if(c.certainty!=='DECIDED')throw Error('INPUT_NOT_EVALUABLE:calendar');return{...f,lunar:c.lunar,certainty:c.certainty,calendarEvidence:c.level,stem:(c.lunar.year-4)%10,branch:(c.lunar.year-4)%12};});}
