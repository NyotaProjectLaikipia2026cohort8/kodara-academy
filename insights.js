/* KODARA Insights student dashboard. All metrics come from authenticated Apps Script progress. */
(() => {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let loaded = false;
  function ensurePanel(){
    let panel=document.getElementById("kodaraInsightsPanel");
    if(panel)return panel;
    panel=document.createElement("section");
    panel.id="kodaraInsightsPanel";
    panel.className="panel";
    panel.style.margin="22px 0";
    panel.innerHTML='<div class="section-head"><div><h3>KODARA Insights</h3><p>Evidence-based learning analytics from your verified academy record.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="filter" id="insightsAdmin">Programme analytics · Admin</button><button class="filter" id="insightsRefresh">Refresh data ↻</button></div></div><div id="insightsContent"><p class="notice">Sign in to load your verified learning analytics.</p></div>';
    const main=document.querySelector(".main");
    const bottom=main&&main.querySelector(".bottom-grid");
    if(bottom)main.insertBefore(panel,bottom);else if(main)main.appendChild(panel);
    panel.querySelector("#insightsRefresh").addEventListener("click",()=>load(true));
    panel.querySelector("#insightsAdmin").addEventListener("click",loadAdmin);
    return panel;
  }
  function metric(label,value,note){
    return '<article class="stat"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong><em>'+esc(note)+'</em></article>';
  }
  function render(data){
    const content=document.getElementById("insightsContent");
    const units=Array.isArray(data.progress)?data.progress:[];
    const total=document.querySelectorAll("#unitGrid .unit").length || units.length;
    const s=window.KodaraInsightsEngine.summarize(units,total);
    const scoreRows=units.filter(x=>Number.isFinite(Number(x.bestScore))).sort((a,b)=>String(a.unitCode).localeCompare(String(b.unitCode)));
    const bars=scoreRows.length?scoreRows.map(x=>{
      const score=Math.max(0,Math.min(100,Number(x.bestScore)||0));
      return '<div style="display:grid;grid-template-columns:minmax(78px,120px) 1fr 42px;gap:10px;align-items:center;margin:9px 0"><small>'+esc(x.unitCode)+'</small><div style="height:9px;border-radius:9px;background:#252d46;overflow:hidden"><span style="display:block;width:'+score+'%;height:100%;background:linear-gradient(90deg,#7c3aed,#64e4e8);border-radius:9px"></span></div><b style="font-size:12px">'+score+'%</b></div>';
    }).join(""):'<p class="notice">No assessment scores have been synced yet. Complete an assessed unit to populate this chart.</p>';
    const states=[
      ["Passed",s.passedUnits],["Supplementary required",s.needsSupplementary],["Repeat unit required",s.needsUnitRepeat],
      ["Tracked units",s.trackedUnits]
    ];
    content.innerHTML='<div class="stats">'+
      metric("Unit completion",s.completionRate+"%","Passed units against the visible curriculum")+
      metric("Average best score",s.averageBestScore==null?"—":s.averageBestScore+"%","Across units with recorded scores")+
      metric("Assessment attempts",s.attempts,"Main and supplementary attempts")+
      metric("Highest best score",s.highestBestScore==null?"—":s.highestBestScore+"%","Best recorded unit result")+
      '</div><div class="bottom-grid" style="margin-top:18px"><section class="panel"><h3>Assessment performance</h3>'+bars+'</section><section class="panel"><h3>Progress breakdown</h3>'+states.map(x=>'<div class="task"><div><b>'+esc(x[0])+'</b></div><strong>'+x[1]+'</strong></div>').join("")+'<p class="notice">Scores and states are read from the authenticated student record. KODARA does not infer unsubmitted results.</p></section></div>';
    loaded=true;
  }
  async function loadAdmin(){
    const panel=ensurePanel(),content=panel.querySelector("#insightsContent");
    if(!sessionStorage.getItem("kodaraSessionToken")){
      content.innerHTML='<p class="notice">Sign in with an administrator account to access programme analytics.</p>';
      return false;
    }
    content.innerHTML='<p class="notice">Checking administrator permissions and loading aggregate programme data…</p>';
    try{
      const d=await window.KodaraAPI.getAdminAnalytics();
      const courses=(d.courses||[]).map(x=>'<div class="task"><div><b>'+esc(x.courseCode)+'</b><small>'+x.students+' unique students · '+x.activeEnrolments+' active enrolments</small></div><strong>'+x.enrolments+'</strong></div>').join('')||'<p class="notice">No programme enrolments recorded.</p>';
      const units=(d.curriculum&&d.curriculum.byUnit||[]).map(x=>'<div style="display:grid;grid-template-columns:minmax(90px,1fr) 2fr 45px;gap:8px;align-items:center;margin:8px 0"><small>'+esc(x.unitCode)+'</small><div style="height:8px;background:#252d46;border-radius:8px;overflow:hidden"><span style="display:block;width:'+(x.studentsTracked?Math.min(100,x.passed/x.studentsTracked*100):0)+'%;height:100%;background:linear-gradient(90deg,#7c3aed,#64e4e8)"></span></div><b>'+x.passed+'/'+x.studentsTracked+'</b></div>').join('')||'<p class="notice">No unit progress has been recorded.</p>';
      content.innerHTML='<div class="stats">'+
        metric("Registered students",d.students.total,"All student accounts")+
        metric("Active students",d.students.active,"Accounts currently active")+
        metric("Curriculum units",d.curriculum.units,"Units configured in the academy")+
        metric("Assessment attempts",d.assessments.attempts,"Recorded assessment submissions")+
        metric("Average score",d.assessments.averageScore==null?"—":d.assessments.averageScore+"%","Across submitted assessments")+
        metric("Assessment pass rate",d.assessments.passRate+"%","Passed attempts / all attempts")+
        '</div><div class="bottom-grid" style="margin-top:18px"><section class="panel"><h3>Programme enrolments</h3>'+courses+'</section><section class="panel"><h3>Unit progression</h3>'+units+'</section></div><p class="notice">Aggregate administrator view · generated '+esc(d.generatedAt)+' · no student names, emails or individual records are exposed.</p>';
      return true;
    }catch(e){
      content.innerHTML='<p class="notice">'+esc(e.message||"Administrator analytics could not be loaded.")+'</p>';
      return false;
    }
  }
  async function load(force){
    const panel=ensurePanel(),content=panel.querySelector("#insightsContent");
    if(!sessionStorage.getItem("kodaraSessionToken")){
      content.innerHTML='<p class="notice">Sign in to view your verified progress and assessment analytics.</p>';
      return false;
    }
    content.innerHTML='<p class="notice">Loading your verified learning record…</p>';
    try{const data=await window.KodaraAPI.getMyProgress();render(data);return true;}
    catch(e){content.innerHTML='<p class="notice">'+esc(e.message||"Analytics could not be loaded.")+'</p>';return false;}
  }
  function open(){const p=ensurePanel();p.scrollIntoView({behavior:"smooth",block:"start"});return load(!loaded);}
  window.KodaraInsights={open,refresh:()=>load(true)};
})();
