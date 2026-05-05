/* Software Engineering for DFIR - 4-year professional track
   Loads before DOMContentLoaded and injects one lightweight track into every week. */
(function(){
  if (typeof YEARS === 'undefined' || !Array.isArray(YEARS)) return;
  const SE_TRACK_NAME = 'Software Engineering for DFIR';
  const SE_ICON = 'fa-code';
  const commonSkills = ['Problem solving','Clean code','Git workflow','Documentation','Security mindset'];
  const commonTools = ['VS Code','GitHub','Browser DevTools','Linux Terminal','Python'];
  const resourceMap = {
    foundations:['mdn','javascript-info','freecodecamp','github','py4e','python'],
    frontend:['mdn','javascript-info','react-docs','typescript-docs','webdev','frontend-mentor'],
    backend:['nodejs-docs','express-docs','postgres-docs','supabase-docs','owasp','github'],
    professional:['nodejs-docs','react-docs','postgres-docs','supabase-docs','owasp','webdev','github']
  };
  const monthPlan = [
    // Year 1 - Foundations
    {phase:'Foundations', title:'Computing, Web Orientation & Git', theme:'Understand web structure, repositories, and developer workflow.', lang:'JavaScript + Python', resources:resourceMap.foundations},
    {phase:'Foundations', title:'HTML, CSS & Accessibility Basics', theme:'Build readable interfaces for reports and evidence notes.', lang:'HTML/CSS', resources:['mdn','webdev','freecodecamp','frontend-mentor']},
    {phase:'Foundations', title:'JavaScript Core I', theme:'Variables, types, conditions, functions, arrays, loops.', lang:'JavaScript', resources:['mdn','javascript-info','freecodecamp']},
    {phase:'Foundations', title:'JavaScript Core II + JSON', theme:'Objects, JSON, DOM, events, localStorage.', lang:'JavaScript', resources:['mdn','javascript-info','github']},
    {phase:'Foundations', title:'Python for DFIR Automation I', theme:'Python scripts for files, CSV, JSON, logs, and hashes.', lang:'Python', resources:['python','py4e','regex']},
    {phase:'Foundations', title:'Mini Tools & Documentation', theme:'Build small browser and Python tools with legal/DFIR notes.', lang:'JS + Python', resources:['mdn','python','github','owasp']},
    {phase:'Foundations', title:'Data Structures Basics', theme:'Lists, dictionaries, maps, sets, simple complexity.', lang:'JS + Python', resources:['javascript-info','python','freecodecamp']},
    {phase:'Foundations', title:'Debugging & Developer Tools', theme:'Console, breakpoints, errors, logging, reproducible notes.', lang:'JS + Python', resources:['mdn','webdev','github']},
    {phase:'Foundations', title:'Browser Storage & Offline Apps', theme:'localStorage, JSON backup, PWA concepts, safe import/export.', lang:'JavaScript', resources:['mdn','webdev','owasp']},
    {phase:'Foundations', title:'Python Parsing for Artifacts', theme:'Regex, timestamps, SQLite basics, artifact extraction concepts.', lang:'Python', resources:['python','sqlite','regex','cyberchef']},
    {phase:'Foundations', title:'Frontend Report Interfaces', theme:'Build clean evidence cards, report forms, and print views.', lang:'HTML/CSS/JS', resources:['mdn','webdev','frontend-mentor']},
    {phase:'Foundations', title:'Year 1 Capstone', theme:'Build a static DFIR report dashboard and Python log helper.', lang:'JS + Python', resources:['github','mdn','python','nist86']},
    // Year 2 - Frontend Engineering
    {phase:'Frontend Engineering', title:'Advanced JavaScript', theme:'Modules, async/await, fetch, error handling, data transformation.', lang:'JavaScript', resources:['javascript-info','mdn','freecodecamp']},
    {phase:'Frontend Engineering', title:'TypeScript Foundations', theme:'Types, interfaces, safe data models for cases and artifacts.', lang:'TypeScript', resources:['typescript-docs','mdn']},
    {phase:'Frontend Engineering', title:'React Foundations', theme:'Components, props, state, events, conditional rendering.', lang:'React', resources:['react-docs','mdn','freecodecamp']},
    {phase:'Frontend Engineering', title:'React Hooks & Forms', theme:'useState, useEffect, controlled forms, validation.', lang:'React', resources:['react-docs','webdev','owasp']},
    {phase:'Frontend Engineering', title:'Data Visualization', theme:'Charts, tables, timeline views, filtering, sorting.', lang:'JS/React', resources:['react-docs','mdn','webdev']},
    {phase:'Frontend Engineering', title:'UX for Investigators', theme:'Usability, Arabic/RTL UI, accessibility, print-friendly reports.', lang:'Frontend', resources:['webdev','mdn','frontend-mentor']},
    {phase:'Frontend Engineering', title:'Testing Frontend Logic', theme:'Manual tests, test cases, regression checklist, debugging.', lang:'JS/React', resources:['github','mdn','webdev']},
    {phase:'Frontend Engineering', title:'Secure Frontend', theme:'Sanitization, safe rendering, storage risks, XSS basics.', lang:'JS Security', resources:['owasp','mdn','webdev']},
    {phase:'Frontend Engineering', title:'Frontend Project Architecture', theme:'Folders, modules, separation of concerns, data files.', lang:'JS/React', resources:['github','react-docs','typescript-docs']},
    {phase:'Frontend Engineering', title:'Python Data Pipeline to UI', theme:'Python prepares JSON; React/JS displays evidence results.', lang:'Python + JS', resources:['python','react-docs','mdn']},
    {phase:'Frontend Engineering', title:'Portfolio Engineering', theme:'Build DFIR portfolio pages and case write-up templates.', lang:'Frontend', resources:['github','mdn','frontend-mentor']},
    {phase:'Frontend Engineering', title:'Year 2 Capstone', theme:'React-style timeline viewer and report dashboard prototype.', lang:'React + Python', resources:['react-docs','python','github']},
    // Year 3 - Backend & Systems
    {phase:'Backend Engineering', title:'Node.js Fundamentals', theme:'Runtime, npm, modules, filesystem, environment variables.', lang:'Node.js', resources:['nodejs-docs','github']},
    {phase:'Backend Engineering', title:'Express & REST APIs', theme:'Routes, middleware, controllers, JSON APIs.', lang:'Node.js/Express', resources:['express-docs','nodejs-docs','owasp']},
    {phase:'Backend Engineering', title:'API Design for DFIR Cases', theme:'Case, evidence, timeline, report endpoints and schemas.', lang:'Node.js', resources:['express-docs','github','nist86']},
    {phase:'Backend Engineering', title:'Authentication & Authorization', theme:'Login concepts, roles, sessions/JWT basics, least privilege.', lang:'Node.js Security', resources:['owasp','express-docs','supabase-docs']},
    {phase:'Backend Engineering', title:'PostgreSQL Basics', theme:'Tables, keys, relationships, queries, evidence data modeling.', lang:'SQL', resources:['postgres-docs','supabase-docs']},
    {phase:'Backend Engineering', title:'Supabase for Fast Prototypes', theme:'Database, auth, storage concepts, row-level security overview.', lang:'Supabase', resources:['supabase-docs','postgres-docs','owasp']},
    {phase:'Backend Engineering', title:'File Handling & Evidence Safety', theme:'Upload concepts, metadata, hashes, storage warnings, safe validation.', lang:'Node.js + Python', resources:['nodejs-docs','owasp','python']},
    {phase:'Backend Engineering', title:'Logging & Audit Trails', theme:'Application logs, audit events, investigator actions.', lang:'Node.js', resources:['nodejs-docs','owasp','nist61']},
    {phase:'Backend Engineering', title:'Testing APIs', theme:'API test plans, expected responses, error cases, documentation.', lang:'Node.js', resources:['express-docs','github']},
    {phase:'Backend Engineering', title:'Deployment Thinking', theme:'Shared hosting limits, cloud upgrade path, backups, environments.', lang:'DevOps', resources:['github','webdev','nodejs-docs']},
    {phase:'Backend Engineering', title:'Python Services & Scripts', theme:'Python CLI tools feeding backend or JSON outputs.', lang:'Python', resources:['python','py4e','sqlite']},
    {phase:'Backend Engineering', title:'Year 3 Capstone', theme:'Case Management API + Evidence DB design + frontend client.', lang:'Node.js + PostgreSQL', resources:['nodejs-docs','express-docs','postgres-docs','supabase-docs']},
    // Year 4 - Professional Engineering
    {phase:'Professional Engineering', title:'Software Architecture', theme:'Clean architecture, modules, boundaries, refactoring legacy code.', lang:'Architecture', resources:['github','typescript-docs','nodejs-docs']},
    {phase:'Professional Engineering', title:'Design Patterns for Tools', theme:'Factory, strategy, observer, adapters for parsers and reports.', lang:'JS/Python', resources:['javascript-info','python','github']},
    {phase:'Professional Engineering', title:'Security Engineering', theme:'Threat modeling, OWASP, input validation, secrets, audit logs.', lang:'Security', resources:['owasp','webdev','express-docs']},
    {phase:'Professional Engineering', title:'Performance Engineering', theme:'Lazy rendering, caching, pagination, large data handling.', lang:'JS/Node', resources:['webdev','mdn','nodejs-docs']},
    {phase:'Professional Engineering', title:'Data Engineering for DFIR', theme:'Normalize artifacts, timelines, indicators, exports.', lang:'Python + SQL', resources:['python','postgres-docs','sqlite']},
    {phase:'Professional Engineering', title:'Advanced Reporting Systems', theme:'Templates, evidence references, court-ready PDF/print flow.', lang:'JS + Legal', resources:['mdn','nist86','github']},
    {phase:'Professional Engineering', title:'Investigation Platform Design', theme:'Case notebook, hypotheses, findings, timeline, legal review.', lang:'Full System', resources:['react-docs','nodejs-docs','postgres-docs','owasp']},
    {phase:'Professional Engineering', title:'Quality Engineering', theme:'Regression tests, checklists, code review, release notes.', lang:'Testing', resources:['github','webdev']},
    {phase:'Professional Engineering', title:'Productization & Portfolio', theme:'README, screenshots, demo flow, project narrative.', lang:'Engineering Portfolio', resources:['github','frontend-mentor','webdev']},
    {phase:'Professional Engineering', title:'Capstone Build Sprint I', theme:'Build Evidence Tracker or Timeline Builder MVP.', lang:'JS/Node/Python', resources:['react-docs','nodejs-docs','python']},
    {phase:'Professional Engineering', title:'Capstone Build Sprint II', theme:'Security hardening, legal report flow, backup/export.', lang:'Full System', resources:['owasp','supabase-docs','nist86']},
    {phase:'Professional Engineering', title:'Final Professional Capstone', theme:'Complete DFIR + Legal + Software Engineering portfolio project.', lang:'Full System', resources:['github','owasp','react-docs','nodejs-docs','python']}
  ];
  const weeklyModes = [
    {label:'Concept', verb:'افهم المفاهيم الأساسية', xp:'XP 10+'},
    {label:'Read/Watch', verb:'اقرأ الوثائق وشاهد مثال عملي', xp:'XP 10+'},
    {label:'Practice', verb:'طبّق تمرينًا صغيرًا بالكود', xp:'XP 15+'},
    {label:'Mini Project', verb:'ابنِ جزءًا صغيرًا قابلًا للعرض', xp:'XP 20+'}
  ];
  const integrationTasks = [
    'Python DFIR: اكتب سكربت بسيط يقرأ بيانات أو logs ويخرج JSON.',
    'Security: راجع المدخلات والـ sanitization وسجل المخاطر.',
    'Legal/Report: اكتب فقرة تشرح قيمة النتيجة كدليل رقمي.',
    'Portfolio: وثّق ما بنيته بلقطات شاشة و README قصير.'
  ];
  const resourcesToAdd = [
    {id:'javascript-info',name:'JavaScript.info',lang:'English',type:'Programming',level:'Beginner-Advanced',url:'https://javascript.info/',note:'Modern JavaScript tutorial from basics to advanced browser concepts.'},
    {id:'freecodecamp',name:'freeCodeCamp',lang:'English',type:'Programming',level:'Beginner-Intermediate',url:'https://www.freecodecamp.org/learn/',note:'Free coding curriculum for web development and JavaScript.'},
    {id:'react-docs',name:'React Docs',lang:'English',type:'Frontend',level:'Intermediate',url:'https://react.dev/learn',note:'Official React learning documentation.'},
    {id:'typescript-docs',name:'TypeScript Handbook',lang:'English',type:'Programming',level:'Intermediate',url:'https://www.typescriptlang.org/docs/',note:'Official TypeScript documentation and handbook.'},
    {id:'nodejs-docs',name:'Node.js Docs',lang:'English',type:'Backend',level:'Intermediate',url:'https://nodejs.org/en/learn',note:'Official Node.js learning material.'},
    {id:'express-docs',name:'Express.js Docs',lang:'English',type:'Backend',level:'Intermediate',url:'https://expressjs.com/',note:'Express framework documentation.'},
    {id:'postgres-docs',name:'PostgreSQL Docs',lang:'English',type:'Database',level:'Intermediate',url:'https://www.postgresql.org/docs/',note:'Official PostgreSQL database documentation.'},
    {id:'supabase-docs',name:'Supabase Docs',lang:'English',type:'Database/Auth',level:'Intermediate',url:'https://supabase.com/docs',note:'Supabase database, auth, and storage documentation.'},
    {id:'webdev',name:'web.dev',lang:'English',type:'Web Quality',level:'All',url:'https://web.dev/learn',note:'Performance, accessibility, PWA, and web best practices.'},
    {id:'frontend-mentor',name:'Frontend Mentor',lang:'English',type:'Practice',level:'Beginner-Intermediate',url:'https://www.frontendmentor.io/',note:'Frontend practice projects for portfolio building.'}
  ];
  if (typeof RESOURCES !== 'undefined' && Array.isArray(RESOURCES)) {
    resourcesToAdd.forEach(r=>{ if(!RESOURCES.some(x=>x.id===r.id)) RESOURCES.push(r); });
  }
  function dailyFor(topic, weekIndex){
    const mode = weeklyModes[weekIndex] || weeklyModes[0];
    return [
      `${mode.label}: ${mode.verb} في ${topic.title}. (${topic.lang})`,
      `Code: نفّذ مثالًا صغيرًا مرتبطًا بـ ${topic.theme}`,
      `Practice: حل تمرين واحد وادفعه إلى GitHub أو وثّقه في Notes.`,
      `Mini Build: ابنِ جزءًا صغيرًا من أداة DFIR/Legal Tech مرتبطة بالشهر.`,
      integrationTasks[0],
      integrationTasks[2],
      `Review: قيّم نفسك، سجل الأخطاء، وحدد خطوة الأسبوع القادم. ${mode.xp}`
    ];
  }
  function skillsFor(topic){
    const phaseSkills = {
      'Foundations':['HTML/CSS','JavaScript basics','Python basics','Git','Debugging'],
      'Frontend Engineering':['TypeScript','React','Forms','Data visualization','Accessibility'],
      'Backend Engineering':['Node.js','Express','REST APIs','SQL','Authentication'],
      'Professional Engineering':['Architecture','Testing','Security engineering','Performance','Productization']
    };
    return (phaseSkills[topic.phase]||[]).concat(commonSkills).slice(0,8);
  }
  function toolsFor(topic){
    const extra = topic.phase==='Backend Engineering' ? ['Node.js','Express','PostgreSQL','Supabase'] : topic.phase==='Frontend Engineering' ? ['React','TypeScript','DevTools'] : topic.phase==='Professional Engineering' ? ['GitHub','Testing checklist','Security checklist'] : ['Browser','Python'];
    return Array.from(new Set(commonTools.concat(extra))).slice(0,8);
  }
  function buildTrack(topic, weekIndex){
    return {
      name: SE_TRACK_NAME,
      icon: SE_ICON,
      objective: `${topic.phase}: ${topic.title} — ${topic.theme}`,
      skills: skillsFor(topic),
      tools: toolsFor(topic),
      resources: topic.resources || resourceMap.foundations,
      deliverable: `Software Engineering output: ${topic.title} mini deliverable + DFIR/legal documentation.`,
      daily: dailyFor(topic, weekIndex)
    };
  }
  YEARS.forEach((year, yi)=>{
    (year.months||[]).forEach((month, mi)=>{
      const globalMonthIndex = yi*12 + mi;
      const topic = monthPlan[globalMonthIndex] || monthPlan[monthPlan.length-1];
      month.softwareEngineeringFocus = topic.title;
      month.resources = Array.from(new Set([...(month.resources||[]), ...(topic.resources||[])]));
      (month.weeks||[]).forEach((week, wi)=>{
        if(!Array.isArray(week.tracks)) week.tracks=[];
        if(!week.tracks.some(t=>t && t.name===SE_TRACK_NAME)) week.tracks.push(buildTrack(topic, wi));
      });
    });
  });
  if (typeof renderMonth === 'function') {
    renderMonth = function(y,m,i){
      const trackCount = (m.weeks && m.weeks[0] && m.weeks[0].tracks) ? m.weeks[0].tracks.length : 5;
      return `<button class="month-card" type="button" data-year="${y.id}" data-month-index="${i}"><div class="month-top"><span class="month-title"><i class="fa-solid fa-calendar-week"></i> ${m.title}</span><span class="pill" id="${m.id}-pct">0%</span></div><span class="pill purple">${m.level}</span><h3>${m.focus}</h3><p class="subtitle">${m.description}</p><p class="subtitle"><strong>Software:</strong> ${m.softwareEngineeringFocus||'Software Engineering for DFIR'}</p><div class="progress"><div class="bar" id="${m.id}-bar"></div></div><div class="month-actions"><span>4 Weeks × ${trackCount} Tracks</span><i class="fa-solid fa-arrow-left"></i></div></button>`;
    };
  }
  window.SOFTWARE_ENGINEERING_TRACK_BLUEPRINT = monthPlan;
})();
