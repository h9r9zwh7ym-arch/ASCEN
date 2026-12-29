// ================= LA SÉANCE =================
// Un écran par moment (échauffement, série, chrono, repos, exercice fini, séance finie), toujours les mêmes places :
// l'exercice en haut, l'anneau avec le chiffre au milieu, une ligne, les réglages, un bouton.
// L'anneau est le segment du jour de la semaine, ouvert en cercle : dehors les séries de la séance, dedans celles de
// l'exercice (ou les exercices du tour, en circuit), au centre le temps quand il compte (repos, chrono).

function renderTodayLive(draft){
  const top = `<div class="sx-top"><button class="sx-end nb-done" data-a="finishSession">Terminer</button>
    <span class="sx-time" id="liveClock" role="timer" aria-label="Durée de la séance">${fmtClock(liveElapsed(draft))}</span>
    <button class="sx-menu fc-menu" data-a="focusMenu" aria-label="Options : technique, remplacer, séries, exercices de la séance">${SX_DOTS}</button></div>`;
  if(!draft.exos.length){
    return `<div class="content live sx none">${top}${emptyHTML("toolbox", "Plus d'exercice", "Tous les exercices ont été retirés. Ajoute-en un pour continuer.")}
    <div class="btnrow">${hxBtn("btn", 'data-a="addExoOpen"', `${icon("plus")} Ajouter un exercice`)}</div></div>`;
  }
  return `<div class="content live sx">${top}<div id="focusRegion">${renderFocusRegionInner(draft)}</div></div>`;
}
// « Commencer » : l'anneau de l'accueil glisse jusqu'à sa place dans la séance (liveRingDraw)
function liveStart(draft){
  const svg = qs("#homeRing"), r = svg && homeRing && homeRing.svg===svg ? svg.getBoundingClientRect() : null;
  liveFrom = r && r.width ? { scene:homeRing.cur, rect:r } : null; liveRing = liveGain = null; liveLast = -1;
  const veil = launchVeil();
  S.draft = draft; draft.startedAt = new Date().toISOString(); warmStart(draft);
  liveFocusIdx = 0; completeShown = false; save(); sfx("go"); haptic(12);
  scrollTodayTop(); renderViewAnimated("today"); if(veil) veil();
}
// Le lancement, d'un seul mouvement : l'accueil s'efface, l'anneau du jour s'ouvre en grand en rejoignant sa place, le
// bouton « Commencer » descend devenir celui de la série, puis l'exercice et le chiffre se posent.
// L'accueil est figé dans une copie, avec ses couleurs (la séance peut passer au sombre d'un coup, dessous).
const VEIL_INK = ["bg","bg2","bg3","label","label2","label3","sep","fill","fill2","tint","tint-ink","tint-bg","on-tint","c1","c2","c3","p1","p2","p3"];
function launchVeil(){
  const v = qs("#v-today"); if(!liveFrom || reducedMotion() || !v.animate) return null;
  const g = v.cloneNode(true), cs = getComputedStyle(document.documentElement), b0 = qs(".hero-go", v), go = b0 && b0.getBoundingClientRect();
  VEIL_INK.forEach(k=>g.style.setProperty("--"+k, cs.getPropertyValue("--"+k)));
  g.removeAttribute("id"); g.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));
  g.classList.remove("enter"); g.classList.add("launch-ghost"); g.setAttribute("aria-hidden", "true"); g.inert = true;
  g.style.paddingBottom = getComputedStyle(v).paddingBottom;
  return ()=>{
    v.after(g); v.classList.add("launching"); clearTimeout(v._launch);
    v._launch = setTimeout(()=>{ v.classList.remove("launching"); g.remove(); }, 1300);
    g.animate([{ opacity:1 }, { opacity:0 }], { duration:260, easing:"cubic-bezier(.4,0,.6,1)", fill:"forwards" }).onfinish = ()=>g.remove();
    const b = qs(".sx-go .btn.big", v), r = b && go && go.width ? b.getBoundingClientRect() : null; if(!r || !r.width) return;
    b.animate([{ transform:`translate(${go.left+go.width/2-r.left-r.width/2}px,${go.top+go.height/2-r.top-r.height/2}px) scale(${go.width/r.width},${go.height/r.height})` }, { transform:"none" }], { duration:560, easing:"cubic-bezier(.32,.72,0,1)" });
  };
}
// les anneaux de la semaine deviennent celui de la séance : les deux du milieu se referment vers le centre, le segment
// du jour s'ouvre en cercle, puis les séries de l'exercice s'allument une à une
const ringOpen = day=>({ d:900,
  gone:(k, x)=>k[0]==="s" ? { w:4 } : { r:x.r-30, w:3, ...(k.endsWith("f") ? { b:x.a } : {}) },
  from:(k, y)=>k[0]==="v" ? { b:y.a, r:y.r-10 } : {},
  r:k=>k[0]==="v" && k!=="vt" && k!=="vf" ? 380+Math.min(parseInt(k.slice(1), 10), 8)*70 : k[0]==="h" ? 820 : k.slice(0, day.length)===day ? 60 : 0,
  dk:k=>k==="vt" || k==="vf" || k[0]==="m" ? 420 : k[0]==="v" ? 520 : k[0]==="h" ? 420 : k.slice(0, day.length)===day ? 840 : 360 });
// l'exercice de la dernière série validée (« Corriger »), ou -1
let liveLast = -1;
function lastDoneExo(){
  const ex = S.draft.exos, ok = i=>!!ex[i] && ex[i].sets.some(s=>s.done); if(ok(liveLast)) return liveLast;
  return ex.reduce((m, e, i)=>ok(i) && (m<0 || (e.first||0)>(ex[m].first||0)) ? i : m, -1);
}
function liveName(draft){ return draft.name || (draft.source==="custom" ? "Ma séance" : (SESSION_TYPE_MAP[draft.resolvedType||draft.type]||{}).n || "Séance"); }
function liveCounts(draft){
  const total = draft.exos.reduce((t,e)=>t+e.sets.length,0);
  const done = draft.exos.reduce((t,e)=>t+e.sets.filter(s=>s.done).length,0);
  return { total, done, left: total-done, exosLeft: draft.exos.filter(e=>e.sets.some(s=>!s.done)).length };
}
function fmtClock(sec){
  const h = Math.floor(sec/3600), m = Math.floor(sec/60)%60, x = sec%60;
  return (h ? h+":"+String(m).padStart(2,"0") : m) + ":" + String(x).padStart(2,"0");
}
function elapsedSec(draft){ return Math.max(0, Math.round((Date.now()-Date.parse(draft.startedAt))/1000)); }
// chrono affiché : figé à la dernière série validée quand tout est fait (la séance est finie, même si
// l'enregistrement attend)
function liveElapsed(draft){
  const last = +draft.lastSetAt || 0;
  return last && !liveCounts(draft).left ? Math.max(0, Math.round((last-Date.parse(draft.startedAt))/1000)) : elapsedSec(draft);
}
// après un repos : en mode circuit (réglage par défaut) on passe à l'exercice suivant qui
// reste à faire ; en mode classique on reste sur l'exercice tant qu'il a des séries.
function circuitMode(){ return S.settings.flow!=="classic"; }
function restTarget(idx, arrived){
  if(!S.draft || idx==null || !S.draft.exos[idx]) return -1;
  const ex = S.draft.exos[idx], left = ex.sets.some(s=>!s.done);
  if(arrived) return left ? idx : nextUndone(idx);
  if(circuitMode()) return nextUndone(idx);
  return left ? idx : nextUndone(idx);
}
function restAdvance(idx, arrived){
  if(!S.draft || !S.draft.startedAt) return;
  // passé à un autre exercice pendant le repos : on y reste (sauf s'il est déjà fini)
  const here = S.draft.exos[liveFocusIdx];
  if(liveFocusIdx!==idx && here && here.sets.some(s=>!s.done)) return;
  const t = restTarget(idx, arrived);
  if(t<0) return;
  if(t!==liveFocusIdx){ focusAnimDir = t>liveFocusIdx || (liveFocusIdx===S.draft.exos.length-1 && t===0) ? "r" : "l"; liveFocusIdx = t; }
  const v = qs("#v-today"); if(v && currentTab==="today" && v.scrollTop>120) v.scrollTo({ top:0, behavior:"smooth" });
}
function nextUndone(from){
  const ex = S.draft.exos, n = ex.length;
  for(let k=1;k<=n;k++){ const i = (from+k)%n; if(ex[i].sets.some(s=>!s.done)) return i; }
  return -1;
}
// chronomètre de séance : une seule mise à jour du texte par seconde
setInterval(()=>{
  const c = document.getElementById("liveClock");
  if(c && S.draft && S.draft.startedAt) c.textContent = fmtClock(liveElapsed(S.draft));
}, 1000);


