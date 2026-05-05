
window.DFIRSecurity = (function(){
  const MAX_STRING = 5000;
  const allowedKey = (k,prefix)=> typeof k === "string" && k.startsWith(prefix) && k.length < 220;
  function cleanString(v){
    return String(v ?? "").slice(0, MAX_STRING).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
  }
  function cleanValue(v, depth=0){
    if(depth>6) return null;
    if(typeof v === "string") return cleanString(v);
    if(typeof v === "number") return Number.isFinite(v) ? v : 0;
    if(typeof v === "boolean" || v === null) return v;
    if(Array.isArray(v)) return v.slice(0,1000).map(x=>cleanValue(x, depth+1));
    if(typeof v === "object"){
      const out={};
      Object.entries(v).slice(0,300).forEach(([k,val])=>{
        const ck=cleanString(k).replace(/[^\w\-:.ء-ي\s]/g,"").slice(0,120);
        out[ck]=cleanValue(val, depth+1);
      });
      return out;
    }
    return null;
  }
  function sanitizeBackup(raw,prefix){
    const out={};
    if(!raw || typeof raw !== "object") return out;
    Object.entries(raw).forEach(([k,v])=>{
      if(!allowedKey(k,prefix)) return;
      try{
        let parsed = typeof v === "string" ? JSON.parse(v) : v;
        out[k] = JSON.stringify(cleanValue(parsed));
      }catch{
        out[k] = JSON.stringify(cleanString(v));
      }
    });
    return out;
  }
  function sanitizeResources(items){
    if(!Array.isArray(items)) return [];
    return items.slice(0,300).map((r,i)=>({
      id: cleanString(r.id || ("resource-"+i)).replace(/[^\w-]/g,"").slice(0,80),
      name: cleanString(r.name).slice(0,160),
      lang: cleanString(r.lang).slice(0,40),
      type: cleanString(r.type).slice(0,80),
      level: cleanString(r.level).slice(0,80),
      url: /^https?:\/\//.test(String(r.url||"")) ? cleanString(r.url).slice(0,500) : "#",
      note: cleanString(r.note).slice(0,500),
      category: cleanString(r.category || r.track || r.type).slice(0,80),
      track: cleanString(r.track || r.category || r.type).slice(0,80),
      tags: Array.isArray(r.tags) ? r.tags.slice(0,12).map(x=>cleanString(x).slice(0,40)) : [],
      recommended: !!r.recommended,
      essential: !!r.essential,
      priority: Number.isFinite(Number(r.priority)) ? Number(r.priority) : 3,
      format: cleanString(r.format || r.type).slice(0,60),
      difficulty: cleanString(r.difficulty || "Medium").slice(0,40),
      video: !!r.video,
      playlist: !!r.playlist,
      mustLearn: !!(r.mustLearn || r.essential),
      name_ar: cleanString(r.name_ar || "").slice(0,180),
      note_ar: cleanString(r.note_ar || "").slice(0,700),
      name_en: cleanString(r.name_en || r.name || "").slice(0,180),
      note_en: cleanString(r.note_en || r.note || "").slice(0,700)
    })).filter(r=>r.id && r.name);
  }
  return {sanitizeBackup, sanitizeResources, cleanString, cleanValue};
})();
