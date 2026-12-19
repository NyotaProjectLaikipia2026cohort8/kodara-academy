/* KODARA Insights: deterministic summaries from server-verified progress only. */
(function(root){
  "use strict";
  function summarize(progress,totalUnits){
    const rows=Array.isArray(progress)?progress:[];
    const passed=rows.filter(x=>x&&x.state==="PASSED");
    const scores=rows.map(x=>Number(x.bestScore)).filter(x=>Number.isFinite(x)&&x>=0&&x<=100);
    const attempts=rows.reduce((n,x)=>n+(Number(x.mainAttempts)||0)+(Number(x.supplementaryAttempts)||0),0);
    return {
      trackedUnits:rows.length,
      totalUnits:Number.isFinite(Number(totalUnits))?Math.max(0,Number(totalUnits)):rows.length,
      passedUnits:passed.length,
      completionRate:totalUnits>0?Math.round(passed.length/totalUnits*100):0,
      averageBestScore:scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length*10)/10:null,
      highestBestScore:scores.length?Math.max.apply(null,scores):null,
      attempts,
      supplementaryAttempts:rows.reduce((n,x)=>n+(Number(x.supplementaryAttempts)||0),0),
      needsSupplementary:rows.filter(x=>x&&x.state==="SUPPLEMENTARY_REQUIRED").length,
      needsUnitRepeat:rows.filter(x=>x&&x.state==="UNIT_REPEAT_REQUIRED").length,
      passed
    };
  }
  function scoreBand(score){
    if(score==null)return "Not assessed";
    if(score>=70)return "Strong";
    if(score>=50)return "Pass";
    return "Needs support";
  }
  root.KodaraInsightsEngine={summarize,scoreBand};
  if(typeof module!=="undefined"&&module.exports)module.exports={summarize,scoreBand};
})(typeof globalThis!=="undefined"?globalThis:this);
