// ================= L'ACCUEIL (hors séance) =================
// Un écran, sans défilement, trois zones : la semaine (anneaux), la séance à faire, « Commencer ».
// Tout le reste est à un toucher : « Ma semaine » derrière les anneaux, la liste derrière la carte, un conseil au
// plus dans la carte. « Changer » ouvre la liste des séances ; « Modifier », dans le détail, ouvre l'éditeur
// (tpl_editor.js). « Ajuster » (séance de l'app) prend tout l'écran, puis « OK » rend les anneaux.

// la séance de l'app, seulement si on la veut (Profil, Mes séances) ; un programme importé reste toujours possible
const proposalOk = ()=>appPicksOn() || (S.draft ? S.draft.source==="imported" : (S.importedProgram||[]).length>0);
const homeMode = ()=>S.settings.todayTab==="proposal" && proposalOk() ? "proposal" : "custom";
function renderTodayPreview(draft){
  const mode = homeMode();
  if(mode==="proposal" && propAdjust) return `<div class="navbar"><div class="nb-title">Ta séance</div></div><div class="content home editing">
    <h1 class="sr-t">Modifier la séance</h1>
    <div class="seg-pane ${mode}">${homePaneHTML(mode, draft)}</div></div>`;
  return `<div class="content home hm">
    <h1 class="sr-t">Aujourd'hui</h1>
    ${homeWeekHTML()}
    <div class="seg-pane ${mode}">${homePaneHTML(mode, draft)}</div>
    ${ascLevel()==="complete" ? `<div class="wk-card stagger" style="--i:3">${weekAscHTML()}</div>` : ""}
  </div>`;
}
// la carte de la séance, ou la séance en cours de modification
function homePaneHTML(mode, draft){
  return mode==="proposal" && propAdjust ? heroEditHTML(draft) + proposalPaneHTML(draft) : heroCardHTML(mode, draft);
}
// Redessine la séance sur place. Passer de la carte à la liste éditable (et retour) refait tout l'écran : les
// anneaux laissent la place à la liste.
function heroRerender(){
  const v = qs("#v-today"), pane = v && qs(".seg-pane", v), draft = getOrCreateDraft(), mode = homeMode();
  if(!pane || draft.startedAt){ renderView("today"); return; }
  const edit = mode==="proposal" && propAdjust;
  if(edit!==!!qs(".home.editing", v)){
    renderView("today"); v.scrollTop = 0; v.classList.remove("scrolled");
    const c = qs(".home", v); if(c && c.animate && !reducedMotion()) try{ c.animate([{ opacity:0, transform:edit ? "translateY(14px)" : "none" }, { opacity:1, transform:"none" }], { duration:260, easing:"cubic-bezier(.2,.8,.2,1)" }); }catch(e){}
    return;
  }
  const paint = ()=>{ pane.className = "seg-pane "+mode; pane.innerHTML = homePaneHTML(mode, draft); };
  if(edit) morphHeight(pane, paint); else paint();
  v._ver = DATA_VER;
}

