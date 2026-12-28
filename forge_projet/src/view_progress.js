// ================= VUE : PROGRÈS =================
let progressTab = "overview";

function trainedExoIds(){
  const last = {};
  S.sessions.forEach(s=>s.exos.forEach(ex=>{ if(ex.sets.some(st=>st.done)) last[ex.exoId] = s.date; }));
  return Object.keys(last).sort((a,b)=>last[b].localeCompare(last[a]));
}
// Stimulus par muscle : séries « pondérées » (muscle principal = 1 série, muscle secondaire = ½),
// la méthode de comptage de la méta-régression de Pelland et al. (67 études, 2 058 participants).
const VOL_GROUPS = [["pect","Pectoraux"],["dos","Dos"],["epaules","Épaules"],["biceps","Biceps"],["triceps","Triceps"],["quadriceps","Quadriceps"],["ischios","Ischios"],["fessiers","Fessiers"],["mollets","Mollets"],["abdos","Abdos"]];
// repères (Pelland et al.) : ~4 séries pondérées par semaine pour un gain de muscle mesurable ;
// au-delà le gain continue mais ralentit (pas de plafond net) ; la force plafonne vers ~3 séries
const STIM = { min:4, high:10 };
function muscleVolume(days){ return memo("muscleVol"+days+todayISO(), ()=>muscleSets(addDaysISO(todayISO(), 1-days), todayISO())); }
// séries pondérées de chaque groupe entre deux dates (comprises)
function muscleSets(from, to){
  const sets = {}, dset = {};
  for(let i=S.sessions.length-1;i>=0;i--){
    const s = S.sessions[i]; if(s.date<from) break; if(s.date>to) continue;
    for(const ex of s.exos){
      const def = EXO_MAP[ex.exoId]; if(!def || isStretch(def)) continue;
      // une série facile (3 répétitions ou plus en réserve) compte ½ : loin de l'échec, elle stimule moins
      // × ce que vaut l'exercice pour l'objectif (une série de gainage compte ½ pour prendre du muscle)
      const n = ex.sets.reduce((t,st)=>t+setValue(def, st), 0); if(!n) continue;
      def.muscles.forEach((m,k)=>{ sets[m] = (sets[m]||0) + (k===0 ? n : n/2); (dset[m] = dset[m]||new Set()).add(s.date); });
    }
  }
  return VOL_GROUPS.map(([id,n])=>({ id, n, sets:Math.round((sets[id]||0)*2)/2, freq:dset[id] ? dset[id].size : 0, region:REGION_OF_MUSCLE[id] }));
}
function weekVolume(){ return muscleVolume(7); }
function stimZone(v){ return v>=STIM.high ? "high" : v>=STIM.min ? "ok" : v>0 ? "low" : "none"; }
function renderProgress(){
  // Progrès montre la preuve que ça marche (progress_home.js) ; chaque détail s'ouvre comme un écran poussé,
  // avec un retour : Tes exercices, Muscles, Statistiques (depuis Toutes les séances)
  const sub = PROG_SUB[progressTab];
  if(sub){
    const pane = { exos:exosPaneHTML, stats:statsPaneHTML }[progressTab] || musclesPaneHTML, st = progressTab==="stats";
    return `<div class="navbar"><div class="nb-left"><button class="back-link" ${st ? `data-a="progView" data-v="history" aria-label="Retour à Toutes les séances"` : `data-a="progressTab" data-v="overview" aria-label="Retour à Progrès"`}>${icon("chevL")}${st ? "Séances" : "Progrès"}</button></div><div class="nb-title">${sub}</div></div><div class="content">
      <h1 class="lt">${sub}</h1><div class="seg-pane">${pane()}</div></div>`;
  }
  return `<div class="navbar"><div class="nb-title">Progrès</div></div><div class="content">
    <h1 class="lt">Progrès</h1><div class="seg-pane">${progHomeHTML()}</div></div>`;
}
const PROG_SUB = { muscles:"Muscles", exos:"Tes exercices", stats:"Statistiques" };
// pente des moindres carrés (unité de y par unité de x)
function slopeOf(pts){
  const n = pts.length; if(n<2) return 0;
  const mx = pts.reduce((a,p)=>a+p[0],0)/n, my = pts.reduce((a,p)=>a+p[1],0)/n;
  const den = pts.reduce((a,p)=>a+(p[0]-mx)**2,0); return den ? pts.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0)/den : 0;
}
// Statistiques (écran poussé) : combien de séances, ce qu'elles représentent, puis trois habitudes
function statsPaneHTML(){
  if(!S.sessions.length) return emptyHTML("chart", "Pas encore de statistiques", "Séances, durée et charges s'afficheront après ta première séance.", EMPTY_GO);
  return `<div class="hist-chart"><div id="histChart">${histChartHTML()}</div>${segHTML("histRange", HIST_RANGES, histRange, "histRange")}</div>${habitsHTML()}`;
}
function habitsHTML(){
  const fav = favoriteExercise(), wd = favoriteWeekday(), bw = bestWeek();
  const rows = [fav && ["Exercice le plus fait", esc(fav.def.n)], wd && ["Jour préféré", capFr(JOURS[(wd.i+1)%7])], bw && ["Meilleure semaine", nb(bw.n, "séance")]].filter(Boolean);
  return `<h2 class="sh">Tes habitudes</h2><div class="group habits">${rows.map(r=>`<div class="row"><span class="grow t">${r[0]}</span><span class="val">${r[1]}</span></div>`).join("")}</div>${S.settings.trend!==false ? `<button class="lnk" data-a="strengthHow">D'où viennent les pourcentages</button>` : ""}`;
}
// Muscles : ceux de la semaine, sur le corps puis un par un
function musclesPaneHTML(){
  if(!S.sessions.length) return emptyHTML("person", "Pas encore de muscles travaillés", "Après ta première séance, tu verras ici les muscles travaillés et leur volume.", EMPTY_GO);
  return weekMuscleMapHTML();
}
// Objectifs chiffrés et défis en cours : la feuille « Objectifs et défis » (Profil, Objectif)
function goalsPaneHTML(){ return `${targetsHTML()}${challengesHTML()}`; }

