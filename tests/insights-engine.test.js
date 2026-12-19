const assert=require("node:assert/strict");
const {summarize,scoreBand}=require("../insights-engine.js");
const s=summarize([
 {unitCode:"A",state:"PASSED",bestScore:80,mainAttempts:1,supplementaryAttempts:0},
 {unitCode:"B",state:"SUPPLEMENTARY_REQUIRED",bestScore:42,mainAttempts:1,supplementaryAttempts:0},
 {unitCode:"C",state:"UNIT_REPEAT_REQUIRED",bestScore:35,mainAttempts:1,supplementaryAttempts:1}
],10);
assert.equal(s.trackedUnits,3);
assert.equal(s.passedUnits,1);
assert.equal(s.completionRate,10);
assert.equal(s.averageBestScore,52.3);
assert.equal(s.attempts,4);
assert.equal(s.needsSupplementary,1);
assert.equal(s.needsUnitRepeat,1);
assert.equal(scoreBand(75),"Strong");
assert.equal(scoreBand(55),"Pass");
assert.equal(scoreBand(20),"Needs support");
assert.equal(scoreBand(null),"Not assessed");
console.log("KODARA Insights engine tests passed.");
