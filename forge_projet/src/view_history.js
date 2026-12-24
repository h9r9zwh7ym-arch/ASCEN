// ================= VUE : HISTORIQUE =================
function sessionTitle(s){
  if(s.name) return s.name;
  if(s.source==="custom") return "Ma séance";
  if(s.source==="imported") return "Programme importé";
  const t = SESSION_TYPE_MAP[s.resolvedType||s.type];
  return t ? t.n : "Séance";
}
// icône d'une séance : pictogramme de l'exercice principal, couleur de la zone dominante
function sessionIcon(s){
  const count = {};
  s.exos.forEach(ex=>{ const d=EXO_MAP[ex.exoId]; if(d) count[regionOf(d)] = (count[regionOf(d)]||0) + ex.sets.filter(st=>st.done).length; });
  const region = Object.keys(count).sort((a,b)=>count[b]-count[a])[0] || "core";
  const first = s.exos.map(ex=>EXO_MAP[ex.exoId]).find(d=>d && regionOf(d)===region);
  return `<span class="xico r-${region}">${(first ? exoPicto(first) : pictoSVG("squat"))}</span>`;
}

let histMetric = "sessions"; // graphique de Progrès › Statistiques : séances, durée, séries ou tonnage
const HIST_METRICS = [["sessions","Séances"],["minutes","Durée"],["sets","Séries"],["volume","Tonnage"]];
// période du graphique : barres par jour (7 j, 1 mois), par semaine (3 et 6 mois), par mois (1 an) ;
// « Total » s'adapte à l'ancienneté : semaines jusqu'à 3 mois, mois jusqu'à 3 ans, années au-delà
let histRange = "all";
const HIST_RANGES = [["w","7 j"],["m","1 mois"],["3m","3 mois"],["6m","6 mois"],["y","1 an"],["all","Total"]];
const HIST_RANGE_TXT = { w:"sur 7 jours", m:"sur 30 jours", "3m":"sur 3 mois", "6m":"sur 6 mois", y:"sur 12 mois", all:"au total" };
function monthKeyAdd(k, n){ const d = parseISO(k+"-01"); d.setMonth(d.getMonth()+n); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); }
function histBuckets(r){
  return memo("histB_"+r, ()=>{
    const today = todayISO(), keys = [];
    const first = S.sessions.reduce((m,s)=>s.date<m ? s.date : m, today);
    let unit = r==="w"||r==="m" ? "day" : r==="3m"||r==="6m" ? "week" : "month";
    if(r==="all"){ const days = daysBetween(first, today); unit = days<=91 ? "week" : days<=3*366 ? "month" : "year"; }
    if(unit==="day"){ const n = r==="w" ? 7 : 30; for(let i=n-1;i>=0;i--) keys.push(addDaysISO(today,-i)); }
    else if(unit==="week"){ const cur = weekKey(today), n = r==="3m" ? 13 : r==="6m" ? 26 : Math.max(2, Math.floor(daysBetween(weekKey(first), cur)/7)+1);
      for(let i=n-1;i>=0;i--) keys.push(addDaysISO(cur,-7*i)); }
    else if(unit==="month"){ const cur = today.slice(0,7); let n = 12;
      if(r==="all"){ n = 1; while(monthKeyAdd(cur, -(n)) >= first.slice(0,7)) n++; n = Math.max(n, 2); }
      for(let i=n-1;i>=0;i--) keys.push(monthKeyAdd(cur,-i)); }
    else { const y = +today.slice(0,4); for(let k=+first.slice(0,4); k<=y; k++) keys.push(String(k)); }
    const keyOf = unit==="day" ? d=>d : unit==="week" ? weekKey : unit==="month" ? d=>d.slice(0,7) : d=>d.slice(0,4);
    const out = keys.map(k=>({ k, sessions:0, volume:0, sets:0, minutes:0 })), idx = {}; keys.forEach((k,i)=>idx[k]=i);
    const start = unit==="day" ? keys[0] : unit==="week" ? keys[0] : unit==="month" ? keys[0]+"-01" : keys[0]+"-01-01";
    // même durée juste avant, pour l'écart (pas pour « Total »)
    const span = daysBetween(start, today)+1, prevStart = addDaysISO(start, -span), prev = { sessions:0, volume:0, sets:0, minutes:0 };
    S.sessions.forEach(s=>{
      const i = idx[keyOf(s.date)];
      const b = i!==undefined ? out[i] : (s.date>=prevStart && s.date<start ? prev : null);
      if(!b) return;
      b.sessions++; b.volume += sessionVolume(s); b.sets += sessionSetCount(s); b.minutes += (s.durationSec||0)/60;
    });
    return { unit, out, prev, span, start };
  });
}
function histLabel(unit, k, long){
  if(unit==="day"){ const d = parseISO(k); return long ? fmtDate(k,"short") : (histRange==="w" ? JOURS[d.getDay()].slice(0,3) : fmtDate(k)); }
  if(unit==="week") return long ? "Semaine du "+fmtDate(k) : fmtDate(k);
  if(unit==="month"){ const d = parseISO(k+"-01"), m = MOIS[d.getMonth()]; return long ? MOIS_LONG[d.getMonth()].replace(/^./,c=>c.toUpperCase())+" "+d.getFullYear() : (d.getMonth()===0 ? m+" "+String(d.getFullYear()).slice(2) : m); }
  return k;
}
function histFmt(m){ return v => m==="minutes" ? fmtDuration(v*60) : m==="volume" ? fmtKg(v) : `${fmtDec(v)} ${m==="sets"?"série":"séance"}${v>=2?"s":""}`; }
function histChartHTML(){
  const { unit, out, prev, span } = histBuckets(histRange);
  const m = histMetric;
  const val = b => m==="minutes" ? Math.round(b.minutes) : m==="volume" ? Math.round(b.volume) : b[m];
  const fmt = histFmt(m);
  const total = out.reduce((t,b)=>t+val(b),0), delta = total-val(prev), all = histRange==="all";
  // moyenne par semaine jusqu'à 6 mois, par mois au-delà ; jours actifs sur 7 jours
  const perMonth = histRange==="y" || (all && unit!=="week");
  const avgRaw = perMonth ? total/(span/30.44) : total/(span/7);
  const avg = m==="minutes"||m==="volume" ? Math.round(avgRaw) : round1(avgRaw);
  const foot = histRange==="w" ? `${nb(out.filter(b=>b.sessions).length,"jour")} actif${out.filter(b=>b.sessions).length>1?"s":""} sur 7`
    : `Moyenne : ${fmt(avg)} par ${perMonth ? "mois" : "semaine"}`;
  return `<div class="hist-kpi"><div><b data-v="${total}">${fmt(total)}</b><small>${HIST_RANGE_TXT[histRange]}</small></div>
      ${all ? "" : `<div class="hk-delta ${delta>0?"up":delta<0?"down":""}">${delta>0?"▲":delta<0?"▼":"="} ${delta?fmt(Math.abs(delta)):"stable"}<small>vs période précédente</small></div>`}</div>
    ${columnChart(out.map(b=>({ label:histLabel(unit,b.k), v:val(b), tip:`${histLabel(unit,b.k,true)} : ${fmt(val(b))}` })), { goal: m==="sessions" && unit==="week" ? S.goals.daysPerWeek : 0, fmt })}
    <div class="hist-avg">${foot}</div>`;
}
// « de mars », « d'avril »
function deMois(m){ return /^[aeiouéh]/i.test(m) ? "d'"+m : "de "+m; }
// Toutes les séances : un mois à la fois. Le calendrier montre les jours d'entraînement (toucher un
// jour = sa séance), le Rewind du mois, puis les séances du mois. Avant, toute la liste défilait par paquets
// de 25 sous un graphique ; le graphique vit dans Statistiques.
let histMonth = null, histMonthN = -1; // mois affiché (AAAA-MM) ; revient au mois en cours après une nouvelle séance
function renderHistory(){
  if(!S.sessions.length){
    return `<div class="navbar"><div class="nb-left"><button class="back-link" data-a="progView" data-v="progress" aria-label="Retour à Progrès">${icon("chevL")}Progrès</button></div><div class="nb-title">Toutes les séances</div></div><div class="content">
      <h1 class="lt">Toutes les séances</h1>
      ${emptyHTML("history", "Aucune séance pour l'instant", "Termine ta première séance pour la retrouver ici.", EMPTY_GO)}
    </div>`;
  }
  const cur = todayISO().slice(0,7), first = firstSessionDate().slice(0,7);
  if(!histMonth || histMonthN!==S.sessions.length || histMonth>cur) histMonth = cur;
  if(histMonth<first) histMonth = first;
  histMonthN = S.sessions.length;
  return `<div class="navbar"><div class="nb-left"><button class="back-link" data-a="progView" data-v="progress" aria-label="Retour à Progrès">${icon("chevL")}Progrès</button></div><div class="nb-title">Toutes les séances</div></div><div class="content">
    <h1 class="lt">Toutes les séances</h1>
    <div id="histMonth">${histMonthHTML()}</div>
  </div>`;
}
function histMonthHTML(){
  const key = histMonth, cur = todayISO().slice(0,7), first = firstSessionDate().slice(0,7), today = todayISO();
  const list = S.sessions.filter(s=>s.date.startsWith(key)).reverse(), byDay = {};
  list.forEach(s=>{ (byDay[s.date] = byDay[s.date] || []).push(s); });
  const d0 = parseISO(key+"-01"), mName = MOIS_LONG[d0.getMonth()], title = mName.replace(/^./,c=>c.toUpperCase())+" "+d0.getFullYear();
  const dur = list.reduce((a,s)=>a+(s.durationSec||0),0), adh = key===cur ? monthPlanAdherence() : null; // séances prévues faites ce mois-ci
  const nDays = new Date(d0.getFullYear(), d0.getMonth()+1, 0).getDate(), lead = (d0.getDay()+6)%7;
  let cells = "";
  for(let i=0;i<lead;i++) cells += `<span class="hc-d"></span>`;
  for(let n=1;n<=nDays;n++){
    const iso = key+"-"+String(n).padStart(2,"0"), ss = byDay[iso], cls = iso===today ? " today" : iso>today ? " fut" : "";
    cells += ss ? `<span class="hc-d"><button class="hc-on${cls}" data-a="histDay" data-d="${iso}" aria-label="${esc(fmtDate(iso,"long"))} : ${ss.length>1 ? nb(ss.length,"séance") : esc(sessionTitle(ss[0]))}">${n}</button></span>`
      : `<span class="hc-d"><span class="hc-n${cls}"${iso===today ? ` aria-label="Aujourd'hui, pas encore de séance"` : ` aria-hidden="true"`}>${n}</span></span>`;   // lecteur d'écran : seuls les jours avec séance et aujourd'hui
  }
  const prev = monthKeyAdd(key, -1), next = monthKeyAdd(key, 1);
  // le Rewind du mois affiché ; pour le mois en cours, celui du mois écoulé s'il existe
  const prevN = S.sessions.filter(s=>s.date.startsWith(prev)).length, rk = key===cur && prevN ? prev : list.length ? key : null;
  const rows = list.map((s,i)=>{
    const prs = sessionPRCount(s), dd = parseISO(s.date), day = JOURS[dd.getDay()].replace(/^./,c=>c.toUpperCase())+" "+(dd.getDate()===1 ? "1er" : dd.getDate());
    return `<button class="row tap hs-row stagger" style="--i:${Math.min(i+2,12)}" data-a="openSessionDetail" data-id="${s.id}">
      ${sessionIcon(s)}
      <div class="grow"><div class="t">${esc(sessionTitle(s))}</div><div class="s">${day}${prs ? ` · ${nb(prs,"record")}` : ""}</div>${s.note?`<div class="hn">${esc(s.note)}</div>`:""}</div>
      ${s.durationSec ? `<span class="hs-dur">${fmtDuration(s.durationSec)}</span>` : ""}
      <span class="chev">${icon("chev")}</span>
    </button>`;
  }).join("");
  return `<section class="hc-card stagger" style="--i:0" aria-label="Calendrier ${esc(deMois(title.toLowerCase()))}">
      <div class="hc-head">
        <button class="hc-nav" data-a="histNav" data-d="-1" aria-label="Mois précédent : ${MOIS_LONG[parseISO(prev+"-01").getMonth()]}" ${key<=first ? "disabled" : ""}>${icon("chevL")}</button>
        <div class="hc-title"><b>${esc(title)}</b><span>${list.length ? nb(list.length, "séance")+(dur ? ", "+fmtDuration(dur) : "") : "Aucune séance"}</span>${adh ? `<span>${adh.done} ${adh.planned>1 ? `des ${adh.planned} prévues` : "sur 1 prévue"}</span>` : ""}</div>
        <button class="hc-nav" data-a="histNav" data-d="1" aria-label="Mois suivant : ${MOIS_LONG[parseISO(next+"-01").getMonth()]}" ${key>=cur ? "disabled" : ""}>${icon("chev")}</button>
      </div>
      <div class="hc-grid" role="group" aria-label="Jours ${esc(deMois(title.toLowerCase()))}"><span class="hc-w" aria-hidden="true">L</span><span class="hc-w" aria-hidden="true">M</span><span class="hc-w" aria-hidden="true">M</span><span class="hc-w" aria-hidden="true">J</span><span class="hc-w" aria-hidden="true">V</span><span class="hc-w" aria-hidden="true">S</span><span class="hc-w" aria-hidden="true">D</span>${cells}</div>
    </section>
    <div class="group rc-entry stagger" style="--i:1">${rk ? kvRow(`data-a="openRecap" data-kind="month" data-key="${rk}"`, `Rewind ${deMois(MOIS_LONG[parseISO(rk+"-01").getMonth()])}`) : ""}${kvRow('data-a="histStats"', "Statistiques")}</div>
    ${list.length ? `<h2 class="sh">Séances</h2><div class="group hs-group">${rows}</div>` : `<p class="hr-note center hs-none">Aucune séance en ${mName}.</p>`}`;
}

