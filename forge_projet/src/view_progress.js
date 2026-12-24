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
// derniers records : un seul par exercice (le plus récent, sa dernière série record), sans les exercices supprimés
function recentPRs(n){
  const out = [], seen = new Set();
  for(let i=S.sessions.length-1;i>=0 && out.length<n;i--){
    const s = S.sessions[i];
    s.exos.forEach(ex=>{
      const def = EXO_MAP[ex.exoId]; if(!def || seen.has(ex.exoId) || out.length>=n) return;
      const prs = ex.sets.filter(st=>st.done && st.pr); if(!prs.length) return;
      seen.add(ex.exoId); out.push({ s, def, st:prs[prs.length-1] });
    });
  }
  return out;
}

function renderProgress(){
  // refonte 5.0 : en haut, Résumé | Historique. Le Résumé montre l'essentiel (ta force, tes muscles de la
  // semaine, tes derniers records, avant/maintenant) ; chaque détail s'ouvre comme un écran poussé
  // (bouton retour), à la façon des apps Apple : Ta force, Muscles, Exercices, Statistiques, Objectifs et défis
  const sub = PROG_SUB[progressTab];
  if(sub){
    const pane = { force:forcePaneHTML, exos:exosPaneHTML, stats:statsPaneHTML, medals:goalsPaneHTML }[progressTab] || musclesPaneHTML;
    return `<div class="navbar"><div class="nb-left"><button class="back-link" data-a="progressTab" data-v="overview">${icon("chevL")}Résumé</button></div><div class="nb-title">${sub}</div></div><div class="content">
      <h1 class="lt">${sub}</h1><div class="seg-pane">${pane()}</div></div>`;
  }
  return `<div class="navbar"><div class="nb-title">Progrès</div></div><div class="content">
    <h1 class="lt">Progrès</h1>${progViewSeg("progress")}<div class="seg-pane">${overviewPaneHTML()}</div></div>`;
}

