import {it,expect} from 'vitest';
import {mapSupportingStarIdentity,normalizeSupportingStarKnowledge} from './starKnowledge';
it.each([['thien_tru','Thiên Trù'],['thien_tho','Thiên Thọ']])('accepts registered %s without exposing withheld draft', (starId,displayName)=>{
 expect(mapSupportingStarIdentity({starId,name:displayName})).toEqual({starId,displayName});
 const b={schema:'b3.public-supporting-star-knowledge/1',starId,displayName,scope:'general',publication:{state:'withheld',audience:'public'}};
 expect(normalizeSupportingStarKnowledge(b,starId)).toEqual({status:'withheld'});
 expect(normalizeSupportingStarKnowledge({...b,content:{privateDraft:'never display'}},starId)).toEqual({status:'withheld'});
 expect(normalizeSupportingStarKnowledge({...b,starId:'thien_quan'},starId).status).not.toBe('available');
 expect(normalizeSupportingStarKnowledge(b,'thien_quan')).toEqual({status:'invalid_response'}); expect(normalizeSupportingStarKnowledge(b,'quan_phu_1ee7')).toEqual({status:'unsupported'});

});