// ---------- l'anneau ----------
let liveRing = null;    // l'anneau à l'écran ; un nouvel affichage reprend là où il en était
let liveFrom = null;    // { scene, rect } : l'anneau de l'accueil, d'où part la séance
let liveGain = null;    // la série qui vient d'être validée : { t, s, rec, dit, src, until }
const RG_PREP = 3, RING_HIT = 340;   // RING_HIT : de la validation à l'impact (style.css, .sx-gain)
// idx : l'exercice affiché ; rest : part du temps qui reste (repos, chrono), ou null ; tour : tour affiché, en circuit
function ringLive(draft, idx, rest, tour){
  const o = {}, k = "s"+ringDay(), c = liveCounts(draft), x = draft.exos[idx], dn = e=>e.sets.filter(s=>s.done).length;
  o[k+"t"] = ringA(RG_OUT, 0, 1, "p1"); o[k+"f"] = ringA(RG_OUT, 0, c.total ? c.done/c.total : 0, "c1");
  if(x && circuitMode() && draft.exos.length>1){
    const n = tour==null ? Math.min(dn(x), x.sets.length-1) : tour, due = draft.exos.filter(e=>e.sets.length>n);
    ringSegs(o, "v", Math.max(1, due.length), due.map(e=>dn(e)>n ? 1 : 0), RG_MID, 2);
  } else if(x) ringSegs(o, "v", x.sets.length, dn(x), RG_MID, 2);
  // en teinte légère, sous l'arc plein : ce que l'exercice en cours va remplir (en circuit : sa série de ce tour)
  const done = x ? dn(x) : 0, left = x ? x.sets.length-done : 0;
  if(tour==null && left>0){
    const circ = circuitMode() && draft.exos.length>1, seg = o["v"+(circ ? draft.exos.filter(e=>e.sets.length>done).indexOf(x) : done)+"t"];
    o.hs = ringA(RG_OUT, c.done/c.total, (c.done+(circ ? 1 : left))/c.total, "h1");
    if(seg) o.hv = { ...seg, c:"h2" };
  }
  if(rest!=null){ o.rt = ringA(RG_REST, 0, 1, "pn"); o.rf = ringA(RG_REST, 0, ringClamp(rest, 0, 1), "cn"); }
  return o;
}
// le segment de la semaine que cette séance remplit
function ringDay(){ const s = weekStats(); return Math.min(s.n, s.goal-1); }
function liveScene(){
  const d = S.draft, i = Math.min(liveFocusIdx, d.exos.length-1);
  if(warmPending(d)){
    const W = d.warm, o = ringLive(d, 0, W.end ? (W.end-Date.now())/1000/W.moves[W.i][1] : 1);
    for(const k in o) if(k[0]==="v" || k[0]==="h") delete o[k];
    return ringSegs(o, "v", W.moves.length, W.i, RG_MID, 2);
  }
  if(hold && hold.exi===i) return ringLive(d, i, hold.phase==="prep" ? 1 : 1-(Date.now()-hold.t0)/1000/hold.target);
  if(liveGainOn()) return ringLive(d, liveGain.src.exi, null, liveGain.src.si);
  if(restState && restState.exoIdx===i){ const t = restTarget(i, restState.arrived); return ringLive(d, t<0 ? i : t, (restState.endAt-Date.now())/1000/restState.totalSec); }
  return ringLive(d, i);
}
// après chaque affichage : l'anneau repart de ce qu'il montrait et glisse vers ce qu'il doit montrer
function liveRingDraw(o){
  const svg = qs("#liveRing"); if(!svg || !S.draft || !S.draft.exos.length){ if(liveRing) liveRing.stop(); liveRing = null; return; }
  const scene = liveScene();
  if(!liveRing || liveRing.svg!==svg){
    const old = liveRing, from = liveFrom ? liveFrom.scene : old ? old.cur : scene;
    if(old) old.stop();
    liveRing = new Ring(svg); liveRing.set(from);
    if(liveFrom && liveFrom.rect) ringFly(svg, liveFrom.rect);
    if(liveFrom){ liveFrom = null; o = ringOpen("s"+ringDay()); }
  }
  const R = liveRing, H = o && o.hit;
  R.to(scene, o || { d:650 }).then(end=>{
    if(!H || !end || liveRing!==R) return;
    // série validée : son segment ; exercice fini : tous ses segments, l'un après l'autre ; record ou séance finie : la grande fête
    const v = Object.keys(R.cur).filter(k=>/^v\d+f$/.test(k)), got = R.grown.filter(k=>k[0]==="v");
    R.hit(H.all ? [...v, ...Object.keys(R.cur).filter(k=>/^s\d+f$/.test(k))] : H.over && !circuitMode() ? v : got);
    if(H.rec || H.all) R.burst();
  });
}
// un anneau posé sur un nouvel écran arrive depuis la place de l'ancien
function ringFly(el, from, ms){
  if(!el || !from || !from.width || !el.animate || reducedMotion()) return;
  const r = el.getBoundingClientRect(); if(!r.width) return;
  const dx = from.left+from.width/2-r.left-r.width/2, dy = from.top+from.height/2-r.top-r.height/2;
  try{ el.animate([{ transform:`translate(${dx}px,${dy}px) scale(${from.width/r.width})` }, { transform:"none" }], { duration:ms||820, easing:"cubic-bezier(.32,.72,0,1)" }); }catch(e){}
}
// le temps au centre : le chiffre et l'arc, sans redessiner l'écran
function updateFocusRing(remain, frac){
  const t = qs("#ringTime"); if(!t) return;
  const v = fmtMMSS(Math.max(0, Math.ceil(remain))); if(t.textContent!==v) t.textContent = v;
  if(liveRing && !liveRing.done && liveRing.cur.rf){ liveRing.cur.rf.b = ringClamp(frac, 0, 1); liveRing.draw(); }
}
// repos écoulé : « C'est reparti » un court instant, l'arc plein
function ringOver(on){
  const w = qs(".sx-ring"), s = qs("#ringSub"), t = qs("#ringTime"); if(!w || !s) return false;
  w.classList.toggle("over", on!==false); w.classList.remove("ending");
  s.textContent = on===false ? "Repos" : "C'est reparti";
  if(on!==false){ if(t) t.textContent = "0:00"; if(liveRing && !liveRing.done && liveRing.cur.rf){ liveRing.cur.rf.b = 1; liveRing.draw(); } }
  return true;
}