function exoSeries(id){
  const def = EXO_MAP[id], loaded = !!kgType(def), pts = [];
  S.sessions.forEach(s=>{
    const ex = s.exos.find(x=>x.exoId===id);
    if(!ex) return;
    const done = ex.sets.filter(st=>st.done);
    if(!done.length) return;
    pts.push({
      s, done, top:topSet(def, done),
      best: loaded ? round1(Math.max(...done.map(st=>estimated1RM(st.weight||0, st.reps||0)))) : Math.max(...done.map(st=>st.reps||0)),
      maxW: Math.max(...done.map(st=>st.weight||0)),
      vol: done.reduce((t,st)=>t+(st.reps||0)*(st.weight||0),0),
      reps: done.reduce((t,st)=>t+(st.reps||0),0),
    });
  });
  return { def, loaded, pts };
}

// ---------- des séries en mots simples ----------
// la série la plus lourde (puis le plus de répétitions) ; sans charge en kilos, la plus longue
function topSet(def, sets){ const w = st=>kgType(def) ? st.weight||0 : 0; return sets.reduce((a, b)=>w(b)>w(a) || (w(b)===w(a) && (b.reps||0)>(a.reps||0)) ? b : a); }
const topVal = (def, st)=>(kgType(def) ? st.weight||0 : 0)+(kgType(def) ? Math.min(st.reps||0, 99)/100 : st.reps||0);   // les kilos d'abord, les répétitions ensuite
const repU = def=>isTimed(def) ? "\u00a0s" : "\u00a0rép.";
// « 5 séries de 10 rép. », « 9 et 8 rép. » : une ligne par charge, dans l'ordre de la séance
function setLines(def, sets){
  const out = []; sets.forEach(st=>{ const w = st.weight||0, l = out[out.length-1]; if(l && l.w===w) l.r.push(st.reps); else out.push({ w, r:[st.reps] }); });
  return out.map(g=>{ const r = g.r.filter(x=>x>0), u = repU(def), t = !r.length ? nb(g.r.length, "série") : r.every(x=>x===r[0]) ? `${nb(r.length, "série")} de ${r[0]}${u}` : listFr(r)+u;
    return `<span class="dt-l"><span>${t}</span>${g.w && loadableTypeOf(def) ? `<b>${fmtLoad(def, g.w)}</b>` : ""}</span>`; }).join("");
}
// ce qui a changé entre deux séries : des kilos si la charge a bougé, sinon des répétitions ou des secondes
function setGain(def, a, b){
  const dw = kgType(def) ? round1((b.weight||0)-(a.weight||0)) : 0, dr = (b.reps||0)-(a.reps||0), d = dw || dr;
  return !d ? null : { d, txt:`${d>0 ? "+" : "−"}${fmtDec(Math.abs(d))}${dw ? "\u00a0kg" : repU(def)}` };
}

