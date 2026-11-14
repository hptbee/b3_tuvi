import {it,expect} from 'vitest';
import {mapSupportingStarIdentity,normalizeSupportingStarKnowledge} from './starKnowledge';

it('recognizes only the registered Quốc Ấn identity and keeps withheld content unavailable',()=>{
 expect(mapSupportingStarIdentity({starId:'quoc_an',name:'Quốc Ấn'})).toEqual({starId:'quoc_an',displayName:'Quốc Ấn'});
 const body={schema:'b3.public-supporting-star-knowledge/1',starId:'quoc_an',displayName:'Quốc Ấn',scope:'general',publication:{state:'withheld',audience:'public'}};
 expect(normalizeSupportingStarKnowledge(body,'quoc_an')).toEqual({status:'withheld'});
 expect(normalizeSupportingStarKnowledge({...body,content:{privateDraft:'never display'}},'quoc_an')).toEqual({status:'withheld'});
 expect(normalizeSupportingStarKnowledge({...body,starId:'thien_quan'},'quoc_an').status).not.toBe('available');
 expect(normalizeSupportingStarKnowledge(body,'thien_quan')).toEqual({status:'invalid_response'});
 expect(normalizeSupportingStarKnowledge(body,'quan_phu_1ee7')).toEqual({status:'unsupported'});
 expect(mapSupportingStarIdentity({name:'Ấn'})).toBeNull();
});
