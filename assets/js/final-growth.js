
(function(){
  'use strict';
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  function download(name, data, type='application/json'){
    const blob=new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),800);
  }
  function demoStatus(){
    const on=localStorage.getItem('dfir-demo-mode')==='1';
    const box=$('#demoModeStatus');
    if(box) box.textContent = on ? 'Demo Mode is ON. Visitor changes should be treated as temporary demo data.' : 'Demo Mode is OFF. You are using the normal local learning data.';
    document.body.classList.toggle('demo-mode-active', on);
  }
  $('#enableDemoMode')?.addEventListener('click',()=>{localStorage.setItem('dfir-demo-mode','1'); demoStatus(); alert('Demo Mode enabled');});
  $('#disableDemoMode')?.addEventListener('click',()=>{localStorage.removeItem('dfir-demo-mode'); demoStatus(); alert('Demo Mode disabled');});
  $('#clearDemoData')?.addEventListener('click',()=>{Object.keys(localStorage).filter(k=>k.startsWith('demo-')).forEach(k=>localStorage.removeItem(k)); demoStatus(); alert('Demo data cleared');});
  $('#exportPortfolioBtn')?.addEventListener('click',()=>{
    const payload={
      owner:'Abanoub Wagih Salib',
      platform:'DFIR Engineering & Digital Evidence Platform',
      exportedAt:new Date().toISOString(),
      progress:{done:$('#doneCount')?.textContent,total:$('#totalCount')?.textContent,xp:$('#xpCount')?.textContent,level:$('#levelName')?.textContent},
      highlights:['DFIR','Digital Evidence','Legal Investigation','Python Automation','Software Engineering'],
      projects:['Evidence Tracker','Timeline Builder','Report Generator','Case Notebook','Legal Evidence Review']
    };
    download('abanoub-dfir-portfolio.json', payload);
  });
  $('#generateCertificateBtn')?.addEventListener('click',()=>{
    const name=$('#certName')?.value || 'Abanoub Wagih Salib';
    const xp=$('#xpCount')?.textContent || '0'; const done=$('#doneCount')?.textContent || '0';
    const html=`<h2>Certificate of Progress</h2><p>This certifies that <strong>${name}</strong> has progressed in the DFIR Engineering & Digital Evidence Platform.</p><p>Completed tasks: <strong>${done}</strong> · XP: <strong>${xp}</strong></p><p>Issued locally on ${new Date().toLocaleDateString()}</p>`;
    const box=$('#certificatePreview'); if(box) box.innerHTML=html;
  });
  demoStatus();
})();