// ---------- la semaine en un coup d'œil ----------
const dayName = iso=>{ const n = daysBetween(todayISO(), iso); return n===0 ? "aujourd'hui" : n===1 ? "demain" : JOURS[parseISO(iso).getDay()]; };
const listFr = a=>a.length<2 ? a.join("") : a.slice(0, -1).join(", ")+" et "+a[a.length-1];
const capFr = t=>t.charAt(0).toUpperCase()+t.slice(1);
// jours de cette semaine où une séance est encore prévue (aujourd'hui compris, si elle n'est pas faite)
function weekPlannedDays(){
  const t = todayISO(), out = [];
  for(let i = weekdayIdx(t); i<7; i++){ const iso = addDaysISO(weekKey(t), i); if(plannedTemplate(iso) && !S.sessions.some(s=>s.date===iso)) out.push(iso); }
  return out;
}
// la prochaine séance prévue après aujourd'hui (7 jours au plus)
function nextPlanned(){
  for(let i = 1; i<=7; i++){ const iso = addDaysISO(todayISO(), i), t = plannedTemplate(iso); if(t && !S.sessions.some(s=>s.date===iso)) return { iso, t }; }
  return null;
}
// un constat, jamais une consigne : où en est la semaine, et quand sont les prochaines séances
function weekTitle(s){
  const left = s.goal-s.n, t = todayISO(), done = sessionsToday().length>0, days = weekPlannedDays(), rest = 7-weekdayIdx(t)-(done ? 1 : 0);
  if(!S.sessions.length) return ["Ta première séance", `Objectif\u00a0: ${s.goal} par semaine`];
  if(left<=0){ const iso = days[0]===t ? t : (nextPlanned()||{}).iso; return ["Semaine bouclée", iso ? `Prochaine séance ${dayName(iso)}` : "Nouvelle semaine lundi"]; }
  return [s.n ? (left===1 ? "Plus qu'une séance" : `Encore ${left} séances`) : left===1 ? "Une séance cette semaine" : `${left} séances cette semaine`,
    days.length>=left ? capFr(listFr(days.slice(0, left).map(dayName))) : !rest ? "Nouvelle semaine demain" : rest===1 && !done ? "Dernier jour de la semaine" : `Il reste ${nb(rest, "jour")}`];
}
const weekFigsHTML = s=>[["Séances", s.n, s.goal, 1], ["Minutes", s.min, s.minGoal, 2], ["Muscles", s.mus, s.musGoal, 3]]
  .map(([n, v, of, c])=>`<span class="hm-f"><span><i class="pt c${c}"></i>${n}</span><b>${v}<em>/${of}</em></b></span>`).join("");
