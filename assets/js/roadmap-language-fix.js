(function(){
  'use strict';
  const STORE_LANG='dfir-ui-lang';
  const arRe=/[\u0600-\u06FF]/;
  const latinRe=/[A-Za-z]/;
  const commonEn=new Map([
    ['من الصفر: حاسب، Python، شبكات، Linux، قانون، Autopsy، وتقارير.','From zero: computer basics, Python, networking, Linux, law, Autopsy, and reporting.'],
    ['فهم طبيعة البيانات محل الفحص.','Understand the nature of the data under examination.'],
    ['البرمجة لأتمتة الفحص دون تعديل الدليل.','Programming for forensic automation without altering evidence.'],
    ['ربط الاتصال الشبكي بإثبات الواقعة ضمن نطاق التفتيش.','Connect network activity to provable facts within the investigation scope.'],
    ['توثيق بيئة العمل يحافظ على سلامة الدليل.','Documenting the working environment preserves evidence integrity.'],
    ['قانون 175: فهم السياق العام للجريمة المعلوماتية ومسؤولية التعامل مع الدليل.','Law 175 context: understand cybercrime scope and responsibilities around digital evidence.'],
    ['رجوع للشهور','Back to months'],
    ['رجوع لأسابيع الشهر','Back to month weeks'],
    ['رجوع لمسارات الأسبوع','Back to week tracks'],
    ['فتح الأسبوع','Open week'],
    ['فتح المسار','Open track'],
    ['ملاحظات أكاديمية للشهر...','Month academic notes...'],
    ['ملاحظات الأسبوع...','Week reflection...']
  ]);
  const commonAr=new Map([
    ['Year Progress','تقدم السنة'],['Month Progress','تقدم الشهر'],['Progress','التقدم'],['Law','القانون'],['Week Done','إنجاز الأسبوع'],['Track Done','إنجاز المسار'],['Skills','المهارات'],['Tools','الأدوات'],['Resources','المصادر'],['Deliverable','المخرج العملي'],['Output','المخرج'],['Open week','فتح الأسبوع'],['Open track','فتح المسار'],['Back to months','رجوع للشهور'],['Back to month weeks','رجوع لأسابيع الشهر'],['Back to week tracks','رجوع لمسارات الأسبوع']
  ]);
  function lang(){return localStorage.getItem(STORE_LANG)||document.documentElement.lang||'ar';}
  function stripArabic(s){
    return String(s||'')
      .replace(/\s*\/\s*[\u0600-\u06FF][\u0600-\u06FF\s\d،:؛().-]*/g,'')
      .replace(/[\u0600-\u06FF][\u0600-\u06FF\s\d،:؛().-]*/g,'')
      .replace(/\s{2,}/g,' ')
      .replace(/\s+([,.:;])/g,'$1')
      .trim();
  }
  function enText(value){
    let s=String(value==null?'':value).trim();
    if(!s) return s;
    if(commonEn.has(s)) return commonEn.get(s);
    s=s.replace(/Year\s*(\d+)\s*\/\s*السنة\s*[^:]+:\s*/i,'Year $1: ');
    s=s.replace(/Month\s*(\d+)\s*\/\s*الشهر\s*\d+/i,'Month $1');
    s=s.replace(/Week\s*(\d+)\s*\/\s*الأسبوع\s*\d+/i,'Week $1');
    s=s.replace(/Day\s*(\d+)\s*\/\s*اليوم\s*\d+/i,'Day $1');
    if(s.includes(' / ')){
      const parts=s.split(' / ').map(x=>x.trim());
      const en=parts.find(p=>latinRe.test(p)&&!arRe.test(p));
      if(en) return en;
    }
    if(arRe.test(s) && latinRe.test(s)) return stripArabic(s) || s;
    if(arRe.test(s) && !latinRe.test(s)) return commonEn.get(s) || 'Legal / investigation note.';
    return s;
  }
  function arText(value){
    let s=String(value==null?'':value).trim();
    if(!s) return s;
    if(commonAr.has(s)) return commonAr.get(s);
    s=s.replace(/Year\s*(\d+)\s*\/\s*السنة\s*([^:]+):\s*(.*)/i,'السنة $1: $3');
    s=s.replace(/Month\s*(\d+)\s*\/\s*الشهر\s*(\d+)/i,'الشهر $2');
    s=s.replace(/Week\s*(\d+)\s*\/\s*الأسبوع\s*(\d+)/i,'الأسبوع $2');
    s=s.replace(/Day\s*(\d+)\s*\/\s*اليوم\s*(\d+)/i,'اليوم $2');
    if(s.includes(' / ')){
      const parts=s.split(' / ').map(x=>x.trim());
      const ar=parts.find(p=>arRe.test(p));
      if(ar) return ar;
    }
    return s;
  }
  function L(value){return lang()==='en'?enText(value):arText(value);}
  function textNodes(root){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(node){
      const p=node.parentElement;
      if(!p || ['SCRIPT','STYLE','TEXTAREA','INPUT','SELECT','OPTION'].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
      if(!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }});
    const out=[]; let n; while((n=walker.nextNode())) out.push(n); return out;
  }
  function sanitizeRoadmap(root=document){
    const scope=root.querySelector ? root : document;
    const targets=[];
    ['#yearsRoot','.month-view.active','#lazyWeekRoot','.week-card','.track-card'].forEach(sel=>scope.querySelectorAll(sel).forEach(el=>targets.push(el)));
    const unique=[...new Set(targets)];
    unique.forEach(el=>textNodes(el).forEach(n=>{
      const old=n.nodeValue;
      const next=L(old);
      if(next && next!==old.trim()) n.nodeValue=old.replace(old.trim(),next);
    }));
  }
  function patchRender(){
    if(window.__roadmapLanguageFixApplied) return;
    window.__roadmapLanguageFixApplied=true;
    if(typeof window.renderYears==='function'){
      const original=window.renderYears;
      window.renderYears=function(){ const r=original.apply(this,arguments); setTimeout(()=>sanitizeRoadmap(document),0); return r; };
    }
    if(typeof window.openMonth==='function'){
      const originalOpen=window.openMonth;
      window.openMonth=function(){ const r=originalOpen.apply(this,arguments); setTimeout(()=>sanitizeRoadmap(document),0); return r; };
    }
    document.addEventListener('click',e=>{
      if(e.target.closest('.open-week-lite,.open-track-lite,.back-week-list,.back-track-list,.month-card')) setTimeout(()=>sanitizeRoadmap(document),30);
    });
    window.addEventListener('dfir:language-applied',()=>{
      try{ if(typeof window.renderYears==='function') window.renderYears(); }catch(e){}
      setTimeout(()=>sanitizeRoadmap(document),80);
    });
  }
  function init(){ patchRender(); setTimeout(()=>sanitizeRoadmap(document),250); setTimeout(()=>sanitizeRoadmap(document),1000); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  window.DFIR_ROADMAP_LANGUAGE_FIX={sanitizeRoadmap,L,enText,arText};
})();
