(function(){
  'use strict';
  const KEY='dfir-investigation-studio-v1';
  const todayKey=()=>new Date().toISOString().slice(0,10);
  const sanitize=(v)=>String(v??'').replace(/[<>]/g,'').trim().slice(0,5000);
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
  const save=(s)=>localStorage.setItem(KEY,JSON.stringify(s));
  const byId=(id)=>document.getElementById(id);
  const state=Object.assign({notes:{},mistakes:[],hypotheses:[],timeline:[],findings:[],workflow:{},court:{},thinking:{}},load());
  function persist(){save(state)}
  const thinkingQuestions=[
    'ما أول خطوة توثيق يجب تنفيذها قبل لمس الدليل الرقمي؟ ولماذا؟',
    'إذا كانت الـ logs محذوفة، ما مصادر الأدلة البديلة التي ستبحث عنها؟',
    'كيف تشرح للقاضي الفرق بين artifact و indicator بدون مصطلحات تقنية معقدة؟',
    'ما المخاطر القانونية لو تم التحليل على النسخة الأصلية بدل نسخة forensic image؟',
    'كيف تثبت أن Hash الدليل لم يتغير من وقت الاستلام إلى وقت التقرير؟',
    'ما الفرضية التي ستضعها لو وجدت اتصال DNS مشبوهًا بدون ملف تنفيذي واضح؟',
    'كيف تفرق بين نشاط مستخدم طبيعي ونشاط Malware اعتمادًا على Timeline؟'
  ];
  const courtPrompts=[
    'محامي الخصم يقول إن الدليل قابل للتلاعب. كيف ترد فنيًا وقانونيًا؟',
    'القاضي يسألك: لماذا اخترت هذه الأداة تحديدًا؟ ما إجابتك؟',
    'كيف تشرح Chain of Custody في فقرة قصيرة قابلة للفهم؟',
    'ما نقطة الضعف الأقوى في تقريرك الحالي؟ وكيف تقلل أثرها؟',
    'هل الدليل الذي اعتمدت عليه مباشر أم قرينة مساعدة؟ وضح السبب.'
  ];
  const legalQuestions=[
    'هل نطاق الفحص محدد ومكتوب؟',
    'هل يوجد Chain of Custody واضح؟',
    'هل تم حساب Hash قبل وبعد التحليل؟',
    'هل تم استخدام نسخة عمل لا الأصل؟',
    'هل الاستنتاجات مرتبطة بأدلة قابلة للتحقق؟'
  ];
  const workflowStages=[
    ['acquisition','Acquisition / التحفظ والاستخلاص','سجل المصدر، الأداة، الوقت، الشخص المسؤول، والـ hash.'],
    ['analysis','Analysis / التحليل','افحص artifacts بدون تعديل الدليل واكتب خطوات قابلة للتكرار.'],
    ['correlation','Correlation / الربط الزمني','اربط الأحداث من مصادر متعددة في timeline واحد.'],
    ['reporting','Reporting / التقرير','اكتب النتائج، القيود، المنهجية، والخلاصة القانونية.']
  ];
  function getCases(){
    return (window.CASES||window.cases||[]).map((c,i)=>({id:c.id||('case-'+i),title:c.title||c.name||('Case '+(i+1)),raw:c}));
  }
  async function ensureCases(){
    if(getCases().length) return getCases();
    try{const r=await fetch('assets/data/cases.json'); window.CASES=await r.json();}catch(e){window.CASES=[]}
    return getCases();
  }
  function selectedCase(){return byId('studioCase')?.value||'general'}
  function selectedCaseTitle(){const sel=byId('studioCase');return sel?.selectedOptions?.[0]?.textContent||'General Case'}
  function fillReportFromStudio(){
    const cid=selectedCase(), note=state.notes[cid]||{}, timeline=state.timeline.filter(x=>x.caseId===cid), findings=state.findings.filter(x=>x.caseId===cid);
    const set=(id,v)=>{const el=byId(id); if(el){el.value=v; el.dispatchEvent(new Event('input',{bubbles:true}));}};
    set('reportCase', selectedCaseTitle());
    set('reportScope', note.scope||'Scope defined from Investigation Studio.');
    set('reportEvidence', [note.evidence||'', ...timeline.map(t=>`${t.time} - ${t.event} [${t.source}]`)].filter(Boolean).join('\n'));
    set('reportMethod', workflowStages.map(([id,title])=>`- ${title}: ${state.workflow[cid]?.[id]?'Done':'Pending'}`).join('\n'));
    set('reportFindings', findings.map(f=>`- ${f.finding}\n  Explain: ${f.explain}\n  Evidence: ${f.evidence}`).join('\n') || note.conclusion || '');
    set('reportConclusion', note.conclusion||'');
    document.querySelector('[data-tab=report]')?.click();
  }
  function renderThinking(){
    const idx=Math.abs(todayKey().split('').reduce((a,c)=>a+c.charCodeAt(0),0))%thinkingQuestions.length;
    const q=thinkingQuestions[idx];
    byId('thinkingQuestion').textContent=q;
    byId('thinkingAnswer').value=state.thinking[todayKey()]||'';
  }
  function renderLegal(){
    const cid=selectedCase();
    const box=byId('legalChecklist'); if(!box) return;
    const l=state.legal||{}; const current=l[cid]||{};
    box.innerHTML=legalQuestions.map((q,i)=>`<label class="studio-stage ${current[i]?'done':''}"><input type="checkbox" data-legal="${i}" ${current[i]?'checked':''}><span>${q}</span><span class="studio-badge ${current[i]?'good':'warn'}">${current[i]?'OK':'Review'}</span></label>`).join('');
  }
  function renderMistakes(){
    const root=byId('mistakeList'); if(!root) return;
    const counts={}; state.mistakes.forEach(m=>counts[m.type]=(counts[m.type]||0)+1);
    byId('mistakeStats').innerHTML=Object.keys(counts).length?Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span class="studio-badge warn">${k}: ${v}</span>`).join(''):'<span class="studio-muted">لا توجد أخطاء مسجلة بعد.</span>';
    root.innerHTML=state.mistakes.slice().reverse().slice(0,12).map((m,i)=>`<div class="studio-item"><strong>${m.type}</strong><small>${m.date} - ${m.severity}</small><p>${m.note}</p><button class="btn danger" data-del-mistake="${state.mistakes.length-1-i}">Delete</button></div>`).join('');
  }
  function renderNotebook(){
    const cid=selectedCase(); const n=state.notes[cid]||{};
    ['scope','notes','evidence','hypothesis','conclusion'].forEach(k=>{const el=byId('note_'+k); if(el) el.value=n[k]||''});
  }
  function renderHypotheses(){
    const cid=selectedCase(); const root=byId('hypothesisList'); if(!root) return;
    root.innerHTML=state.hypotheses.filter(h=>h.caseId===cid).slice().reverse().map(h=>`<div class="studio-item"><strong>${h.hypothesis}</strong><small>Artifact: ${h.artifact}</small><p>Evidence: ${h.evidence}</p></div>`).join('')||'<p class="studio-muted">لا توجد فرضيات محفوظة لهذه الحالة.</p>';
  }
  function renderWorkflow(){
    const cid=selectedCase(); const wf=state.workflow[cid]||{};
    byId('workflowRoot').innerHTML=workflowStages.map(([id,title,desc],i)=>`<label class="studio-stage ${wf[id]?'done':''}"><input type="checkbox" data-workflow="${id}" ${wf[id]?'checked':''}><span><strong>${i+1}. ${title}</strong><small>${desc}</small></span><span class="studio-badge ${wf[id]?'good':'warn'}">${wf[id]?'Done':'Pending'}</span></label>`).join('');
  }
  function renderTimeline(){
    const cid=selectedCase(); const root=byId('timelineList'); if(!root) return;
    const items=state.timeline.filter(t=>t.caseId===cid).sort((a,b)=>String(a.time).localeCompare(String(b.time)));
    root.innerHTML=items.map(t=>`<div class="timeline-entry"><strong>${t.time||'No time'}</strong><p>${t.event}</p><small>Source: ${t.source} | Confidence: ${t.confidence}</small></div>`).join('')||'<p class="studio-muted">ابدأ بإضافة أحداث لبناء Timeline.</p>';
  }
  function renderFindings(){
    const cid=selectedCase(); const root=byId('findingList'); if(!root) return;
    root.innerHTML=state.findings.filter(f=>f.caseId===cid).slice().reverse().map(f=>`<div class="studio-item"><strong>${f.finding}</strong><p>${f.explain}</p><small>Evidence: ${f.evidence}</small></div>`).join('')||'<p class="studio-muted">لا توجد Findings مشروحة بعد.</p>';
  }
  function renderCourt(){
    const cid=selectedCase(); const idx=(new Date().getDate()+cid.length)%courtPrompts.length;
    byId('courtPrompt').textContent=courtPrompts[idx];
    byId('courtAnswer').value=state.court[cid]||'';
  }
  function renderAll(){renderThinking();renderLegal();renderMistakes();renderNotebook();renderHypotheses();renderWorkflow();renderTimeline();renderFindings();renderCourt();}
  async function init(){
    const cases=await ensureCases();
    const sel=byId('studioCase'); if(sel){ sel.innerHTML='<option value="general">General / عام</option>'+cases.map(c=>`<option value="${sanitize(c.id)}">${sanitize(c.title)}</option>`).join(''); }
    renderAll();
    document.addEventListener('click',e=>{
      const t=e.target;
      if(t.id==='saveThinking'){state.thinking[todayKey()]=sanitize(byId('thinkingAnswer').value);persist();alert('تم حفظ Thinking Mode لليوم.');}
      if(t.id==='saveNotebook'){const cid=selectedCase(); state.notes[cid]={scope:sanitize(byId('note_scope').value),notes:sanitize(byId('note_notes').value),evidence:sanitize(byId('note_evidence').value),hypothesis:sanitize(byId('note_hypothesis').value),conclusion:sanitize(byId('note_conclusion').value),updated:new Date().toISOString()};persist();renderNotebook();alert('تم حفظ Case Notebook.');}
      if(t.id==='addHypothesis'){const h=sanitize(byId('hypothesisText').value), ev=sanitize(byId('hypothesisEvidence').value), ar=sanitize(byId('hypothesisArtifact').value); if(!h||!ev||!ar){alert('لا يمكن حفظ الفرضية بدون Hypothesis + Evidence + Artifact.');return;} state.hypotheses.push({caseId:selectedCase(),hypothesis:h,evidence:ev,artifact:ar,date:new Date().toISOString()}); persist(); ['hypothesisText','hypothesisEvidence','hypothesisArtifact'].forEach(id=>byId(id).value=''); renderHypotheses();}
      if(t.id==='addTimeline'){const time=sanitize(byId('tlTime').value), event=sanitize(byId('tlEvent').value), source=sanitize(byId('tlSource').value), confidence=sanitize(byId('tlConfidence').value); if(!event||!source){alert('أضف Event و Source على الأقل.');return;} state.timeline.push({caseId:selectedCase(),time,event,source,confidence,date:new Date().toISOString()}); persist(); ['tlTime','tlEvent','tlSource'].forEach(id=>byId(id).value=''); renderTimeline();}
      if(t.id==='addFinding'){const finding=sanitize(byId('findingText').value), explain=sanitize(byId('findingExplain').value), evidence=sanitize(byId('findingEvidence').value); if(!finding||!explain||!evidence){alert('كل Finding يحتاج شرح ودليل.');return;} state.findings.push({caseId:selectedCase(),finding,explain,evidence,date:new Date().toISOString()}); persist(); ['findingText','findingExplain','findingEvidence'].forEach(id=>byId(id).value=''); renderFindings();}
      if(t.id==='saveCourt'){state.court[selectedCase()]=sanitize(byId('courtAnswer').value);persist();alert('تم حفظ إجابة Court Challenge.');}
      if(t.id==='addMistake'){const type=sanitize(byId('mistakeType').value), severity=sanitize(byId('mistakeSeverity').value), note=sanitize(byId('mistakeNote').value); if(!note){alert('اكتب وصف الخطأ.');return;} state.mistakes.push({type,severity,note,date:todayKey()}); persist(); byId('mistakeNote').value=''; renderMistakes();}
      if(t.dataset.delMistake){state.mistakes.splice(Number(t.dataset.delMistake),1);persist();renderMistakes();}
      if(t.id==='studioToReport'){fillReportFromStudio();}
      if(t.id==='exportInvestigation'){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='dfir-investigation-studio-backup.json'; a.click(); URL.revokeObjectURL(a.href);}
    });
    document.addEventListener('change',e=>{
      const t=e.target;
      if(t.id==='studioCase') renderAll();
      if(t.dataset.legal){state.legal=state.legal||{}; const cid=selectedCase(); state.legal[cid]=state.legal[cid]||{}; state.legal[cid][t.dataset.legal]=t.checked; persist(); renderLegal();}
      if(t.dataset.workflow){const cid=selectedCase(); state.workflow[cid]=state.workflow[cid]||{}; state.workflow[cid][t.dataset.workflow]=t.checked; persist(); renderWorkflow();}
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
