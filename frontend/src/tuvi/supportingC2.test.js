import {it,expect} from 'vitest';
import {mapSupportingStarIdentity,normalizeSupportingStarKnowledge} from './starKnowledge';

it.each([['thien_thuong','Thiên Thương'],['thien_su','Thiên Sứ']])('keeps registered %s withheld and requires exact identity', (starId,displayName)=>{
 expect(mapSupportingStarIdentity({starId,name:displayName})).toEqual({starId,displayName});
 expect(mapSupportingStarIdentity({starId,name:displayName==='Thiên Sứ'?'Thiên Thương':'Thiên Sứ'})).toBeNull();
 expect(mapSupportingStarIdentity({name:displayName})).toBeNull();
 const body={schema:'b3.public-supporting-star-knowledge/1',starId,displayName,scope:'general',publication:{state:'withheld',audience:'public'}};
 expect(normalizeSupportingStarKnowledge(body,starId)).toEqual({status:'withheld'});
 expect(normalizeSupportingStarKnowledge({...body,content:{privateDraft:'never display'}},starId)).toEqual({status:'withheld'});
 const wrong=starId==='thien_su'?'thien_thuong':'thien_su';
 expect(normalizeSupportingStarKnowledge(body,wrong).status).not.toBe('available');
 expect(normalizeSupportingStarKnowledge({...body,publication:{state:'released',audience:'public'}},starId).status).not.toBe('available');
});