// ---------- ce que la validation annonce, au milieu de l'anneau ----------
function liveGainOn(){ return !!liveGain && Date.now()<liveGain.until; }
// ce que cette série fait de mieux que la même la dernière fois : « +1 rép. », « +2 kg », « +5 s » (rien si pas mieux)
function gainTxt(def, st, ref){
  const lt = loadableTypeOf(def), dw = (st.weight||0)-(ref.weight||0), dr = (st.reps||0)-ref.reps;
  if(lt && Math.abs(dw)>=.01) return dw>0 ? (lt==="bands" ? "Élastique plus fort" : `+${fmtDec(dw)}\u00a0kg`) : "Mieux";
  return dr>0 ? `+${dr}${isTimed(def) ? "\u00a0s" : "\u00a0rép."}` : "Mieux";
}
function gainShow(def, st, src, ref, kind, over){
  const rec = kind==="pr", mine = sxDose(def, st);
  const t = rec ? "Record" : kind==="beat" ? gainTxt(def, st, ref) : kind==="tired" ? "Mieux" : over ? "Exercice fini" : "Série faite";
  const s = rec ? mine : kind==="beat" ? "que la dernière fois" : kind==="tired" ? "fatigue comprise" : mine;
  const ms = reducedMotion() ? 900 : rec ? 1900 : 1300, G = liveGain = { t, s, rec, src, dit:rec ? "Record battu" : t, until:Date.now()+ms };
  // l'annonce passée, le repos prend sa place : seuls l'exercice du haut et le centre changent, les boutons restent
  setTimeout(()=>{ if(liveGain!==G) return; G.until = 0;
    const c = qs("#focusRegion .sx-c.gain"); if(!c || !S.draft) return; c.classList.remove("gain");
    const ex = qs("#focusRegion .sx-ex"), n = restState && S.draft.exos[liveFocusIdx] ? sxRestHead() : ""; if(ex && n) ex.outerHTML = n;
    liveRingDraw({ d:700 }); }, ms);
  return G;
}
function gainHTML(){ return `<span class="sx-gain" role="status"><b class="${liveGain.t.length>9 ? "lg" : ""}">${esc(liveGain.t)}</b><span>${esc(liveGain.s)}</span></span>`; }

