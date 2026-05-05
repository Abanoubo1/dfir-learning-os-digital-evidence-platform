(function(){
  'use strict';
  const $=(s,r=document)=>r.querySelector(s);
  const plans={
    beginner:'خطة البداية: 1) Month 1 Orientation، 2) JavaScript Foundations، 3) أول تقرير قصير، 4) مصدر فيديو واحد يوميًا، 5) Backup أسبوعي.',
    developer:'خطة المطور: 1) Software Engineering Track، 2) Python DFIR tasks، 3) بناء Timeline/Report UI، 4) PortSwigger/OWASP، 5) Case صغير أسبوعيًا.',
    legal:'خطة القانوني: 1) Legal Mode، 2) Chain of Custody، 3) Report Generator، 4) Court Challenge، 5) DFIR basics بدون تعمق تقني زائد في البداية.',
    full:'الخطة الكاملة: يوميًا: Task من DFIR + Task برمجة + ملاحظة قانونية + مراجعة مصدر. أسبوعيًا: Case أو Mini Project.'
  };
  function showPane(id){
    document.querySelectorAll('.pane').forEach(p=>p.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
    $('#'+id)?.classList.add('active');
    document.querySelector(`[data-tab="${id}"]`)?.classList.add('active');
    window.scrollTo({top:0,behavior:'smooth'});
  }
  document.addEventListener('click',e=>{
    const start=e.target.closest('[data-start-path]');
    if(start){ const key=start.dataset.startPath; const out=$('#startHereResult'); if(out) out.textContent=plans[key]||plans.full; localStorage.setItem('dfir-start-path',key); }
  });
  $('#runPlacementTest')?.addEventListener('click',()=>{
    const dfir=Number($('#ptDfir')?.value||0), code=Number($('#ptCode')?.value||0), legal=Number($('#ptLegal')?.value||0);
    const total=dfir+code+legal; let level='Beginner', rec=plans.beginner;
    if(total>=7){ level='Advanced'; rec='ابدأ من المسارات المتقدمة: Professional Engineering + Investigation Studio + Court Challenge + Capstones.'; }
    else if(total>=4){ level='Intermediate'; rec='ابدأ من السنة الثانية/الثالثة حسب ضعفك: إن كان الضعف برمجيًا ابدأ Software، وإن كان جنائيًا ابدأ DFIR cases.'; }
    const weakest = dfir<=code && dfir<=legal ? 'DFIR' : (code<=legal?'Software Engineering / Python':'Legal Evidence');
    const out=$('#placementResult'); if(out) out.textContent=`Level: ${level}\nWeakest Area: ${weakest}\nRecommendation: ${rec}`;
  });
  // make the new tabs work even if loaded after the main tab handler
  document.addEventListener('click',e=>{ const tab=e.target.closest('.tab[data-tab]'); if(tab) setTimeout(()=>showPane(tab.dataset.tab),0); });
})();
