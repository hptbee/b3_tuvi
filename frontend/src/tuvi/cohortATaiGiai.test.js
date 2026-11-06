import{it,expect}from'vitest';import{mapSupportingStarIdentity,normalizeSupportingStarKnowledge}from'./starKnowledge';
it.each([['thien_tai','Thiên Tài'],['giai_than','Giải Thần']])('keeps %s knowledge withheld without draft leakage',(starId,displayName)=>{
 expect(mapSupportingStarIdentity({starId,name:displayName})).toEqual({starId,displayName});
 const b={schema:'b3.public-supporting-star-knowledge/1',starId,displayName,scope:'general',publication:{state:'withheld',audience:'public'}};
 expect(normalizeSupportingStarKnowledge(b,starId)).toEqual({status:'withheld'});
 expect(normalizeSupportingStarKnowledge({...b,content:{privateDraft:'never display'}},starId)).toEqual({status:'withheld'});
 expect(normalizeSupportingStarKnowledge({...b,starId:'thien_quy'},starId).status).not.toBe('available');
 expect(mapSupportingStarIdentity({name:'Phượng Các'})).toBeNull();
});