// ---------- les morceaux de l'écran ----------
const SX_PM = d=>`<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${d>0?"M9 3v12M3 9h12":"M3 9h12"}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const SX_DOTS = `<svg viewBox="0 0 20 4" aria-hidden="true"><circle cx="2" cy="2" r="2" fill="currentColor"/><circle cx="10" cy="2" r="2" fill="currentColor"/><circle cx="18" cy="2" r="2" fill="currentColor"/></svg>`;
// le mouvement, joué deux fois à l'arrivée sur l'exercice puis au repos (rien ne tourne en boucle pendant une heure)
function sxAnim(def){ return def._sxa || (def._sxa = exoAnimSVG(def).replace(/repeatCount="indefinite"/g, 'repeatCount="2"')); }
// une série en clair : « 10 × 14 kg », « 12 rép. », « 30 s »
function sxDose(def, s){
  if(isTimed(def)) return `${s.reps??"–"}\u00a0s`;
  const lt = loadableTypeOf(def);
  return lt && lt!=="bands" && s.weight ? `${s.reps??"–"} × ${fmtDec(s.weight)}\u00a0kg` : `${s.reps??"–"}\u00a0rép.${lt==="bands" && s.weight ? ", élastique "+bandLabel(s.weight).toLowerCase() : ""}`;
}
let sxDir = "";   // sens d'arrivée de l'exercice
function sxHead(def, over, sub){
  const d = sxDir; sxDir = "";
  return `<div class="sx-ex${d ? " anim-"+d : ""}"><button class="sx-pic fc-info" data-a="showExoInfo" data-id="${def.id}" aria-label="${esc(def.n)} : fiche et technique">${sxAnim(def)}</button>
    <div class="sx-x"><small>${over}</small><h2 class="sx-name fc-name">${esc(def.n)}</h2>${sub || ""}</div></div>`;
}
function sxRestHead(){
  const t = restTarget(restState.exoIdx, restState.arrived), ex = t>=0 ? S.draft.exos[t] : null, st = ex && ex.sets.find(s=>!s.done); if(!st) return "";
  const def = EXO_MAP[ex.exoId]; sxDir = reducedMotion() ? "" : "r";
  return sxHead(def, "Ensuite", `<p class="sx-info">Série ${ex.sets.indexOf(st)+1} sur ${ex.sets.length}, ${sxDose(def, st)}</p>`);
}
function sxScreen(o){
  return `<div class="focus-card sx-card ${o.cls||""}"${o.data||""}>${o.head}
    <div class="sx-ann"><div class="ring-wrap sx-ring"><svg id="liveRing" class="ring" aria-hidden="true"></svg><div class="sx-c${liveGainOn() ? " gain" : ""}">${o.centre}${liveGainOn() ? gainHTML() : ""}</div></div></div>
    <div class="sx-line" aria-live="polite">${o.line||""}</div>
    <div class="sx-steps">${o.steps||""}</div>
    <div class="sx-go">${o.go}</div>
  </div>`;
}
const sxTime = (k, time, u)=>`<small id="ringSub">${k}</small><b class="sx-n t ring-time" id="ringTime" role="timer">${time}</b><span class="sx-u">${u}</span>`;

function renderFocusRegionInner(draft){
  const idx = liveFocusIdx = Math.min(liveFocusIdx, draft.exos.length-1), ex = draft.exos[idx], def = EXO_MAP[ex.exoId];
  if(focusAnimDir) sxDir = focusAnimDir; focusAnimDir = null;
  if(warmPending(draft)) return warmCardHTML(draft);
  if(!liveCounts(draft).left) return sessionCompleteHTML(draft);
  if(restState && restState.exoIdx===idx) return restCardHTML();
  const si = ex.sets.findIndex(s=>!s.done);
  if(si<0) return exoDoneHTML(idx, ex, def);
  if(hold && hold.exi===idx) return holdCardHTML(idx, ex, def, si);
  return renderFocusCard(idx, ex, def, si);
}

// une série à faire
function renderFocusCard(idx, ex, def, si){
  const st = ex.sets[si], timed = isTimed(def), rr = restReady; restReady = false;
  setTimeout(()=>{ valRoll = {}; }, 0);
  const note = ex.note && !noteIsBeat(ex) ? `<p class="sx-note exo-note">${esc(ex.note)}${ex.harder&&EXO_MAP[ex.harder]&&!ex.sets.some(s=>s.done)?` <button class="note-act" data-a="swapHarder" data-idx="${idx}">Essayer maintenant</button>`:""}</p>` : "";
  return sxScreen({ data:` data-exi="${idx}" data-si="${si}"`, head:sxHead(def, `Exercice ${idx+1} sur ${S.draft.exos.length}`, note),
    centre:sxCentreHTML(idx, ex, def, si, st), line:sxLineHTML(ex, def, si, st), steps:sxStepsHTML(idx, ex, def, si, st),
    go:timed ? hxBtn(`btn big validate hold-go${rr ? " ready" : ""}`, `data-a="holdStart" data-exi="${idx}" data-si="${si}"`, "Lancer le chrono")
      : hxBtn(`btn big validate${rr ? " ready" : ""}`, `data-a="validateSet" data-exi="${idx}"`, "Valider la série") });
}
// au centre : la série, le chiffre (à glisser), puis l'unité et la charge (à glisser aussi)
function sxCentreHTML(idx, ex, def, si, st){
  const lt = loadableTypeOf(def), at = `data-exi="${idx}" data-si="${si}"`, k = `<small>Série ${si+1} sur ${ex.sets.length}</small>`;
  if(isTimed(def)) return `${k}<div class="bs-val sx-n${st.reps>99 ? " l" : ""}" id="durNum" aria-hidden="true"><b>${st.reps??"–"}</b></div><span class="sx-u">secondes</span>`;
  const u = !lt ? `<span class="sx-u">répétitions</span>` : lt==="bands"
    ? `<span class="sx-u">rép., <b class="band-val">${st.weight ? esc(bandLabel(st.weight).toLowerCase()) : "élastique"}</b></span>`
    : `<div class="sx-u bs-val" role="spinbutton" tabindex="0" aria-label="Charge" aria-valuenow="${st.weight||0}" data-f="weight" ${at}>rép. × <b>${st.weight!=null?fmtDec(st.weight):"–"}</b> kg</div>`;
  return `${k}<div class="bs-val sx-n${st.reps>99 ? " l" : ""}" role="spinbutton" tabindex="0" aria-label="Répétitions" aria-valuenow="${st.reps||0}" data-f="reps" ${at}><b>${st.reps??"–"}</b></div>${u}`;
}
function sxStepsHTML(idx, ex, def, si, st){
  const lt = loadableTypeOf(def), bands = lt==="bands", at = `data-exi="${idx}" data-si="${si}"`;
  if(isTimed(def)) return `<div class="sx-durrow"><div class="dur-dial" tabindex="0" role="slider" aria-label="Durée en secondes" aria-valuemin="${DUR_MIN}" aria-valuemax="${DUR_MAX}" aria-valuenow="${st.reps||30}" data-v="${st.reps||30}" ${at}><canvas></canvas><i></i></div></div>`;
  const cap = (n, a, less, more)=>`<div class="cap big-stepper"><button class="sx-pm" aria-label="${less}" data-a="${a}" ${at} data-d="-1">${SX_PM(-1)}</button><span>${n}</span><button class="sx-pm" aria-label="${more}" data-a="${a}" ${at} data-d="1">${SX_PM(1)}</button></div>`;
  return cap(lt ? "Rép." : "Répétitions", "stepReps", "Une répétition de moins", "Une répétition de plus")
    + (!lt ? "" : bands ? cap("Élastique", "stepWeight", "Élastique plus léger", "Élastique plus fort") : cap("Charge", "stepWeight", "Charge plus légère", "Charge plus lourde"));
}

// ---------- la ligne : la même série la dernière fois, et l'écart du jour ----------
function lastTimeHTML(exoId, hasNote){
  const last = lastPerformance(exoId);
  // première fois : le conseil de l'exercice (note) le dit déjà, on ne le répète pas
  if(!last) return hasNote ? "" : `<span class="fc-last">Première fois : prends tes repères</span>`;
  const done = last.exo.sets.filter(s=>s.done);
  const w = done[0] && done[0].weight;
  return `<span class="fc-last">La dernière fois : <b>${done.map(s=>s.reps).join(", ")}${isTimed(EXO_MAP[exoId]) ? "\u00a0s" : ""}${loadSuffix(EXO_MAP[exoId], w)}</b></span>`;
}

// un toucher dans un menu (modale centrée) le referme ; l'étoile d'une fiche, non
function closeModalIfMenu(){ const o = qs("#overlay"); if(o && o.dataset.kind==="modal" && qs("#overlay .menu-list")) closeSheet(); }
// la note « une répétition de plus que la dernière fois » double cette ligne : une seule suffit
function noteIsBeat(ex){ return S.settings.beat!==false && (ex.deload || /^Objectif : /.test(ex.note||"")); }
let beatWinKey = ""; // série déjà annoncée « mieux » : l'animation ne rejoue pas à chaque +/−
function sxLineHTML(ex, def, si, st){
  if(S.settings.beat===false) return lastTimeHTML(ex.exoId, !!ex.note);
  const ref = isStretch(def) ? null : beatRef(ex.exoId, si); if(!ref) return lastTimeHTML(ex.exoId, !!ex.note);
  const key = ex.exoId+":"+si, gap = daysBetween(ref.date, todayISO()), was = `La dernière fois : <b>${sxDose(def, ref)}</b>`;
  // semaine allégée : pas de record à battre, on garde de la marge
  if(ex.deload) return `<span class="fc-beat dl">Semaine allégée : sans aller à fond</span>`;
  // après 3 semaines sans l'exercice, on ne cherche pas à battre : on retrouve son niveau (la force revient vite)
  if(gap>=21) return `<span class="fc-beat">Reprise après ${gap} jours : vas-y doucement</span>`;
  // plus fatigué qu'à la dernière fois : un peu en dessous peut valoir mieux, et on le dit
  const better = beatCmp(def, st, ref)>0, fN = liveFatigue(S.draft, ex), tired = !better && ref.goal<=ref.reps && beatTired(def, st, ref, fN);
  if(better || tired){ const pop = beatWinKey!==key; beatWinKey = key;
    return `<span class="fc-beat win${pop ? " pop" : ""}">${was} <i class="puce">${better ? gainTxt(def, st, ref) : "Mieux, fatigue comprise"}</i></span>`; }
  if(beatWinKey===key) beatWinKey = "";
  // exercice tenu arrêté avant la fin la dernière fois : le but de la dernière fois aussi
  return `<span class="fc-beat">${was}${ref.goal>ref.reps ? ` sur ${ref.goal}\u00a0s` : ""}</span>`;
}

// ---------- le repos ----------
function restCardHTML(){
  const G = liveGainOn(), src = restState.src, cur = src && S.draft.exos[src.exi], remain = Math.max(0, Math.ceil((restState.endAt-Date.now())/1000));
  // pendant l'annonce, l'exercice qui vient d'être fait reste en haut
  const head = G && cur ? sxHead(EXO_MAP[cur.exoId], `Exercice ${src.exi+1} sur ${S.draft.exos.length}`) : sxRestHead();
  return sxScreen({ cls:"resting sx-rest", head, centre:sxTime("Repos", fmtMMSS(remain), liveGain && src && liveGain.src.exi===src.exi && liveGain.src.si===src.si ? esc(liveGain.dit) : "&nbsp;"),
    go:`<div class="sx-adj ring-adjust"><button data-a="restAdjust" data-d="-15" aria-label="Retirer 15 secondes">−15</button><button class="btn big sx-skip skip" data-a="restSkip">Passer le repos</button><button data-a="restAdjust" data-d="15" aria-label="Ajouter 15 secondes">+15</button></div>` });
}

// ---------- exercice fini, séance finie ----------
function exoDoneHTML(idx, ex, def){
  const ni = nextUndone(idx), nd = EXO_MAP[S.draft.exos[ni].exoId];
  return sxScreen({ head:sxHead(def, `Exercice ${idx+1} sur ${S.draft.exos.length}`), centre:`<b class="sx-n w fc-done-t">Fini</b><span class="sx-u">${nb(ex.sets.length, "série")}</span>`,
    line:`Ensuite : <b>${esc(nd.n)}</b>`, steps:`<button class="btn secondary" data-a="addSetFocus" data-exi="${idx}">Ajouter une série</button>`,
    go:`<button class="btn big next-exo" data-a="focusJump" data-idx="${ni}">Exercice suivant</button>` });
}
let completeShown = false;
function sessionCompleteHTML(draft){
  const c = liveCounts(draft); completeShown = true;
  return sxScreen({ cls:"complete-card", head:`<div class="sx-ex"><div class="sx-x"><small>Toutes les séries sont faites</small><h2 class="sx-name">${esc(liveName(draft))}</h2></div></div>`,
    centre:`<b class="sx-n w">Fini</b><span class="sx-u">${nb(c.done, "série")}</span>`, steps:hxBtn("btn secondary", 'data-a="addExoOpen"', "Ajouter un exercice"),
    go:`<button class="btn big" data-a="finishSession">Terminer la séance</button>` });
}

// ---------- chronomètre des exercices tenus (planche, chaise, suspension…) ----------
// 3-2-1 pour se placer, puis le temps se vide dans l'anneau ; à zéro la série est validée toute seule (mains libres).
// « S'arrêter » valide avec le temps réellement tenu.
let hold = null, holdTimer = null;
function holdCardHTML(idx, ex, def, si){
  const prep = hold.phase==="prep", left = prep ? RG_PREP : Math.max(0, Math.ceil(hold.target - (Date.now()-hold.t0)/1000));
  return sxScreen({ cls:`holding sx-hold${prep ? " prep" : ""}`, head:sxHead(def, `Série ${si+1} sur ${ex.sets.length}`),
    centre:prep ? `<small>Mets-toi en position</small><b class="sx-n" id="holdTime">${left}</b><span class="sx-u">${hold.target} secondes</span>`
      : `<small>Tiens bon</small><b class="sx-n t ring-time" id="holdTime">${fmtMMSS(left)}</b><span class="sx-u">sur ${hold.target} s</span>`,
    go:prep ? `<button class="btn big secondary hold-stop" data-a="holdStop">Annuler</button>` : hxBtn("btn big hold-stop", 'data-a="holdStop"', "S'arrêter") });
}
function holdTick(){
  if(!hold || !S.draft || !S.draft.startedAt || !S.draft.exos[hold.exi]){ clearInterval(holdTimer); hold = null; return; }
  const now = Date.now(), t = qs("#holdTime");   // horloge murale : juste même après un verrouillage de l'écran
  if(hold.phase==="prep"){
    const left = RG_PREP - Math.floor((now-hold.t0)/1000);
    if(left<=0){ hold.phase = "hold"; hold.t0 = now; sfx("count"); haptic(35); refreshFocusRegion(); return; }
    if(left!==hold.lastTick){ hold.lastTick = left; sfx("restTick"); if(t){ t.textContent = left; t.classList.remove("tick"); void t.offsetWidth; t.classList.add("tick"); } }
    return;
  }
  const remain = Math.max(0, hold.target-(now-hold.t0)/1000), s = Math.ceil(remain), txt = fmtMMSS(s);
  if(t && t.textContent!==txt) t.textContent = txt;
  if(liveRing && !liveRing.done && liveRing.cur.rf){ liveRing.cur.rf.b = ringClamp(remain/hold.target, 0, 1); liveRing.draw(); }
  if(s<=3 && s>0 && s!==hold.lastTick){ hold.lastTick = s; sfx("restTick"); haptic(10); const w = qs(".sx-ring"); if(w) w.classList.add("ending"); }
  if(remain<=0) holdFinish(hold.target);
}
function holdFinish(secs){
  const h = hold; clearInterval(holdTimer); hold = null;
  if(!h || !S.draft || !S.draft.exos[h.exi]) return;
  const st = S.draft.exos[h.exi].sets.find(s=>!s.done);
  // arrêté avant la fin : on garde le temps tenu et la durée visée (rappelée et adaptée la prochaine fois)
  if(st){ st.reps = Math.max(1, Math.round(secs)); if(st.reps<h.target) st.goal = h.target; else delete st.goal; }
  ACT.validateSet({ exi:String(h.exi) });
}

// ---------- échauffement (réglage « Échauffement ») ----------
// Avant le premier exercice : 4 mouvements de 30 s sans matériel, choisis d'après les régions que la séance
// travaille (une séance de bras n'échauffe que le haut du corps). Chrono guidé ; « Passer » à tout moment.
// chaque mouvement d'échauffement est montré par l'animation d'un exercice proche, sans matériel
// ([rig de data_rigs.js, exercice de référence pour la posture et la durée])
const WARM_ANIM = {
  "Cercles de bras":["warm_bras", "elevations_frontales"], "Pompes contre un mur":["pompes_mur"], "Ouvertures de bras":["elevations_laterales"],
  "Rotations des épaules":["shrugs_halteres"], "Serrer les omoplates":["warm_omoplates", "face_pull_elastique"], "Rotations des poignets":["etir_avantbras"],
  "Squats au poids du corps":["squat_pdc"], "Balancements de jambe":["warm_jambe", "montees_genoux"], "Cercles de hanches":["warm_hanches", "shrugs_halteres"],
  "Montées sur pointes":["mollets_pdc"], "Rotations du buste":["woodchopper_haltere"], "Chat-vache":["etir_chat_vache"], "Montées de genoux":["montees_genoux"],
};
const WARM_DEFS = {};
function warmDef(name){
  if(WARM_DEFS[name]) return WARM_DEFS[name];
  const w = WARM_ANIM[name], base = w && EXO_MAP[w[1] || w[0]];
  return (WARM_DEFS[name] = base ? Object.assign({}, base, { id:w[0], equip:["bodyweight"], _load:null, _sxa:undefined }) : null);
}
const WARM_MOVES = {
  push: [["Cercles de bras", 30], ["Pompes contre un mur", 30], ["Ouvertures de bras", 30]],
  pull: [["Rotations des épaules", 30], ["Serrer les omoplates", 30], ["Rotations des poignets", 30]],
  legs: [["Squats au poids du corps", 30], ["Balancements de jambe", 30], ["Cercles de hanches", 30], ["Montées sur pointes", 30]],
  core: [["Rotations du buste", 30], ["Chat-vache", 30], ["Montées de genoux", 30]],
};
function warmPlan(draft){
  const w = {};
  draft.exos.forEach(ex=>{ const d = EXO_MAP[ex.exoId]; if(!d || isStretch(d)) return; const r = regionOf(d); w[r] = (w[r]||0) + ex.sets.length; });
  const regs = Object.keys(w).sort((a, b)=>w[b]-w[a]); if(!regs.length) regs.push("core");
  // chacune son tour, de la plus travaillée à la moins travaillée
  const out = [];
  for(let k = 0; out.length<4 && k<4; k++) regs.forEach(r=>{ const m = WARM_MOVES[r][k]; if(m && out.length<4) out.push(m); });
  for(let k = 0; out.length<4 && k<4; k++) regs.forEach(r=>{ WARM_MOVES[r].forEach(m=>{ if(out.length<4 && !out.includes(m)) out.push(m); }); });
  return out.map(m=>m.slice());
}
function warmStart(draft){ if(S.settings.warmup && draft.exos.length) draft.warm = { moves:warmPlan(draft), i:0, end:0 }; }
function warmPending(draft){ return !!(draft.warm && draft.warm.moves && !draft.exos.some(e=>e.sets.some(s=>s.done))); }
function warmRemain(W){ const m = W.moves[W.i]; return W.end ? Math.max(0, Math.ceil((W.end-Date.now())/1000)) : m[1]; }
function warmCardHTML(draft){
  const W = draft.warm, cur = W.moves[W.i], def = warmDef(cur[0]), total = W.moves.reduce((t, m)=>t+m[1], 0), next = W.moves[W.i+1];
  return sxScreen({ cls:"sx-warm", head:`<div class="sx-ex">${def ? `<span class="sx-pic sx-wanim">${exoAnimSVG(def)}</span>` : ""}<div class="sx-x"><small>Échauffement</small><h2 class="sx-name">${esc(cur[0])}</h2></div></div>`,
    centre:sxTime(`${W.i+1} sur ${W.moves.length}`, fmtMMSS(warmRemain(W)), "&nbsp;"), line:next ? `Ensuite : <b>${esc(next[0])}</b>` : "",
    steps:W.end ? "" : `<button class="btn ghost sx-skip skip" data-a="warmSkip">Passer l'échauffement</button>`,
    go:W.end ? `<button class="btn big secondary sx-skip skip" data-a="warmSkip">Passer l'échauffement</button>` : `<button class="btn big validate" data-a="warmGo">Lancer, ${Math.round(total/60)} min</button>` });
}
function warmFinish(){ if(!S.draft) return; delete S.draft.warm; save(); refreshFocusRegion(); }
setInterval(()=>{
  const W = S.draft && S.draft.startedAt && S.draft.warm; if(!W || !W.end || !W.moves) return;
  const left = warmRemain(W);
  if(left>0){ if(currentTab==="today") updateFocusRing(left, (W.end-Date.now())/1000/W.moves[W.i][1]);
    if(left<=3 && left!==W.tick && !document.hidden){ W.tick = left; sfx("restTick"); } return; }
  if(W.i>=W.moves.length-1){ sfx("restEnd"); haptic(20); warmFinish(); toast("Échauffement terminé", "check"); return; }
  W.i++; W.end = Date.now() + W.moves[W.i][1]*1000; W.tick = 0; save(); sfx("set"); haptic(12);
  if(currentTab==="today") refreshFocusRegion();
}, 250);