// séance enregistrée depuis la dernière visite de l'historique : sa ligne arrive et s'éclaire une
// fois, à l'ouverture de l'onglet (pas pendant un rendu en coulisses, qu'on ne verrait pas)
// (comparée à l'ensemble des séances déjà vues : supprimer la dernière n'éclaire pas la précédente)
let histSeenIds = null;
function markFreshHistory(v){
  const ids = S.sessions.map(s=>s.id), top = ids[ids.length-1];
  if(histSeenIds && top && !histSeenIds.has(top) && !reducedMotion()){
    const r = qs(`.row[data-id="${top}"]`, v);
    if(r){ r.classList.add("fresh"); setTimeout(()=>r.classList.remove("fresh"), 1800); }
  }
  histSeenIds = new Set(ids);
}
Object.assign(ACT, {
  histMetric(d, el){ histSwitch("histMetric", HIST_METRICS, d.v, el); },
  histRange(d, el){ histSwitch("histRange", HIST_RANGES, d.v, el); },
});
function histSwitch(key, opts, v, el){
  if((key==="histMetric" ? histMetric : histRange)===v) return;
  if(key==="histMetric") histMetric = v; else histRange = v;
  const seg = el && el.closest(".seg");
  if(seg){ seg.dataset.cur = opts.findIndex(x=>x[0]===v); qsa("button", seg).forEach(b=>{ const on = b.dataset.v===v; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); }); settleSegs(seg.parentElement); }
  const box = qs("#histChart");
  if(!box) return;
  // le graphique se transforme au lieu de repartir de zéro : chaque nouvelle barre part de la hauteur
  // qu'avait l'ancien graphique au même endroit (même colonne si leur nombre ne change pas), puis
  // glisse vers sa valeur. Avant, changer de période faisait repousser toutes les barres depuis le bas.
  const old = qsa(".cc-bar", box).map(b=>parseFloat(b.style.height)||0), k0 = qs(".hist-kpi b", box), v0 = k0 ? +k0.dataset.v : 0;
  clearTimeout(box._t); cancelAnimationFrame(box._raf); box.classList.remove("swap","morph","tween"); box.innerHTML = histChartHTML();
  const bars = qsa(".cc-bar", box);
  if(reducedMotion() || !bars[0] || !bars[0].animate) return;
  // autre période, même mesure : le total défile de l'ancienne valeur à la nouvelle
  const k1 = qs(".hist-kpi b", box), v1 = k1 ? +k1.dataset.v : 0;
  if(key==="histRange" && k1 && v0!==v1){
    box.classList.add("tween"); const fmt = histFmt(histMetric), t0 = performance.now();
    const tick = now=>{ const p = Math.min(1, (now-t0)/450), e = 1-Math.pow(1-p, 3);
      k1.textContent = fmt(p<1 ? Math.round(v0+(v1-v0)*e) : v1); if(p<1) box._raf = requestAnimationFrame(tick); };
    box._raf = requestAnimationFrame(tick);
  }
  if(!old.some(h=>h>0)){ void box.offsetWidth; box.classList.add("swap"); }
  else {
    box.classList.add("morph");
    const n = bars.length, same = old.length===n;
    bars.forEach((b,i)=>{ const h = parseFloat(b.style.height)||0; if(!h) return;
      const h0 = old[same ? i : Math.min(old.length-1, Math.floor((i+.5)/n*old.length))];
      try{ b.animate([{ transform:`scaleY(${Math.min(6, h0/h).toFixed(3)})` }, { transform:"scaleY(1)" }], { duration:480, easing:"cubic-bezier(.32,.72,0,1)", delay:Math.min(i,24)*(same ? 10 : 6), fill:"backwards" }); }catch(e){} });
  }
  box._t = setTimeout(()=>box.classList.remove("swap","morph","tween"), 1000);
}
// une séance qui ne vient pas de « Mes séances » peut y être ajoutée
function sessionSavable(s){
  const ids = s.exos.map(e=>e.exoId).join();
  return s.exos.length>0 && !S.templates.some(t=>t.id===s.tplId || t.exos.map(e=>e.exoId).join()===ids);
}
function sessionDetailHTML(s){
  const rows = s.exos.map(ex=>{
    const def = EXO_MAP[ex.exoId];
    if(!def) return "";
    const sets = ex.sets.filter(st=>st.done);
    if(!sets.length) return "";
    return `<div class="row" style="align-items:flex-start">
      ${exoIcon(def)}
      <div class="grow"><div class="t">${esc(def.n)}</div>
      <div class="set-chips">${sets.map(st=>`<span class="chip ${st.pr?"pr":""}">${st.pr?ii("bolt"):""}${st.reps ? st.reps+(isTimed(def) ? " s" : loadSuffix(def, st.weight) ? "" : " rép.") : "–"}${loadSuffix(def, st.weight)}</span>`).join("")}</div></div>
    </div>`;
  }).join("");
  const time = s.startedAt ? new Date(s.startedAt).toLocaleTimeString("fr-CH",{hour:"2-digit",minute:"2-digit"}) : "";
  return `<div class="sheet-hd"><span class="t">${esc(sessionTitle(s))}</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
    <div class="sheet-body">
    <p class="body" style="margin-bottom:12px">${esc(fmtDate(s.date,"long"))}${time?" à "+time:""}</p>
    <div class="stat-strip">
      <div class="stat-box"><div class="num">${s.durationSec?fmtDuration(s.durationSec):"–"}</div><div class="lbl">durée</div></div>
      <div class="stat-box"><div class="num">${sessionSetCount(s)}</div><div class="lbl">séries</div></div>
      ${sessionVolume(s) ? `<div class="stat-box"><div class="num">${fmtKg(sessionVolume(s))}</div><div class="lbl">soulevés</div></div>` : `<div class="stat-box"><div class="num">${sessionReps(s)}</div><div class="lbl">répétitions</div></div>`}
      ${sessionPRCount(s) ? `<div class="stat-box pr"><div class="num">${sessionPRCount(s)}</div><div class="lbl">record${sessionPRCount(s)>1?"s":""}</div></div>` : ""}
    </div>
    ${s.exos.length || !(s.stretches||[]).length ? `<div class="group" style="margin-top:14px">${rows||'<div style="padding:16px" class="s">Aucune série complétée.</div>'}</div>` : ""}
    ${(s.stretches||[]).length ? `<div class="cool-h">${ii("leaf")}<span>Étirements · retour au calme</span></div><div class="group cool-group">${s.stretches.map(x=>{ const def = EXO_MAP[x.exoId]; if(!def) return "";
      return `<div class="row">${exoIcon(def)}<div class="grow"><div class="t">${esc(def.n)}</div></div><span class="val">${x.sec ? x.sec+" s" : ""}</span></div>`; }).join("")}</div>` : ""}
    <div class="te-sec">Note</div>
    <textarea class="note-in" rows="3" maxlength="280" data-c="saveNote" data-id="${esc(s.id)}" placeholder="Sensations, douleur, contexte… (facultatif)" aria-label="Note sur la séance">${esc(s.note||"")}</textarea>
    <div class="btnrow two"><button class="btn secondary" data-a="histEdit" data-id="${s.id}">${icon("edit")} Modifier</button><button class="btn secondary" data-a="redoSession" data-id="${s.id}">${icon("repeat")} Refaire</button></div>
    ${sessionSavable(s) ? `<div class="btnrow"><button class="btn secondary" data-a="saveDoneSession" data-id="${s.id}">${icon("bookmark")} Ajouter à Mes séances</button></div>` : ""}
    <div class="btnrow"><button class="btn ghost" style="color:var(--red)" data-a="deleteSession" data-id="${s.id}">Supprimer de l'historique</button></div>
    </div>`;
}

