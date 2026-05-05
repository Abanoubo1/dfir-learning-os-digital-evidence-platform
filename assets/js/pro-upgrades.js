
/* ===== V2 PRO Add-ons ===== */
(function(){
  const PRO_PREFIX = "dfir-v2-pro-";
  const pkey = k => PRO_PREFIX + k;
  const pget = (k, fallback=null) => {
    const v = localStorage.getItem(pkey(k));
    if(v === null) return fallback;
    try { return JSON.parse(v); } catch { return fallback; }
  };
  const pset = (k, v) => localStorage.setItem(pkey(k), JSON.stringify(v));

  const trackNames = ["Core DFIR","Mobile Forensics","Network Forensics","Malware Analysis"];
  const trackSelectors = [
    '[data-key*="track-0"]',
    '[data-key*="track-1"]',
    '[data-key*="track-2"]',
    '[data-key*="track-3"]'
  ];

  function todayISO(){
    const d = new Date();
    return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  }
  function dateDiffDays(a,b){
    return Math.round((new Date(b)-new Date(a))/(1000*60*60*24));
  }

  function markActivity(){
    const today = todayISO();
    const last = pget("lastActivity", null);
    let streak = pget("streak", 0);

    if(!last){
      streak = 1;
    } else {
      const diff = dateDiffDays(last, today);
      if(diff === 1) streak += 1;
      else if(diff > 1) streak = 1;
    }

    pset("lastActivity", today);
    pset("streak", streak);
    renderPro();
  }

  function calcTrackProgress(){
    return trackNames.map((name, i) => {
      const items = [...document.querySelectorAll(trackSelectors[i])];
      const total = items.length;
      const done = items.filter(x => x.checked).length;
      return {name, total, done, pct: total ? Math.round(done/total*100) : 0};
    });
  }

  function renderTrackProgress(){
    const root = document.getElementById("trackProgressRoot");
    if(!root) return;
    const rows = calcTrackProgress();
    root.innerHTML = rows.map(r => `
      <div class="track-progress-row">
        <div class="track-label"><span>${r.name}</span><span>${r.pct}%</span></div>
        <div class="small-progress"><span style="width:${r.pct}%"></span></div>
      </div>
    `).join("");
  }

  function generateCoach(){
    const rows = calcTrackProgress();
    const weakest = rows.slice().sort((a,b)=>a.pct-b.pct)[0];
    const strongest = rows.slice().sort((a,b)=>b.pct-a.pct)[0];
    const overallText = document.getElementById("overallPct")?.textContent || "0%";
    const streak = pget("streak",0);

    let msg = `تحليل سريع:
- Overall: ${overallText}
- أقوى Track: ${strongest?.name || "—"} (${strongest?.pct || 0}%)
- أضعف Track: ${weakest?.name || "—"} (${weakest?.pct || 0}%)
- Streak: ${streak} يوم

اقتراح اليوم:
`;

    if(!weakest || weakest.pct === 0){
      msg += "ابدأ بمهمة واحدة صغيرة من Year 1 Month 1، وفعّل Lab Mode لمدة 25 دقيقة.";
    } else if(weakest.name.includes("Network")){
      msg += "ركز على Wireshark: DNS filter + HTTP stream + كتابة 5 مؤشرات في التقرير.";
    } else if(weakest.name.includes("Mobile")){
      msg += "راجع SQLite + MobSF، واستخرج جدول رسائل تدريبي أو metadata بسيط.";
    } else if(weakest.name.includes("Malware")){
      msg += "اشتغل في بيئة آمنة: hash + strings + VirusTotal + تقرير triage قصير.";
    } else {
      msg += "ركز على Chain of Custody + Autopsy + تقرير قانوني قصير.";
    }

    return msg;
  }

  function renderStreak(){
    const el = document.getElementById("streakDays");
    const hint = document.getElementById("streakHint");
    if(!el) return;
    const streak = pget("streak",0);
    el.textContent = streak + " يوم";
    if(hint) hint.textContent = streak >= 7 ? "ممتاز. حافظ على السلسلة." : "أكمل مهمة اليوم لزيادة الـ Streak.";
  }

  function goals(){
    return pget("goals", [
      {id:Date.now()+1,type:"daily",text:"Finish one Daily Task / إنهاء مهمة يومية واحدة",done:false},
      {id:Date.now()+2,type:"weekly",text:"Complete one Track Card / إنهاء Track واحد",done:false},
      {id:Date.now()+3,type:"monthly",text:"Write one mini report / كتابة تقرير قصير",done:false}
    ]);
  }
  function saveGoals(g){ pset("goals", g); }

  function renderGoals(){
    const root = document.getElementById("goalRoot");
    if(!root) return;
    const data = goals();
    root.innerHTML = data.map(g => `
      <div class="goal-item ${g.done ? "done" : ""}" data-goal-id="${g.id}">
        <input type="checkbox" class="goal-check" ${g.done ? "checked" : ""}>
        <span><strong>${g.type}</strong> — ${g.text}</span>
        <button class="delete goal-delete" type="button"><i class="fa-solid fa-trash"></i></button>
      </div>
    `).join("");
  }

  function renderPro(){
    renderTrackProgress();
    renderStreak();
    renderGoals();
    const coach = document.getElementById("proCoachBox");
    if(coach) coach.textContent = generateCoach();
  }

  let labSeconds = 25 * 60;
  let labTotal = 25 * 60;
  let labInterval = null;
  let labRunning = false;

  function formatTime(sec){
    const m = Math.floor(sec/60);
    const s = sec % 60;
    return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
  }

  function renderLabTimer(){
    const timer = document.getElementById("labTimer");
    const bar = document.getElementById("labTimerBar");
    if(timer) timer.textContent = formatTime(labSeconds);
    if(bar) bar.style.width = Math.round((1 - labSeconds/labTotal)*100) + "%";
  }

  function suggestedLabTasks(){
    const rows = calcTrackProgress();
    const weakest = rows.slice().sort((a,b)=>a.pct-b.pct)[0]?.name || "Core DFIR";
    const suggestions = {
      "Core DFIR":[
        "Create a case folder and evidence log.",
        "Run Autopsy on a training sample.",
        "Write Scope + Methodology paragraph."
      ],
      "Mobile Forensics":[
        "Open a sample SQLite DB.",
        "Identify message-like fields and timestamps.",
        "Write a short mobile artifact note."
      ],
      "Network Forensics":[
        "Open a sample PCAP or Wireshark capture.",
        "Filter DNS and HTTP.",
        "Extract 3 indicators: IP, domain, protocol."
      ],
      "Malware Analysis":[
        "Work only in safe VM.",
        "Calculate hash and extract strings.",
        "Write triage note: behavior, indicators, risk."
      ]
    };
    return {weakest, list:suggestions[weakest] || suggestions["Core DFIR"]};
  }

  function renderLabSuggestion(){
    const data = suggestedLabTasks();
    const sug = document.getElementById("labSuggestion");
    const list = document.getElementById("labTaskList");
    if(sug) sug.textContent = "Suggested Track: " + data.weakest;
    if(list) list.innerHTML = data.list.map((t,i)=>`
      <label class="lab-task-item">
        <input type="checkbox" class="lab-task-check">
        <span>${i+1}. ${t}</span>
      </label>
    `).join("");
  }

  function startLab(){
    const overlay = document.getElementById("labOverlay");
    if(overlay) overlay.classList.add("active");
    renderLabSuggestion();
    renderLabTimer();
  }
  function closeLab(){
    const overlay = document.getElementById("labOverlay");
    if(overlay) overlay.classList.remove("active");
    if(labInterval) clearInterval(labInterval);
    labInterval = null;
    labRunning = false;
    const btn = document.getElementById("labStartPause");
    if(btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
  }
  function toggleLabTimer(){
    const btn = document.getElementById("labStartPause");
    if(labRunning){
      clearInterval(labInterval);
      labInterval = null;
      labRunning = false;
      if(btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
      return;
    }
    labRunning = true;
    if(btn) btn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
    labInterval = setInterval(()=>{
      labSeconds--;
      renderLabTimer();
      if(labSeconds <= 0){
        clearInterval(labInterval);
        labRunning = false;
        markActivity();
        alert("Session complete! ممتاز، انتهت جلسة التركيز.");
        labSeconds = 5 * 60;
        labTotal = 5 * 60;
        renderLabTimer();
        if(btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Start Break';
      }
    },1000);
  }
  function resetLab(){
    if(labInterval) clearInterval(labInterval);
    labSeconds = 25 * 60;
    labTotal = 25 * 60;
    labRunning = false;
    renderLabTimer();
    const btn = document.getElementById("labStartPause");
    if(btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
  }

  function setupPro(){
    document.addEventListener("change", e=>{
      if(e.target.classList.contains("task-check") || e.target.classList.contains("todo-check")){
        markActivity();
        setTimeout(renderPro, 80);
      }
      if(e.target.id === "legalModeToggle"){
        document.body.classList.toggle("legal-mode", e.target.checked);
        pset("legalMode", e.target.checked);
      }
    });

    const form = document.getElementById("goalForm");
    if(form){
      form.addEventListener("submit", e=>{
        e.preventDefault();
        const input = document.getElementById("goalInput");
        const type = document.getElementById("goalType").value;
        const text = input.value.trim();
        if(!text) return;
        const data = goals();
        data.push({id:Date.now(),type,text,done:false});
        saveGoals(data);
        input.value = "";
        renderGoals();
      });
    }

    const goalRoot = document.getElementById("goalRoot");
    if(goalRoot){
      goalRoot.addEventListener("change", e=>{
        if(!e.target.classList.contains("goal-check")) return;
        const id = Number(e.target.closest(".goal-item").dataset.goalId);
        saveGoals(goals().map(g => g.id === id ? {...g, done:e.target.checked} : g));
        markActivity();
        renderGoals();
      });
      goalRoot.addEventListener("click", e=>{
        if(!e.target.closest(".goal-delete")) return;
        const id = Number(e.target.closest(".goal-item").dataset.goalId);
        saveGoals(goals().filter(g => g.id !== id));
        renderGoals();
      });
    }

    document.getElementById("startLabBtn")?.addEventListener("click", startLab);
    document.getElementById("labClose")?.addEventListener("click", closeLab);
    document.getElementById("labStartPause")?.addEventListener("click", toggleLabTimer);
    document.getElementById("labReset")?.addEventListener("click", resetLab);

    const legal = pget("legalMode", false);
    const legalToggle = document.getElementById("legalModeToggle");
    if(legalToggle) legalToggle.checked = legal;
    document.body.classList.toggle("legal-mode", legal);

    setInterval(renderPro, 3000);
    setTimeout(renderPro, 200);
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", setupPro);
  } else {
    setupPro();
  }
})();



/* ===== V3 Daily Cards + All Requested Features ===== */
(function(){
  const V3 = "dfir-v3-daily-pro-";
  const vkey = k => V3 + k;
  const vget = (k,f=null) => {
    const v = localStorage.getItem(vkey(k));
    if(v === null) return f;
    try { return JSON.parse(v); } catch { return f; }
  };
  const vset = (k,v) => localStorage.setItem(vkey(k), JSON.stringify(v));

  const dayLabels = [
    {icon:"📖", title:"Read Basics", mins:25, diff:"easy", xp:10},
    {icon:"🎥", title:"Watch Source", mins:30, diff:"easy", xp:10},
    {icon:"🧪", title:"Hands-on Lab", mins:45, diff:"medium", xp:15},
    {icon:"📝", title:"Document Notes", mins:25, diff:"easy", xp:10},
    {icon:"🔎", title:"Extract Evidence", mins:45, diff:"medium", xp:15},
    {icon:"🧾", title:"Mini Report", mins:40, diff:"hard", xp:20},
    {icon:"✅", title:"Review & Score", mins:20, diff:"easy", xp:10}
  ];

  let dailyTimer = null;
  let dailySeconds = 0;
  let activeDayKey = null;

  function normalizeDayCard(card, idx){
    if(card.dataset.v3Ready === "1") return;
    const checkbox = card.querySelector('input[type="checkbox"]');
    if(!checkbox) return;

    const dayIndex = idx % 7;
    const info = dayLabels[dayIndex];
    const key = checkbox.dataset.key || ("day-"+idx);
    card.dataset.dayKey = key;

    const oldText = (card.innerText || "").replace(/\s+/g," ").trim();
    const cleanText = oldText.replace(/Day\s*\d+/i,"").trim();

    card.innerHTML = `
      <strong>
        <span>${info.icon} Day ${dayIndex+1}</span>
        <span class="day-timer-badge"><i class="fa-solid fa-clock"></i> ${info.mins}m</span>
      </strong>

      <label>
        <input type="checkbox" class="task-check day-check v3-day-check" data-key="${key}">
        <span>${info.title}<br><small class="subtitle">${cleanText || info.title}</small></span>
      </label>

      <div class="day-meta">
        <span class="day-pill ${info.diff}">${info.diff.toUpperCase()}</span>
        <span class="day-pill">+${info.xp} XP</span>
      </div>

      <div class="day-actions">
        <button type="button" class="day-mini-btn v3-day-timer" data-day-key="${key}" data-mins="${info.mins}">
          <i class="fa-solid fa-play"></i> Timer
        </button>
        <button type="button" class="day-mini-btn v3-day-report" data-day-key="${key}">
          <i class="fa-solid fa-pen"></i> Report
        </button>
      </div>
    `;
    const newCb = card.querySelector('input[type="checkbox"]');
    newCb.checked = localStorage.getItem("dfir-final-inline-v1-" + key) === "true" ||
                    localStorage.getItem("dfir-academic-inline-v1-" + key) === "true" ||
                    localStorage.getItem("dfir-academic-v3-" + key) === "true" ||
                    localStorage.getItem("dfir-v2-pro-" + key) === "true" ||
                    localStorage.getItem("dfir-final-inline-v1-" + key) === "true";
    if(newCb.checked) card.classList.add("done");
    card.dataset.v3Ready = "1";
  }

  function applyUnlocks(grid){
    const cards = [...grid.querySelectorAll(".day-card")];
    cards.forEach((card,i)=>{
      const cb = card.querySelector(".v3-day-check");
      card.classList.remove("locked");
      if(i > 0){
        const prev = cards[i-1].querySelector(".v3-day-check");
        if(prev && !prev.checked){
          card.classList.add("locked");
          if(cb) cb.disabled = true;
          card.querySelectorAll("button").forEach(b => b.disabled = true);
        }else{
          if(cb) cb.disabled = false;
          card.querySelectorAll("button").forEach(b => b.disabled = false);
        }
      }
    });
  }

  function addWeeklySummary(trackCard){
    if(trackCard.querySelector(".week-summary")) return;
    const summary = document.createElement("div");
    summary.className = "week-summary";
    summary.innerHTML = `
      <div class="summary-box"><span>Days Done</span><strong class="sum-days">0/7</strong></div>
      <div class="summary-box"><span>Daily XP</span><strong class="sum-xp">0</strong></div>
      <div class="summary-box"><span>Focus Score</span><strong class="sum-score">0%</strong></div>
      <div class="summary-box"><span>Daily Heat</span><div class="daily-heat"></div></div>
    `;
    trackCard.appendChild(summary);
  }

  function updateSummaries(){
    document.querySelectorAll(".track-card").forEach(track=>{
      const cards = [...track.querySelectorAll(".day-card")];
      if(!cards.length) return;
      addWeeklySummary(track);
      const done = cards.filter(c => c.querySelector(".v3-day-check")?.checked).length;
      const xp = cards.reduce((sum,c,i)=>{
        return sum + (c.querySelector(".v3-day-check")?.checked ? dayLabels[i % 7].xp : 0);
      },0);
      const score = Math.round((done/Math.max(cards.length,1))*100);
      const sd = track.querySelector(".sum-days");
      const sx = track.querySelector(".sum-xp");
      const ss = track.querySelector(".sum-score");
      const heat = track.querySelector(".daily-heat");
      if(sd && sd.textContent !== done + "/" + cards.length) sd.textContent = done + "/" + cards.length;
      if(sx && sx.textContent !== String(xp)) sx.textContent = xp;
      if(ss && ss.textContent !== score + "%") ss.textContent = score + "%";
      if(heat){
        const next = cards.map(c => `<span class="daily-dot ${c.querySelector(".v3-day-check")?.checked ? "on" : ""}"></span>`).join("");
        if(heat.innerHTML !== next) heat.innerHTML = next;
      }
    });
  }

  function enhanceDailyCards(){
    const dayCards = [...document.querySelectorAll(".day-card")];
    dayCards.forEach((card,idx)=>normalizeDayCard(card,idx));
    document.querySelectorAll(".daily-grid").forEach(applyUnlocks);
    updateSummaries();
  }

  function saveCheckbox(cb){
    const key = cb.dataset.key;
    if(!key) return;
    // Save to several known prefixes so original app can still read it depending on version
    [
      "dfir-final-inline-v1-",
      "dfir-academic-inline-v1-",
      "dfir-academic-v3-",
      "dfir-v2-pro-"
    ].forEach(prefix => localStorage.setItem(prefix + key, JSON.stringify(cb.checked)));
    if(cb.checked){
      const xp = dayLabels[[...document.querySelectorAll(".day-card")].indexOf(cb.closest(".day-card")) % 7]?.xp || 10;
      const total = vget("dailyXp",0) + xp;
      vset("dailyXp", total);
      markDailyActivity();
    }
  }

  function markDailyActivity(){
    const today = new Date().toISOString().slice(0,10);
    const days = vget("activityDays",[]);
    if(!days.includes(today)){
      days.push(today);
      vset("activityDays", days);
    }
  }

  function smartDailyPlan(){
    const tracks = ["Core DFIR","Mobile Forensics","Network Forensics","Malware Analysis"];
    const progress = tracks.map((name,idx)=>{
      const items = [...document.querySelectorAll(`[data-key*="track-${idx}"]`)];
      const done = items.filter(i=>i.checked).length;
      return {name, pct:items.length?Math.round(done/items.length*100):0};
    }).sort((a,b)=>a.pct-b.pct)[0];

    return progress ? `Smart Daily Plan: ركّز اليوم على ${progress.name}. ابدأ بـ Day 1 ثم Lab صغير ثم Mini Report.` : "Smart Daily Plan: افتح أول شهر وابدأ بـ Day 1.";
  }

  function ensureReportModal(){
    if(document.getElementById("dailyReportModal")) return;
    const modal = document.createElement("div");
    modal.className = "daily-report-modal";
    modal.id = "dailyReportModal";
    modal.innerHTML = `
      <div class="daily-report-box">
        <div class="daily-report-head">
          <div>
            <span class="eyebrow"><i class="fa-solid fa-pen"></i> Daily Mini Report</span>
            <h2 id="dailyReportTitle">Daily Report</h2>
          </div>
          <button class="btn danger" id="dailyReportClose"><i class="fa-solid fa-xmark"></i> Close</button>
        </div>
        <textarea id="dailyReportText" placeholder="اكتب ملخص اليوم: ماذا درست؟ ما الدليل أو الـ artifact؟ ما النتيجة القانونية/الفنية؟"></textarea>
        <div class="actions" style="margin-top:12px">
          <button class="btn success" id="dailyReportSave"><i class="fa-solid fa-save"></i> Save</button>
          <button class="btn" id="dailyReportCopy"><i class="fa-solid fa-copy"></i> Copy</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  function openReport(dayKey){
    ensureReportModal();
    activeDayKey = dayKey;
    document.getElementById("dailyReportTitle").textContent = "Daily Report — " + dayKey;
    document.getElementById("dailyReportText").value = vget("report-"+dayKey,"");
    document.getElementById("dailyReportModal").classList.add("active");
  }

  function closeReport(){
    document.getElementById("dailyReportModal")?.classList.remove("active");
  }

  function startDailyTimer(dayKey, mins){
    const overlay = document.getElementById("labOverlay");
    if(overlay) overlay.classList.add("active");
    const suggestion = document.getElementById("labSuggestion");
    if(suggestion) suggestion.textContent = `Daily Timer: ${dayKey} — ${mins} دقيقة. ${smartDailyPlan()}`;
    dailySeconds = Number(mins) * 60;
    activeDayKey = dayKey;
    const timer = document.getElementById("labTimer");
    const bar = document.getElementById("labTimerBar");
    if(dailyTimer) clearInterval(dailyTimer);
    function render(){
      const m = Math.floor(dailySeconds/60);
      const s = dailySeconds%60;
      if(timer) timer.textContent = String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
      if(bar) bar.style.width = Math.round((1 - dailySeconds/(Number(mins)*60))*100)+"%";
    }
    render();
    dailyTimer = setInterval(()=>{
      dailySeconds--;
      render();
      if(dailySeconds <= 0){
        clearInterval(dailyTimer);
        dailyTimer = null;
        markDailyActivity();
        alert("Daily timer complete! تم إنهاء مؤقت اليوم.");
      }
    },1000);
  }

  function injectCoachUpgrade(){
    const coach = document.getElementById("proCoachBox");
    if(coach){
      const old = coach.textContent || "";
      if(!old.includes("Smart Daily Plan")){
        coach.textContent = old + "\n\n" + smartDailyPlan() + "\nDaily XP: " + vget("dailyXp",0);
      }
    }
  }

  function setupV3(){
    enhanceDailyCards();
    ensureReportModal();

    document.addEventListener("click",e=>{
      const timerBtn = e.target.closest(".v3-day-timer");
      if(timerBtn){
        startDailyTimer(timerBtn.dataset.dayKey, timerBtn.dataset.mins);
      }
      const reportBtn = e.target.closest(".v3-day-report");
      if(reportBtn){
        openReport(reportBtn.dataset.dayKey);
      }
      if(e.target.closest("#dailyReportClose")) closeReport();
      if(e.target.closest("#dailyReportSave")){
        const text = document.getElementById("dailyReportText").value;
        vset("report-"+activeDayKey, text);
        alert("تم حفظ Mini Report.");
      }
      if(e.target.closest("#dailyReportCopy")){
        navigator.clipboard.writeText(document.getElementById("dailyReportText").value || "");
      }
    });

    document.addEventListener("change",e=>{
      if(e.target.classList.contains("v3-day-check")){
        saveCheckbox(e.target);
        const card = e.target.closest(".day-card");
        if(card) card.classList.toggle("done", e.target.checked);
        document.querySelectorAll(".daily-grid").forEach(applyUnlocks);
        updateSummaries();
        injectCoachUpgrade();
      }
    });

    // Re-run gently after opening tracks. Avoid MutationObserver on the whole body;
    // it caused a Firefox freeze because summary DOM updates triggered the observer again.
    document.addEventListener("dfir-lazy-rendered", ()=>{
      setTimeout(()=>{enhanceDailyCards();injectCoachUpgrade();}, 60);
    });
    setTimeout(enhanceDailyCards,300);
    setTimeout(injectCoachUpgrade,500);
    setInterval(()=>{enhanceDailyCards();injectCoachUpgrade();},6000);
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded",setupV3);
  else setupV3();
})();



/* ===== Added: Monthly Assessment + Report Rubrics ===== */
(function(){
  const K="dfir-final-inline-v1-";
  const key=k=>K+k;
  const load=(k,f=null)=>{const v=localStorage.getItem(key(k));if(v===null)return f;try{return JSON.parse(v)}catch{return f}};
  const save=(k,v)=>localStorage.setItem(key(k),JSON.stringify(v));

  function getChecks(){
    return Object.keys(localStorage).filter(k=>k.startsWith(K)&&k.includes("task-")).map(k=>localStorage.getItem(k)==="true");
  }
  function computeScore(){
    const checks=getChecks();
    const done=checks.filter(Boolean).length,total=checks.length||1;
    const progress=Math.round(done/total*100);
    const hours=Number(load("studyHours",0)||0);
    const reportFields=["reportScope","reportEvidence","reportMethod","reportFindings","reportConclusion"].map(k=>String(load(k,"")||"").trim());
    const reportCompleteness=Math.round(reportFields.filter(Boolean).length/reportFields.length*100);
    const consistency=Math.min(100, Math.round((progress*0.65)+(Math.min(hours,40)/40*20)+(reportCompleteness*0.15)));
    const grade=consistency>=85?"Excellent / ممتاز":consistency>=70?"Good / جيد":consistency>=50?"Needs Focus / يحتاج تركيز":"At Risk / يحتاج إنقاذ";
    return {done,total,progress,hours,reportCompleteness,score:consistency,grade};
  }
  function renderAssessment(){
    const dash=document.getElementById("dashboard");
    if(!dash || document.getElementById("monthlyAssessmentCard"))return;
    const card=document.createElement("div");
    card.className="card";
    card.id="monthlyAssessmentCard";
    card.style.marginTop="16px";
    card.innerHTML=`<h2><i class="fa-solid fa-clipboard-check"></i> Monthly Assessment / التقييم الشهري</h2>
      <div class="week-summary">
        <div class="summary-box"><span>Progress</span><strong id="maProgress">0%</strong></div>
        <div class="summary-box"><span>Study Hours</span><strong id="maHours">0</strong></div>
        <div class="summary-box"><span>Report Completeness</span><strong id="maReport">0%</strong></div>
        <div class="summary-box"><span>Score</span><strong id="maScore">0</strong></div>
      </div>
      <label style="margin-top:12px;display:block">Reflection / مراجعة الشهر</label>
      <textarea id="monthlyReflection" placeholder="ما الذي أنجزته؟ ما أضعف مسار؟ ما خطة الشهر القادم؟"></textarea>
      <div class="actions" style="margin-top:10px">
        <button class="btn primary" id="saveMonthlyAssessment">Save Assessment</button>
        <button class="btn" id="generateMonthlyPlan">Generate Next Month Plan</button>
      </div>
      <div class="report-box" id="monthlyAssessmentOutput" style="margin-top:12px;min-height:120px"></div>`;
    dash.appendChild(card);
    document.getElementById("monthlyReflection").value=load("monthlyReflection","");
    document.getElementById("monthlyReflection").addEventListener("input",e=>save("monthlyReflection",e.target.value));
    document.getElementById("saveMonthlyAssessment").onclick=()=>{
      const s=computeScore(), d=new Date().toISOString().slice(0,7);
      const history=load("monthlyAssessments",[]);
      history.push({...s,date:d,reflection:document.getElementById("monthlyReflection").value});
      save("monthlyAssessments",history.slice(-24));
      updateAssessment();
      alert("Assessment saved / تم حفظ التقييم");
    };
    document.getElementById("generateMonthlyPlan").onclick=()=>{
      const s=computeScore();
      document.getElementById("monthlyAssessmentOutput").textContent =
`Monthly DFIR Assessment
Score: ${s.score}/100 - ${s.grade}
Progress: ${s.progress}% (${s.done}/${s.total})
Study hours: ${s.hours}
Report completeness: ${s.reportCompleteness}%

Next month plan:
1) Finish the weakest unfinished weekly tasks first.
2) Produce one short forensic report every week.
3) Run one hands-on lab in each track.
4) Keep legal scope, chain of custody, and limitations visible in every report.`;
    };
    updateAssessment();
  }
  function updateAssessment(){
    const s=computeScore();
    if(!document.getElementById("maProgress"))return;
    document.getElementById("maProgress").textContent=s.progress+"%";
    document.getElementById("maHours").textContent=s.hours;
    document.getElementById("maReport").textContent=s.reportCompleteness+"%";
    document.getElementById("maScore").textContent=s.score;
    document.getElementById("monthlyAssessmentOutput").textContent=`Current grade: ${s.grade}\nUse this as a real monthly checkpoint, not just a visual progress bar.`;
  }
  function renderRubrics(){
    const report=document.getElementById("report");
    if(!report || document.getElementById("rubricCard"))return;
    const card=document.createElement("div");
    card.className="card";
    card.id="rubricCard";
    card.style.marginTop="16px";
    card.innerHTML=`<h2><i class="fa-solid fa-scale-balanced"></i> DFIR Report Rubrics / معايير تقييم التقرير</h2>
      <div class="grid3">
        <div class="resource-card"><h3>Evidence Integrity</h3><p>Hashing, chain of custody, scope limits, and preservation notes.</p></div>
        <div class="resource-card"><h3>Methodology</h3><p>Repeatable steps, tools used, versions, and assumptions.</p></div>
        <div class="resource-card"><h3>Findings Quality</h3><p>Clear artifacts, timestamps, confidence level, and limitations.</p></div>
        <div class="resource-card"><h3>Legal Neutrality</h3><p>No overclaiming. Separate facts, inference, and opinion.</p></div>
        <div class="resource-card"><h3>Timeline</h3><p>Consistent timezone handling and source correlation.</p></div>
        <div class="resource-card"><h3>Conclusion</h3><p>Answers the scope question and states what cannot be proven.</p></div>
      </div>
      <button class="btn success" id="scoreReportRubric" style="margin-top:12px">Score Current Report</button>
      <div class="report-box" id="rubricOutput" style="margin-top:12px;min-height:100px"></div>`;
    report.appendChild(card);
    document.getElementById("scoreReportRubric").onclick=()=>{
      const fields={Scope:load("reportScope",""),Evidence:load("reportEvidence",""),Methodology:load("reportMethod",""),Findings:load("reportFindings",""),Conclusion:load("reportConclusion","")};
      let score=0, notes=[];
      Object.entries(fields).forEach(([k,v])=>{if(String(v).trim().length>40)score+=20;else notes.push(k+" needs more detail")});
      document.getElementById("rubricOutput").textContent=`Report rubric score: ${score}/100\n${notes.length?notes.join("\n"):"Report structure looks complete. Review legal neutrality and evidence limits manually."}`;
    };
  }
  function boot(){renderAssessment();renderRubrics();setInterval(updateAssessment,3000)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