// ---------- saisie en un geste ----------
// Glisser vers le haut ou le bas sur le chiffre (répétitions ou charge) le fait défiler d'un cran tous les 46 px,
// avec un petit son à chaque cran ; lâcher enregistre. (Les secondes d'un exercice tenu ont leur règle.)
const VAL_PX = 46, DUR_PX = 22, DUR_MIN = 15, DUR_MAX = 600;   // px par cran : chiffre, règle (5 s)
let valDrag = null;
function valDragStep(def, f, v, n){
  if(f==="weight"){ let w = v||0; for(let i=0;i<Math.abs(n);i++) w = stepWeightValue(def, w, Math.sign(n)); return w; }
  return Math.max(0, Math.min(999, (v||0) + n));
}
document.addEventListener("pointerdown", e=>{
  const b = e.target.closest && e.target.closest('.sx-c .bs-val[data-f]'); if(!b || !S.draft) return;
  const ex = S.draft.exos[+b.dataset.exi], st = ex && ex.sets[+b.dataset.si], def = ex && EXO_MAP[ex.exoId]; if(!st || !def) return;
  valDrag = { b, ex, st, def, f:b.dataset.f, si:+b.dataset.si, exi:+b.dataset.exi, y:e.clientY, v0:b.dataset.f==="weight" ? st.weight : st.reps, n:0, moved:false, id:e.pointerId };
});
document.addEventListener("pointermove", e=>{
  const D = valDrag; if(!D || e.pointerId!==D.id) return;
  const dy = D.y - e.clientY;
  if(!D.moved){ if(Math.abs(dy)<8) return; D.moved = true; D.b.classList.add("dragging"); try{ D.b.setPointerCapture(e.pointerId); }catch(err){} }
  e.preventDefault();
  const n = Math.round(dy/VAL_PX); if(n===D.n) return;
  const v = valDragStep(D.def, D.f, D.v0, n), prev = valDragStep(D.def, D.f, D.v0, D.n); D.n = n;
  if(v===prev) return;
  D.v = v; const t = qs("b", D.b); if(t) t.textContent = D.f==="weight" ? fmtDec(v) : v;
  sfx("step", v>prev); haptic(5);
}, { passive:false });
const valDragEnd = e=>{
  const D = valDrag; if(!D || (e && e.pointerId!==D.id)) return; valDrag = null;
  if(!D.moved) return;
  D.b.classList.remove("dragging");
  if(D.v==null || D.v===D.v0) return;
  D.ex.sets.forEach((s,i)=>{ if(i>=D.si && !s.done && (D.f==="weight" ? s.weight : s.reps)===D.v0){ if(D.f==="weight") s.weight = D.v; else s.reps = D.v; } });
  if(D.f==="weight") D.st.weight = D.v; else D.st.reps = D.v;
  save(); if(!patchFocusSteps(D.exi)) refreshFocusRegion();
};
document.addEventListener("pointerup", valDragEnd); document.addEventListener("pointercancel", valDragEnd);
document.addEventListener("keydown", e=>{
  const b = e.target.closest && e.target.closest('.sx-c .bs-val[data-f]'); if(!b || !S.draft) return;
  const k = e.key==="ArrowUp" ? 1 : e.key==="ArrowDown" ? -1 : 0; if(!k) return; e.preventDefault();
  ACT[b.dataset.f==="weight" ? "stepWeight" : "stepReps"]({ exi:b.dataset.exi, si:b.dataset.si, d:String(k) });
});