Object.assign(ACT, {
  // mois précédent / suivant : seul le mois change, la page ne se reconstruit pas
  histNav(d){
    const box = qs("#histMonth"); if(!box) return;
    const cur = todayISO().slice(0,7), k = monthKeyAdd(histMonth, +d.d);
    if(k>cur || k<firstSessionDate().slice(0,7)) return;
    histMonth = k; box.innerHTML = histMonthHTML(); sfx("seg");
    if(!reducedMotion() && box.animate) try{ box.animate([{ opacity:0, transform:`translateX(${+d.d>0 ? 14 : -14}px)` }, { opacity:1, transform:"none" }], { duration:220, easing:"cubic-bezier(.2,.8,.2,1)" }); }catch(e){}
  },
  // un jour du calendrier : sa séance (ou le choix, s'il y en a eu plusieurs)
  histDay(d){
    const ss = S.sessions.filter(s=>s.date===d.d); if(!ss.length) return;
    if(ss.length===1) return ACT.openSessionDetail({ id:ss[0].id });
    actionSheet({ msg:esc(fmtDate(d.d,"long")), actions:ss.map(s=>({ t:`${sessionTitle(s)}${s.durationSec ? " · "+fmtDuration(s.durationSec) : ""}`, run:()=>ACT.openSessionDetail({ id:s.id }) })) });
  },
  saveNote(d, el){
    const s = S.sessions.find(x=>x.id===d.id); if(!s) return;
    const v = el.value.trim().slice(0,280);
    if(v===(s.note||"")) return;
    if(v) s.note = v; else delete s.note;
    sessionTouched(s); changed();
  },
  openSessionDetail(d){
    const s = S.sessions.find(x=>x.id===d.id);
    if(s) openSheet(sessionDetailHTML(s), { child:true, restore:()=>ACT.openSessionDetail({ id:d.id }) });
  },
  redoSession(d){
    const s = S.sessions.find(x=>x.id===d.id); if(!s) return;
    S.custom = { exos: s.exos.filter(ex=>EXO_MAP[ex.exoId]).map(ex=>({ exoId:ex.exoId, sets:Math.max(1,ex.sets.length) })), name: s.name||null }; customEdit = false;
    S.settings.todayTab = "custom";
    save(); closeSheet();
    switchTab("today");
    toast("Séance ajoutée à Ma séance");
  },
  // feuille d'actions iOS ; « Annuler » revient au détail de la séance (pas à l'écran d'avant)
  deleteSession(d){
    actionSheet({ label:"Supprimer cette séance ?", msg:"Elle disparaîtra de l'historique et des statistiques. Les trophées déjà obtenus sont conservés.", cancelA:"openSessionDetail", cancelId:d.id,
      actions:[{ t:"Supprimer la séance", danger:true, run:()=>{
        const s = S.sessions.find(x=>x.id===d.id); if(!s) return;
        S.sessions = S.sessions.filter(x=>x!==s); recomputePRFlags(); save(); changed();
        toast("Séance supprimée", "trash", ()=>{
          if(S.sessions.some(x=>x.id===s.id)) return;
          S.sessions.push(s); S.sessions.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0); sessionTouched(s); recomputePRFlags(); save(); changed();
        });
      } }] });
  },
});
VIEWS.history = renderHistory;