// sous-écrans de Progrès, ouverts depuis le Résumé
const PROG_SUB = { force:"Ta force", muscles:"Muscles", exos:"Exercices", stats:"Statistiques", medals:"Objectifs et défis" };
function progViewSeg(cur){ return segHTML("pview", [["progress","Résumé"],["history","Historique"]], cur, "progView"); }
// les liens du bas du Résumé : ce qui n'a pas de carte au-dessus
function progLinksHTML(){
  const act = S.targets.filter(t=>!t.doneAt).length + activeChallenges().length;
  const items = [["exos","dumbbell","Tous les exercices",""],["stats","chart","Statistiques",""],["medals","target","Objectifs et défis", act ? `${act} en cours` : ""]];
  if(ascLevel()!=="off"){ const a = ascent(), D = ASC_DATA[a.key]; items.push(["", "mountain", "Mon ascension", `${esc(D.n)}, ${ascM(a.wait ? D.top : a.alt)}`]); }
  return `<div class="group prog-more stagger" style="--i:6">${items.map(([v,g,t,val])=>`<button class="row tap" style="width:100%" ${v ? `data-a="progressTab" data-v="${v}"` : 'data-a="openAscent"'}>${sfIcon(g,"gray")}<div class="grow"><div class="t">${t}</div>${val ? `<span class="val">${val}</span>` : ""}</div><span class="chev">${icon("chev")}</span></button>`).join("")}</div>`;
}
// ---------- projection d'un exercice (réglage Motivation, 4.0) ; l'indice de force est dans strength.js ----------
function exoMetric(def, ex, kgOnly){
  let m = 0;
  for(const st of ex.sets){ if(!st.done || !(st.reps>0)) continue;
    const v = kgType(def) ? (st.weight ? (kgOnly ? st.weight : estimated1RM(st.weight, st.reps)) : 0) : st.reps;
    if(v>m) m = v; }
  return m;
}
function exoHistory(kgOnly){
  return memo("exoHist"+(kgOnly?1:0), ()=>{ const h = {};
    for(const s of S.sessions) for(const ex of s.exos){ const def = EXO_MAP[ex.exoId]; if(!def || isStretch(def)) continue;
      const v = exoMetric(def, ex, kgOnly); if(v>0) (h[ex.exoId] = h[ex.exoId] || []).push({ date:s.date, v }); }
    return h; });
}
// pente des moindres carrés (unité de y par unité de x)
function slopeOf(pts){
  const n = pts.length; if(n<2) return 0;
  const mx = pts.reduce((a,p)=>a+p[0],0)/n, my = pts.reduce((a,p)=>a+p[1],0)/n;
  const den = pts.reduce((a,p)=>a+(p[0]-mx)**2,0); return den ? pts.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0)/den : 0;
}
// l'exercice le plus pratiqué ces 8 semaines (au moins 4 fois) et où il mène en 8 semaines au même rythme
function exoProjection(){
  return memo("exoProj"+todayISO(), ()=>{
    const since = addDaysISO(todayISO(), -56), hist = exoHistory(true);
    let best = null;
    Object.keys(hist).forEach(id=>{ const win = hist[id].filter(x=>x.date>since); if(win.length>=4 && (!best || win.length>best.win.length)) best = { id, win }; });
    if(!best) return null;
    const def = EXO_MAP[best.id], t0 = best.win[0].date, pts = best.win.map(x=>[daysBetween(t0, x.date), x.v]);
    const slope = slopeOf(pts), cur = Math.max(...best.win.slice(-2).map(x=>x.v));
    if(slope<=0) return { def, cur, flat:true };
    let proj = Math.min(cur*1.25, cur + slope*56);
    const lt = loadableTypeOf(def), owned = lt && (S.equipment.weights[lt]||[]).filter(w=>w>cur && w<=proj+0.01).sort((a,b)=>a-b);
    proj = kgType(def) ? (owned && owned.length ? owned[owned.length-1] : Math.round(proj*2)/2) : Math.round(proj);
    if(proj<=cur) return { def, cur, flat:true };
    return { def, cur, proj, date:addDaysISO(todayISO(), 56) };
  });
}

