(function(){
  'use strict';
  const STORE_LANG='dfir-ui-lang';
  const STORE_MODE='dfir-display-mode';
  const STORE_PATH='dfir-learning-path';
  const STORE_LAST='dfir-last-visit';
  let dict={};
  const FALLBACK_DICT={
    ar:{app_title:'منصة هندسة الأدلة الرقمية والتحقيق الجنائي',app_subtitle:'منصة احترافية ثنائية اللغة تجمع DFIR، الأدلة الرقمية، القانون، Python، وهندسة البرمجيات لبناء أدوات تحقيق احترافية.',translation_note:'اختر اللغة المناسبة لك. يمكنك التبديل بين العربية والإنجليزية في أي وقت.',language:'اللغة',overall_progress:'التقدم العام',roadmap:'الخطة',resources:'المصادر',badges:'الشارات',cases:'الحالات',report:'التقرير',projects:'المشاريع',dashboard:'لوحة التحكم',investigation_studio:'استوديو التحقيق',done:'منجز',total:'الإجمالي',xp:'XP',level:'المستوى',month:'الشهر',backup:'نسخة احتياطية',import:'استيراد',reset:'إعادة ضبط',theme:'داكن/فاتح',command_center:'مركز التحكم الاحترافي',command_subtitle:'تحليل التقدم، أهداف، تركيز، وتوجيه ذكي بدون Backend.',start_lab:'ابدأ وضع المعمل',legal_mode:'الوضع القانوني',resources_title:'مصادر عربية وإنجليزية مجانية',smart_controls:'أدوات التعلم الذكي',recommended_now:'المقترح الآن',select_path_hint:'اختر مسارك لتظهر توصية مناسبة اليوم.',beginner:'مبتدئ',advanced:'متقدم',beginner_hint:'وضع المبتدئ يعرض شروحات أكثر وتلميحات أطول.',advanced_hint:'وضع المتقدم يختصر الشرح ويركز على التنفيذ.',mode_switch:'مستوى العرض',learning_path:'مسار التعلم',full_path:'المسار الكامل',dfir_only:'DFIR فقط',software_only:'هندسة البرمجيات فقط',legal_path:'قانوني/جنائي',reminder:'التذكير الذكي',lab_tools:'مختبر سريع',base64_lab:'فك Base64',json_lab:'تنسيق JSON',explain_lab:'اشرح كمبتدئ',run:'تشغيل',clear:'مسح',all_types:'كل الأنواع',all_languages:'كل اللغات',search_placeholder:'ابحث: عربي، Autopsy، Python، Law...',levels_badges:'المستويات والشارات',case_simulation:'محاكاة حالات أكاديمية',report_generator:'مولد تقارير ثنائي اللغة',extra_projects:'مشاريع إضافية',smart_coach:'المدرب الذكي'},
    en:{app_title:'DFIR Engineering & Digital Evidence Platform',app_subtitle:'A professional bilingual platform for DFIR, digital evidence, cyber law, Python automation, and software engineering for investigation tools.',translation_note:'Choose your preferred language. You can switch between Arabic and English at any time.',language:'Language',overall_progress:'Overall Progress',roadmap:'Roadmap',resources:'Resources',badges:'Badges',cases:'Cases',report:'Report',projects:'Projects',dashboard:'Dashboard',investigation_studio:'Investigation Studio',done:'Done',total:'Total',xp:'XP',level:'Level',month:'Month',backup:'Backup',import:'Import',reset:'Reset',theme:'Dark/Light',command_center:'Professional Command Center',command_subtitle:'Progress analysis, goals, focus, and smart guidance without a backend.',start_lab:'Start Lab Mode',legal_mode:'Legal Mode',resources_title:'Free Arabic + English Resources',smart_controls:'Smart Learning Controls',recommended_now:'Recommended Now',select_path_hint:'Choose your path to get a focused recommendation for today.',beginner:'Beginner',advanced:'Advanced',beginner_hint:'Beginner mode shows more explanation and longer hints.',advanced_hint:'Advanced mode shortens explanations and focuses on execution.',mode_switch:'Display Mode',learning_path:'Learning Path',full_path:'Full Path',dfir_only:'DFIR Only',software_only:'Software Engineering Only',legal_path:'Legal / Forensics',reminder:'Smart Reminder',lab_tools:'Quick Lab',base64_lab:'Decode Base64',json_lab:'Format JSON',explain_lab:'Explain Like Beginner',run:'Run',clear:'Clear',all_types:'All Types',all_languages:'All Languages',search_placeholder:'Search: Arabic, Autopsy, Python, Law...',levels_badges:'Levels + Badges',case_simulation:'Academic Case Simulation',report_generator:'Bilingual Report Generator',extra_projects:'Extra Projects',smart_coach:'Smart Coach'}
  };

  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const safeText=(el,val)=>{ if(el && typeof val==='string') el.textContent=val; };
  const t=(key)=>{ const lang=getLang(); return (dict[lang]&&dict[lang][key]) || (dict.ar&&dict.ar[key]) || (FALLBACK_DICT[lang]&&FALLBACK_DICT[lang][key]) || (FALLBACK_DICT.ar&&FALLBACK_DICT.ar[key]) || key; };
  const getLang=()=>localStorage.getItem(STORE_LANG)||'ar';
  const getMode=()=>localStorage.getItem(STORE_MODE)||'beginner';
  const getPath=()=>localStorage.getItem(STORE_PATH)||'full';

  function injectToolbar(){
    const hero=$('.hero'); if(!hero || $('#i18nToolbar')) return;
    const bar=document.createElement('div');
    bar.id='i18nToolbar';
    bar.className='i18n-toolbar';
    bar.innerHTML=`
      <div class="left"><span class="smart-pill"><i class="fa-solid fa-language"></i> <span data-i18n="language">Language</span></span><div class="lang-toggle"><button type="button" data-lang-set="ar">عربي</button><button type="button" data-lang-set="en">English</button></div></div>
      <div class="right"><span class="subtitle" data-i18n="translation_note">Bilingual UI is enabled.</span></div>`;
    hero.insertBefore(bar, hero.firstChild);
    bar.addEventListener('click', e=>{ const btn=e.target.closest('[data-lang-set]'); if(!btn) return; setLang(btn.dataset.langSet); });
  }

  function injectSmartPanel(){
    const nav=$('.tabs'); if(!nav || $('#smartLearningPanel')) return;
    const panel=document.createElement('section');
    panel.id='smartLearningPanel';
    panel.className='smart-learning-panel';
    panel.innerHTML=`
      <div class="pro-header"><div><span class="eyebrow"><i class="fa-solid fa-wand-magic-sparkles"></i> <span data-i18n="smart_controls">Smart Learning Controls</span></span><h2 data-i18n="recommended_now">Recommended Now</h2><p class="subtitle" data-i18n="select_path_hint">Choose your path to get a focused recommendation for today.</p></div><span class="smart-pill" id="currentRecommendation">—</span></div>
      <div class="smart-learning-grid">
        <div class="smart-learning-card"><h3><i class="fa-solid fa-layer-group"></i> <span data-i18n="mode_switch">Display Mode</span></h3><div class="segmented"><button type="button" data-mode="beginner" data-i18n="beginner">Beginner</button><button type="button" data-mode="advanced" data-i18n="advanced">Advanced</button></div><p class="mode-note beginner-only" data-i18n="beginner_hint">Beginner mode shows more explanation.</p><p class="mode-note advanced-only" data-i18n="advanced_hint">Advanced mode focuses on execution.</p></div>
        <div class="smart-learning-card"><h3><i class="fa-solid fa-route"></i> <span data-i18n="learning_path">Learning Path</span></h3><div class="path-select"><button type="button" data-path="full" data-i18n="full_path">Full Path</button><button type="button" data-path="dfir" data-i18n="dfir_only">DFIR Only</button><button type="button" data-path="software" data-i18n="software_only">Software Engineering Only</button><button type="button" data-path="legal" data-i18n="legal_path">Legal / Forensics</button></div></div>
        <div class="smart-learning-card"><h3><i class="fa-solid fa-bell"></i> <span data-i18n="reminder">Smart Reminder</span></h3><div id="smartReminder" class="lab-output">—</div></div>
        <div class="smart-learning-card"><h3><i class="fa-solid fa-flask"></i> <span data-i18n="lab_tools">Quick Lab</span></h3><select id="quickLabType"><option value="base64" data-i18n="base64_lab">Decode Base64</option><option value="json" data-i18n="json_lab">Format JSON</option><option value="explain" data-i18n="explain_lab">Explain Like Beginner</option></select><textarea id="quickLabInput" placeholder="Paste text here..."></textarea><div class="actions"><button class="btn primary" id="quickLabRun" data-i18n="run">Run</button><button class="btn" id="quickLabClear" data-i18n="clear">Clear</button></div><div class="lab-output" id="quickLabOutput"></div></div>
      </div>`;
    nav.parentNode.insertBefore(panel, nav.nextSibling);
    panel.addEventListener('click', e=>{
      const mode=e.target.closest('[data-mode]'); if(mode){localStorage.setItem(STORE_MODE,mode.dataset.mode); applyMode(); return;}
      const path=e.target.closest('[data-path]'); if(path){localStorage.setItem(STORE_PATH,path.dataset.path); updateRecommendation(); return;}
    });
    $('#quickLabRun')?.addEventListener('click', runQuickLab);
    $('#quickLabClear')?.addEventListener('click',()=>{ $('#quickLabInput').value=''; $('#quickLabOutput').textContent=''; });
  }

  function applyStaticTranslations(){
    const map={
      'h1':'app_title','.hero > .subtitle':'app_subtitle','.progress-label span:first-child':'overall_progress',
      '[data-tab="roadmap"]':'roadmap','[data-tab="resources"]':'resources','[data-tab="badges"]':'badges','[data-tab="cases"]':'cases','[data-tab="report"]':'report','[data-tab="projects"]':'projects','[data-tab="dashboard"]':'dashboard','[data-tab="investigationStudio"]':'investigation_studio',
      '#backupBtn':'backup','#importBtn':'import','#resetBtn':'reset','#toggleTheme':'theme','#proV2 .pro-header h2':'command_center','#proV2 .pro-header .subtitle':'command_subtitle','#startLabBtn':'start_lab','.mode-toggle':'legal_mode','#streakDays':'study_streak',
      '#resources .section-title':'resources_title','#badges .section-title':'levels_badges','#cases .section-title':'case_simulation','#report .section-title':'report_generator','#projects .section-title':'extra_projects','#dashboard .card h2':'smart_coach'
    };
    Object.entries(map).forEach(([sel,key])=>{ const el=$(sel); if(!el) return; if(el.querySelector('i')){ const icon=el.querySelector('i').outerHTML; el.innerHTML=icon+' '+t(key);} else safeText(el,t(key)); });
    const statKeys=['done','total','xp','level','badges','month'];
    $$('.stat-card span').forEach((el,i)=>{ if(statKeys[i]) safeText(el,t(statKeys[i])); });
    $$('#i18nToolbar [data-i18n], #smartLearningPanel [data-i18n]').forEach(el=>safeText(el,t(el.dataset.i18n)));
    const search=$('#resourceSearch'); if(search) search.placeholder=t('search_placeholder');
    const rf=$('#resourceFilter option[value=""]'); if(rf) rf.textContent=t('all_types');
    const lf=$('#langFilter option[value=""]'); if(lf) lf.textContent=t('all_languages');
    const title=document.querySelector('title'); if(title) title.textContent=t('app_title');
  }

  function setLang(lang){
    localStorage.setItem(STORE_LANG, lang==='en'?'en':'ar');
    applyLanguage();
  }
  function applyLanguage(){
    const lang=getLang();
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='ar'?'rtl':'ltr';
    document.body.classList.toggle('lang-en',lang==='en');
    document.body.classList.toggle('lang-ar',lang==='ar');
    $$('[data-lang-set]').forEach(b=>b.classList.toggle('active', b.dataset.langSet===lang));
    applyStaticTranslations();
    updateRecommendation();
  }
  function applyMode(){
    const mode=getMode();
    document.body.classList.toggle('advanced-mode',mode==='advanced');
    document.body.classList.toggle('beginner-mode',mode!=='advanced');
    $$('[data-mode]').forEach(b=>b.classList.toggle('active', b.dataset.mode===mode));
    updateRecommendation();
  }
  function updateRecommendation(){
    $$('[data-path]').forEach(b=>b.classList.toggle('active', b.dataset.path===getPath()));
    const lang=getLang(), mode=getMode(), path=getPath();
    const recs={
      ar:{full:'اليوم: مهمة DFIR واحدة + فيديو Software Engineering + ملاحظة قانونية قصيرة.',dfir:'اليوم: افتح حالة DFIR، استخرج Artifact، واكتب Finding مدعوم بدليل.',software:'اليوم: JavaScript/Node.js عملي، ثم اربط الناتج بأداة تحقيق صغيرة.',legal:'اليوم: راجع Chain of Custody واكتب اعتراضًا قضائيًا محتملًا.'},
      en:{full:'Today: one DFIR task + one software video + one short legal note.',dfir:'Today: open a DFIR case, extract one artifact, and write an evidence-backed finding.',software:'Today: practice JavaScript/Node.js and connect it to a small investigation tool.',legal:'Today: review chain of custody and write a possible court objection.'}
    };
    const suffix= mode==='advanced' ? (lang==='ar'?' — نفّذ بدون شرح زائد.':' — execute with minimal explanation.') : (lang==='ar'?' — اقرأ الشرح قبل التطبيق.':' — read the explanation before practice.');
    const box=$('#currentRecommendation'); if(box) box.textContent=(recs[lang]||recs.ar)[path]+suffix;
    updateReminder();
  }
  function updateReminder(){
    const now=Date.now(); const last=Number(localStorage.getItem(STORE_LAST)||0); localStorage.setItem(STORE_LAST,String(now));
    const days=last?Math.floor((now-last)/86400000):0; const el=$('#smartReminder'); if(!el)return;
    const lang=getLang();
    if(!last){el.textContent=lang==='ar'?'أول زيارة مسجلة. ابدأ بمهمة صغيرة اليوم.':'First visit recorded. Start with one small task today.'; el.className='lab-output reminder-good';}
    else if(days>=3){el.textContent=lang==='ar'?`لم تفتح الموقع منذ ${days} أيام. ابدأ بمهمة قصيرة فقط.`:`You have been away for ${days} days. Start with one short task.`; el.className='lab-output reminder-warning';}
    else {el.textContent=lang==='ar'?'ممتاز. حافظ على الاستمرارية اليوم.':'Great. Keep your streak going today.'; el.className='lab-output reminder-good';}
  }
  function runQuickLab(){
    const type=$('#quickLabType')?.value||'base64'; const input=$('#quickLabInput')?.value||''; const out=$('#quickLabOutput'); if(!out)return;
    try{
      if(type==='base64') out.textContent=decodeURIComponent(escape(atob(input.trim())));
      else if(type==='json') out.textContent=JSON.stringify(JSON.parse(input),null,2);
      else out.textContent=getLang()==='ar'?`شرح مبسط: ${input}\n\nالفكرة: اربط المفهوم بسؤال: ما البيانات؟ من المصدر؟ كيف أثبت صحتها؟`:`Simple explanation: ${input}\n\nIdea: connect the concept to three questions: what is the data, where did it come from, and how do you prove integrity?`;
    }catch(e){ out.textContent=(getLang()==='ar'?'خطأ في الإدخال: ':'Input error: ')+e.message; }
  }
  async function init(){
    try{ dict=await fetch('assets/data/translations.json?v=20').then(r=>{ if(!r.ok) throw new Error('translations not loaded'); return r.json(); }); }catch(e){ dict=FALLBACK_DICT; }
    dict={ar:Object.assign({},FALLBACK_DICT.ar,dict.ar||{}),en:Object.assign({},FALLBACK_DICT.en,dict.en||{})};
    injectToolbar(); injectSmartPanel(); applyMode(); applyLanguage();
    document.addEventListener('click',e=>{ if(e.target.closest('.tab')) setTimeout(applyLanguage,80); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
