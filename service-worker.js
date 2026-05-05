const CACHE_NAME='dfir-academic-v12-i18n-smart-controls';
const CORE_ASSETS=[
 './','./index.html','./manifest.webmanifest','./assets/css/styles.css','./assets/css/full-upgrade.css','./assets/css/hostinger-polish.css','./assets/css/smart-usage.css','./assets/css/investigation-studio.css','./assets/css/resources-pro.css','./assets/css/i18n-enhancements.css',
 './assets/js/offline-chart.js','./assets/js/security.js','./assets/js/app.js','./assets/js/software-engineering-track.js','./assets/js/pro-upgrades.js','./assets/js/full-upgrade.js','./assets/js/hostinger-polish.js','./assets/js/smart-usage.js','./assets/js/investigation-studio.js','./assets/js/resources-pro.js','./assets/js/i18n-enhancements.js',
 './assets/vendor/fontawesome-local.css','./assets/data/resources.json','./assets/data/cases.json','./assets/data/roadmap.json','./assets/data/badges.json','./assets/data/default_todos.json','./assets/data/quiz.json','./assets/data/capstones.json','./assets/data/glossary.json','./assets/data/templates.json','./assets/data/report_templates.json','./assets/data/software_engineering_track.json','./assets/data/translations.json','./assets/icons/icon.svg'

  'landing.html',
  'public-roadmap.html',
  'showcase.html',
  'privacy.html',
  'assets/css/final-growth.css',
  'assets/js/final-growth.js',
  'assets/social-preview.svg',
];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(CORE_ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;const url=new URL(event.request.url);const networkFirst=['document','script','style'].includes(event.request.destination)||url.pathname.endsWith('.html')||url.pathname.endsWith('.js')||url.pathname.endsWith('.css');if(networkFirst){event.respondWith(fetch(event.request).then(res=>{const copy=res.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy));return res}).catch(()=>caches.match(event.request).then(cached=>cached||caches.match('./index.html'))));return;}event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(res=>{const copy=res.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy));return res}).catch(()=>caches.match('./index.html'))))});
self.addEventListener('message',event=>{if(event.data&&event.data.type==='CACHE_NOW'){event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(CORE_ASSETS)))}});