// ---------- règle des secondes (exercices tenus) ----------
// Une règle qui défile sous le doigt, comme le minuteur d'iOS : un trait toutes les 5 s, un chiffre toutes les 30 s,
// l'élan continue puis s'arrête sur un cran. 15 s minimum. Elle prend la place des − et +.
function fmtDur(s){ return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); }
function mountDurDial(dial){
  if(dial._on) return; dial._on = true;
  const STEP = DUR_PX, cv = qs("canvas", dial), num = qs("#durNum b"), exi = +dial.dataset.exi, si = +dial.dataset.si;
  const start = Math.max(DUR_MIN, Math.min(DUR_MAX, Math.round((+dial.dataset.v||30)/5)*5));
  const P0 = DUR_MIN/5*STEP, P1 = DUR_MAX/5*STEP;
  let pos = start/5*STEP, vel = 0, drag = null, raf = 0, last = start, saved = +dial.dataset.v;
  const val = ()=>Math.round(pos/STEP)*5;
  function draw(){
    const w = dial.clientWidth, h = dial.clientHeight, r = window.devicePixelRatio || 1; if(!w || !dial.isConnected) return;
    if(cv.width!==Math.round(w*r)){ cv.width = Math.round(w*r); cv.height = Math.round(h*r); }
    const g = cv.getContext("2d"), cs = getComputedStyle(dial), on = cs.getPropertyValue("--tint").trim() || "#0B0B0C", off = cs.color;
    g.setTransform(r,0,0,r,0,0); g.clearRect(0,0,w,h);
    const c = w/2, sec = val();
    g.lineCap = "round"; g.textAlign = "center"; g.font = "600 12px ui-rounded,-apple-system,system-ui,sans-serif";
    for(let s = DUR_MIN; s<=DUR_MAX; s+=5){
      const x = c + s/5*STEP - pos; if(x<-12 || x>w+12) continue;
      const major = s%30===0, a = s<=sec;
      g.strokeStyle = g.fillStyle = a ? on : off; g.globalAlpha = a ? 1 : .4; g.lineWidth = major ? 2.6 : 1.8;
      g.beginPath(); g.moveTo(x, major ? h*.4 : s%15===0 ? h*.5 : h*.56); g.lineTo(x, h*.84); g.stroke();
      if(major) g.fillText(s<60 ? String(s) : fmtDur(s), x, h*.26);
    }
    g.globalAlpha = 1;
    if(sec!==last){ last = sec; if(num){ num.textContent = sec; num.parentNode.classList.toggle("l", sec>99); } dial.setAttribute("aria-valuenow", sec); sfx("step", true); haptic(4); }
  }
  const clamp = ()=>{ pos = Math.max(P0, Math.min(P1, pos)); };
  // valeur posée : elle vaut pour cette série et les suivantes non validées, et le chrono la reprend
  const commit = ()=>{
    const v = val(); if(v===saved || !S.draft || !S.draft.exos[exi]) return; saved = v;
    const ex = S.draft.exos[exi]; ex.sets.forEach((s,i)=>{ if(i>=si && !s.done) s.reps = v; });
    save();
    const l = qs(".sx-line"); if(l) l.innerHTML = sxLineHTML(ex, EXO_MAP[ex.exoId], si, ex.sets[si]);
  };
  const glide = ()=>{
    if(Math.abs(vel)>.4){ pos += vel; vel *= .9; clamp(); draw(); raf = requestAnimationFrame(glide); return; }
    const t = Math.round(pos/STEP)*STEP; pos += (t-pos)*.35; draw();
    if(Math.abs(t-pos)>.3) raf = requestAnimationFrame(glide); else { pos = t; draw(); commit(); }
  };
  dial.addEventListener("pointerdown", e=>{ cancelAnimationFrame(raf); drag = { x:e.clientX, t:performance.now() }; vel = 0; try{ dial.setPointerCapture(e.pointerId); }catch(err){} });
  dial.addEventListener("pointermove", e=>{ if(!drag) return; const dx = e.clientX-drag.x, now = performance.now(); pos -= dx; clamp(); vel = -dx/Math.max(8, now-drag.t)*16; drag = { x:e.clientX, t:now }; draw(); });
  const up = ()=>{ if(!drag) return; drag = null; if(reducedMotion()) vel = 0; raf = requestAnimationFrame(glide); };
  dial.addEventListener("pointerup", up); dial.addEventListener("pointercancel", up);
  dial.addEventListener("keydown", e=>{ const k = e.key==="ArrowRight" || e.key==="ArrowUp" ? 1 : e.key==="ArrowLeft" || e.key==="ArrowDown" ? -1 : 0; if(!k) return; e.preventDefault(); pos += k*STEP; clamp(); draw(); commit(); });
  requestAnimationFrame(draw);
}
// la règle se pose dès que la carte de l'exercice tenu est dessinée
new MutationObserver(()=>{ const d = document.querySelector(".sx-durrow .dur-dial:not(._m)"); if(d){ d.classList.add("_m"); mountDurDial(d); } })
  .observe(document.getElementById("app") || document.body, { childList:true, subtree:true });

