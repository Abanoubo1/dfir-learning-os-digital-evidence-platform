(function(){
  'use strict';
  const PREFIX='dfir-final-inline-v1-';
  const POLISH='dfir-polish-';
  const $=(s,root=document)=>root.querySelector(s);
  const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
  const save=(k,v)=>localStorage.setItem(POLISH+k,JSON.stringify(v));
  const load=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(POLISH+k)) ?? d}catch{return d}};
  const safeText=v=>String(v??'').replace(/[<>]/g,'').slice(0,2000);

  function addMeta(){
    const head=document.head;
    const metas=[
      ['description','DFIR Academic Roadmap offline study platform with quizzes, reports, certificates and progress tracking.'],
      ['theme-color','#0D1117'],
      ['application-name','DFIR Academic'],
      ['apple-mobile-web-app-capable','yes'],
      ['apple-mobile-web-app-title','DFIR Academic'],
      ['apple-mobile-web-app-status-bar-style','black-translucent']
    ];
    metas.forEach(([name,content])=>{if(!head.querySelector(`meta[name="${name}"]`)){const m=document.createElement('meta');m.name=name;m.content=content;head.appendChild(m)}});
    if(!head.querySelector('link[rel="apple-touch-icon"]')){const l=document.createElement('link');l.rel='apple-touch-icon';l.href='assets/icons/icon.svg';head.appendChild(l)}
  }

  function applySavedTheme(){
    const theme=load('theme','dark');
    document.body.classList.toggle('light-mode',theme==='light');
    setTimeout(()=>{
      const btn=$('#toggleTheme');
      if(btn){btn.addEventListener('click',()=>{const next=document.body.classList.contains('light-mode')?'light':'dark';save('theme',next);updateThemeLabel()});updateThemeLabel()}
    },0);
  }
  function updateThemeLabel(){const btn=$('#toggleTheme'); if(btn) btn.title=document.body.classList.contains('light-mode')?'الوضع الحالي: فاتح':'الوضع الحالي: داكن'}

  function addStatusBar(){
    const bar=document.createElement('div');
    bar.className='hostinger-status';
    bar.innerHTML='<span id="netStatus">Online</span><span id="swStatus">Offline cache: checking...</span><button id="safeBackupBtn" type="button">Backup Now</button><button id="topBtn" type="button">↑</button>';
    document.body.appendChild(bar);
    const net=$('#netStatus'), sw=$('#swStatus');
    const setNet=()=>{net.textContent=navigator.onLine?'Online':'Offline';net.className=navigator.onLine?'ok':'warn'};
    window.addEventListener('online',setNet); window.addEventListener('offline',setNet); setNet();
    if('serviceWorker' in navigator){
      navigator.serviceWorker.ready.then(()=>{sw.textContent='Offline cache: ready';sw.className='ok'}).catch(()=>{sw.textContent='Offline cache: not ready';sw.className='warn'});
    }else{sw.textContent='Offline cache: unsupported';sw.className='warn'}
    $('#topBtn').onclick=()=>scrollTo({top:0,behavior:'smooth'});
    $('#safeBackupBtn').onclick=exportSafeBackup;
  }

  function exportSafeBackup(){
    const data={app:'DFIR Academic',type:'safe-polished-backup',createdAt:new Date().toISOString(),localStorage:{}};
    Object.keys(localStorage).forEach(k=>{if(k.startsWith(PREFIX)||k.startsWith('dfir-upgrade-')||k.startsWith(POLISH)) data.localStorage[k]=localStorage.getItem(k)});
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='dfir-safe-backup-'+new Date().toISOString().slice(0,10)+'.json';
    a.click();
    URL.revokeObjectURL(a.href);
    save('lastManualBackup',new Date().toISOString());
  }

  function dailySnapshot(){
    const today=new Date().toISOString().slice(0,10);
    if(load('snapshotDate','')===today) return;
    const snap={createdAt:new Date().toISOString(),items:{}};
    Object.keys(localStorage).forEach(k=>{if(k.startsWith(PREFIX)||k.startsWith('dfir-upgrade-')) snap.items[k]=localStorage.getItem(k)});
    localStorage.setItem(POLISH+'snapshot',JSON.stringify(snap));
    save('snapshotDate',today);
  }

  function hardenExternalLinks(){
    $$('a[target="_blank"]').forEach(a=>{a.rel='noopener noreferrer';});
  }

  function addAdminHealthCard(){
    const admin=$('#admin');
    if(!admin || $('#hostingerHealth')) return;
    const card=document.createElement('div');
    card.className='card hostinger-health';
    card.id='hostingerHealth';
    card.innerHTML='<h3>Hostinger Readiness Check</h3><div id="hostingerHealthList" class="health-list"></div><div class="actions"><button class="btn" id="runHealthCheck">Run Check</button><button class="btn purple" id="exportDiagnostics">Export Diagnostics</button></div>';
    admin.appendChild(card);
    $('#runHealthCheck').onclick=runHealthCheck;
    $('#exportDiagnostics').onclick=exportDiagnostics;
    runHealthCheck();
  }

  async function runHealthCheck(){
    const list=$('#hostingerHealthList'); if(!list) return;
    const checks=[];
    checks.push(['HTTPS', location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1', 'يفضل تشغيل SSL من Hostinger.']);
    checks.push(['LocalStorage', storageOK(), 'حفظ التقدم يحتاج LocalStorage.']);
    checks.push(['Service Worker', 'serviceWorker' in navigator, 'المتصفح لا يدعم Offline cache.']);
    checks.push(['Manifest', !!document.querySelector('link[rel="manifest"]'), 'ملف manifest غير مربوط.']);
    checks.push(['JSON Data', await urlOK('assets/data/resources.json') && await urlOK('assets/data/cases.json'), 'تأكد من رفع مجلد assets/data كامل.']);
    checks.push(['Core Scripts', await urlOK('assets/js/app.js') && await urlOK('assets/js/full-upgrade.js'), 'تأكد من رفع مجلد assets/js كامل.']);
    list.innerHTML=checks.map(([name,ok,hint])=>`<div class="health-item ${ok?'pass':'fail'}"><strong>${safeText(name)}</strong><span>${ok?'OK':'Needs attention'}</span><small>${safeText(hint)}</small></div>`).join('');
  }
  function storageOK(){try{localStorage.setItem(POLISH+'test','1');localStorage.removeItem(POLISH+'test');return true}catch{return false}}
  async function urlOK(url){try{const r=await fetch(url,{cache:'no-store'});return r.ok}catch{return false}}
  function exportDiagnostics(){
    const diag={createdAt:new Date().toISOString(),url:location.href,online:navigator.onLine,userAgent:navigator.userAgent,serviceWorker:'serviceWorker' in navigator,localStorage:storageOK(),files:['index.html','assets/css/styles.css','assets/js/app.js','assets/data/resources.json','manifest.webmanifest','service-worker.js']};
    const blob=new Blob([JSON.stringify(diag,null,2)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='dfir-hostinger-diagnostics.json';a.click();URL.revokeObjectURL(a.href);
  }

  function protectResetButton(){
    const reset=$('#resetBtn');
    if(!reset || reset.dataset.polished) return;
    reset.dataset.polished='1';
    reset.addEventListener('click',()=>{localStorage.setItem(POLISH+'preResetSnapshot',JSON.stringify({createdAt:new Date().toISOString(),keys:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith(PREFIX)).map(k=>[k,localStorage.getItem(k)]))}))},{capture:true});
  }

  function watchDOM(){
    const obs=new MutationObserver(()=>{hardenExternalLinks();addAdminHealthCard();protectResetButton();});
    obs.observe(document.body,{childList:true,subtree:true});
  }

  document.addEventListener('DOMContentLoaded',()=>{
    addMeta();
    applySavedTheme();
    addStatusBar();
    dailySnapshot();
    hardenExternalLinks();
    addAdminHealthCard();
    protectResetButton();
    watchDOM();
  });
})();