// ---------- modifier une séance enregistrée ----------
// On travaille sur une copie : rien n'est touché tant qu'on n'a pas appuyé sur « Enregistrer ».
let histEdit = null;
function heSetRow(def, i, j, st){
  const lt = loadableTypeOf(def), timed = isTimed(def);
  const load = lt==="bands"
    ? `<select class="he-sel" data-c="heVal" data-i="${i}" data-j="${j}" data-k="weight" aria-label="Résistance de l'élastique">${[1,2,3,4,5].map(v=>`<option value="${v}" ${Math.round(st.weight||0)===v?"selected":""}>${bandLabel(v)}</option>`).join("")}</select>`
    : lt ? `<span class="he-x">×</span><input class="he-in" type="text" inputmode="decimal" maxlength="5" value="${st.weight!=null?fmtDec(st.weight):""}" placeholder="0" data-c="heVal" data-i="${i}" data-j="${j}" data-k="weight" aria-label="Charge en kg"><span class="he-u">kg</span>` : "";
  return `<div class="he-set"><span class="he-n">${j+1}</span>
    <input class="he-in" type="text" inputmode="numeric" maxlength="4" value="${st.reps||""}" placeholder="0" data-c="heVal" data-i="${i}" data-j="${j}" data-k="reps" aria-label="${timed?"Secondes":"Répétitions"}"><span class="he-u">${timed?"s":"rép."}</span>
    ${load}<span class="grow"></span>
    <button class="icon-btn he-del" aria-label="Retirer la série ${j+1}" data-a="heDelSet" data-i="${i}" data-j="${j}">${icon("close")}</button></div>`;
}
function histEditBodyHTML(){
  const e = histEdit;
  const exos = e.exos.map((ex,i)=>{
    const def = EXO_MAP[ex.exoId]; if(!def) return "";
    return `<div class="group he-exo">
      <div class="row">${exoIcon(def)}<div class="grow"><div class="t">${esc(def.n)}</div></div>
        <button class="icon-btn" aria-label="Retirer ${esc(def.n)}" data-a="heDelExo" data-i="${i}">${icon("trash")}</button></div>
      ${ex.sets.map((st,j)=>heSetRow(def, i, j, st)).join("")}
      <button class="he-add" data-a="heAddSet" data-i="${i}">${icon("plus")} Ajouter une série</button>
    </div>`;
  }).join("");
  return `<div class="te-sec">Date et durée</div>
    <div class="group"><div class="row he-meta">
      <input type="date" class="he-date" max="${todayISO()}" value="${e.date}" data-c="heMeta" data-k="date" aria-label="Date">
      <input class="he-in" type="text" inputmode="numeric" maxlength="3" value="${e.min||""}" placeholder="–" data-c="heMeta" data-k="min" aria-label="Durée en minutes"><span class="he-u">min</span>
    </div></div>
    <div class="te-sec">Exercices</div>
    ${exos || `<div class="te-empty">Aucun exercice.</div>`}
    <div class="te-actions"><button class="btn secondary sm" data-a="heAddExo">${icon("plus")} Ajouter un exercice</button></div>`;
}
function renderHistEdit(){
  openSheet(`<div class="sheet-hd te-hd">
      <button class="te-cancel" data-a="heCancel">Annuler</button>
      <span class="t">Modifier la séance</span>
      <span class="te-spacer"></span>
    </div>
    <div class="sheet-body" id="heBody">${histEditBodyHTML()}</div>`,
    { tall:true, footer:`<button class="btn" data-a="heSave">Enregistrer les modifications</button>` });
}
function refreshHistEdit(){
  const b = qs("#heBody"); if(!b) return renderHistEdit();
  const st = b.scrollTop; b.innerHTML = histEditBodyHTML(); b.scrollTop = st;
}
function heNum(v){ return parseFloat(String(v).replace(",", ".")); }
Object.assign(ACT, {
  histEdit(d){
    const s = S.sessions.find(x=>x.id===d.id); if(!s) return;
    histEdit = { id:s.id, date:s.date, min: s.durationSec ? Math.round(s.durationSec/60) : 0,
      exos: clone(s.exos).map(ex=>({ exoId:ex.exoId, targetReps:ex.targetReps, sets:ex.sets.filter(st=>st.done) })) };
    renderHistEdit();
  },
  // « Annuler », glisser vers le bas ou toucher le fond : avec des changements, on demande d'abord (comme iOS)
  heCancel(){
    if(histEdit && histEdit.dirty) return actionSheet({ label:"Modifications non enregistrées", msg:"Ce que tu as changé dans cette séance ne sera pas enregistré.",
      actions:[{ t:"Ignorer les modifications", a:"heDiscard", danger:true }], cancel:"Continuer à modifier", cancelA:"heResume" });
    ACT.heDiscard();
  },
  heDiscard(){ const s = histEdit && S.sessions.find(x=>x.id===histEdit.id); histEdit = null; if(s) openSheet(sessionDetailHTML(s)); else closeSheet(); },
  heResume(){ if(histEdit) renderHistEdit(); else closeSheet(); },
  heVal(d, el){
    const st = histEdit && histEdit.exos[+d.i] && histEdit.exos[+d.i].sets[+d.j]; if(!st) return;
    const v = heNum(el.value); histEdit.dirty = true;
    if(d.k==="reps") st.reps = v>0 ? Math.min(9999, Math.round(v)) : 0;
    else if(isNaN(v) || v<=0) delete st.weight; else st.weight = Math.min(500, round1(v));
  },
  heMeta(d, el){
    if(!histEdit) return;
    histEdit.dirty = true;
    if(d.k==="date"){ if(/^\d{4}-\d{2}-\d{2}$/.test(el.value) && el.value<=todayISO()) histEdit.date = el.value; else el.value = histEdit.date; }
    else { const v = heNum(el.value); histEdit.min = v>0 ? Math.min(600, Math.round(v)) : 0; }
  },
  heAddSet(d){
    const ex = histEdit.exos[+d.i]; if(!ex) return;
    const last = ex.sets[ex.sets.length-1], def = EXO_MAP[ex.exoId];
    ex.sets.push(last ? Object.assign({}, last, { pr:undefined, effort:undefined }) : { reps: def ? def.repsMin : 10, done:true });
    histEdit.dirty = true; refreshHistEdit();
  },
  heDelSet(d){ const ex = histEdit.exos[+d.i]; if(!ex) return; ex.sets.splice(+d.j,1); if(!ex.sets.length) histEdit.exos.splice(+d.i,1); histEdit.dirty = true; refreshHistEdit(); },
  heDelExo(d){ histEdit.exos.splice(+d.i,1); histEdit.dirty = true; refreshHistEdit(); },
  heAddExo(){
    openPicker({ title:"Ajouter un exercice", multi:true, exclude:new Set(histEdit.exos.map(x=>x.exoId)),
      onCancel:()=>renderHistEdit(),
      onDone:ids=>{
        ids.forEach(id=>{ const def = EXO_MAP[id]; if(!def) return;
          const lt = loadableTypeOf(def), sug = suggestForExo(def, def.sets);
          const w = lt ? (lt==="bands" ? ((S.equipment.weights.bands||[])[0]||2) : sug.weight) : null;
          histEdit.exos.push({ exoId:id, sets:Array.from({ length:def.sets }, ()=>{ const o = { reps: sug.reps || def.repsMin, done:true }; if(w) o.weight = w; return o; }) });
        });
        if(ids.length) histEdit.dirty = true;
        renderHistEdit();
      } });
  },
  heSave(){
    // un champ encore en cours de saisie n'a pas forcément déclenché « change »
    const a = document.activeElement; if(a && a.dataset && a.dataset.c && ACT[a.dataset.c]) ACT[a.dataset.c](a.dataset, a);
    const e = histEdit, s = e && S.sessions.find(x=>x.id===e.id); if(!s) return closeSheet();
    const exos = e.exos.map(ex=>Object.assign({}, ex, { sets: ex.sets.filter(st=>st.reps>0).map(st=>{ const o = Object.assign({}, st, { done:true }); if(o.pr===undefined) delete o.pr; if(o.effort===undefined) delete o.effort; return o; }) })).filter(ex=>ex.sets.length && EXO_MAP[ex.exoId]);
    if(!exos.length){ toast("Garde au moins une série ou supprime la séance"); return; }
    if(e.date!==s.date && s.startedAt){
      // même heure, nouveau jour
      const t = new Date(s.startedAt), n = parseISO(e.date); n.setHours(t.getHours(), t.getMinutes(), 0, 0);
      s.startedAt = n.toISOString();
    }
    s.date = e.date; s.exos = exos; sessionTouched(s);
    if(e.min){ s.durationSec = e.min*60; if(s.startedAt) s.completedAt = new Date(Date.parse(s.startedAt)+s.durationSec*1000).toISOString(); }
    else delete s.durationSec;
    S.sessions.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
    recomputePRFlags();
    const won = checkChallenges();
    checkMedals(true); // un palier atteint grâce à la correction est noté sans fête
    const hits = checkTargets();
    histEdit = null;
    changed();
    openSheet(sessionDetailHTML(s));
    sfx("seg"); toast(won.length ? `Séance modifiée · défi réussi : ${CHAL_MAP[won[0].id].n}` : hits.length ? "Séance modifiée · objectif atteint" : "Séance modifiée", won.length ? "flag" : hits.length ? "target" : "check");
  },
});