function overviewPaneHTML(){
  if(!S.sessions.length){
    return emptyHTML("chart", "Tes progrès commencent ici", "Force, muscles travaillés, records : tout s'affiche après ta première séance.", EMPTY_GO);
  }
  return `${forceSumHTML()}${muscleSumHTML()}${recordsSumHTML()}${thenNowListHTML()}${progLinksHTML()}`;
}
// « Ta force » : le chiffre et sa courbe depuis tes débuts ; le détail (statut, régions, projections) est un toucher plus loin
function forceSumHTML(){
  if(S.settings.trend===false) return "";
  const first = firstSessionDate(), weeks = Math.max(2, Math.min(26, Math.floor(daysBetween(weekKey(first), todayISO())/7)+1));
  const pts = strengthSeries(weeks);
  if(pts.length<2) return strengthCardHTML(); // en calibrage : les trois pastilles, sur place
  const last = pts[pts.length-1], d0 = parseISO(first), y0 = d0.getFullYear()!==parseISO(todayISO()).getFullYear() ? " "+d0.getFullYear() : "";
  const p = Math.round(last.v-100);
  return `<button class="fs-card stagger" style="--i:1" data-vt="force" data-a="progressTab" data-v="force" aria-label="Ta force : ${pctTxt(last.v)} depuis tes débuts. Voir le détail">
    <span class="fs-h"><span>Ta force</span><span class="chev">${icon("chev")}</span></span>
    <span class="fs-v" data-vt="force-n" data-count="${Math.abs(p)}" data-pre="${p>0?"+":p<0?"−":""}" data-unit="%" data-thin="1">${uHTML(pctTxt(last.v))}</span>
    <span class="fs-s">depuis tes débuts, en ${MOIS_LONG[d0.getMonth()]}${y0}</span>
    ${forceSparkSVG(pts.map(x=>x.v))}
    <span class="fs-ax"><span>${esc(fmtDate(pts[0].wk))}</span><span>Aujourd'hui</span></span>
  </button>`;
}
// animation signature n° 2 : la courbe se trace et le chiffre défile, une fois par version des données,
// quand le Résumé est réellement à l'écran (pas pendant un rendu en coulisses)
let fsDrawn = -1;
function fsDraw(el){
  if(currentTab!=="progress" || progressTab!=="overview" || fsDrawn===DATA_VER) return;
  const c = qs(".fs-card", el); if(!c) return;
  fsDrawn = DATA_VER; c.classList.add("draw"); animateCounts(c);
}
// courbe pleine largeur, sans axes : la forme suffit (le détail a le vrai graphique)
function forceSparkSVG(vals){
  const W = 326, H = 100, top = 10, bot = 96, lo = Math.min(...vals), hi = Math.max(...vals), span = Math.max(1, hi-lo);
  const xy = vals.map((v,i)=>[4 + i*(W-12)/Math.max(1, vals.length-1), bot - (v-lo)/span*(bot-top)]);
  const line = xy.map((q,i)=>`${i?"L":"M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(""), e = xy[xy.length-1];
  return `<svg class="fs-chart" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <path class="fs-base" d="M4 ${bot}H${W}"/>
    <path class="fs-area" d="${line}V${bot}H4Z"/>
    <path class="fs-line" d="${line}" pathLength="1"/>
    <circle class="fs-dot" cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="5"/>
  </svg>`;
}
// « Muscles · 7 derniers jours » : les plus travaillés et, s'il y en a un, celui qui traîne ; le détail est l'écran Muscles
function muscleSumHTML(){
  const rows = weekVolume(), worked = rows.filter(r=>r.sets>0).sort((a,b)=>b.sets-a.sets);
  // le muscle en retard qu'on montre : sous le seuil cette semaine mais travaillé ces 4 dernières semaines
  // (pas un muscle que tu ne travailles jamais : ce serait un reproche à chaque visite)
  const month = muscleVolume(28), lag = stimLagging().filter(r=>(month.find(m=>m.id===r.id)||{}).sets>0).sort((a,b)=>a.sets-b.sets)[0];
  const show = worked.filter(r=>r.sets>=STIM.min).slice(0, lag ? 3 : 4);
  if(lag) show.push(lag);
  if(show.length<4) worked.forEach(r=>{ if(show.length<4 && !show.includes(r)) show.push(r); });
  const bars = show.map(r=>`<span class="ms-row${r.sets<STIM.min ? " low" : ""}"><span class="ms-top"><span class="ms-n">${esc(r.n)}</span><span class="ms-v">${fmtDec(r.sets)} série${r.sets>=2?"s":""}</span></span><span class="ms-bar"><i style="width:${Math.min(100, r.sets/STIM.high*100).toFixed(1)}%"></i></span></span>`).join("");
  return `<section class="ms-sec stagger" style="--i:2"><h2 class="sh">Muscles · 7 derniers jours</h2>
    <button class="ms-card" data-a="progressTab" data-v="muscles" aria-label="Muscles des 7 derniers jours : voir le détail">${bars || `<span class="ms-empty">Aucune série ces 7 derniers jours.</span>`}</button></section>`;
}
// « Derniers records » : les 3 plus récents (la liste complète est dans chaque exercice)
function recordsSumHTML(){
  const prs = recentPRs(3); if(!prs.length) return "";
  return `<h2 class="sh">Derniers records</h2><div class="group rec-group stagger" style="--i:3">${prs.map(p=>`<button class="row tap" style="width:100%" data-a="openExoChart" data-id="${p.def.id}">
      ${exoIcon(p.def)}
      <div class="grow"><div class="t">${esc(p.def.n)}</div><div class="s">${esc(setTxt(p.def, p.st))} · ${esc(fmtRelative(p.s.date))}</div></div>
      <span class="chev">${icon("chev")}</span></button>`).join("")}</div>`;
}
// Ta force (écran poussé) : la carte complète, statut, régions, alertes et projections
function forcePaneHTML(){
  if(S.settings.trend===false) return emptyHTML("trendUp", "Suivi de force désactivé", "Ta courbe depuis tes débuts, ton statut et les alertes de pause.", `<button class="btn sm es-cta" data-a="trendOn">Activer</button>`);
  return S.sessions.length ? strengthCardHTML() : emptyHTML("trendUp", "Pas encore de courbe", "Ta courbe de force démarre après ta première séance.", EMPTY_GO);
}
// Statistiques (écran poussé) : séances, durée, séries et tonnage dans le temps, puis tes habitudes
function statsPaneHTML(){
  if(!S.sessions.length) return emptyHTML("chart", "Pas encore de statistiques", "Séances, durée, séries et charges s'afficheront après ta première séance.", EMPTY_GO);
  return `<div class="chart-card hist-chart stagger" style="--i:0">
      ${segHTML("histMetric", HIST_METRICS, histMetric, "histMetric")}
      ${segHTML("histRange", HIST_RANGES, histRange, "histRange").replace('class="seg"','class="seg sm"')}
      <div id="histChart">${histChartHTML()}</div>
    </div>${habitsHTML()}`;
}
// tes habitudes : ce qui te caractérise, en plus des courbes
function habitsHTML(){
  const fav = favoriteExercise(), wd = favoriteWeekday(), moment = favoriteMoment(), bw = bestWeek();
  const rows = [
    [["star","yellow"],"Exercice le plus fait", fav?`${fav.n}×`:"–", fav?esc(fav.def.n):""],
    [["calendar","red"],"Jour préféré", wd?JOURS[(wd.i+1)%7]:"–", moment?`plutôt ${moment}`:""],
    [["trophy","yellow"],"Meilleure semaine", bw?`${bw.n} séance${bw.n>1?"s":""}`:"–", bw?`semaine du ${fmtDate(bw.wk)}`:""],
    [["chart","blue"],"Rythme moyen", `${fmtDec(weeklyAverage(8))} / sem.`, "sur les 8 dernières semaines"],
    [["dumbbell","orange"],"Exercices pratiqués", distinctExosCount(), `${nb(sessionsInYear(), "séance")} cette année`],
  ];
  return `<h2 class="sh">Tes habitudes</h2>
    <div class="group habits">${rows.map((r,i)=>`<div class="row stat-row stagger" style="--i:${i+7}">
      ${sfIcon(r[0][0], r[0][1])}
      <div class="grow"><div class="t">${r[1]}</div>${r[3]?`<div class="s">${r[3]}</div>`:""}</div>
      <div class="val strong">${r[2]}</div>
    </div>`).join("")}</div>`;
}
// Muscles : la carte de la semaine et le stimulus de chaque muscle (séries pondérées, repères sourcés)
function musclesPaneHTML(){
  if(!S.sessions.length) return emptyHTML("person", "Pas encore de muscles travaillés", "Après ta première séance, tu verras ici les muscles travaillés et leur volume.", EMPTY_GO);
  return weekMuscleMapHTML();
}
// Objectifs et défis : objectifs chiffrés et défis en cours
// (les trophées sont dans Profil : pas de doublon ici)
function goalsPaneHTML(){ return `${targetsHTML()}${challengesHTML()}`; }

function exoSeries(id){
  const def = EXO_MAP[id], loaded = !!kgType(def), pts = [];
  S.sessions.forEach(s=>{
    const ex = s.exos.find(x=>x.exoId===id);
    if(!ex) return;
    const done = ex.sets.filter(st=>st.done);
    if(!done.length) return;
    pts.push({
      s, done,
      best: loaded ? round1(Math.max(...done.map(st=>estimated1RM(st.weight||0, st.reps||0)))) : Math.max(...done.map(st=>st.reps||0)),
      maxW: Math.max(...done.map(st=>st.weight||0)),
      vol: done.reduce((t,st)=>t+(st.reps||0)*(st.weight||0),0),
      reps: done.reduce((t,st)=>t+(st.reps||0),0),
    });
  });
  return { def, loaded, pts };
}

function exosPaneHTML(){
  const ids = trainedExoIds();
  if(!ids.length) return emptyHTML("dumbbell", "Aucun exercice suivi", "Termine une séance pour suivre ta progression exercice par exercice.", EMPTY_GO);
  return `<h2 class="sh">Tous mes exercices</h2>
    <div class="group">${ids.map((id,i)=>{
    const { def, loaded, pts } = exoSeries(id);
    if(!def) return "";
    const pr = exoPRs(id);
    return `<button class="row tap stagger" style="--i:${Math.min(i,12)}" data-a="openExoChart" data-id="${id}">
      ${exoIcon(def)}
      <div class="grow"><div class="t">${esc(def.n)}</div><div class="s">${pts.length} séance${pts.length>1?"s":""} · ${loaded&&pr.maxWeight?"record "+fmtDec(pr.maxWeight)+" kg":"record "+Math.max(...pts.map(p=>p.best))+(isTimed(def)?" s":" rép.")}</div></div>
      ${sparkline(pts.slice(-10).map(p=>p.best))}
      <span class="chev">${icon("chev")}</span>
    </button>`;
  }).join("")}</div>`;
}

// records d'un exercice, sobrement : la meilleure série, la plus lourde, la meilleure à chaque charge (les
// 4 plus lourdes), et la prochaine cible (ce que la prochaine séance proposera)
function exoRecordsHTML(def, loaded, pts){
  const all = []; pts.forEach(p=>p.done.forEach(st=>all.push({ st, d:p.s.date })));
  if(!all.length) return "";
  const row = (t, sub, val, cls)=>`<div class="row rec-row${cls ? " "+cls : ""}"><div class="grow"><div class="t">${t}</div>${sub ? `<div class="s">${sub}</div>` : ""}</div><span class="val">${val}</span></div>`;
  const u = isTimed(def) ? " s" : " rép.", rows = [];
  if(loaded){
    const e1 = x=>estimated1RM(x.st.weight||0, x.st.reps||0);
    const best = all.reduce((a,b)=>e1(b)>e1(a) ? b : a), heavy = all.reduce((a,b)=>(b.st.weight||0)>(a.st.weight||0) || ((b.st.weight||0)===(a.st.weight||0) && (b.st.reps||0)>(a.st.reps||0)) ? b : a);
    rows.push(row("Meilleure série", `${fmtDate(best.d)} · 1RM estimé ${fmtDec(round1(e1(best)))} kg`, `${best.st.reps} × ${fmtLoad(def, best.st.weight)}`));
    if(heavy!==best) rows.push(row("La plus lourde", fmtDate(heavy.d), `${heavy.st.reps} × ${fmtLoad(def, heavy.st.weight)}`));
    const byW = {}; all.forEach(x=>{ const w = x.st.weight||0; if(!w) return; if(!byW[w] || (x.st.reps||0)>(byW[w].st.reps||0)) byW[w] = x; });
    const ws = Object.keys(byW).map(Number).sort((a,b)=>b-a).slice(0, 4);
    if(ws.length>1) rows.push(`<div class="rec-tiers">${ws.map(w=>`<span><b>${byW[w].st.reps}${u}</b>${fmtLoad(def, w)}</span>`).join("")}</div>`);
  } else {
    const best = all.reduce((a,b)=>(b.st.reps||0)>(a.st.reps||0) ? b : a);
    rows.push(row("Meilleure série", fmtDate(best.d), `${best.st.reps}${u}`));
  }
  try{
    const sg = suggestForExo(def, def.sets), r = sg.reps && sg.reps[0];
    if(r) rows.push(row("Prochaine cible", "ce que te proposera la prochaine séance", `${r}${loaded ? " × "+fmtLoad(def, sg.weight) : u}`, "next"));
  }catch(e){}
  return `<h2 class="sh">Records</h2><div class="group exo-rec">${rows.join("")}</div>`;
}
function exoChartSheet(id){
  const { def, loaded, pts } = exoSeries(id);
  const pr = exoPRs(id);
  const lbl = p => fmtDate(p.s.date);
  const main = lineChart(pts.map(p=>({ label:lbl(p), v:p.best, tip:`${fmtDate(p.s.date,"long")} : ${loaded?fmtDec(p.best)+" kg (1RM estimé)":p.best+" rép."}` })),
    { fmt: v=> loaded ? fmtDec(v)+" kg" : v+" rép.", aria: loaded?"1RM estimé par séance":"Meilleure série par séance" });
  const last12 = pts.slice(-12);
  const cols = columnChart(last12.map(p=>({ label:lbl(p), v: loaded?Math.round(p.vol):p.reps, tip:`${fmtDate(p.s.date,"long")} : ${loaded?fmtKg(p.vol):p.reps+" rép."}` })), { fmt: v=> loaded?fmtKg(v):v+" rép." });
  const hist = pts.slice(-8).reverse().map(p=>`<div class="row" style="align-items:flex-start">
      <div class="grow"><div class="t" style="font-size:calc(15rem/17)">${esc(fmtDate(p.s.date,"long"))}</div>
      <div class="set-chips">${p.done.map(st=>`<span class="chip ${st.pr?"pr":""}">${st.pr?ii("bolt"):""}${st.reps}${loadSuffix(def, st.weight)}</span>`).join("")}</div></div>
    </div>`).join("");
  openSheet(`<div class="sheet-hd"><span class="t">${esc(def.n)}</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
    <div class="sheet-body">
    <div class="stat-strip">
      <div class="stat-box"><div class="num">${pts.length}</div><div class="lbl">séances</div></div>
      ${loaded?`<div class="stat-box"><div class="num">${pr.maxWeight ? fmtDec(pr.maxWeight) : "–"}</div><div class="lbl">record (kg)</div></div>
      <div class="stat-box"><div class="num">${pr.best1rm?fmtDec(pr.best1rm):"–"}</div><div class="lbl">1RM estimé</div></div>`
      :`<div class="stat-box"><div class="num">${Math.max(...pts.map(p=>p.best))}${isTimed(def)?" s":""}</div><div class="lbl">meilleure série</div></div>
      <div class="stat-box"><div class="num">${isTimed(def) ? fmtDuration(pts.reduce((t,p)=>t+p.reps,0)) : fmtNum(pts.reduce((t,p)=>t+p.reps,0))}</div><div class="lbl">${isTimed(def)?"tenus au total":"reps au total"}</div></div>`}
    </div>
    ${exoRecordsHTML(def, loaded, pts)}
    <div class="chart-card">
      <div class="cc-h"><div class="cc-t">${loaded?"1RM estimé":"Meilleure série"}</div><div class="cc-s">${loaded?"meilleure série de chaque séance":(isTimed(def) ? "secondes tenues sur ta meilleure série" : "répétitions de ta meilleure série")}</div></div>
      ${main}
    </div>
    <div class="chart-card">
      <div class="cc-h"><div class="cc-t">${loaded?"Tonnage par séance":"Répétitions par séance"}</div><div class="cc-s">${last12.length} dernières séances</div></div>
      ${cols}
      ${dataTable(["Date", loaded?"1RM estimé":"Meilleure série", loaded?"Tonnage":"Reps totales"], pts.map(p=>[fmtDate(p.s.date), loaded?fmtDec(p.best)+" kg":p.best, loaded?fmtKg(p.vol):p.reps]))}
    </div>
    <h2 class="sh">Dernières séances</h2>
    <div class="group">${hist}</div>
    <div class="btnrow"><button class="btn secondary" data-a="showExoInfo" data-id="${id}">Voir la technique</button></div>
    </div>`);
}

function medalsPaneHTML(){
  const c = tierCounts();
  const next = MEDALS.filter(m=>!m.secret).map(m=>({ m, p:medalProgress(m) })).filter(x=>x.p.next!=null).sort((a,b)=>b.p.pct-a.p.pct).slice(0,3);
  return `${trophy3dCardHTML()}<div class="medal-summary stagger" style="--i:0">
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
let progScroll = 0;    // position du Résumé, retrouvée au retour d'un sous-écran (comme iOS)
// change d'écran sans animation ; rend vrai à la première visite pour ces données (les graphiques se
// dessinent alors, pas à chaque aller-retour Résumé ↔ Muscles)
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
  // Résumé → sous-écran : il entre par la droite ; retour : il repart à droite (navGo, ui_shell.js)
  progressTab(d){
    if(progressTab===d.v) return;
    const el = qs("#v-progress"), from = progressTab;
    const dir = d.instant || currentTab!=="progress" ? null : PROG_SUB[d.v] ? "push" : PROG_SUB[from] ? "pop" : null;
    // (le rendu peut être différé d'une image par une transition partagée : l'entrée se joue dans le rendu)
    navGo(el, ()=>{
      const first = progSet(d.v), pane = el.querySelector(".seg-pane");
      if(pane && first){ pane.classList.add("pane-in"); setTimeout(()=>pane.classList.remove("pane-in"), 2400); }
    }, dir, d.v==="force" || from==="force");
  },
  // depuis l'accueil (alerte de force) : l'onglet Progrès, directement sur l'écran voulu
  progressGo(d){ if(sheetShown()) closeSheet(); if(currentTab!=="progress") switchTab("progress"); ACT.progressTab({ v:d.v, instant:true }); },
  openExoChart(d){ exoChartSheet(d.id); },
  allMedals(){
    openSheet(`<div class="sheet-hd"><span class="t">Tous les trophées</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
      <div class="sheet-body all-medals">${allMedalsHTML()}</div>`, { tall:true, child:true, restore:()=>ACT.allMedals() });
    sheetBackHead(); // ouverte depuis Profil › Trophées : « Retour » y ramène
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
  return `<div class="sheet-hd te-hd"><button class="te-cancel" data-a="${t.id?"closesheet":"newTarget"}">${t.id?"Fermer":"Retour"}</button><span class="t">${t.id?"Objectif":"Nouvel objectif"}</span><span class="te-spacer"></span></div>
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
  openSheet(targetSheetHTML(), { footer: t.id ? null : `<button class="btn" id="tgSave" data-a="saveTarget" ${t.value>bestOf(t.exoId,t.kind)?"":"disabled"}>Enregistrer l'objectif</button>` });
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
Object.assign(ACT, {
  newTarget(){
    openPicker({ title:"Objectif sur quel exercice ?", exclude:new Set(S.targets.filter(t=>!t.doneAt).map(t=>t.exoId)),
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
    targetDraft = null; closeSheet(); changed(); toast("Objectif enregistré", "target");
  },
  openTarget(d){
    const t = S.targets.find(x=>x.id===d.id); if(!t) return;
    targetDraft = Object.assign({}, t); openTargetSheet();
  },
  delTarget(d){ S.targets = S.targets.filter(x=>x.id!==d.id); targetDraft = null; closeSheet(); changed(); },
});
VIEWS.progress = renderProgress;


// glisser depuis le bord gauche sur un sous-écran : retour au Résumé (ui_shell.js, NAV_BACKS)
NAV_BACKS.push({
  host(){ return currentTab==="progress" && PROG_SUB[progressTab] && !qs("#overlay").classList.contains("open") ? qs("#v-progress") : null; },
  go(){ this.from = progressTab; progSet("overview"); return qs("#v-progress"); },
  back(){ progSet(this.from); return qs("#v-progress"); },
});
