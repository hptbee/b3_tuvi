// Independent research arithmetic, never imported by application code. No backend/src imports.
export const mod=n=>(n%12+12)%12;
const validBranch=n=>Number.isInteger(n)&&n>=0&&n<12;
export function major(f,age,offset){
 if(![0,1].includes(offset))throw Error('unknown anchor');
 if(age==null)return {status:'NOT_EVALUABLE',reason:'MISSING_NOMINAL_AGE'};
 if(!Number.isInteger(age)||age<1||age>125||!validBranch(f.menh)||![2,3,4,5,6].includes(f.cuc)||!['male','female'].includes(f.sex)||!Number.isInteger(f.stem)||f.stem<0||f.stem>9)throw Error('invalid major operands');
 if(offset===1&&f.lunar?.leap&&f.lunar.day<15)return {status:'BLOCKED',reason:'CLASSICAL_NATAL_CONVENTION_CONFLICT'};
 const k=Math.floor((age-f.cuc)/10);if(k<0)return {status:'NOT_APPLIED',reason:'before_first_period'};if(k>11)return {status:'NOT_APPLIED',reason:'after_last_period'};
 const d=(f.sex==='male')===(f.stem%2===0)?1:-1;
 return {status:'SOURCE_RULE_DERIVED',branch:mod(f.menh+d*(k+offset)),periodIndex:k,startAge:f.cuc+10*k,endAge:f.cuc+10*k+9,direction:d};
}
export function minor(f,age){if(age==null)return null;if(!validBranch(f.branch)||!['male','female'].includes(f.sex)||!Number.isInteger(age)||age<1||age>120)throw Error('invalid minor operands');const start=[10,7,4,1][f.branch%4];return mod(start+(f.sex==='male'?1:-1)*(age-1));}
export function annual(stem,branch){if(!Number.isInteger(stem)||stem<0||stem>9||!validBranch(branch))throw Error('invalid annual operands');const loc=[2,3,5,6,5,6,8,9,11,0][stem];return {loc,kinh:mod(loc+1),da:mod(loc-1),tang:mod(branch+2),bach:mod(branch+8),khoc:mod(6-branch),hu:mod(6+branch),ma:[2,11,8,5][branch%4]};}
// Domain proposal semantics: MATCH is research tree truth, never a runtime applicability/release status.
export function sameBranch(a,b){return a==null||b==null?'NOT_EVALUABLE':validBranch(a)&&validBranch(b)?(a===b?'MATCH':'NO_MATCH'):'NOT_EVALUABLE';}
