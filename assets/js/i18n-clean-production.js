(function(){
  'use strict';
  const STORE_LANG='dfir-ui-lang';
  const ar=/[\u0600-\u06FF]/;
  const latin=/[A-Za-z]/;
  const skipTags=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','SELECT','OPTION','CODE','PRE']);
  const EN_TITLE='DFIR Engineering & Digital Evidence Platform';
  const AR_TITLE='منصة هندسة الأدلة الرقمية والتحقيق الجنائي';
  const EN_SUBTITLE='Professional platform for DFIR, digital evidence, law, Python, and software engineering for building investigation tools.';
  const AR_SUBTITLE='منصة احترافية لتعلم DFIR، الأدلة الرقمية، القانون، Python، وهندسة البرمجيات لبناء أدوات تحقيق احترافية.';
  function lang(){return (localStorage.getItem(STORE_LANG)||document.documentElement.lang||'ar').startsWith('en')?'en':'ar';}
  function isEn(){return lang()==='en';}
  const enMap=new Map(Object.entries({
    'منصة هندسة الأدلة الرقمية والتحقيق الجنائي':EN_TITLE,
    'منصة احترافية لتعلم DFIR، الأدلة الرقمية، القانون، Python، وهندسة البرمجيات لبناء أدوات تحقيق احترافية.':EN_SUBTITLE,
    'اختر اللغة':'Choose language','اللغة':'Language','عربي':'Arabic','إنجليزي':'English',
    'مخطط أكاديمي متعدد المسارات':'Academic Structured + Multi-Track','مركز التحكم الاحترافي':'Professional Command Center',
    'تحليل سريع':'Quick Analysis','اقتراح اليوم':'Today\'s suggestion','ابدأ اليوم بإنهاء مهمة واحدة لزيادة الـ Streak.':'Start today by completing one task to increase your streak.',
    'أكمل مهمة اليوم لزيادة الـ Streak.':'Complete today\'s task to increase your streak.','سيظهر التوجيه بعد حساب تقدمك.':'Guidance will appear after calculating your progress.',
    'يوم':'day','أيام':'days','رجوع للشهور':'Back to months','رجوع لأسابيع الشهر':'Back to month weeks','رجوع لمسارات الأسبوع':'Back to week tracks','فتح الأسبوع':'Open Week','فتح المسار':'Open Track',
    'الشهر':'Month','الأسبوع':'Week','اليوم':'Day','السنة':'Year','تقدم السنة':'Year Progress','تقدم الشهر':'Month Progress','التقدم العام':'Overall Progress','القانون':'Law','المهارات':'Skills','الأدوات':'Tools','المصادر':'Resources','المخرج':'Output','المخرج العملي':'Deliverable',
    'منجز':'Done','الإجمالي':'Total','المستوى':'Level','الشارات':'Badges','نسخة احتياطية':'Backup','استيراد':'Import','إعادة ضبط':'Reset','الوضع':'Theme','تثبيت / الإدارة':'Install / Admin',
    'ابدأ من هنا':'Start Here','اختبار تحديد المستوى':'Placement Test','سجل التحديثات':'Changelog','الملف المهني':'Portfolio','المعرض':'Showcase','تجربة':'Demo','المحرك الذكي':'Smart Engine','مولد الحالات':'Case Generator','المعمل المتقدم':'Advanced Lab','قاعدة المعرفة':'Knowledge Base','محرك المحاكاة':'Simulation Engine','شجرة المهارات':'Skill Tree','محاكاة المحكمة':'Court Pro','خزانة الأدلة':'Evidence Vault','تدريب الذاكرة':'Memory Trainer',
    'دراسة القانون':'Study law','فهم طبيعة البيانات محل الفحص.':'Understand the nature of the examined data.','البرمجة لأتمتة الفحص دون تعديل الدليل.':'Programming for forensic automation without changing evidence.','ربط الاتصال الشبكي بإثبات الواقعة ضمن نطاق التفتيش.':'Connect network communication to provable facts within the investigation scope.','توثيق بيئة العمل يحافظ على سلامة الدليل.':'Documenting the working environment preserves evidence integrity.','قانون 175: فهم السياق العام للجريمة المعلوماتية ومسؤولية التعامل مع الدليل.':'Law 175 context: understand cybercrime scope and evidence-handling responsibility.',
    'ملاحظات أكاديمية للشهر...':'Month academic notes...','ملاحظات الأسبوع...':'Week reflection...','إنهاء مهمة يومية واحدة':'Finish one daily task','إكمال واحد Track':'Complete one track','كتابة تقرير قصير':'Write one mini report','قراءة الأساسيات':'Read basics','شاهد مصدرًا':'Watch source','طبق تمرينًا عمليًا':'Hands-on lab','وثق الخطوات والأخطاء':'Document notes','استخرج Artifact أو Indicator واحد':'Extract evidence','اكتب فقرة تقرير قصيرة':'Write a mini report','راجع وقيّم نفسك':'Review and score',
    'إجابة السؤال ستظهر هنا.':'The question will appear here.','التغذية الراجعة ستظهر هنا.':'Feedback will appear here.','اضغط Start لعرض سؤال.':'Press Start to show a question.'
  }));
  const arMap=new Map(Object.entries({
    'DFIR Engineering & Digital Evidence Platform':AR_TITLE,'Professional platform for DFIR, digital evidence, law, Python, and software engineering for building investigation tools.':AR_SUBTITLE,
    'Choose language':'اختر اللغة','Language':'اللغة','English':'إنجليزي','Arabic':'عربي','Roadmap':'الخطة','Resources':'المصادر','Badges':'الشارات','Cases':'الحالات','Report':'التقرير','Projects':'المشاريع','Dashboard':'لوحة التحكم','Investigation Studio':'استوديو التحقيق',
    'Open Week':'فتح الأسبوع','Open Track':'فتح المسار','Back to months':'رجوع للشهور','Back to month weeks':'رجوع لأسابيع الشهر','Back to week tracks':'رجوع لمسارات الأسبوع','Overall Progress':'التقدم العام','Year Progress':'تقدم السنة','Month Progress':'تقدم الشهر','Skills':'المهارات','Tools':'الأدوات','Output':'المخرج','Deliverable':'المخرج العملي','Law':'القانون','Done':'منجز','Total':'الإجمالي','Level':'المستوى','Month':'الشهر','Backup':'نسخة احتياطية','Import':'استيراد','Reset':'إعادة ضبط'
  }));
  function normalizePunct(s){return s.replace(/،/g,',').replace(/؛/g,';').replace(/\s{2,}/g,' ').replace(/\s+([,.:;])/g,'$1').trim();}
  function englishOnly(s){
    let t=String(s||''); const trimmed=t.trim(); if(!trimmed) return t;
    if(enMap.has(trimmed)) return t.replace(trimmed,enMap.get(trimmed));
    let x=trimmed;
    x=x.replace(/Year\s*(\d+)\s*\/\s*السنة\s*[^:：]*[:：]?\s*/ig,'Year $1: ');
    x=x.replace(/Month\s*(\d+)\s*\/\s*الشهر\s*\d+/ig,'Month $1');
    x=x.replace(/Week\s*(\d+)\s*\/\s*الأسبوع\s*\d+/ig,'Week $1');
    x=x.replace(/Day\s*(\d+)\s*\/\s*اليوم\s*\d+/ig,'Day $1');
    // Choose English side in bilingual chunks.
    if(x.includes(' / ')){
      const parts=x.split(' / ').map(p=>p.trim());
      const en=parts.find(p=>latin.test(p) && !ar.test(p));
      if(en) x=en;
    }
    if(x.includes(' | ')){
      const parts=x.split(' | ').map(p=>p.trim());
      const en=parts.find(p=>latin.test(p) && !ar.test(p));
      if(en) x=en;
    }
    // Replace known Arabic phrases that occur inside mixed strings.
    for(const [k,v] of enMap.entries()) if(x.includes(k)) x=x.replaceAll(k,v);
    // Remove residual Arabic segments when the string still has useful English.
    if(ar.test(x) && latin.test(x)){
      x=x.replace(/\s*\/\s*[\u0600-\u06FF][\u0600-\u06FF\s\d،:؛().\-]+/g,'');
      x=x.replace(/[\u0600-\u06FF][\u0600-\u06FF\s\d،:؛().\-]+/g,'');
    }
    // Pure Arabic fallback for roadmap/legal data.
    if(ar.test(x) && !latin.test(x)){
      const m=enMap.get(x.trim());
      x=m || (x.length>45?'Legal / investigation note.':'Localized note');
    }
    x=normalizePunct(x);
    return t.replace(trimmed,x);
  }
  function arabicPreferred(s){
    let t=String(s||''); const trimmed=t.trim(); if(!trimmed) return t;
    if(arMap.has(trimmed)) return t.replace(trimmed,arMap.get(trimmed));
    let x=trimmed;
    x=x.replace(/Year\s*(\d+)\s*\/\s*السنة\s*([^:：]*?)[:：]?\s*(.*)/ig,(m,n,word,rest)=>`السنة ${n}: ${rest||''}`.trim());
    x=x.replace(/Month\s*(\d+)\s*\/\s*الشهر\s*(\d+)/ig,'الشهر $2');
    x=x.replace(/Week\s*(\d+)\s*\/\s*الأسبوع\s*(\d+)/ig,'الأسبوع $2');
    x=x.replace(/Day\s*(\d+)\s*\/\s*اليوم\s*(\d+)/ig,'اليوم $2');
    if(x.includes(' / ')){
      const parts=x.split(' / ').map(p=>p.trim());
      const arPart=parts.find(p=>ar.test(p));
      if(arPart) x=arPart;
    }
    if(x.includes(' | ')){
      const parts=x.split(' | ').map(p=>p.trim());
      const arPart=parts.find(p=>ar.test(p));
      if(arPart) x=arPart;
    }
    for(const [k,v] of arMap.entries()) if(x===k) x=v;
    return t.replace(trimmed,x);
  }
  function shouldSkipNode(node){
    const p=node.parentElement; if(!p) return true;
    if(skipTags.has(p.tagName)) return true;
    if(p.closest('[data-no-i18n],.resource-card .resource-list,.resource-item a')) return true;
    if(!node.nodeValue.trim()) return true;
    return false;
  }
  function walk(root){
    const w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>shouldSkipNode(n)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    const nodes=[]; let n; while((n=w.nextNode())) nodes.push(n); return nodes;
  }
  let running=false;
  function applyClean(root){
    if(running) return; running=true;
    const l=lang();
    document.documentElement.lang=l; document.documentElement.dir=l==='ar'?'rtl':'ltr';
    document.title=l==='en'?EN_TITLE:AR_TITLE;
    const title=document.querySelector('h1,[data-i18n="app_title"]'); if(title) title.textContent=l==='en'?EN_TITLE:AR_TITLE;
    const sub=document.querySelector('[data-i18n="app_subtitle"],.hero .subtitle'); if(sub) sub.textContent=l==='en'?EN_SUBTITLE:AR_SUBTITLE;
    walk(root||document.body).forEach(node=>{
      const old=node.nodeValue;
      const next=l==='en'?englishOnly(old):arabicPreferred(old);
      if(next!==old) node.nodeValue=next;
    });
    running=false;
  }
  function schedule(root){clearTimeout(window.__dfirCleanI18nTimer); window.__dfirCleanI18nTimer=setTimeout(()=>applyClean(root),60);}
  function init(){
    applyClean(document.body);
    setTimeout(()=>applyClean(document.body),300);
    setTimeout(()=>applyClean(document.body),1200);
    document.addEventListener('click',e=>{ if(e.target.closest('.tab,.month-card,.open-week-lite,.open-track-lite,.back-week-list,.back-track-list,.btn')) schedule(document.body); },true);
    window.addEventListener('dfir:language-applied',()=>setTimeout(()=>applyClean(document.body),80));
    const mo=new MutationObserver(muts=>{
      if(running) return;
      if(muts.some(m=>m.addedNodes && m.addedNodes.length)) schedule(document.body);
    });
    mo.observe(document.body,{childList:true,subtree:true});
    window.DFIR_CLEAN_I18N={applyClean,englishOnly,arabicPreferred};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
