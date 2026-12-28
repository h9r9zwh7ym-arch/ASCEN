// ================= LA FIN DE SÉANCE =================
// L'anneau de la séance rejoint la semaine : un titre, une ligne de résumé, les trois anneaux qui avancent, ce qui
// est mieux que la dernière fois, puis ce qui vient d'être gagné (objectif, défi, trophée) et l'ascension selon son
// niveau. Une seule action, « Terminé ». La note et « Ajouter à Mes séances » sont dans le détail de la séance.

// Par exercice, ce qui dépasse la séance d'avant. À calculer avant d'ajouter la séance à l'historique.
// Charge montée : l'écart de charge ; sinon le total des répétitions (ou secondes) en plus, série par série.
function sessionGains(draft){
  const force = (def, s)=>kgType(def) && s.weight ? estimated1RM(s.weight, s.reps||0) : (s.reps||0);
  return draft.exos.map(ex=>{
    const def = EXO_MAP[ex.exoId]; if(!def || isStretch(def)) return null;
    let load = 0, reps = 0, less = false;
    if(S.settings.beat!==false && !ex.deload) ex.sets.forEach((st, si)=>{
      const ref = st.done && beatRef(ex.exoId, si); if(!ref) return;
      const d = loadableTypeOf(def) ? (st.weight||0)-(ref.weight||0) : 0;
      if(d>=.01) load = Math.max(load, d); else if(d<=-.01) less = true; else reps += (st.reps||0)-ref.reps;
    });
    const rec = ex.sets.filter(s=>s.done && s.pr).sort((a, b)=>force(def, b)-force(def, a))[0] || null;
    const t = load ? (loadableTypeOf(def)==="bands" ? "Plus fort" : `+${fmtDec(load)}\u00a0kg`) : reps>0 && !less ? `+${reps}${isTimed(def) ? "\u00a0s" : "\u00a0rép."}` : "";
    return t || rec ? { def, t, rec } : null;
  }).filter(Boolean).sort((a, b)=>(b.rec ? 1 : 0)-(a.rec ? 1 : 0));
}
const celRow = (ic, t, s, v)=>`<div class="cel-row">${ic}<span><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span>${v ? `<em>${v}</em>` : ""}</div>`;
function celGainsHTML(gains){
  if(!gains.length) return "";
  const title = gains.some(g=>g.t) ? "Mieux que la dernière fois" : gains.length>1 ? "Records" : "Record";
  return `<section class="cel-gains"><h2>${title}</h2>${gains.map(g=>celRow(exoPicto(g.def), esc(g.def.n), g.rec ? `<strong>Record</strong> ${sxDose(g.def, g.rec)}` : "", g.t)).join("")}</section>`;
}
// objectifs, défis et trophées gagnés par cette séance
function celWonHTML(hits, won, ups){
  const L = hits.map(t=>`<div class="cel-target">${celRow(ii("target"), "Objectif atteint", `${esc(EXO_MAP[t.exoId].n)}, ${fmtTarget(t.kind, t.value)}`)}</div>`)
    .concat(won.map(c=>`<div class="cel-target cel-chal">${celRow(ii("star"), "Défi réussi", esc(CHAL_MAP[c.id].n))}</div>`))
    .concat(ups.map(u=>`<div class="cel-medal">${celRow(medalHTML(u.m, u.tier), esc(u.m.n), `Trophée, ${esc(tierLabel(u.m, u.tier).toLowerCase())}`)}</div>`));
  return L.length ? `<section class="cel-won"><h2>${L.length>1 ? "Gagnés aujourd'hui" : "Gagné aujourd'hui"}</h2>${L.join("")}</section>` : "";
}
let celRing = null;
// l'écran de fin garde le noir de la séance (réglage « Séance en sombre »)
function celDark(on){ if(document.body.classList.contains("cel-on")===on) return; document.body.classList.toggle("cel-on", on); applyTheme(true); }
// o : { gains, before (la semaine avant), from (l'anneau de la séance : { scene, rect }), ups, hits, won }
function showCelebration(session, o){
  const lvl = ascLevel(), asc = lvl==="complete" ? ascent().log[session.id] : null, summit = asc && asc.summit;
  const ups = o.ups||[], hits = o.hits||[], won = o.won||[], a = o.before, b = weekStats(), closed = a.n<b.goal && b.n>=b.goal, vol = Math.round(sessionVolume(session));
  if(typeof T3D!=="undefined") T3D.holdUntil = performance.now()+3500;   // vignettes 3D après les animations
  openModal(`<div class="cel">
    <h1 class="cel-title">${closed ? "Semaine bouclée" : "Séance terminée"}</h1>
    <p class="cel-sub">${esc(sessionTitle(session))}, ${fmtDuration(session.durationSec||0)}, ${vol ? `${fmtNum(vol)}\u00a0kg soulevés` : nb(sessionReps(session), "répétition")}</p>
    <div class="cel-ann"><svg id="celRing" class="ring" aria-hidden="true"></svg><div class="cel-c"><b><span id="celN">${a.n}</span><em>/${b.goal}</em></b><span>${b.goal>1 ? "séances" : "séance"}</span></div></div>
    <div class="hm-m">${weekFigsHTML(b)}</div>
    <div class="cel-more">${celGainsHTML(o.gains||[])}${celWonHTML(hits, won, ups)}${lvl==="complete" ? ascCelHTML(session.id) : lvl==="discrete" ? ascLineHTML(session.id) : ""}</div>
  </div>
  <div class="cel-ft"><button class="btn big" ${summit ? `data-a="ascCelSummit" data-id="${esc(session.id)}"` : 'data-a="closesheet"'}>${summit ? "Voir le sommet" : "Terminé"}</button></div>`, "cel-page");
  const figs = qsa(".cel-page .hm-f b").map(e=>e.firstChild), svg = qs("#celRing"), R = celRing = new Ring(svg), from = o.from, live = ()=>celRing===R && svg.isConnected;
  [[figs[0], a.n], [figs[1], a.sets], [figs[2], a.mus]].forEach(([t, v])=>{ t.data = v; });
  R.set(from ? from.scene : ringWeek(a)); if(from) ringFly(svg, from.rect);
  // d'abord le jour rejoint la semaine, puis les séries et les muscles suivent
  setTimeout(()=>{ if(live()) R.to(ringWeek({ ...a, goal:b.goal, planned:b.planned, n:b.n }), { d:900 }).then(end=>{
    if(!live()) return; if(end && b.n<=b.goal) R.hit(["s"+(b.n-1)+"f"]);   // le jour prend sa place dans la semaine
    celCount(qs("#celN").firstChild, a.n, b.n, 200); celCount(figs[0], a.n, b.n, 200); celCount(figs[1], a.sets, b.sets, 1000); celCount(figs[2], a.mus, b.mus, 1000);
    return R.to(ringWeek(b), { d:1100, r:k=>k[0]==="m" ? 120 : 0 }); }).then(end=>{ if(!live() || !end) return; if(closed){ R.hit(Object.keys(R.cur).filter(k=>/^s\d+f$/.test(k))); R.burst(); } else R.hit(R.grown); }); }, from && !reducedMotion() ? 200 : 0);
  if(typeof ascCelAnimate==="function") requestAnimationFrame(ascCelAnimate);
  setTimeout(()=>sfx("complete"), 200);
  if(ups.length || hits.length || (asc && (asc.camps.length || summit || asc.started))) setTimeout(()=>sfx("medal"), 1900);
}
// un chiffre qui avance avec l'anneau
function celCount(node, a, b, ms){
  if(!node) return; if(reducedMotion() || a===b){ node.data = b; return; }
  const t0 = performance.now(), step = t=>{ const u = ringClamp((t-t0)/ms, 0, 1); node.data = Math.round(a+(b-a)*ringSoft(u)); if(u<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
// « Terminé » : l'accueil, dessous, montre déjà la semaine à jour ; son anneau part de la place de celui-ci
function celClose(){
  const cel = qs("#celRing"), home = qs("#homeRing"), r = cel && cel.getBoundingClientRect();
  if(celRing){ celRing.stop(); celRing = null; }
  const page = qs(".cel-page"); if(page) page.classList.add("bye");
  closeSheet();
  if(home && r && r.width){ homeRingNow(); ringFly(home, r, 800); }
}
{ const base = ACT.closesheet;
  ACT.closesheet = function(d, el){ if(el && el.closest && el.closest(".cel-ft")) return celClose(); return base.apply(this, arguments); }; }
