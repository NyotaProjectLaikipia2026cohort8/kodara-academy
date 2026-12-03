/* KODARA assessment rules. UI helper only; server is authoritative. */
(function(root){"use strict";
const STATES=Object.freeze({LOCKED:"LOCKED",IN_PROGRESS:"IN_PROGRESS",SUPPLEMENTARY_REQUIRED:"SUPPLEMENTARY_REQUIRED",UNIT_REPEAT_REQUIRED:"UNIT_REPEAT_REQUIRED",PASSED:"PASSED"});
function score(n){n=Number(n);if(!Number.isFinite(n)||n<0||n>100)throw Error("Score must be 0–100.");return Math.round(n*100)/100;}
function evaluateAttempt(mark,type,passMark){mark=score(mark);passMark=passMark==null?50:score(passMark);if(!["MAIN","SUPPLEMENTARY"].includes(type))throw Error("Invalid attempt type.");if(mark>=passMark)return{passed:true,state:STATES.PASSED,next:"UNLOCK_NEXT_UNIT"};return type==="MAIN"?{passed:false,state:STATES.SUPPLEMENTARY_REQUIRED,next:"TAKE_SUPPLEMENTARY"}:{passed:false,state:STATES.UNIT_REPEAT_REQUIRED,next:"REPEAT_WHOLE_UNIT"};}
function canOpenUnit(i,p){return Number.isInteger(i)&&i>=0&&(i===0||!!(p&&p[i-1]&&p[i-1].state===STATES.PASSED));}
function certificateEligibility(units,p){return Array.isArray(units)&&units.length>0&&Array.isArray(p)&&units.every((u,i)=>p[i]&&p[i].unitCode===u.code&&p[i].state===STATES.PASSED);}
const api={STATES,evaluateAttempt,canOpenUnit,certificateEligibility};if(typeof module!=="undefined"&&module.exports)module.exports=api;root.KodaraAssessment=api;
})(typeof globalThis!=="undefined"?globalThis:this);