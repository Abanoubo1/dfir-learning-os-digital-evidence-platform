(function(){
  const RK_PREFIX = (typeof PREFIX === 'string' ? PREFIX : 'dfir-final-inline-v1-') + 'resource-';
  const $ = (id)=>document.getElementById(id);
  const esc = (v)=>String(v??'').replace(/[&<>"']/g, s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  const getState = (id)=>{try{return JSON.parse(localStorage.getItem(RK_PREFIX+id)||'{}')}catch{return {}}};
  const setState = (id, patch)=>{const next={...getState(id),...patch,updatedAt:new Date().toISOString()};localStorage.setItem(RK_PREFIX+id, JSON.stringify(next));return next};
  const allStates = ()=>Object.keys(localStorage).filter(k=>k.startsWith(RK_PREFIX)).map(k=>{try{return {id:k.slice(RK_PREFIX.length),...JSON.parse(localStorage.getItem(k)||'{}')}}catch{return {id:k.slice(RK_PREFIX.length)}}});
  const txt=(r,key)=>{const ui=localStorage.getItem(RK_PREFIX+'uiLang')||'both'; if(ui==='ar') return r[key+'_ar']||r[key]||r[key+'_en']||''; if(ui==='en') return r[key+'_en']||r[key]||r[key+'_ar']||''; const ar=r[key+'_ar'], en=r[key+'_en']||r[key]; return ar&&en&&ar!==en ? `${en} / ${ar}` : (en||ar||r[key]||'');};
  function normalize(r){return {...r,category:r.category||r.track||inferCategory(r),track:r.track||r.category||inferCategory(r),tags:Array.isArray(r.tags)?r.tags:[],recommended:!!r.recommended,essential:!!r.essential,mustLearn:!!(r.mustLearn||r.essential),priority:Number(r.priority||3),format:r.format||r.type||'Resource',difficulty:r.difficulty||inferDifficulty(r),video:!!r.video,playlist:!!r.playlist};}
  function inferDifficulty(r){const s=String(r.level||'').toLowerCase(); if(/advanced|hard/.test(s)) return 'Hard'; if(/intermediate/.test(s)) return 'Medium'; return 'Easy';}
  function inferCategory(r){const s=((r.type||'')+' '+(r.name||'')+' '+(r.note||'')).toLowerCase();if(/law|legal|ntra|قانون|منشورات|evidence/.test(s))return 'Legal';if(/python|pandas/.test(s))return 'Python';if(/react|node|javascript|typescript|frontend|backend|programming|database|github|mdn|software|express/.test(s))return 'Software Engineering';if(/network|wireshark|zeek|security|owasp|portswigger|soc|ctf/.test(s))return 'Security / Network';if(/mobile|mobsf|sqlite|android|ios/.test(s))return 'Mobile Forensics';if(/malware|memory|volatility|remnux|yara/.test(s))return 'Malware / Memory';if(/tool|autopsy|sleuth|ftk|cyberchef|sysmon|hayabusa/.test(s))return 'Tools';return 'DFIR'}
  function ensureControls(){
    const tools=document.querySelector('.resource-tools'); if(!tools || $('resourceCategory')) return;
    tools.innerHTML = `
      <div class="field-wrap"><label>Search / بحث</label><input id="resourceSearch" placeholder="Search: DFIR, JavaScript, Python, Law..."></div>
      <div class="field-wrap"><label>Type / النوع</label><select id="resourceFilter"><option value="">All Types</option></select></div>
      <div class="field-wrap"><label>Language / اللغة</label><select id="langFilter"><option value="">All Languages</option><option>Arabic</option><option>English</option></select></div>
      <div class="field-wrap"><label>Category / التصنيف</label><select id="resourceCategory"><option value="">All Categories</option></select></div>
      <div class="field-wrap"><label>Level / المستوى</label><select id="resourceLevel"><option value="">All Levels</option></select></div>
      <div class="field-wrap"><label>Status / الحالة</label><select id="resourceStatus"><option value="">All Status</option><option>Saved</option><option>Not Started</option><option>In Progress</option><option>Completed</option></select></div>
      <div class="field-wrap"><label>Format / الصيغة</label><select id="resourceFormat"><option value="">All Formats</option></select></div>
      <div class="field-wrap"><label>Difficulty / الصعوبة</label><select id="resourceDifficulty"><option value="">All Difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option></select></div>`;
    ['resourceSearch','resourceFilter','langFilter','resourceCategory','resourceLevel','resourceStatus','resourceFormat','resourceDifficulty'].forEach(id=>$(id).addEventListener('input', updateResources));
  }
  function ensurePanel(){
    const sec=$('resources'); if(!sec || $('resourcesProPanel')) return;
    const panel=document.createElement('div'); panel.className='resources-pro-panel'; panel.id='resourcesProPanel';
    panel.innerHTML=`<div class="resources-pro-head"><div><span class="eyebrow"><i class="fa-solid fa-star"></i> Resources Pro / مكتبة المصادر</span><h3>تقييم المصادر + فيديوهات عربية/إنجليزية + Study Mode</h3><p class="subtitle">كل البيانات تحفظ محليًا. اختر اللغة، قيّم المصادر، احفظها لاحقًا، واحصل على فيديو يومي مقترح.</p></div><div class="resources-pro-actions"><button class="btn success" id="startRecommendedPath" type="button"><i class="fa-solid fa-route"></i> Start Recommended Path</button><button class="btn purple" id="dailyVideoBtn" type="button"><i class="fa-solid fa-video"></i> Daily Video</button><button class="btn" id="studyModeBtn" type="button"><i class="fa-solid fa-book-open-reader"></i> Study Mode</button><button class="btn" id="exportResourcesData" type="button"><i class="fa-solid fa-download"></i> Export Data</button><button class="btn" id="showRecommendedOnly" type="button"><i class="fa-solid fa-filter"></i> Recommended</button><select id="resourceUiLang" title="Display language"><option value="both">AR + EN</option><option value="ar">عربي</option><option value="en">English</option></select></div></div><div class="resources-stats" id="resourcesStats"></div><div class="recommended-box" id="recommendedPathBox" style="display:none"></div>`;
    const tools=sec.querySelector('.resource-tools'); tools.insertAdjacentElement('beforebegin', panel);
    $('startRecommendedPath').onclick=showRecommendedPath;
    $('dailyVideoBtn').onclick=showDailyVideo;
    $('studyModeBtn').onclick=()=>openStudyMode(filteredResources()[0]);
    $('exportResourcesData').onclick=exportResourcesData;
    $('showRecommendedOnly').onclick=()=>{ window.__recommendedOnly=!window.__recommendedOnly; $('showRecommendedOnly').classList.toggle('success', !!window.__recommendedOnly); updateResources(); };
    $('resourceUiLang').value=localStorage.getItem(RK_PREFIX+'uiLang')||'both';
    $('resourceUiLang').onchange=()=>{localStorage.setItem(RK_PREFIX+'uiLang',$('resourceUiLang').value); updateResources();};
  }
  function ensureStudyModal(){
    if($('studyModeModal')) return;
    const modal=document.createElement('div'); modal.id='studyModeModal'; modal.className='daily-report-modal';
    modal.innerHTML=`<div class="daily-report-box study-mode-box"><div class="daily-report-head"><div><span class="eyebrow"><i class="fa-solid fa-book-open-reader"></i> Study Mode</span><h2 id="studyTitle">Resource</h2><p class="subtitle" id="studyMeta"></p></div><button class="btn danger" id="closeStudyMode" type="button"><i class="fa-solid fa-xmark"></i> Close</button></div><div id="studyBody"></div></div>`;
    document.body.appendChild(modal); $('closeStudyMode').onclick=()=>modal.classList.remove('active');
  }
  function renderResources(){
    ensureControls(); ensurePanel(); ensureStudyModal();
    const list=(window.RESOURCES||RESOURCES||[]).map(normalize);
    const by=(k)=>[...new Set(list.map(r=>r[k]).filter(Boolean))].sort();
    $('resourceFilter').innerHTML='<option value="">All Types</option>'+by('type').map(v=>`<option>${esc(v)}</option>`).join('');
    $('resourceCategory').innerHTML='<option value="">All Categories</option>'+by('category').map(v=>`<option>${esc(v)}</option>`).join('');
    $('resourceLevel').innerHTML='<option value="">All Levels</option>'+by('level').map(v=>`<option>${esc(v)}</option>`).join('');
    $('resourceFormat').innerHTML='<option value="">All Formats</option>'+by('format').map(v=>`<option>${esc(v)}</option>`).join('');
    updateResources();
  }
  function filteredResources(){
    const list=(window.RESOURCES||RESOURCES||[]).map(normalize);
    const q=($('resourceSearch')?.value||'').toLowerCase().trim(), t=$('resourceFilter')?.value||'', l=$('langFilter')?.value||'', c=$('resourceCategory')?.value||'', lvl=$('resourceLevel')?.value||'', st=$('resourceStatus')?.value||'', fmt=$('resourceFormat')?.value||'', diff=$('resourceDifficulty')?.value||'';
    return list.filter(r=>{
      const state=getState(r.id); const status=state.status||'Not Started';
      const hay=[r.name,r.name_ar,r.name_en,r.type,r.note,r.note_ar,r.note_en,r.lang,r.category,r.level,r.format,r.difficulty,(r.tags||[]).join(' ')].join(' ').toLowerCase();
      return (!q||hay.includes(q)) && (!t||r.type===t) && (!l||r.lang===l) && (!c||r.category===c) && (!lvl||r.level===lvl) && (!fmt||r.format===fmt) && (!diff||r.difficulty===diff) && (!st||(st==='Saved'?!!state.saved:status===st)) && (!window.__recommendedOnly || r.recommended || r.essential || r.mustLearn);
    }).sort((a,b)=>(a.priority||3)-(b.priority||3)||String(a.category).localeCompare(String(b.category))||String(a.name).localeCompare(String(b.name)));
  }
  function updateResources(){
    if(!$('resourceRoot')) return;
    const arr=filteredResources();
    $('resourceRoot').innerHTML=arr.map(resourceCard).join('')||`<div class="card">No results / لا توجد نتائج.</div>`;
    bindResourceCards(); updateResourceStats(arr);
  }
  function resourceCard(r){
    const s=getState(r.id); const rating=Number(s.rating||0), status=s.status||'Not Started', notes=s.notes||'';
    const statusCls=status==='Completed'?'completed-resource':(status==='In Progress'?'in-progress':'');
    const diffCls=(r.difficulty||'Medium').toLowerCase();
    return `<article class="resource-card ${statusCls}" data-rid="${esc(r.id)}">
      <div class="resource-card-top"><span class="pill ${r.lang==='Arabic'?'green':'purple'}">${esc(r.lang)} | ${esc(r.type)}</span><div class="resource-badges">${r.mustLearn?'<span class="resource-badge must">Must Learn</span>':''}${r.essential?'<span class="resource-badge ess">Essential</span>':''}${r.recommended?'<span class="resource-badge rec">Recommended</span>':''}${r.video?'<span class="resource-badge vid">Video</span>':''}${r.playlist?'<span class="resource-badge play">Playlist</span>':''}</div></div>
      <h3>${esc(txt(r,'name'))}</h3><p>${esc(txt(r,'note'))}</p>
      <div class="resource-tags"><span class="resource-tag">${esc(r.category)}</span><span class="resource-tag">${esc(r.level)}</span><span class="resource-tag diff-${diffCls}">${esc(r.difficulty)}</span>${(r.tags||[]).slice(0,5).map(t=>`<span class="resource-tag">${esc(t)}</span>`).join('')}</div>
      <div class="resource-controls">
        <div class="rating-row"><strong>Rating / التقييم</strong><div class="star-bar" data-rating="${rating}">${[1,2,3,4,5].map(n=>`<button class="star-btn ${n<=rating?'on':''}" data-star="${n}" type="button">★</button>`).join('')}</div></div>
        <select class="resource-status"><option ${status==='Not Started'?'selected':''}>Not Started</option><option ${status==='In Progress'?'selected':''}>In Progress</option><option ${status==='Completed'?'selected':''}>Completed</option></select>
        <textarea class="resource-notes" placeholder="Personal notes / ملاحظاتك عن المصدر...">${esc(notes)}</textarea>
        <div class="resource-actions"><a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open</a><button class="btn study-resource" type="button"><i class="fa-solid fa-book"></i> Study</button><button class="btn save-resource ${s.saved?'success':''}" type="button"><i class="fa-solid fa-bookmark"></i> ${s.saved?'Saved':'Save'}</button><button class="btn success mark-completed" type="button"><i class="fa-solid fa-check"></i> Completed</button></div>
      </div></article>`;
  }
  function bindResourceCards(){
    document.querySelectorAll('.resource-card[data-rid]').forEach(card=>{
      const id=card.dataset.rid;
      card.querySelectorAll('.star-btn').forEach(btn=>btn.onclick=()=>{setState(id,{rating:Number(btn.dataset.star)}); updateResources();});
      const sel=card.querySelector('.resource-status'); if(sel) sel.onchange=()=>{setState(id,{status:sel.value}); updateResources();};
      const notes=card.querySelector('.resource-notes'); if(notes) notes.oninput=()=>setState(id,{notes:notes.value});
      const done=card.querySelector('.mark-completed'); if(done) done.onclick=()=>{setState(id,{status:'Completed',completedAt:new Date().toISOString()}); updateResources();};
      const save=card.querySelector('.save-resource'); if(save) save.onclick=()=>{const s=getState(id); setState(id,{saved:!s.saved}); updateResources();};
      const study=card.querySelector('.study-resource'); if(study) study.onclick=()=>openStudyMode((window.RESOURCES||RESOURCES||[]).map(normalize).find(r=>r.id===id));
    });
  }
  function updateResourceStats(current){
    const list=(window.RESOURCES||RESOURCES||[]).map(normalize); const states=allStates(); const completed=states.filter(s=>s.status==='Completed').length; const inProgress=states.filter(s=>s.status==='In Progress').length; const saved=states.filter(s=>s.saved).length; const rated=states.filter(s=>Number(s.rating)>0); const avg=rated.length?(rated.reduce((a,b)=>a+Number(b.rating||0),0)/rated.length).toFixed(1):'0.0'; const videos=list.filter(r=>r.video).length; const ar=list.filter(r=>r.lang==='Arabic').length; const en=list.filter(r=>r.lang==='English').length;
    if($('resourcesStats')) $('resourcesStats').innerHTML=`<div class="resource-stat"><span>Total / الإجمالي</span><strong>${list.length}</strong></div><div class="resource-stat"><span>Visible / ظاهر</span><strong>${current.length}</strong></div><div class="resource-stat"><span>Videos / فيديو</span><strong>${videos}</strong></div><div class="resource-stat"><span>Arabic / عربي</span><strong>${ar}</strong></div><div class="resource-stat"><span>English / إنجليزي</span><strong>${en}</strong></div><div class="resource-stat"><span>Saved / محفوظ</span><strong>${saved}</strong></div><div class="resource-stat"><span>Completed</span><strong>${completed}</strong></div><div class="resource-stat"><span>Avg Rating</span><strong>${avg} ★</strong></div>`;
  }
  function showRecommendedPath(){
    const list=(window.RESOURCES||RESOURCES||[]).map(normalize); const notDone=list.filter(r=>(getState(r.id).status||'Not Started')!=='Completed').sort((a,b)=>(a.priority||3)-(b.priority||3));
    const order=['DFIR','Software Engineering','Python','Security','Legal','Tools'];
    const picks=order.map(cat=>notDone.find(r=>r.category===cat || r.category?.includes(cat))).filter(Boolean);
    const final=[...new Map((picks.length?picks:notDone.slice(0,6)).map(r=>[r.id,r])).values()].slice(0,6);
    const box=$('recommendedPathBox'); if(!box)return; box.style.display='block'; box.innerHTML=`<strong>Recommended Path / المسار المقترح الآن:</strong><ol>${final.map(r=>`<li><b>${esc(txt(r,'name'))}</b> — ${esc(r.category)} | ${esc(r.lang)} | ${esc(r.difficulty)} <a href="${esc(r.url)}" target="_blank" rel="noopener">Open</a></li>`).join('')}</ol>`;
  }
  function showDailyVideo(){
    const list=(window.RESOURCES||RESOURCES||[]).map(normalize).filter(r=>r.video && (getState(r.id).status||'Not Started')!=='Completed');
    const pool=list.length?list:(window.RESOURCES||RESOURCES||[]).map(normalize).filter(r=>r.video);
    const idx=Math.abs(new Date().toISOString().slice(0,10).split('').reduce((a,c)=>a+c.charCodeAt(0),0))%Math.max(pool.length,1);
    const r=pool[idx]; if(!r) return;
    const box=$('recommendedPathBox'); box.style.display='block'; box.innerHTML=`<strong>Daily Video / فيديو اليوم:</strong><div class="daily-video-card"><h3>${esc(txt(r,'name'))}</h3><p>${esc(txt(r,'note'))}</p><p><b>${esc(r.category)}</b> | ${esc(r.level)} | ${esc(r.lang)}</p><button class="btn success" data-study-daily="${esc(r.id)}" type="button">Study Now</button> <a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">Open Video</a></div>`;
    const b=box.querySelector('[data-study-daily]'); if(b) b.onclick=()=>openStudyMode(r);
  }
  function openStudyMode(r){
    if(!r){showRecommendedPath(); r=filteredResources()[0]; if(!r) return;}
    ensureStudyModal(); setState(r.id,{status:getState(r.id).status==='Completed'?'Completed':'In Progress',lastStudiedAt:new Date().toISOString()});
    $('studyTitle').textContent=txt(r,'name'); $('studyMeta').textContent=`${r.category} | ${r.lang} | ${r.level} | ${r.difficulty}`;
    const s=getState(r.id);
    $('studyBody').innerHTML=`<div class="study-layout"><div class="study-main"><p>${esc(txt(r,'note'))}</p><div class="resource-tags"><span class="resource-tag">${esc(r.type)}</span><span class="resource-tag">${esc(r.format)}</span>${(r.tags||[]).map(t=>`<span class="resource-tag">${esc(t)}</span>`).join('')}</div><a class="btn primary" href="${esc(r.url)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Resource</a><button class="btn success" id="studyMarkDone" type="button"><i class="fa-solid fa-check"></i> Mark Completed</button></div><div class="study-notes"><label>Study Notes / ملاحظات الدراسة</label><textarea id="studyNotesBox" placeholder="اكتب أهم ما تعلمته، الأسئلة، والأفكار التطبيقية...">${esc(s.notes||'')}</textarea><label>Action Item / مهمة تطبيقية</label><textarea id="studyActionBox" placeholder="مثال: طبّق المفهوم على Timeline Builder أو Log Parser...">${esc(s.actionItem||'')}</textarea></div></div>`;
    $('studyNotesBox').oninput=()=>setState(r.id,{notes:$('studyNotesBox').value}); $('studyActionBox').oninput=()=>setState(r.id,{actionItem:$('studyActionBox').value}); $('studyMarkDone').onclick=()=>{setState(r.id,{status:'Completed',completedAt:new Date().toISOString()}); $('studyModeModal').classList.remove('active'); updateResources();};
    $('studyModeModal').classList.add('active'); updateResources();
  }
  function exportResourcesData(){
    const payload={exportedAt:new Date().toISOString(),resourcesProgress:allStates(),resources:(window.RESOURCES||RESOURCES||[]).map(normalize)};
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='dfir-resources-progress-bilingual.json'; a.click(); URL.revokeObjectURL(a.href);
  }
  window.renderResources=renderResources; window.updateResources=updateResources; window.DFIRResourcesPro={renderResources,updateResources,exportResourcesData,showDailyVideo,openStudyMode};
  document.addEventListener('DOMContentLoaded',()=>{ensureControls();ensurePanel();ensureStudyModal();renderResources();});
})();