// Tes exercices : une tuile chacun, la charge d'aujourd'hui (la meilleure des 3 dernières séances) en grand, ce qui
// a été gagné depuis le début, et sa courbe. Du plus récent au plus ancien ; un filtre par séance enregistrée.
let exFilter = "";
function sparkHTML(V){
  if(V.length<2) return `<svg class="xt-sp" viewBox="0 0 100 30" aria-hidden="true"></svg>`;
  const v = V.slice(-16), hi = Math.max(...v), lo = Math.min(...v), P = v.map((y, i)=>`${(3+i/(v.length-1)*94).toFixed(1)} ${(hi===lo ? 15 : 4+(hi-y)/(hi-lo)*22).toFixed(1)}`);
  return `<svg class="xt-sp" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M${P.join("L")}"/></svg>`;
}
function exoTileHTML(id){
  const { def, pts } = exoSeries(id), now = topSet(def, pts.slice(-3).map(p=>p.top)), g = S.settings.thenNow!==false && pts.length>1 ? setGain(def, pts[0].top, now) : null, kg = kgType(def) && now.weight;
  return `<button class="xt" data-a="openExoChart" data-id="${id}"><span class="xt-hd"><span class="pg-pic">${exoPicto(def)}</span>${g ? `<span class="xt-g${g.d>0 ? " up" : ""}">${g.txt}</span>` : ""}</span>
    <span class="xt-n">${esc(def.n)}</span><b class="xt-v">${uHTML(kg ? `${fmtDec(now.weight)}\u00a0kg` : `${now.reps||0}${repU(def)}`)}</b>${sparkHTML(pts.map(p=>topVal(def, p.top)))}</button>`;
}
function exosPaneHTML(){
  const ids = trainedExoIds().filter(id=>EXO_MAP[id]);
  if(!ids.length) return emptyHTML("dumbbell", "Aucun exercice suivi", "Termine une séance pour suivre tes exercices.", EMPTY_GO);
  const last = {}; S.sessions.forEach((s, i)=>s.exos.forEach(e=>{ last[e.exoId] = i; })); ids.sort((a, b)=>last[b]-last[a]);
  // les séances enregistrées dont au moins un exercice a été fait ; une seule : pas de filtre
  const tpls = S.templates.filter(t=>t.exos.some(e=>S.sessions.some(s=>s.tplId===t.id) && ids.includes(e.exoId))), cur = tpls.find(t=>t.id===exFilter);
  if(!cur) exFilter = "";
  const list = cur ? cur.exos.map(e=>e.exoId).filter((id, i, a)=>ids.includes(id) && a.indexOf(id)===i) : ids;
  return `${tpls.length>1 ? `<div class="chip-scroll xt-chips" role="group" aria-label="Filtrer par séance">${[{ id:"", n:"Tous" }, ...tpls].map(t=>`<button class="chip${t.id===exFilter ? " on" : ""}" data-a="exFilter" data-v="${t.id}" aria-pressed="${t.id===exFilter}">${esc(t.n)}</button>`).join("")}</div>` : ""}
    <p class="xt-leg">Ta charge actuelle, et ton gain depuis le début.</p>
    <div class="xts">${list.map(exoTileHTML).join("")}</div>`;
}
Object.assign(ACT, {
  exFilter(d, el){
    exFilter = d.v; sfx("seg"); const box = el.closest(".seg-pane"); qsa(".xt-chips .chip", box).forEach(b=>{ const on = b===el; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    const t = document.createElement("div"); t.innerHTML = exosPaneHTML(); qs(".xts", box).replaceWith(qs(".xts", t));
  },
});

// La page d'un exercice : ton record en grand, la courbe de toutes tes séances, la prochaine cible, les dernières fois
function exoChartSheet(id){
  const { def, pts } = exoSeries(id); if(!def || !pts.length) return;
  const kg = kgType(def), best = topSet(def, pts.map(p=>p.top)), rec = pts.find(p=>p.top===best), n = pts.length;
  const big = st=>uHTML(kg && st.weight ? `${fmtDec(st.weight)}\u00a0kg` : `${st.reps||0}${repU(def)}`), rep = st=>kg && st.weight ? `${st.reps||0}${repU(def)}, ` : "";
  const leg = `ton record\u00a0: ${rep(best)}le ${pgDay(rec.s.date)}`;
  let next = ""; try{ const sg = suggestForExo(def, def.sets), r = sg.reps && sg.reps[0]; if(r) next = sxDose(def, { reps:r, weight:sg.weight }); }catch(e){}
  openSheet(`<div class="sheet-hd"><span class="t">${esc(def.n)}</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
    <div class="sheet-body ex-body">
    <div class="pg-force ex-hero"><div class="pg-v">${big(best)}</div><p class="pg-leg">${leg}</p></div>
    ${n>1 ? `<div id="exCurve" class="pg-curve" role="img" aria-label="${sxDose(def, pts[0].top)} le ${pgDay(pts[0].s.date)}, ${sxDose(def, pts[n-1].top)} le ${pgDay(pts[n-1].s.date)}"></div>
    <div class="pg-ax" aria-hidden="true"><span>${pgDay(pts[0].s.date)}</span><span>${pgDay(pts[n-1].s.date)}</span></div>` : ""}
    ${next ? `<div class="group ex-next"><div class="row"><span class="grow t">Prochaine fois</span><span class="val strong">${next}</span></div></div>` : ""}
    <h2 class="sh">${n>1 ? "Dernières séances" : "Ta séance"}</h2>
    <div class="group ex-last">${pts.slice(-6).reverse().map(p=>`<div class="row"><span class="grow"><span class="t">${capFr(pgDay(p.s.date))}</span><span class="dt-sets">${setLines(def, p.done)}</span></span></div>`).join("")}</div>
    <button class="lnk" data-a="showExoInfo" data-id="${id}">Voir la technique</button>
    </div>`);
  const box = qs("#overlay .sheet:not(.sheet-kept) #exCurve"); if(!box) return;
  const V = pts.map(p=>topVal(def, p.top)), hi = Math.max(...V), lo = Math.min(...V), root = box.parentElement, val = qs(".pg-v", root), lg = qs(".pg-leg", root), pad = (hi-lo)*.15 || 1;
  pgCurve(box, V, hi, lo-pad, i=>{ const st = i==null ? best : pts[i].top; val.innerHTML = big(st); lg.textContent = i==null ? leg : `${rep(st)}le ${pgDay(pts[i].s.date)}`; });
  if(!reducedMotion()) box.classList.add("draw");
}

function medalsPaneHTML(){
  const c = tierCounts();
  const next = MEDALS.filter(m=>!m.secret).map(m=>({ m, p:medalProgress(m) })).filter(x=>x.p.next!=null).sort((a,b)=>b.p.pct-a.p.pct).slice(0,3);
  return `${trophyCardHTML()}<div class="medal-summary stagger" style="--i:0">
      ${[1,2,3,4].map(k=>`<div class="ms-cell"><span class="pip big t${k}"></span><div class="ms-n" data-count="${c[k]}">${c[k]}</div><div class="ms-l">${TIERS[k].n}</div></div>`).join("")}
    </div>
    ${next.length?`<h2 class="sh">Prochains paliers</h2><div class="group">${next.map((x,i)=>`<button class="row tap stagger" style="--i:${i+1}" data-a="showMedal" data-id="${x.m.id}">
      ${medalHTML(x.m, x.p.t, "sm")}
      <div class="grow"><div class="t">${esc(x.m.n)} <span class="tier-tag t${x.p.t+1}">${TIERS[x.p.t+1].n}</span></div>
      <div class="mc-bar" style="margin-top:6px"><span style="width:${Math.round(x.p.pct*100)}%"></span></div>
      <div class="s" style="margin-top:4px">${fmtMedalVal(x.m,x.p.v)} / ${fmtMedalVal(x.m,x.p.next)} ${esc(medalUnit(x.m,x.p.next))}</div></div>
    </button>`).join("")}</div>`:""}
    ${allMedalsRowHTML()}`;
}
// Toute la collection (≈ 45 trophées) n'est plus dépliée sous les objectifs : une ligne y mène (loi de Hick :
// l'onglet garde le résumé et les 3 prochains paliers, les seuls qui demandent une action)
function allMedalsRowHTML(){
  const all = MEDALS, won = all.filter(m=>medalTier(m)).length;
  return `<div class="group all-medals-g"><button class="row tap" data-a="allMedals">${sfIcon("trophy","yellow")}<div class="grow"><div class="t">Tous les trophées</div><div class="s">${won} sur ${all.length}</div></div><span class="chev">${icon("chev")}</span></button></div>`;
}
function allMedalsHTML(){
  return `${MEDAL_CATS.map(([cat,label])=>{
      const list = MEDALS.filter(m=>m.cat===cat);
      const done = list.reduce((t,m)=>t+medalTier(m),0);
      return `<h2 class="sh">${label}<span class="more" style="color:var(--label2)">${done}/${list.length*4}</span></h2>
        <div class="medal-grid">${list.map((m,i)=>medalCardHTML(m,i+4)).join("")}</div>`;
    }).join("")}
    <h2 class="sh">Trophées secrets<span class="more" style="color:var(--label2)">${SECRETS.filter(m=>medalTier(m)).length}/${SECRETS.length}</span></h2>
    <div class="medal-grid">${SECRETS.slice().sort((a,b)=>medalTier(b)-medalTier(a)).map((m,i)=>medalCardHTML(m,i+4)).join("")}</div>`;
}

const paneSeen = {}; // sous-onglet de Progrès → version des données déjà affichée
let progScroll = 0;    // position de Progrès, retrouvée au retour d'un sous-écran (comme iOS)
// change d'écran sans animation ; rend vrai à la première visite pour ces données (les graphiques se
// dessinent alors, pas à chaque aller-retour Progrès ↔ Muscles)
function progSet(v){
  const el = qs("#v-progress");
  paneSeen[progressTab] = DATA_VER;
  if(!PROG_SUB[progressTab]) progScroll = el.scrollTop;
  const first = paneSeen[v]!==DATA_VER;
  progressTab = v;
  el.scrollTop = 0;   // avant le rendu : pas de seconde mise en page forcée
  renderView("progress");
  if(!PROG_SUB[v] && progScroll) el.scrollTop = progScroll;
  return first;
}
Object.assign(ACT, {
  // Progrès → sous-écran : il entre par la droite ; retour : il repart à droite (navGo, ui_shell.js)
  progressTab(d){
    if(d.v==="force") d = Object.assign({}, d, { v:"exos" });   // anciens liens « Ta force » : la même page
    if(progressTab===d.v) return;
    const el = qs("#v-progress"), from = progressTab;
    const dir = d.instant || currentTab!=="progress" ? null : PROG_SUB[d.v] ? "push" : PROG_SUB[from] ? "pop" : null;
    // (le rendu peut être différé d'une image par une transition partagée : l'entrée se joue dans le rendu)
    navGo(el, ()=>{
      const first = progSet(d.v), pane = el.querySelector(".seg-pane");
      if(pane && first){ pane.classList.add("pane-in"); setTimeout(()=>pane.classList.remove("pane-in"), 2400); }
    }, dir);
  },
  // depuis l'accueil (alerte de force) : l'onglet Progrès, directement sur l'écran voulu
  progressGo(d){ if(sheetShown()) closeSheet(); if(currentTab!=="progress") switchTab("progress"); ACT.progressTab({ v:d.v, instant:true }); },
  // Progrès ↔ Toutes les séances : deux vues du même onglet, le même glissement qu'un sous-écran
  progView(d){
    if(d.v===currentTab) return;
    if(d.v==="history" && progressTab==="stats") navView("history", "pop", ()=>progSet("overview"));
    else navView(d.v, d.v==="history" ? "push" : "pop");
  },
  histStats(){ navView("progress", "push", ()=>progSet("stats")); },
  openExoChart(d){ exoChartSheet(d.id); },
  allMedals(){
    openSheet(`<div class="sheet-hd"><span class="t">Tous les trophées</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
      <div class="sheet-body all-medals">${allMedalsHTML()}</div>`, { tall:true, child:true, restore:()=>ACT.allMedals() });
    sheetBackHead(); // ouverte depuis Trophées : « Retour » y ramène
  },
});
// ---------- objectifs personnels chiffrés ----------
// Un objectif précis et un peu ambitieux (« 10 tractions ») motive davantage qu'un vague
// « progresser » (Locke & Latham). On en garde peu d'actifs à la fois pour rester lisible.
const TARGET_MAX = 6;
function targetKindsFor(def){ return isTimed(def) ? ["sec"] : kgType(def) ? ["kg","reps"] : ["reps"]; }
function fmtTarget(kind, v, short){ return kind==="kg" ? fmtDec(v)+" kg" : kind==="sec" ? `${Math.round(v)} s` : short ? `${Math.round(v)} rép.` : nb(Math.round(v), "répétition"); }
// meilleure valeur sur une série : répétitions, charge (au moins 1 répétition) ou secondes
function bestOf(exoId, kind){
  return memo("best:"+exoId+":"+kind, ()=>{
    let b = 0;
    S.sessions.forEach(s=>s.exos.forEach(ex=>{ if(ex.exoId!==exoId) return;
      ex.sets.forEach(st=>{ if(!st.done || !(st.reps>0)) return; b = Math.max(b, kind==="kg" ? (st.weight||0) : st.reps); }); }));
    return b;
  });
}
function targetPct(t){ const cur = bestOf(t.exoId, t.kind); return t.doneAt ? 1 : Math.max(0, Math.min(1, (cur-t.start)/Math.max(0.001, t.value-t.start))); }
// objectifs atteints depuis la dernière vérification (fin de séance, séance modifiée)
function checkTargets(){
  const hit = [];
  S.targets.forEach(t=>{ if(!t.doneAt && EXO_MAP[t.exoId] && bestOf(t.exoId, t.kind)>=t.value){ t.doneAt = todayISO(); hit.push(t); } });
  return hit;
}
function targetRowHTML(t){
  const def = EXO_MAP[t.exoId]; if(!def) return "";
  const cur = bestOf(t.exoId, t.kind), pct = targetPct(t);
  return `<button class="row tap tg-row ${t.doneAt?"done":""}" style="width:100%" data-a="openTarget" data-id="${t.id}">
    ${exoIcon(def)}
    <div class="grow"><div class="t">${esc(def.n)}</div>
      ${t.doneAt ? `<div class="s">${ii("target","tgt")} <b class="tg-v">${fmtTarget(t.kind, t.value)}</b> · atteint ${esc(fmtRelative(t.doneAt))}</div>`
        : `<div class="s">Objectif <b class="tg-v">${fmtTarget(t.kind, t.value, 1)}</b> · ${cur ? `record ${fmtTarget(t.kind, cur, 1)}` : "pas encore pratiqué"}</div><div class="xpbar tg-bar"><span style="width:${Math.round(pct*100)}%"></span></div>`}</div>
    <span class="chev">${icon("chev")}</span></button>`;
}
function targetsHTML(){
  const active = S.targets.filter(t=>!t.doneAt), done = S.targets.filter(t=>t.doneAt).slice(-3).reverse();
  const add = active.length<TARGET_MAX ? `<button class="row tap tg-add" style="width:100%" data-a="newTarget">${sfIcon("target","red")}<div class="grow"><div class="t">${S.targets.length ? "Ajouter un objectif" : "Te fixer un objectif"}</div></div><span class="chev">${icon("chev")}</span></button>` : "";
  return `<h2 class="sh">Mes objectifs</h2><div class="group tg-group stagger" style="--i:1">${active.map(targetRowHTML).join("")}${add}${done.map(targetRowHTML).join("")}</div>`;
}
let targetDraft = null;
function targetSheetHTML(){
  const t = targetDraft, def = EXO_MAP[t.exoId], kinds = targetKindsFor(def);
  const cur = bestOf(t.exoId, t.kind);
  const step = t.kind==="kg" ? (DEFAULT_INCREMENT[kgType(def)]||2) : t.kind==="sec" ? 5 : 1;
  return `<div class="sheet-hd te-hd"><button class="te-cancel" data-a="${t.id ? "sheetBack" : "newTarget"}">${icon("chev")}<span>Retour</span></button><span class="t">${t.id?"Objectif":"Nouvel objectif"}</span><span class="te-spacer"></span></div>
    <div class="sheet-body" id="tgBody">
      <div class="group"><div class="row">${exoIcon(def)}<div class="grow"><div class="t">${esc(def.n)}</div><div class="s">${cur ? `Ton record : ${fmtTarget(t.kind, cur)}` : "Pas encore pratiqué"}</div></div></div></div>
      ${kinds.length>1 && !t.id ? `<div class="tg-seg">${segHTML("tgKind", [["kg","Charge"],["reps","Répétitions"]], t.kind, "tgKind")}</div>` : ""}
      <div class="te-sec">${t.kind==="kg" ? "Charge à atteindre (sur une série)" : t.kind==="sec" ? "Durée à tenir (sur une série)" : "Répétitions en une série"}</div>
      <div class="tg-step"><button data-a="tgStep" data-d="-${step}" aria-label="Diminuer l'objectif">−</button><div class="tg-val" id="tgVal">${fmtTarget(t.kind, t.value)}</div><button data-a="tgStep" data-d="${step}" aria-label="Augmenter l'objectif">+</button></div>
      <p class="hr-note tg-hint">${t.value<=cur ? "Déjà atteint : vise un peu plus haut." : ""}</p>
      ${t.id ? `<button class="btn ghost te-del" data-a="delTarget" data-id="${t.id}">Supprimer l'objectif</button>` : ""}
    </div>`;
}
function openTargetSheet(){
  const t = targetDraft;
  openSheet(targetSheetHTML(), { child:!!t.id && !qs("#tgBody"), restore:openTargetSheet, footer: t.id ? null : `<button class="btn" id="tgSave" data-a="saveTarget" ${t.value>bestOf(t.exoId,t.kind)?"":"disabled"}>Enregistrer l'objectif</button>` });
  settleSegs(qs("#tgBody"));
}
function suggestTarget(exoId, kind){
  const def = EXO_MAP[exoId], cur = bestOf(exoId, kind);
  if(kind==="kg"){
    if(!cur) return 10;
    const v = nextWeight(def, nextWeight(def, cur)) || 0;
    return v>cur ? v : round1(cur + 2*(DEFAULT_INCREMENT[kgType(def)]||2)); // au-delà des charges possédées
  }
  if(kind==="sec") return Math.max(30, Math.ceil(cur*1.25/5)*5);
  return Math.max(def.repsMin||5, Math.ceil(cur*1.3) || def.repsMax || 10);
}
// enregistré ou supprimé : retour à la liste, à jour
function targetsDone(){ changed(); if(!sheetBack()) closeSheet(); }
Object.assign(ACT, {
  newTarget(){
    openPicker({ title:"Objectif sur quel exercice ?", child:!!qs("#tgList"), back:true, exclude:new Set(S.targets.filter(t=>!t.doneAt).map(t=>t.exoId)),
      onDone:ids=>{ const def = EXO_MAP[ids[0]]; if(!def) return; const kind = targetKindsFor(def)[0];
        targetDraft = { exoId:def.id, kind, value:suggestTarget(def.id, kind) }; openTargetSheet(); } });
  },
  tgKind(d, el){
    if(!targetDraft || targetDraft.kind===d.v) return;
    targetDraft.kind = d.v; targetDraft.value = suggestTarget(targetDraft.exoId, d.v); openTargetSheet();
  },
  tgStep(d){
    const t = targetDraft; if(!t) return;
    t.value = Math.max(t.kind==="kg" ? 0.5 : 1, round1(t.value + parseFloat(d.d)));
    const v = qs("#tgVal"); if(v){ v.textContent = fmtTarget(t.kind, t.value); v.classList.remove("bump"); void v.offsetWidth; v.classList.add("bump"); }
    const cur = bestOf(t.exoId, t.kind), b = qs("#tgSave"); if(b) b.disabled = t.value<=cur;
    const h = qs(".tg-hint"); if(h) h.textContent = t.value<=cur ? "Déjà atteint : vise un peu plus haut." : "";
    if(t.id){ const real = S.targets.find(x=>x.id===t.id); if(real && t.value>cur){ real.value = t.value; delete real.doneAt; changed(); } }
    sfx("seg");
  },
  saveTarget(){
    const t = targetDraft; if(!t || t.value<=bestOf(t.exoId, t.kind)) return;
    S.targets.push({ id:uid(), exoId:t.exoId, kind:t.kind, value:t.value, start:bestOf(t.exoId, t.kind), createdAt:todayISO() });
    targetDraft = null; targetsDone(); toast("Objectif enregistré", "target");
  },
  openTarget(d){
    const t = S.targets.find(x=>x.id===d.id); if(!t) return;
    targetDraft = Object.assign({}, t); openTargetSheet();
  },
  delTarget(d){ S.targets = S.targets.filter(x=>x.id!==d.id); targetDraft = null; targetsDone(); },
  openTargets(){
    openSheet(`<div class="sheet-hd"><span class="t">Objectifs et défis</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
      <div class="sheet-body" id="tgList">${goalsPaneHTML()}</div>`, { child:true, restore:()=>ACT.openTargets(), refresh:el=>{ qs("#tgList", el).innerHTML = goalsPaneHTML(); } });
    sheetBackHead();
  },
});
VIEWS.progress = renderProgress;


// glisser depuis le bord gauche : un sous-écran revient à Progrès, Statistiques à Toutes les séances (NAV_BACKS)
const progHere = id=>currentTab===id && !qs("#overlay").classList.contains("open");
NAV_BACKS.push({
  host(){ return progHere("progress") && PROG_SUB[progressTab] ? qs("#v-progress") : null; },
  go(){ this.from = progressTab; progSet("overview"); if(this.from!=="stats") return qs("#v-progress"); viewQuiet("history"); return qs("#v-history"); },
  back(){ if(this.from==="stats") viewQuiet("progress"); progSet(this.from); return qs("#v-progress"); },
});
NAV_BACKS.push({
  host(){ return progHere("history") ? qs("#v-history") : null; },
  go(){ viewQuiet("progress"); return qs("#v-progress"); },
  back(){ viewQuiet("history"); return qs("#v-history"); },
});