// − et + sans tout redessiner : seuls le centre et la ligne changent (le mouvement et l'anneau continuent)
function patchFocusSteps(idx){
  const card = qs("#focusRegion .sx-card[data-exi]"), ex = S.draft && S.draft.exos[idx]; if(!card || !ex || card.dataset.exi!==String(idx) || hold) return false;
  const si = ex.sets.findIndex(s=>!s.done), def = EXO_MAP[ex.exoId], c = qs(".sx-c", card); if(si<0 || String(si)!==card.dataset.si || c.classList.contains("gain")) return false;
  const vals = ()=>[["reps", qs('.sx-n b', c)], ["weight", qs('.sx-u b', c)]].filter(x=>x[1]), old = {}; vals().forEach(([f, t])=>{ old[f] = rollVal(t); });
  c.innerHTML = sxCentreHTML(idx, ex, def, si, ex.sets[si]); qs(".sx-line", card).innerHTML = sxLineHTML(ex, def, si, ex.sets[si]);
  // le chiffre modifié roule (seuls les chiffres qui changent), dans le sens du changement
  const dir = valRoll.d==="down" ? -1 : 1;
  vals().forEach(([f, t])=>{ if(old[f]!=null && rollVal(t)!==old[f]) rollText(t, old[f], rollVal(t), valRoll.f===f ? dir : 1); });
  setTimeout(()=>{ valRoll = {}; }, 0);
  return true;
}
// ---------- d'un exercice à l'autre ----------
// L'exercice, la ligne et les réglages passent d'un bord à l'autre ; l'anneau et le bouton ne bougent pas : l'anneau se
// transforme et le chiffre se remplace en son centre. Au doigt, tout suit ; au lâcher, un seul ressort termine le geste.
// Le nouvel exercice est en place (et utilisable) dès le lâcher : seule son image finit d'arriver.
let pager = null;   // { live, ghost, side, raf } : live = l'écran réel, ghost = la copie d'à côté, side = de quel côté elle est
const PG_GAP = 40, pgParts = c=>({ mv:[...c.children].filter(x=>!x.matches(".sx-ann, .sx-go")), c:qs(".sx-c", c), go:qs(".sx-go", c) });
const pgWidth = ()=>(qs("#focusRegion").offsetWidth||innerWidth)+PG_GAP;
function pgGhost(card){
  const d = document.createElement("div"); d.className = "sx-peek"; d.inert = true; d.setAttribute("aria-hidden", "true");
  card.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id")); card.removeAttribute("style"); card.classList.remove("focus-card"); d.append(card); return d;
}
// x : décalage de l'écran réel ; la copie est à une largeur de là, de son côté
function pgPose(x){
  const P = pager, W = P.W, put = (A, at, same)=>{ const q = Math.min(1, Math.abs(at)/W), t = `translate3d(${at.toFixed(2)}px,0,0)`;
    A.mv.forEach(e=>{ e.style.transform = t; });
    if(A.c){ A.c.style.transform = `translate3d(${(at*.24).toFixed(2)}px,0,0) scale(${(1-.16*q).toFixed(3)})`; A.c.style.opacity = ringClamp(1-q*1.9, 0, 1); }
    if(A.go) A.go.style.opacity = same ? 1 : ringClamp(1-q*1.7, 0, 1); };
  P.x = x; const same = !!P.B && P.A.go && P.B.go && P.A.go.textContent===P.B.go.textContent;
  put(P.A, x, same || !P.B); if(P.B){ put(P.B, x+P.side*W, false); if(same) P.B.go.style.opacity = 0; }
}
function pagerStop(){
  const P = pager; pager = null; if(!P) return; cancelAnimationFrame(P.raf);
  if(P.ghost) P.ghost.remove();
  [...P.A.mv, P.A.c, P.A.go].forEach(e=>{ if(e){ e.style.transform = e.style.opacity = ""; } });
}
// ressort sans rebond : part de x à la vitesse v (px/ms), se pose à 0
function pagerRun(x, v){
  const P = pager, w = 15, v0 = Math.max(-w*Math.abs(x), Math.min(w*Math.abs(x)*.6, v*1000*Math.sign(x||1)))*Math.sign(x||1), k = v0+w*x; let t0 = 0;
  pgPose(x);
  const step = t=>{ if(pager!==P) return; t0 = t0 || t-8; const s = (t-t0)/1000, at = (x+k*s)*Math.exp(-w*s);
    if((Math.abs(at)<.4 && s>.1) || s>1.2 || !P.A.mv[0].isConnected) return pagerStop();
    pgPose(at); P.raf = requestAnimationFrame(step); };
  P.raf = requestAnimationFrame(step);
}
// le nouvel écran vient d'être posé ; old : celui d'avant, d'où il était (o.x, o.v : le doigt)
function pagerIn(el, old, dir, o){
  const card = qs(".focus-card", el), W = pgWidth(); if(pager){ cancelAnimationFrame(pager.raf); if(pager.ghost) pager.ghost.remove(); pager = null; } if(!card) return;
  const ghost = pgGhost(old); el.append(ghost);
  pager = { A:pgParts(card), B:pgParts(old), ghost, side:-dir, W };
  pagerRun(o && o.x!=null ? o.x : dir*W, (o && o.v)||0);
}
// l'exercice d'à côté, dessiné sans rien changer à la séance
function pagerPeek(dir){
  const i = liveFocusIdx, n = S.draft.exos.length, rr = restReady, fd = focusAnimDir; let card = null, scene = null;
  try{ liveFocusIdx = (i+dir+n)%n; focusAnimDir = null; const d = document.createElement("div"); d.innerHTML = renderFocusRegionInner(S.draft); card = d.querySelector(".focus-card"); scene = liveScene(); }
  finally{ liveFocusIdx = i; restReady = rr; focusAnimDir = fd; sxDir = ""; }
  if(!card) return null; const e = card.querySelector(".sx-ex"); if(e) e.classList.remove("anim-r", "anim-l");
  return { ghost:pgGhost(card), B:pgParts(card), scene, side:dir };
}
// pendant le glissé : dx, le doigt
function pagerDrag(card, dx){
  const el = qs("#focusRegion"), many = S.draft.exos.length>1, side = dx<0 ? 1 : -1;
  if(!pager || !pager.live){ pagerStop(); pager = { live:true, A:pgParts(card), W:pgWidth(), side:0 }; }
  const P = pager;
  if(many && dx && P.side!==side){ if(P.ghost) P.ghost.remove(); P.ghost = P.B = P.scene = null; const k = pagerPeek(side); P.side = side; if(k){ Object.assign(P, k); el.append(k.ghost); } }
  pgPose(P.B ? Math.max(-P.W, Math.min(P.W, dx)) : dx*.25);
  if(P.scene && liveRing && liveRing.svg.isConnected && !reducedMotion()) liveRing.mix(liveScene(), P.scene, Math.min(1, Math.abs(dx)/P.W));
}
// le geste s'arrête sans changer d'exercice : tout revient
function pagerBack(v){
  if(!pager) return; pager.live = false; if(liveRing && pager.scene) liveRing.to(liveScene(), { d:380 });
  if(reducedMotion()) pagerStop(); else pagerRun(pager.x, v);
}