function homeWeekHTML(){
  const s = weekStats(), [t, sub] = weekTitle(s), n = S.sessions.length, p = weekPct(s);
  return `<button class="hm-week" data-a="openWeek" aria-label="${esc(t)}. ${esc(sub)}. ${nb(s.n, "séance")} sur ${s.goal}, ${minTxt(s.min)} sur ${minTxt(s.minGoal)}, ${nb(s.mus, "muscle")} sur ${s.musGoal}${n ? `, ${p}\u00a0% de ta semaine` : ""}. Voir ma semaine">
      <span class="hm-hd"><span class="hm-tt"><span class="hm-t">${t}</span><span class="hm-s">${sub}</span></span><span class="chev">${icon("chev")}</span></span>
      <span class="hm-a"><span class="hm-r"><svg id="homeRing" class="ring" aria-hidden="true"></svg>
        <span class="hm-c">${n ? `<b${p>99 ? ' class="full"' : ""}><i>${p}</i><em>\u202f%</em></b><span>de ta semaine</span>` : `<span>Semaine</span><b>1</b>`}</span></span></span>
      <span class="hm-m">${weekFigsHTML(s)}</span>
    </button>`;
}
// l'accueil est-il vraiment sous les yeux ? (onglet, rien par-dessus, app au premier plan, pas de séance)
const homeSeen = ()=>currentTab==="today" && !document.hidden && !qs("#splash") && !qs("#overlay.open") && !(S.draft && S.draft.startedAt);
// Les anneaux partent de ce qu'ils montraient la dernière fois (rien, au lancement) et avancent une fois vus.
let homeRing = null, ringSeen = null;
// le pourcentage monte en même temps que les anneaux
function homePct(root, from, to, R){
  const el = qs(".hm-c i", root); if(!el) return; if(!R || from===to){ el.textContent = to; return; }
  const t0 = performance.now(), f = t=>{ if(homeRing!==R || !el.isConnected) return; const k = Math.min(1, Math.max(0, t-t0)/1200); el.textContent = Math.round(from+(to-from)*(1-(1-k)**3)); if(k<1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function homeRingDraw(root){
  const svg = qs("#homeRing", root); if(!svg){ homeRing = null; return; }
  const s = weekStats(), scene = ringWeek(s), sig = JSON.stringify(scene), p = weekPct(s), R = homeRing = new Ring(svg);
  if(reducedMotion() || (ringSeen && ringSeen.sig===sig)){ ringSeen = { sig, scene, n:s.n, p }; R.set(scene); return; }
  const first = !ringSeen, closed = !first && ringSeen.n<s.goal && s.n>=s.goal;
  R.set(first ? ringWeek({ goal:s.goal, n:0, min:0, minGoal:1, mus:0, musGoal:1 }) : ringSeen.scene);
  const p0 = first ? 0 : ringSeen.p; homePct(root, p0, p0);
  const go = ()=>{
    if(homeRing!==R || !svg.isConnected) return;
    if(!homeSeen()){ setTimeout(go, 250); return; }
    ringSeen = { sig, scene, n:s.n, p }; homePct(root, p0, p, R);
    R.to(scene, { d:1100, r:k=>k[0]==="s" ? parseInt(k.slice(1), 10)*90 : k[0]==="v" ? 140 : 260 }).then(end=>{ if(end && closed && homeRing===R){ R.hit(Object.keys(R.cur).filter(k=>/^s\d+f$/.test(k))); R.burst(); } });
  };
  go();
}

// posé tout de suite à jour (la fin de séance vient de montrer l'avancée)
function homeRingNow(){
  const svg = qs("#homeRing"); if(!svg) return; if(homeRing) homeRing.stop();
  const s = weekStats(), scene = ringWeek(s); homeRing = new Ring(svg); homeRing.set(scene); ringSeen = { sig:JSON.stringify(scene), scene, n:s.n, p:weekPct(s) }; homePct(null, 0, weekPct(s));
}

// ---------- la carte de la séance ----------
// ta séance (composée ou prévue aujourd'hui), sinon la prochaine prévue ; celle de l'app si on l'a choisie
function heroKind(mode, draft){
  if(mode==="proposal") return draft.exos.length ? "proposal" : "none";
  if(S.custom.exos.length) return "custom";
  if(!sessionsToday().length && plannedTemplate()) return "planned";
  return nextPlanned() ? "next" : "compose";
}
function heroInfo(kind, draft){
  if(kind==="proposal"){
    const t = SESSION_TYPE_MAP[draft.type]||SESSION_TYPES[0], rt = SESSION_TYPE_MAP[draft.resolvedType], main = mainExos(draft);
    return { title:draft.source==="imported" || draft.tailored ? draft.name||"Séance importée" : draft.type==="auto" && rt ? rt.n : t.n,
      tag:draft.source==="imported" ? "Programme importé" : draft.tailored ? tailorTag(draft.tailored) : "Proposée par l'app",
      n:main.length, sets:main.reduce((a, e)=>a+e.sets.length, 0), min:estimateMinutes(draft), act:`data-a="startSession"`, edit:["Ajuster", `data-a="propAdjust"`],
      rows:draft.exos.map(ex=>({ id:ex.exoId, dose:propDose(ex), why:ex.why })) };
  }
  const next = kind==="next" ? nextPlanned() : null, t = kind==="custom" ? { n:S.custom.name||"Ma séance", exos:S.custom.exos } : next ? next.t : plannedTemplate();
  return { title:t.n, tag:kind==="custom" && customDiffers(customTpl()) ? "Modifiée pour aujourd'hui" : "", when:next ? dayName(next.iso) : "",
    n:t.exos.length, sets:t.exos.reduce((a, e)=>a+e.sets, 0), min:tplMinutes(t),
    act:kind==="custom" ? `data-a="startCustom"` : `data-a="startTemplate" data-id="${t.id}"`, edit:["Modifier", `data-a="heroEdit"${kind==="custom" ? "" : ` data-id="${t.id}"`}`],
    rows:t.exos.map(e=>({ id:e.exoId, dose:tplDose(e.exoId, e.sets) })) };
}
const heroMeta = h=>`${nb(h.n, "exercice")}, ${h.min}\u00a0min`;
function heroCardHTML(mode, draft){
  const kind = heroKind(mode, draft), done = sessionsToday().length>0, tip = homeTip();
  const card = (act, title, meta, pics, go, goAct, sec)=>`<div class="hero ${kind}${done ? " after" : ""} stagger" style="--i:2">
      <div class="hero-top"><button class="hero-hd" data-a="${act}"><span class="hero-x"><span class="hero-title">${esc(title)}</span><span class="hero-meta">${esc(meta)}</span></span>${act==="openHero" ? "" : `<span class="chev">${icon("chev")}</span>`}</button>${act==="openHero" ? `<button class="hero-ch" data-a="chooseSession">Changer</button>` : ""}</div>
      ${tip ? `<button class="hero-tip" data-a="openTip">${ii(tip.ic)}<span>${esc(tip.t)}</span><span class="chev">${icon("chev")}</span></button>` : ""}
      ${pics}<button class="hero-go${sec ? " sec" : ""}" ${goAct}>${go}</button>
    </div>`;
  if(kind==="none") return card("propAdjust", "Aucun exercice possible", "Avec ton matériel, pour ce type de séance", "", "Choisir une autre séance", `data-a="chooseSession"`);
  if(kind==="compose") return done ? card("chooseSession", "Encore une séance ?", "Choisis-la ou compose-la", "", "Choisir une séance", `data-a="chooseSession"`, true)
    : card("chooseSession", "Compose ta séance", "Ou choisis une séance prête", "", "Choisir mes exercices", `data-a="customAddOpen"`);
  const h = heroInfo(kind, draft), later = done || kind==="next";
  return card("openHero", h.title, (h.when ? capFr(h.when)+", " : "")+heroMeta(h),
    `<div class="hero-pics${h.rows.length<4 ? " few" : ""}" aria-hidden="true">${h.rows.slice(0, 6).map(r=>EXO_MAP[r.id] ? exoPicto(EXO_MAP[r.id]) : "").join("")}</div>`,
    later ? "Commencer maintenant" : "Commencer", h.act, later);
}
// en haut de la liste éditable : le nom, « OK »
function heroEditHTML(draft){
  const none = !draft.exos.length, h = none ? null : heroInfo("proposal", draft);
  return `<div class="hero proposal editing">
    <div class="hero-hd"><span class="hero-x"><span class="hero-title">${none ? "Séance proposée" : esc(h.title)}</span>${none ? "" : `<span class="hero-meta">${heroMeta(h)}</span>`}</span>
      <button class="hero-mod on" data-a="propAdjust">OK</button></div>
  </div>`;
}

// ---------- un conseil à la fois, en une ligne dans la carte ----------
function homeTip(){
  if(deloadActive()) return { k:"deload", ic:"leaf", t:`Semaine allégée, jour ${Math.min(DELOAD.days, deloadDay())} sur ${DELOAD.days}` };
  if(deloadJustEnded()) return { k:"deload", ic:"bolt", t:"Semaine allégée terminée" };
  if(deloadAdvice()) return { k:"deload", ic:"leaf", t:"Semaine allégée conseillée" };
  const done = sessionsToday().length, m = !done && !plannedTemplate() && missedPlanned();
  if(m && S.custom.tplId!==m.t.id) return { k:"miss", ic:"repeat", t:`Séance manquée\u00a0: ${m.t.n}`, m };
  const r = recapNudge(); if(r) return { k:"rewind", ic:"sparkle", t:`${rewindName(r)} est prêt`, r };
  const da = S.settings.trend!==false && typeof detrainAlerts==="function" ? detrainAlerts()[0] : null;
  if(da && da.losing) return { k:"force", ic:"warn", t:`${da.label}\u00a0: ${da.m.days} jours sans séance`, da };
  return null;
}
const rewindName = r=>`Ton Rewind ${r.kind==="year" ? r.key : deMois(MOIS_LONG[parseISO(r.key+"-01").getMonth()])}`;
function tipSheet(title, head, text, acts, extra){
  openSheet(`<div class="sheet-hd"><span class="t">${esc(title)}</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
    <div class="sheet-body tip-body">${head ? `<h3>${esc(head)}</h3>` : ""}${extra||""}<p>${esc(text)}</p>
      <div class="hs-act">${acts.map(([t, a], i)=>`<button class="btn${i ? " secondary" : ""}" ${a}>${t}</button>`).join("")}</div></div>`, { restore:()=>ACT.openTip() });
}
// ce que l'app conseille a été fait ou écarté : la feuille se ferme
function tipClose(){ if(qs("#overlay .tip-body")) closeSheet(); }

// ---------- « Ma semaine » ----------
// Les 7 jours : fait (voir la séance), prévu, manqué (toucher un jour = y placer une séance enregistrée)
function weekDaysHTML(){
  const today = todayISO(), monday = weekKey(today);
  return `<div class="wk-days">${JOURS_COURTS.map((j, i)=>{
    const iso = addDaysISO(monday, i), t = S.templates.find(t=>(t.days||[]).includes(i)), s = S.sessions.filter(s=>s.date===iso).pop(), isToday = iso===today;
    // « manquée » seulement si la séance était déjà prévue ce jour-là (pas pour un programme créé après)
    const missed = t && iso<today && !s && (!t.since || iso>=t.since), st = s ? "done" : missed ? "missed" : t ? "plan" : "";
    return `<button class="wk-day ${st}${isToday ? " today" : ""}" ${s ? `data-a="openSessionDetail" data-id="${s.id}"` : `data-a="planDay" data-d="${i}"`} aria-label="${JOURS[(i+1)%7]} ${parseISO(iso).getDate()}${isToday ? ", aujourd'hui" : ""} : ${s ? `${esc(sessionTitle(s))}, séance faite` : t ? esc(t.n) : "rien de prévu"}${missed ? ", séance manquée" : ""}">
      <span class="wk-j" aria-hidden="true">${j.charAt(0)}</span><span class="wk-o">${s ? icon("check") : ""}</span></button>`;
  }).join("")}</div>`;
}
const MUSCLE_SHORT = { pect:"Pecs", quadriceps:"Cuisses" };
// un petit anneau par muscle : un segment par série demandée
function weekMuscleHTML(z){
  return `<div class="wm" role="img" aria-label="${esc(z.n)} : ${fmtDec(z.sets)} ${z.sets>=2 ? "séries" : "série"} sur ${z.need}"><svg class="ring" viewBox="-136 -136 272 272" aria-hidden="true">${ringPaths(ringSegs({}, "m", z.need, z.sets, [116, 34], 3, 12))}<text x="0" y="28">${fmtDec(z.sets)}</text></svg><span>${esc(MUSCLE_SHORT[z.id]||z.n)}</span></div>`;
}
function weekSheetHTML(){
  const s = weekStats(), days = weekPlannedDays(), left = s.goal-s.n, more = s.minGoal-s.min;
  const one = (n, v, of, c, sub)=>`<div class="wd"><p><i class="pt c${c}"></i><span>${n}</span><b>${v}<em>/${of}</em></b></p>${sub ? `<small>${sub}</small>` : ""}</div>`;
  return `<div class="hs-sub">Du ${fmtDate(s.key).replace(/^\D+/, "")} au ${fmtDate(addDaysISO(s.key, 6)).replace(/^\D+/, "")}</div>${weekDaysHTML()}
    ${one("Séances", s.n, s.goal, 1, left<=0 ? "C'est fait pour cette semaine." : days.length ? `Il reste ${listFr(days.map(dayName))}.` : "")}
    ${one("Temps", minTxt(s.min), minTxt(s.minGoal), 2, more>0 ? `Il reste ${minTxt(more)}.` : "C'est fait pour cette semaine.")}
    ${one("Muscles", s.mus, s.musGoal, 3, s.musTop ? `${MUSCLE_TOP} séries pour tes priorités, ${MUSCLE_LOW} pour les autres.` : `Un muscle compte à partir de ${MUSCLE_MIN} séries.`)}
    <div class="wms">${s.mine.map(weekMuscleHTML).join("")}</div>
    <div class="group wk-goal">${kvRow('data-a="progressGo" data-v="muscles"', "Carte du corps")}${kvRow('data-a="openObjectif" data-child="1"', "Objectif de la semaine")}</div>
    ${nextGoalHTML()}`;
}

Object.assign(ACT, {
  openWeek(){
    openSheet(`<div class="sheet-hd"><span class="t">Ma semaine</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
      <div class="sheet-body wk-body">${weekSheetHTML()}</div>`, { restore:()=>ACT.openWeek() });
  },
  // la séance de la carte : ses exercices (toucher ouvre la fiche), et « Modifier » (« Commencer » et « Changer » sont sur la carte)
  openHero(){
    const mode = homeMode(), draft = getOrCreateDraft(), kind = heroKind(mode, draft);
    if(kind==="none" || kind==="compose") return ACT.chooseSession();
    const h = heroInfo(kind, draft), imp = kind==="proposal" && draft.source==="imported";
    const why = kind!=="proposal" ? "" : imp ? `${nb((S.importedProgram||[]).length, "séance")} en attente dans ton programme.` : [draft.reason, draft.stim].filter(Boolean).join(" ");
    openSheet(`<div class="sheet-hd"><span class="t">${esc(h.title)}</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
      <div class="sheet-body hs-body"><div class="hs-sub">${h.tag ? `<span class="hero-tag">${esc(h.tag)}</span>` : ""}<span class="hero-meta">${h.when ? capFr(h.when)+", " : ""}${heroMeta(h)}</span></div>
        <div class="group hero-list">${h.rows.map(e=>{ const d = EXO_MAP[e.id]; return !d ? "" : `<button class="hl-row" data-a="showExoInfo" data-id="${d.id}" aria-label="${esc(d.n)}, ${esc(e.dose)} : voir la fiche">${exoIcon(d)}<span class="hl-txt"><span class="t">${esc(d.n)}</span><span class="s">${esc(e.dose)}</span>${e.why ? `<span class="w">${esc(e.why)}</span>` : ""}</span></button>`; }).join("")}</div>
        ${why ? `<p class="hs-why">${esc(why)}</p>` : ""}
        <div class="hs-act">${imp ? `<button class="btn secondary" data-a="${appPicksOn() ? "dropImported" : "csMine"}">${appPicksOn() ? "Revenir à la suggestion automatique" : "Revenir à mes séances"}</button>` : ""}<button class="btn secondary" ${h.edit[1]}>${h.edit[0]}</button></div></div>`, { restore:()=>ACT.openHero() });
  },
  openTip(){
    const t = homeTip(); if(!t){ closeSheet(); return; }
    if(t.k==="miss") return tipSheet("Séance manquée", t.m.t.n, `Prévue ${JOURS[parseISO(t.m.iso).getDay()]}. Une séance décalée vaut bien mieux qu'une séance sautée.`,
      [["La faire aujourd'hui", `data-a="missCatchUp" data-id="${t.m.t.id}"`], ["Laisser passer", `data-a="missSkip"`]]);
    if(t.k==="rewind") return tipSheet("Rewind", t.t, `Revis ${t.r.kind==="year" ? "ton année" : "ton mois"} en une minute.`, [["Lancer", `data-a="openRewind" data-kind="${t.r.kind}" data-key="${t.r.key}"`], ["Plus tard", `data-a="recapLater"`]]);
    if(t.k==="force") return tipSheet("À reprendre", t.da.label, `${t.da.m.days} jours sans séance${t.da.pct>0 ? `, force estimée −${t.da.pct}\u00a0%` : ". L'indice de force commence à baisser"}.`, [["Voir ma force", `data-a="progressGo" data-v="force"`]]);
    if(deloadActive()){ const day = Math.min(DELOAD.days, deloadDay());
      return tipSheet("Semaine allégée", `Jour ${day} sur ${DELOAD.days}`, "Moins de séries, même charge, aucune série à fond. Tes séances sont déjà ajustées.", [["Pourquoi ?", `data-a="deloadHow"`], ["Arrêter", `data-a="deloadStop"`]],
        `<div class="dl-bar" aria-hidden="true">${Array.from({ length:DELOAD.days }, (_, i)=>`<i class="${i<day ? "on" : ""}"></i>`).join("")}</div>`); }
    if(deloadJustEnded()) return tipSheet("Semaine allégée", "Terminée", "Tes séances retrouvent leur volume habituel. C'est le bon moment pour viser un record.", [["D'accord", `data-a="deloadDismiss"`]]);
    tipSheet("Semaine allégée", "Conseillée cette semaine", deloadAdvice().txt, [["Alléger cette semaine", `data-a="deloadStart"`], ["Pourquoi ?", `data-a="deloadHow"`], ["Plus tard", `data-a="deloadLater"`]]);
  },
});
