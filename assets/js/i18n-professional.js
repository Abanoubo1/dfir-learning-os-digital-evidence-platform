(function(){
  'use strict';
  const STORE_LANG='dfir-ui-lang';
  const STORE_LOCK='dfir-i18n-strict-lock';
  const isArabic=s=>/[\u0600-\u06FF]/.test(String(s||''));
  const hasLatin=s=>/[A-Za-z]/.test(String(s||''));
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  let applying=false;

  const DICT={
    ar:{
      app_title:'منصة هندسة الأدلة الرقمية والتحقيق الجنائي',
      app_subtitle:'منصة احترافية لتعلم DFIR، الأدلة الرقمية، القانون، Python، وهندسة البرمجيات لبناء أدوات تحقيق احترافية.',
      header_badge:'مخطط أكاديمي متعدد المسارات',
      landing:'الصفحة الرئيسية',public_roadmap:'الخطة العامة',theme:'داكن/فاتح',install_admin:'تثبيت / الإدارة',
      roadmap:'الخطة',resources:'المصادر',badges:'الشارات',cases:'الحالات',report:'التقرير',projects:'المشاريع',dashboard:'لوحة التحكم',investigation_studio:'استوديو التحقيق',
      start_here:'ابدأ من هنا',placement_test:'اختبار تحديد المستوى',changelog:'سجل التحديثات',portfolio:'الملف المهني',showcase:'المعرض',demo:'تجربة',smart_engine:'المحرك الذكي',case_generator:'مولد الحالات',advanced_lab:'المعمل المتقدم',knowledge_base:'قاعدة المعرفة',simulation_engine:'محرك المحاكاة',skill_tree:'شجرة المهارات',court_pro:'محاكاة المحكمة',evidence_vault:'خزانة الأدلة',memory_trainer:'تدريب الذاكرة',
      overall_progress:'التقدم العام',done:'منجز',total:'الإجمالي',xp:'XP',level:'المستوى',month:'الشهر',backup:'نسخة احتياطية',import:'استيراد',reset:'إعادة ضبط',
      command_center:'مركز التحكم الاحترافي',command_center_badge:'مركز التحكم الاحترافي',command_subtitle:'تحليل التقدم، اقتراحات ذكية، أهداف، وسلسلة دراسة مع وضع تركيز.',study_streak:'سلسلة الدراسة',ai_coach:'مدرب الدراسة',goals:'الأهداف',track_progress:'تقدم المسارات',goal_board:'لوحة الأهداف',start_lab:'ابدأ وضع المعمل',legal_mode:'الوضع القانوني',
      lab_mode:'وضع المعمل',fullscreen_focus:'جلسة تركيز كاملة الشاشة',lab_description:'بومودورو: 25 دقيقة تركيز + 5 دقائق راحة. اختر مهمة واحدة وأنهِها بدون تشتيت.',start:'ابدأ',close:'إغلاق',suggested_focus:'التركيز المقترح',
      resources_title:'مصادر عربية وإنجليزية مجانية',all_types:'كل الأنواع',all_languages:'كل اللغات',search_placeholder:'ابحث: عربي، Autopsy، Python، Law...',levels_badges:'المستويات والشارات',case_simulation:'محاكاة حالات أكاديمية',report_generator:'مولد تقارير ثنائي اللغة',extra_projects:'مشاريع إضافية',smart_coach:'المدرب الذكي',study_hours:'ساعات الدراسة',monthly_progress:'التقدم الشهري',activity_heatmap:'خريطة النشاط',notion_drive:'Notion / Google Drive',focus_mode:'وضع التركيز',go_roadmap:'اذهب للخطة',
      professional_investigation_studio:'استوديو التحقيق الاحترافي',studio_title:'منصة التفكير والتحقيق القضائي الرقمي',studio_subtitle:'أدوات تدريب على التفكير، التحليل القانوني، بناء الفرضيات، الجدول الزمني، وتحدي المحكمة بدون Backend.',send_to_report:'إرسال للتقرير',export_studio:'تصدير الاستوديو',print_studio:'طباعة الاستوديو',thinking_mode:'وضع التفكير',thinking_desc:'سؤال يومي لتدريب طريقة تفكير المحقق، وليس مجرد تنفيذ مهام.',legal_scenario:'السيناريو القانوني',case_notebook:'دفتر القضية',hypothesis_builder:'بناء الفرضيات',investigation_workflow:'منهجية التحقيق',timeline_builder:'بناء الجدول الزمني',mistake_tracker:'تتبع الأخطاء',explain_finding:'اشرح النتيجة',court_challenge:'تحدي المحكمة',
      beginner:'مبتدئ',developer:'مطور',legal:'قانوني',full_path:'المسار الكامل',analyze:'تحليل',generate:'إنشاء',copy:'نسخ',add:'إضافة',save:'حفظ',export:'تصدير',clear:'مسح',refresh:'تحديث',question:'السؤال',session_controls:'إعدادات الجلسة',
      i18n_qa:'فحص اللغة',language:'اللغة',arabic:'عربي',english:'English',translation_note:'اختر اللغة المناسبة لك. يمكنك التبديل بين العربية والإنجليزية في أي وقت.',reset_ui_cache:'مسح كاش الواجهة'
    },
    en:{
      app_title:'DFIR Engineering & Digital Evidence Platform',
      app_subtitle:'A professional platform for DFIR, digital evidence, cyber law, Python automation, and software engineering for investigation tools.',
      header_badge:'Academic Structured + Multi-Track',
      landing:'Landing',public_roadmap:'Public Roadmap',theme:'Dark/Light',install_admin:'Install / Admin',
      roadmap:'Roadmap',resources:'Resources',badges:'Badges',cases:'Cases',report:'Report',projects:'Projects',dashboard:'Dashboard',investigation_studio:'Investigation Studio',
      start_here:'Start Here',placement_test:'Placement Test',changelog:'Changelog',portfolio:'Portfolio',showcase:'Showcase',demo:'Demo',smart_engine:'Smart Engine',case_generator:'Case Generator',advanced_lab:'Advanced Lab',knowledge_base:'Knowledge Base',simulation_engine:'Simulation Engine',skill_tree:'Skill Tree',court_pro:'Court Pro',evidence_vault:'Evidence Vault',memory_trainer:'Memory Trainer',
      overall_progress:'Overall Progress',done:'Done',total:'Total',xp:'XP',level:'Level',month:'Month',backup:'Backup',import:'Import',reset:'Reset',
      command_center:'AI Coach + Streak + Track Progress + Goals + Lab Mode',command_center_badge:'V2 PRO Command Center',command_subtitle:'Progress analysis, smart suggestions, goals, streaks, and focus lab with Pomodoro.',study_streak:'Study Streak',ai_coach:'AI Study Coach',goals:'Goals',track_progress:'Track Progress',goal_board:'Goal Board',start_lab:'Start Lab Mode',legal_mode:'Legal Mode',
      lab_mode:'Lab Mode',fullscreen_focus:'Fullscreen Focus Session',lab_description:'Pomodoro: 25 minutes of focus + 5 minutes break. Choose one task and finish it without distraction.',start:'Start',close:'Close',suggested_focus:'Suggested Focus',
      resources_title:'Free Arabic + English Resources',all_types:'All Types',all_languages:'All Languages',search_placeholder:'Search: Arabic, Autopsy, Python, Law...',levels_badges:'Levels + Badges',case_simulation:'Academic Case Simulation',report_generator:'Bilingual Report Generator',extra_projects:'Extra Projects',smart_coach:'Smart Coach',study_hours:'Study Hours',monthly_progress:'Monthly Progress',activity_heatmap:'Activity Heatmap',notion_drive:'Notion / Google Drive',focus_mode:'Focus Mode',go_roadmap:'Go Roadmap',
      professional_investigation_studio:'Professional Investigation Studio',studio_title:'Digital Forensics Investigation Studio',studio_subtitle:'Thinking, legal analysis, hypothesis building, timeline reconstruction, and court challenge tools without a backend.',send_to_report:'Send to Report',export_studio:'Export Studio Backup',print_studio:'Print Studio',thinking_mode:'Thinking Mode',thinking_desc:'A daily question to train investigator thinking, not just task execution.',legal_scenario:'Legal Scenario Mode',case_notebook:'Case Notebook',hypothesis_builder:'Hypothesis Builder',investigation_workflow:'Investigation Workflow',timeline_builder:'Timeline Builder',mistake_tracker:'Mistake Tracker',explain_finding:'Explain Your Finding',court_challenge:'Court Challenge Mode',
      beginner:'Beginner',developer:'Developer',legal:'Legal',full_path:'Full Path',analyze:'Analyze',generate:'Generate',copy:'Copy',add:'Add',save:'Save',export:'Export',clear:'Clear',refresh:'Refresh',question:'Question',session_controls:'Session Controls',
      i18n_qa:'Language QA',language:'Language',arabic:'Arabic',english:'English',translation_note:'Choose your preferred language. You can switch between Arabic and English at any time.',reset_ui_cache:'Reset UI Cache'
    }
  };

  const SELECTOR_KEYS={
    '.hero .eyebrow':'header_badge','h1':'app_title','.hero > .subtitle':'app_subtitle','.progress-label span:first-child':'overall_progress','#openLandingBtn':'landing','a[href="public-roadmap.html"]':'public_roadmap','#toggleTheme':'theme','.upgrade-toolbar .btn.success':'install_admin',
    '[data-tab="roadmap"]':'roadmap','[data-tab="resources"]':'resources','[data-tab="badges"]':'badges','[data-tab="cases"]':'cases','[data-tab="report"]':'report','[data-tab="projects"]':'projects','[data-tab="dashboard"]':'dashboard','[data-tab="investigationStudio"]':'investigation_studio','[data-tab="startHere"]':'start_here','[data-tab="placementTest"]':'placement_test','[data-tab="changelog"]':'changelog','[data-tab="portfolioPage"]':'portfolio','[data-tab="projectShowcase"]':'showcase','[data-tab="demoMode"]':'demo','[data-tab="smartEngine"]':'smart_engine','[data-tab="caseGenerator"]':'case_generator','[data-tab="advancedLab"]':'advanced_lab','[data-tab="knowledgeBase"]':'knowledge_base','[data-tab="simulationEngine"]':'simulation_engine','[data-tab="skillTree"]':'skill_tree','[data-tab="courtPro"]':'court_pro','[data-tab="evidenceVault"]':'evidence_vault','[data-tab="memoryTrainer"]':'memory_trainer',
    '#backupBtn':'backup','#importBtn':'import','#resetBtn':'reset','#proV2 .pro-header .eyebrow':'command_center_badge','#proV2 .pro-header h2':'command_center','#proV2 .pro-header .subtitle':'command_subtitle','#startLabBtn':'start_lab','.mode-toggle':'legal_mode','#proV2 .pro-card:nth-child(1) h3':'study_streak','#proV2 .pro-card:nth-child(2) h3':'ai_coach','#proV2 .pro-card:nth-child(3) h3':'goals','#proV2 .pro-card:nth-child(4) h3':'track_progress','#proV2 .card h3':'goal_board',
    '#labOverlay .lab-top .eyebrow':'lab_mode','#labOverlay .lab-top h2':'fullscreen_focus','#labOverlay .lab-top .subtitle':'lab_description','#labStartPause':'start','#labClose':'close','#labOverlay .lab-focus-box h3':'suggested_focus',
    '#resources .section-title':'resources_title','#badges .section-title':'levels_badges','#cases .section-title':'case_simulation','#report .section-title':'report_generator','#projects .section-title':'extra_projects','#dashboard .card h2':'smart_coach','#dashboard label':'study_hours','#dashboard .dashboard-grid .card:nth-child(2) h2':'monthly_progress','#dashboard .section-title:nth-of-type(1)':'activity_heatmap','#dashboard .section-title:nth-of-type(2)':'notion_drive','#dashboard .grid3 .card:nth-child(3) h3':'focus_mode','#dashboard .grid3 .card:nth-child(3) button':'go_roadmap',
    '#investigationStudio .studio-hero .eyebrow':'professional_investigation_studio','#investigationStudio .studio-hero h2':'studio_title','#investigationStudio .studio-hero .subtitle':'studio_subtitle','#studioToReport':'send_to_report','#exportInvestigation':'export_studio','#investigationStudio .studio-toolbar .btn:last-child':'print_studio','#thinkingQuestion':'question','#saveThinking':'save','#addHypothesis':'add','#addTimeline':'add','#addMistake':'add','#addFinding':'add','#saveCourt':'save',
    '#startHere .section-title':'start_here','#placementTest .section-title':'placement_test','#changelog .section-title':'changelog','#portfolioPage .section-title':'portfolio','#projectShowcase .section-title':'showcase','#simulationEngine .section-title':'simulation_engine','#skillTree .section-title':'skill_tree','#courtPro .section-title':'court_pro','#evidenceVault .section-title':'evidence_vault','#memoryTrainer .section-title':'memory_trainer','#generateSimulation':'generate','#exportSimulation':'export','#refreshSkillTree':'refresh','#generateCourtSession':'generate','#exportCourtSession':'export','#addVaultEvidence':'add','#exportVault':'export','#clearVault':'clear','#startMemoryQuestion':'start','#checkMemoryAnswer':'analyze'
  };

  const TEXT_REPLACEMENTS={
    'Start Here / ابدأ من هنا':['ابدأ من هنا','Start Here'],
    'Placement Test / اختبار تحديد المستوى':['اختبار تحديد المستوى','Placement Test'],
    'Changelog / سجل التحديثات':['سجل التحديثات','Changelog'],
    'Portfolio / صفحة الإنجازات':['صفحة الإنجازات','Portfolio'],
    'Project Showcase / معرض المشاريع':['معرض المشاريع','Project Showcase'],
    'Simulation Engine / محرك المحاكاة':['محرك المحاكاة','Simulation Engine'],
    'Skill Tree / شجرة المهارات':['شجرة المهارات','Skill Tree'],
    'Court Room Simulator Pro / محاكاة المحكمة المتقدمة':['محاكاة المحكمة المتقدمة','Court Room Simulator Pro'],
    'Evidence Vault / خزانة الأدلة':['خزانة الأدلة','Evidence Vault'],
    'Memory Training Mode / تدريب الذاكرة المهنية':['تدريب الذاكرة المهنية','Memory Training Mode'],
    'Scope / نطاق الفحص':['نطاق الفحص','Scope'],
    'Notes / ملاحظات':['ملاحظات','Notes'],
    'Evidence / الأدلة':['الأدلة','Evidence'],
    'Hypothesis / الفرضية':['الفرضية','Hypothesis'],
    'Conclusion / الخلاصة':['الخلاصة','Conclusion'],
    'Case name / اسم القضية':['اسم القضية','Case name'],
    'Artifact / الدليل':['الدليل','Artifact'],
    'Your answer / إجابتك':['إجابتك','Your answer']
  };

  const PLACEHOLDERS={
    '#resourceSearch':{ar:'ابحث: عربي، Autopsy، Python، Law...',en:'Search: Arabic, Autopsy, Python, Law...'},
    '#goalInput':{ar:'مثال: حل Lab Wireshark',en:'Example: solve a Wireshark lab'},
    '#todoInput':{ar:'أضف مشروعًا أو معملًا...',en:'Add project or lab...'},
    '#quickLabInput':{ar:'الصق النص هنا...',en:'Paste text here...'},
    '#thinkingAnswer':{ar:'اكتب إجابتك التحليلية هنا...',en:'Write your analytical answer here...'},
    '#hypothesisText':{ar:'الفرضية: مثال: الدخول تم عبر حساب مخترق',en:'Hypothesis: example, access happened through a compromised account'},
    '#hypothesisEvidence':{ar:'الدليل الذي يدعم الفرضية',en:'Evidence supporting the hypothesis'},
    '#hypothesisArtifact':{ar:'مصدر الدليل: Event ID, Registry, PCAP...',en:'Artifact / Source: Event ID, Registry, PCAP...'},
    '#tlEvent':{ar:'وصف الحدث',en:'Event description'},
    '#mistakeNote':{ar:'ما الخطأ؟ كيف ستمنع تكراره؟',en:'What was the mistake? How will you prevent it?'},
    '#findingText':{ar:'النتيجة',en:'Finding'},
    '#findingExplain':{ar:'كيف وصلت لهذه النتيجة؟',en:'How did you reach this finding?'},
    '#findingEvidence':{ar:'ما الدليل الذي يثبتها؟',en:'What evidence supports it?'},
    '#courtAnswer':{ar:'اكتب دفاعك الفني والقانوني عن التقرير...',en:'Write your technical and legal defense of the report...'},
    '#courtProAnswer':{ar:'اكتب ردك الفني والقانوني هنا...',en:'Write your technical and legal response here...'},
    '#vaultCase':{ar:'اسم القضية',en:'Case name'},
    '#vaultArtifact':{ar:'الدليل',en:'Artifact'},
    '#vaultNote':{ar:'ملاحظات',en:'Notes'},
    '#memoryAnswer':{ar:'إجابتك',en:'Your answer'}
  };

  function lang(){return localStorage.getItem(STORE_LANG)||'ar';}
  function isEn(){return lang()==='en';}
  function text(key){return (DICT[lang()]&&DICT[lang()][key])||DICT.en[key]||DICT.ar[key]||key;}
  function setTextKeepIcon(el,value){
    if(!el||!value) return;
    const icon=el.querySelector(':scope > i');
    if(icon){el.innerHTML=icon.outerHTML+' '+value;} else {el.textContent=value;}
  }
  function chooseBilingual(value){
    const s=String(value||'').trim();
    if(!s) return s;
    if(TEXT_REPLACEMENTS[s]) return TEXT_REPLACEMENTS[s][isEn()?1:0];
    if(s.includes(' | ')){
      const parts=s.split(' | ').map(x=>x.trim());
      const ar=parts.find(isArabic); const en=parts.find(p=>hasLatin(p)&&!isArabic(p));
      return isEn()?(en||parts[0]):(ar||parts[0]);
    }
    if(s.includes(' / ')){
      const parts=s.split(' / ').map(x=>x.trim());
      const ar=parts.find(isArabic); const en=parts.find(p=>hasLatin(p)&&!isArabic(p));
      if(ar&&en) return isEn()?en:ar;
    }
    return s;
  }
  function cleanBilingualNodes(root=document){
    /*
      Important: never rewrite complex generated cards.
      The previous i18n layer treated .month-card as a normal button, then replaced
      the whole card HTML with one text node. That caused the broken month layout
      and concatenated text. This guard keeps structural cards intact.
    */
    const blocked='.month-card,.week-card,.track-card,.day-card,.case-card,.resource-card,.stat-card,.pro-card,.studio-card,.next-card,.smart-learning-card';
    const nodes=$$('h2,h3,label,button,option,p.subtitle,span.eyebrow,.section-title,.report-box,.next-output,.memory-question',root);
    nodes.forEach(el=>{
      if(el.closest(blocked)) return;
      if(el.matches('button') && (el.classList.contains('month-card') || el.querySelector('.month-top,.month-actions,.progress,.bar'))) return;
      if(el.children.length>1) return;
      const old=el.textContent.trim();
      const chosen=chooseBilingual(old);
      if(chosen && chosen!==old) setTextKeepIcon(el,chosen);
    });
  }
  function applyTranslations(root=document){
    applying=true;
    const l=lang();
    document.documentElement.lang=l;
    document.documentElement.dir=l==='ar'?'rtl':'ltr';
    document.body.classList.toggle('lang-ar',l==='ar');
    document.body.classList.toggle('lang-en',l==='en');
    document.title=text('app_title');
    const metaDesc=$('meta[name="description"]'); if(metaDesc) metaDesc.content=text('app_subtitle')+' — Abanoub Wagih Salib.';
    Object.entries(SELECTOR_KEYS).forEach(([sel,key])=>$$(sel).forEach(el=>setTextKeepIcon(el,text(key))));
    $$('[data-i18n]',root).forEach(el=>{const key=el.getAttribute('data-i18n'); setTextKeepIcon(el,text(key));});
    const stat=['done','total','xp','level','badges','month']; $$('.stat-card span').forEach((el,i)=>{ if(stat[i]) el.textContent=text(stat[i]); });
    Object.entries(PLACEHOLDERS).forEach(([sel,val])=>$$(sel).forEach(el=>{el.placeholder=val[l]||val.en;}));
    cleanBilingualNodes(root);
    addLanguageQaControls();
    setTimeout(()=>{applying=false;},0);
  }
  function setLang(l){localStorage.setItem(STORE_LANG,l); applyTranslations(); window.dispatchEvent(new CustomEvent('dfir:language-applied',{detail:{lang:l}}));}
  function addLanguageQaControls(){
    if($('#i18nProQa')) return;
    const toolbar=$('#i18nToolbar .right')||$('.upgrade-toolbar')||$('.hero');
    if(!toolbar) return;
    const wrap=document.createElement('span');
    wrap.id='i18nProQa';
    wrap.className='i18n-pro-actions';
    wrap.innerHTML='<button class="btn" type="button" id="runI18nQaBtn">🌐 '+text('i18n_qa')+'</button><button class="btn" type="button" id="resetUiCacheBtn">↻ '+text('reset_ui_cache')+'</button>';
    toolbar.appendChild(wrap);
    $('#runI18nQaBtn')?.addEventListener('click',runQa);
    $('#resetUiCacheBtn')?.addEventListener('click',()=>{['dfir-ui-lang','dfir-display-mode','dfir-learning-path'].forEach(k=>localStorage.removeItem(k)); location.reload();});
  }
  function runQa(){
    const l=lang();
    const bad=[];
    $$('body *').forEach(el=>{
      if(['SCRIPT','STYLE','TEXTAREA','INPUT','SELECT','OPTION'].includes(el.tagName)) return;
      if(el.children.length) return;
      const s=(el.textContent||'').trim();
      if(!s || s.length>120) return;
      if(/^app_|translation_note$/.test(s) || (l==='en' && isArabic(s) && hasLatin(s)) || (l==='ar' && hasLatin(s) && isArabic(s))) bad.push(s);
    });
    const msg=l==='ar'?`فحص اللغة: تم العثور على ${bad.length} نصًا قد يحتاج مراجعة.\n\n${bad.slice(0,12).join('\n')}`:`Language QA: found ${bad.length} text items that may need review.\n\n${bad.slice(0,12).join('\n')}`;
    alert(msg);
  }
  function patchLangButtons(){
    document.addEventListener('click',e=>{
      const b=e.target.closest('[data-lang-set]');
      if(b){ setTimeout(()=>setLang(b.dataset.langSet),10); }
    });
  }
  function observe(){
    let timer=null;
    new MutationObserver(muts=>{
      if(applying) return;
      if(!muts.some(m=>m.addedNodes&&m.addedNodes.length)) return;
      clearTimeout(timer); timer=setTimeout(()=>applyTranslations(),150);
    }).observe(document.body,{childList:true,subtree:true});
  }
  function init(){
    // Auto-detect only on first visit.
    if(!localStorage.getItem(STORE_LANG)){
      const nav=(navigator.language||'').toLowerCase();
      localStorage.setItem(STORE_LANG, nav.startsWith('ar')?'ar':'en');
    }
    patchLangButtons();
    applyTranslations();
    observe();
    setTimeout(()=>applyTranslations(),350);
    setTimeout(()=>applyTranslations(),1200);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  window.DFIR_I18N_PRO={setLang,applyTranslations,runQa,text,dict:DICT};
})();