function refreshFocusRegion(o){
  const v0 = qs("#v-today");
  const el = qs("#focusRegion"); if(!el || !S.draft || !S.draft.startedAt || !S.draft.exos.length) return;
  if(typeof moRememberRing==="function") moRememberRing();
  // l'exercice affiché change : l'ancien écran s'en va d'un côté, le nouveau arrive de l'autre
  const dir = focusAnimDir==="r" ? 1 : focusAnimDir==="l" ? -1 : 0, old = dir && !reducedMotion() ? qs(".focus-card", el) : null;
  if(!old || (pager && pager.live)) pagerStop(); if(old) focusAnimDir = null;
  if(v0){ v0.classList.remove("launching"); if(dir) v0.classList.remove("enter"); }
  el.innerHTML = renderFocusRegionInner(S.draft);
  if(old) pagerIn(el, old, dir, o);
  // chaque moment est un écran : il commence en haut
  const v = qs("#v-today"); if(v && v.scrollTop && currentTab==="today") v.scrollTop = 0;
  liveRingDraw(o);
  if(typeof renderRestBar==="function") renderRestBar();
}

// Changer la liste pendant la séance (ordre, retrait) : l'exercice affiché, le repos et la dernière série suivent leur
// exercice, pas son ancienne place.
function liveReorder(change){
  const D = S.draft.exos, old = D.slice(), R = restState, wasOn = R && R.exoIdx===liveFocusIdx;
  change(D);
  const at = i=>D.indexOf(old[i]), clamp = i=>ringClamp(i, 0, Math.max(0, D.length-1)), f = at(liveFocusIdx);
  liveFocusIdx = f<0 ? clamp(liveFocusIdx) : f; liveLast = old[liveLast] ? at(liveLast) : -1;
  if(hold){ const h = at(hold.exi); if(h<0){ clearInterval(holdTimer); hold = null; } else hold.exi = h; }
  if(liveGain && liveGain.src){ const g = at(liveGain.src.exi); if(g<0) liveGain = null; else liveGain.src = { ...liveGain.src, exi:g }; }
  if(!R) return;
  if(R.src){ const r = at(R.src.exi); R.src = r<0 ? null : { ...R.src, exi:r }; }
  const e = at(R.exoIdx);
  if(e>=0) R.exoIdx = e; else { R.exoIdx = liveFocusIdx; R.arrived = true; }
  // exercice fini, repos déjà sur le suivant : le suivant est celui du nouvel ordre
  if(wasOn && R.arrived && R.src){ const n = nextUndone(R.src.exi); if(n>=0) R.exoIdx = liveFocusIdx = n; }
}
let ovOpen = null;   // la ligne dépliée (l'exercice lui-même : il peut changer de place)
function ovRefresh(){ const b = qs(".ov-body"); if(b) b.innerHTML = overviewBodyHTML(); }
function ovCtlHTML(ex, i){
  const n = EXO_MAP[ex.exoId].n, dn = ex.sets.filter(s=>s.done).length, len = ex.sets.length, b = (k, t, l, off)=>`<button data-a="ovSets" data-exi="${i}" data-d="${k}" aria-label="${l}, ${esc(n)}"${off ? " disabled" : ""}>${t}</button>`;
  return `<div class="pl-ctl"><div class="pl-r"><span>Séries</span><div class="mini-step">${b(-1, "−", "Une série de moins", len<=Math.max(1, dn))}<span><b>${len}</b></span>${b(1, "+", "Une série de plus", len>=12)}</div></div>
    ${dn<len ? `<button class="pl-rm pl-sw" data-a="swapExoOpen" data-idx="${i}" aria-label="Remplacer ${esc(n)}">Remplacer l'exercice</button>` : ""}
    <button class="pl-rm" data-a="removeExoOverview" data-idx="${i}" aria-label="Retirer ${esc(n)}">Retirer l'exercice</button></div>`;
}
// maintenir une ligne la déplace, parmi les exercices à faire (les terminés gardent leur place)
SORTS.live = (i, j)=>{
  if(!S.draft || !S.draft.startedAt) return;
  const fresh = !liveCounts(S.draft).done;
  liveReorder(D=>{ const at = D.map((e, k)=>k).filter(k=>D[k].sets.some(s=>!s.done)), a = at.map(k=>D[k]), [x] = a.splice(i, 1); a.splice(j, 0, x); at.forEach((k, n)=>{ D[k] = a[n]; }); });
  if(fresh && !hold) liveFocusIdx = 0;   // rien de commencé : la séance démarre par le premier
  save(); refreshFocusRegion(); ovRefresh();
};
function overviewBodyHTML(){
  const row = (ex,i)=>{
    const def = EXO_MAP[ex.exoId];
    const done = ex.sets.filter(s=>s.done).length, n = ex.sets.length, allDone = done===n, on = ovOpen===ex;
    return `<div class="row ov-row ${i===liveFocusIdx?"current":""} ${allDone?"done":""}">
      <button class="row-main" data-a="jumpFromOverview" data-idx="${i}">
        <span class="ls-ring r-${regionOf(def)}" style="--p:${Math.round(done/n*100)}"><span>${allDone?icon("check"):exoPicto(def)}</span></span>
        <div class="grow"><div class="t">${esc(def.n)}</div><div class="s">${allDone?"Terminé":i===liveFocusIdx?`En cours · ${done}/${n} séries`:`${done}/${nb(n,"série")}`}</div></div>
      </button>
      <button class="icon-btn ov-more" aria-label="Régler ${esc(def.n)}" aria-expanded="${on}" data-a="ovMore" data-idx="${i}"><span class="sec-chev${on ? " open" : ""}">${icon("chev")}</span></button>${on ? ovCtlHTML(ex, i) : ""}
    </div>`;
  };
  const todo = [], done = [];
  S.draft.exos.forEach((ex,i)=>(ex.sets.every(s=>s.done)?done:todo).push(row(ex,i)));
  return `${todo.length?`<div class="ov-h">À faire <span>${todo.length}</span></div><div class="group" data-sort="live">${todo.join("")}</div>`:""}
    ${done.length?`<div class="ov-h done">Terminés <span>${done.length}</span></div><div class="group">${done.join("")}</div>`:""}
    <div class="btnrow"><button class="btn tertiary sm" data-a="addExoOpen">${icon("plus")} Ajouter des exercices</button></div>`;
}

