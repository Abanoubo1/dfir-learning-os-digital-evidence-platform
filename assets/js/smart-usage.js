(function(){
  "use strict";
  const BASE_PREFIX = "dfir-final-inline-v1-";
  const SMART_PREFIX = "dfir-smart-usage-";
  const $ = s => document.querySelector(s);
  const esc = s => String(s??"").replace(/[&<>'"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]));
  const get = (k,f=null)=>{try{const v=localStorage.getItem(SMART_PREFIX+k);return v==null?f:JSON.parse(v)}catch{return f}};
  const set = (k,v)=>localStorage.setItem(SMART_PREFIX+k,JSON.stringify(v));
  const bget = k => {try{return JSON.parse(localStorage.getItem(BASE_PREFIX+k)||"false")}catch{return false}};
  const download=(name,text,type="application/json")=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),500)};
  let templates=[];
  const trackNames=["Core DFIR","Mobile Forensics","Network Forensics","Malware Analysis"];

  function safeYears(){try{return typeof YEARS!=="undefined"?YEARS:[]}catch{return []}}
  function computeTrackStats(){
    const stats=trackNames.map(name=>({name,total:0,done:0,pct:0}));
    safeYears().forEach(y=>y.months?.forEach(m=>m.weeks?.forEach(w=>w.tracks?.forEach((t,ti)=>{
      const st=stats[ti]||stats[0]; const tid=`${m.id}-${w.id}-track-${ti}`;
      st.total++; if(bget(tid)) st.done++;
      for(let d=1;d<=7;d++){st.total++; if(bget(`${tid}-d${d}`)) st.done++}
    }))));
    stats.forEach(s=>s.pct=s.total?Math.round(s.done/s.total*100):0);
    return stats;
  }
  function allDoneCount(){
    let total=0,done=0;
    computeTrackStats().forEach(s=>{total+=s.total;done+=s.done});
    return {total,done,pct:total?Math.round(done/total*100):0};
  }
  function weakestTrack(){return [...computeTrackStats()].sort((a,b)=>a.pct-b.pct)[0]||{name:"Core DFIR",pct:0,total:0,done:0}}
  function strongestTrack(){return [...computeTrackStats()].sort((a,b)=>b.pct-a.pct)[0]||{name:"Core DFIR",pct:0,total:0,done:0}}
  function renderWeakness(){
    const root=$("#weaknessRoot"); if(!root)return;
    const stats=computeTrackStats(); const weak=weakestTrack(); const strong=strongestTrack();
    const advice = weak.pct<25 ? "ابدأ بمهام قراءة + Lab بسيط لهذا المسار." : weak.pct<60 ? "اختر Case واحد وركز على تطبيق عملي." : "أنت قريب من التوازن؛ ركز على التوثيق والتقرير.";
    root.innerHTML=`
      <div class="smart-grid">
        <div class="smart-card"><h3><i class="fa-solid fa-triangle-exclamation"></i> أضعف Track</h3><div class="smart-metric">${esc(weak.name)}</div><p class="smart-muted">${weak.pct}% مكتمل — ${esc(advice)}</p></div>
        <div class="smart-card"><h3><i class="fa-solid fa-trophy"></i> أقوى Track</h3><div class="smart-metric">${esc(strong.name)}</div><p class="smart-muted">${strong.pct}% مكتمل — حافظ على الزخم.</p></div>
        <div class="smart-card"><h3><i class="fa-solid fa-chart-simple"></i> Track Balance</h3><div class="smart-list">${stats.map(s=>`<div><div class="smart-muted">${esc(s.name)} <b>${s.pct}%</b></div><div class="smart-bar-wrap"><div class="smart-bar" style="width:${s.pct}%"></div></div></div>`).join("")}</div></div>
      </div>`;
  }
  function collectPendingTasks(trackName,limit=21){
    const tasks=[]; const ti=Math.max(0,trackNames.indexOf(trackName));
    safeYears().forEach(y=>y.months?.forEach(m=>m.weeks?.forEach(w=>{
      const t=w.tracks?.[ti]; if(!t)return; const tid=`${m.id}-${w.id}-track-${ti}`;
      if(!bget(tid)) tasks.push({type:"Track",month:m.title,week:w.title,title:t.objective||t.deliverable||trackName,key:tid});
      (t.daily||[]).forEach((text,i)=>{const key=`${tid}-d${i+1}`; if(!bget(key)) tasks.push({type:`Day ${i+1}`,month:m.title,week:w.title,title:text,key});});
    })));
    return tasks.slice(0,limit);
  }
  function generatePlan(){
    const weak=weakestTrack(); const pending=collectPendingTasks(weak.name,21); const days=[];
    for(let d=0;d<7;d++) days.push({day:d+1,track:weak.name,tasks:pending.slice(d*3,d*3+3)});
    set("lastPlan",{created:new Date().toISOString(),weak,days}); renderPlan();
  }
  function renderPlan(){
    const root=$("#planRoot"); if(!root)return; const plan=get("lastPlan",null);
    if(!plan){root.innerHTML='<p class="smart-muted">اضغط Generate My Plan لإنشاء خطة 7 أيام بناءً على أضعف Track.</p>';return}
    root.innerHTML=`<p class="smart-muted">الخطة مبنية على: <b>${esc(plan.weak.name)}</b> — تاريخ الإنشاء: ${new Date(plan.created).toLocaleString("ar-EG")}</p><div class="smart-list">${plan.days.map(day=>`<div class="smart-item smart-plan-day"><div class="smart-day-badge">${day.day}</div><div><b>اليوم ${day.day}</b><div class="smart-muted">${esc(day.track)}</div>${day.tasks.map(t=>`<div>• ${esc(t.title)} <span class="smart-chip">${esc(t.type)}</span></div>`).join("")||'<span class="smart-muted">لا توجد مهام متبقية لهذا المسار.</span>'}</div><button class="btn" data-copy-day="${day.day}">Copy</button></div>`).join("")}</div>`;
  }
  let timerInt=null, timerStart=0, elapsedBefore=0;
  function sessions(){return get("timeSessions",[])}
  function saveSession(minutes,note="Manual study session"){const arr=sessions();arr.push({id:Date.now(),date:new Date().toISOString(),minutes:Math.max(1,Math.round(minutes)),note:String(note).slice(0,140)});set("timeSessions",arr);renderTime()}
  function renderTime(){
    const root=$("#timeRoot"); if(!root)return; const arr=sessions(); const total=arr.reduce((a,b)=>a+(b.minutes||0),0); const days={}; arr.forEach(s=>{const d=s.date.slice(0,10);days[d]=(days[d]||0)+s.minutes}); const vals=Object.values(days); const avg=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):0; const best=vals.length?Math.max(...vals):0;
    root.innerHTML=`<div class="smart-grid"><div class="smart-card"><h3><i class="fa-solid fa-clock"></i> Total Study</h3><div class="smart-metric">${Math.floor(total/60)}h ${total%60}m</div></div><div class="smart-card"><h3><i class="fa-solid fa-calendar-day"></i> Daily Average</h3><div class="smart-metric">${avg}m</div></div><div class="smart-card"><h3><i class="fa-solid fa-star"></i> Best Day</h3><div class="smart-metric">${best}m</div></div></div><div class="timer-panel"><div class="timer-display" id="smartTimer">00:00:00</div><button class="btn success" id="timerStartBtn">Start</button><button class="btn" id="timerStopBtn">Stop & Save</button></div><div class="smart-actions"><input id="manualMinutes" type="number" min="1" placeholder="Minutes"><button class="btn primary" id="manualAddTime">Add Time</button><button class="btn danger" id="clearTime">Clear Time</button></div>`;
  }
  function tick(){const sec=Math.floor((elapsedBefore + (Date.now()-timerStart))/1000); const h=String(Math.floor(sec/3600)).padStart(2,"0"),m=String(Math.floor(sec%3600/60)).padStart(2,"0"),s=String(sec%60).padStart(2,"0"); const el=$("#smartTimer"); if(el)el.textContent=`${h}:${m}:${s}`}
  function portfolioText(){
    const p=allDoneCount(), weak=weakestTrack(), strong=strongestTrack(), time=sessions().reduce((a,b)=>a+(b.minutes||0),0);
    const reports=["reportCase","reportScope","reportEvidence","reportMethod","reportFindings","reportConclusion"].map(k=>({k,v:localStorage.getItem(BASE_PREFIX+k)}));
    return `DFIR Academic Portfolio\nGenerated: ${new Date().toISOString()}\n\nProgress: ${p.pct}% (${p.done}/${p.total})\nStrongest Track: ${strong.name} (${strong.pct}%)\nWeakest Track: ${weak.name} (${weak.pct}%)\nStudy Time: ${Math.floor(time/60)}h ${time%60}m\n\nReport Draft Fields:\n${reports.map(r=>`- ${r.k}: ${r.v?"Available":"Empty"}`).join("\n")}\n\nRecommendation:\nFocus next on ${weak.name}, complete one case, then export a final report PDF.`;
  }
  function renderPortfolio(){const root=$("#portfolioRoot"); if(!root)return; root.innerHTML=`<div class="smart-actions"><button class="btn primary" id="exportPortfolioJson">Export Portfolio JSON</button><button class="btn purple" id="exportPortfolioTxt">Export Portfolio TXT</button><button class="btn" id="copyPortfolio">Copy Summary</button></div><div class="report-box portfolio-box" id="portfolioPreview">${esc(portfolioText())}</div>`}
  async function loadTemplates(){try{templates=await fetch("assets/data/report_templates.json").then(r=>r.json())}catch{templates=[]}renderTemplates()}
  function renderTemplates(){
    const root=$("#templatesRoot"); if(!root)return;
    root.innerHTML=`<div class="template-selector"><select id="templateSelect">${templates.map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join("")}</select><button class="btn success" id="applyTemplate">Apply Template</button></div><p class="smart-muted">اختر قالبًا وسيتم ملء حقول التقرير الحالية. يمكنك التعديل بعد ذلك.</p>`;
  }
  function applyTemplate(){const id=$("#templateSelect")?.value; const t=templates.find(x=>x.id===id); if(!t)return; const map={reportCase:t.case,reportScope:t.scope,reportEvidence:t.evidence,reportMethod:t.method,reportFindings:t.findings,reportConclusion:t.conclusion}; Object.entries(map).forEach(([id,val])=>{const el=document.getElementById(id); if(el){el.value=val; el.dispatchEvent(new Event("input",{bubbles:true}))}}); document.querySelector('[data-tab="report"]')?.click();}
  function inject(){
    if(document.getElementById("smart-tools"))return;
    const nav=$('nav.tabs'); const dash=$("#dashboard"); if(!nav||!dash)return;
    nav.insertAdjacentHTML("beforeend",'<button class="tab" data-tab="smart-tools"><i class="fa-solid fa-wand-magic-sparkles"></i> Smart Tools</button>');
    dash.insertAdjacentHTML("afterend",`<section id="smart-tools" class="pane"><h2 class="section-title"><i class="fa-solid fa-wand-magic-sparkles"></i> Smart Tools / أدوات الاستخدام الذكي</h2><div class="card"><h2>1) Weakness Analyzer</h2><div id="weaknessRoot"></div></div><div class="card" style="margin-top:16px"><h2>2) Smart Study Plan Generator</h2><div class="smart-actions"><button class="btn primary" id="generatePlanBtn">Generate My Plan</button><button class="btn" id="copyPlanBtn">Copy Plan</button></div><div id="planRoot" class="smart-list"></div></div><div class="card" style="margin-top:16px"><h2>3) Time Tracking</h2><div id="timeRoot"></div></div><div class="card" style="margin-top:16px"><h2>4) Export Portfolio</h2><div id="portfolioRoot"></div></div><div class="card" style="margin-top:16px"><h2>5) Report Templates</h2><div id="templatesRoot"></div></div></section>`);
    nav.querySelectorAll(".tab").forEach(b=>{if(b.dataset.smartBound)return;b.dataset.smartBound="1";b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));document.querySelectorAll(".pane").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.getElementById(b.dataset.tab)?.classList.add("active"); if(b.dataset.tab==="smart-tools") refreshAll();});});
  }
  function refreshAll(){renderWeakness();renderPlan();renderTime();renderPortfolio();renderTemplates()}
  document.addEventListener("click",e=>{
    if(e.target.closest("#generatePlanBtn")){generatePlan()}
    if(e.target.closest("#copyPlanBtn")){navigator.clipboard?.writeText(JSON.stringify(get("lastPlan",{}),null,2))}
    const copy=e.target.closest("[data-copy-day]"); if(copy){const d=Number(copy.dataset.copyDay); const p=get("lastPlan",null); const day=p?.days?.find(x=>x.day===d); navigator.clipboard?.writeText((day?.tasks||[]).map(t=>`- ${t.title}`).join("\n"));}
    if(e.target.closest("#timerStartBtn")){if(!timerInt){timerStart=Date.now(); timerInt=setInterval(tick,500); tick();}}
    if(e.target.closest("#timerStopBtn")){if(timerInt){clearInterval(timerInt);timerInt=null; const mins=(elapsedBefore+(Date.now()-timerStart))/60000; elapsedBefore=0; saveSession(mins,"Tracked session");}}
    if(e.target.closest("#manualAddTime")){const n=Number($("#manualMinutes")?.value||0); if(n>0)saveSession(n,"Manual time")}
    if(e.target.closest("#clearTime")){if(confirm("Clear study time history?")){set("timeSessions",[]);renderTime();}}
    if(e.target.closest("#exportPortfolioJson")){const data={summary:portfolioText(),progress:allDoneCount(),tracks:computeTrackStats(),timeSessions:sessions(),created:new Date().toISOString()}; download("dfir-portfolio.json",JSON.stringify(data,null,2));}
    if(e.target.closest("#exportPortfolioTxt")){download("dfir-portfolio.txt",portfolioText(),"text/plain")}
    if(e.target.closest("#copyPortfolio")){navigator.clipboard?.writeText(portfolioText())}
    if(e.target.closest("#applyTemplate")){applyTemplate()}
  });
  document.addEventListener("change",e=>{if(e.target.classList?.contains("task-check"))setTimeout(refreshAll,60)});
  document.addEventListener("DOMContentLoaded",()=>{inject();loadTemplates();setTimeout(refreshAll,300)});
})();
