// ================= LES ANNEAUX =================
// Le seul objet visuel des résultats : la semaine (séances, séries, muscles) sur l'accueil, la séance en cours,
// la fin de séance, les dernières semaines dans Progrès. Orange = séances, violet = séries, turquoise = muscles
// (--c1 à --c3, style.css) ; ces couleurs ne servent à rien d'autre, et jamais à un texte.
// Repère : un cadre de -140 à 140, départ en haut, sens des aiguilles d'une montre, positions de 0 à 1.

// ---------- ce que la semaine compte ----------
const MUSCLE_MIN = 3;   // séries depuis lundi pour qu'un muscle compte (moitié pour un muscle secondaire)
function weekStats(wk){
  const now = weekKey(todayISO()), key = wk || now;
  return memo("weekStats:"+key+todayISO(), ()=>{
    const ss = S.sessions.filter(s=>weekKey(s.date)===key), n = ss.length, goal = S.goals.daysPerWeek||3;
    const sets = ss.reduce((t, s)=>t+sessionSetCount(s), 0), zones = muscleSets(key, addDaysISO(key, 6));
    return { key, n, goal, sets, planned:sets + weekLeftSets(key, n, goal, sets), mus:zones.filter(z=>z.sets>=MUSCLE_MIN).length, zones, streak:streakInfo().n, sessions:ss };
  });
}
// Séries des séances qui restent pour atteindre l'objectif : celle du jour, puis celles placées d'ici dimanche,
// sinon la taille habituelle. Recalculé à chaque fois : une séance écourtée ne rend pas l'anneau impossible à fermer.
function weekLeftSets(key, n, goal, sets){
  let left = Math.max(0, goal-n); if(!left) return 0;
  const today = todayISO(), out = [];
  if(key===weekKey(today)){
    const doneToday = sessionsToday().length;
    if(!doneToday){ const k = heroSets(); if(k) out.push(k); }
    for(let i = weekdayIdx(today)+1; i<7; i++){ const t = plannedTemplate(addDaysISO(key, i)); if(t) out.push(t.exos.reduce((a, e)=>a+e.sets, 0)); }
  }
  // semaine passée : la moyenne de ses séances ; sinon celle des 6 dernières (la première fois : la séance du jour)
  const last = S.sessions.slice(-6), usual = key!==weekKey(today) && n ? sets/n : last.length ? last.reduce((t, s)=>t+sessionSetCount(s), 0)/last.length : out[0] || 15;
  while(out.length<left) out.push(Math.max(1, usual));
  return Math.round(out.slice(0, left).reduce((a, b)=>a+b, 0));
}
// séries de la séance que l'accueil propose de commencer
function heroSets(){
  if(S.settings.todayTab==="proposal") return S.draft && !S.draft.startedAt ? mainExos(S.draft).reduce((t, e)=>t+e.sets.length, 0) : 0;
  const t = S.custom.exos.length ? S.custom : plannedTemplate();
  return t ? t.exos.reduce((a, e)=>a+(e.sets||0), 0) : 0;
}

// ---------- dessin : une scène = des arcs nommés ; on passe d'une scène à l'autre ----------
const TAU = Math.PI*2, RG_OUT = [128, 22], RG_MID = [106, 10], RG_IN = [91, 10], RG_REST = [92, 6];
function ringArc(r, a, b){
  const at = t=>`${(r*Math.sin(t*TAU)).toFixed(2)} ${(-r*Math.cos(t*TAU)).toFixed(2)}`, len = b-a, R = r.toFixed(2);
  if(len<=.0006) return "";
  if(len>=.9994) return `M${at(0)}A${R} ${R} 0 1 1 ${at(.5)}A${R} ${R} 0 1 1 ${at(0)}`;
  return `M${at(a)}A${R} ${R} 0 ${len>.5 ? 1 : 0} 1 ${at(b)}`;
}
const ringA = ([r, w], a, b, c)=>({ r, w, a, b, c, o:1 });
const ringClamp = (v, a, b)=>Math.max(a, Math.min(b, v));
// n segments séparés d'un vide constant ; full : nombre de segments remplis, ou un tableau (0 à 1 par segment)
function ringSegs(o, key, n, full, geo, c, gap){
  const [r, w] = geo, g = n===1 ? 0 : ((gap||6)+w)/(TAU*r);
  for(let i = 0; i<n; i++){
    const a = i/n+g/2, b = (i+1)/n-g/2, k = Array.isArray(full) ? full[i] : ringClamp(full-i, 0, 1);
    o[key+i+"t"] = ringA(geo, a, b, "p"+c); o[key+i+"f"] = ringA(geo, a, a+(b-a)*k, "c"+c);
  }
  return o;
}
function ringWeek(s, g){
  g = g || [RG_OUT, RG_MID, RG_IN];
  const o = ringSegs({}, "s", s.goal, s.n, g[0], 1, g[3]);
  o.vt = ringA(g[1], 0, 1, "p2"); o.vf = ringA(g[1], 0, ringClamp(s.planned ? s.sets/s.planned : 0, 0, 1), "c2");
  o.mt = ringA(g[2], 0, 1, "p3"); o.mf = ringA(g[2], 0, ringClamp(s.mus/VOL_GROUPS.length, 0, 1), "c3");
  return o;
}
// tracés fixes (petits anneaux) : les fonds d'abord, les remplissages par-dessus
const ringPaths = o=>Object.keys(o).sort((a, b)=>(a.endsWith("f") ? 1 : 0)-(b.endsWith("f") ? 1 : 0)).map(k=>{ const x = o[k], d = ringArc(x.r, x.a, x.b);
  return d ? `<path d="${d}" stroke-width="${x.w}" style="stroke:var(--${x.c})"/>` : ""; }).join("");
const RG_MINI = [[126, 30], [90, 17], [66, 17], 14];
const ringMini = s=>`<svg class="ring" viewBox="-142 -142 284 284" aria-hidden="true">${ringPaths(ringWeek(s, RG_MINI))}</svg>`;

const ringSoft = t=>1-Math.pow(1-t, 4), ringSpring = t=>t>=1 ? 1 : 1-Math.exp(-7.5*t)*(Math.cos(7*t)+7.5/7*Math.sin(7*t));
class Ring {
  constructor(svg){
    svg.setAttribute("viewBox", "-140 -140 280 280"); svg.innerHTML = "<g></g><g></g><g></g>";
    [this.back, this.front, this.fete] = svg.children; this.svg = svg; this.cur = {}; this.el = {};
  }
  draw(){
    for(const k in this.el) if(!this.cur[k]){ this.el[k].remove(); delete this.el[k]; }
    for(const k in this.cur){
      const c = this.cur[k]; let e = this.el[k];
      if(!e){ e = this.el[k] = document.createElementNS("http://www.w3.org/2000/svg", "path"); e.dataset.k = k; (k.endsWith("f") ? this.front : this.back).append(e); }
      e.setAttribute("d", ringArc(c.r, c.a, Math.min(c.b, 1))); e.setAttribute("stroke-width", c.w.toFixed(2)); e.style.stroke = `var(--${c.c})`; e.style.opacity = c.o;
    }
  }
  stop(){ cancelAnimationFrame(this.raf); const f = this.done; this.done = null; if(f) f(); }
  set(scene){ this.stop(); this.cur = clone(scene); this.draw(); }
  // glisse vers une scène : o.d durée, o.e courbe, o.r(clé) retard d'un arc. Rend une promesse (toujours tenue).
  to(scene, o){
    o = o || {}; this.stop();
    if(reducedMotion() || document.hidden){ this.set(scene); return Promise.resolve(); }
    const from = this.cur, goal = clone(scene), d = o.d||800, ease = o.e||ringSoft;
    const list = [...new Set([...Object.keys(from), ...Object.keys(goal)])].map(k=>{ const x = from[k], y = goal[k];
      return !y ? [k, x, { ...x, o:0 }] : x ? [k, x, y] : [k, { ...y, o:0, ...(k.endsWith("f") ? { b:y.a } : {}) }, y]; });
    const t0 = performance.now(), end = d+Math.max(0, ...list.map(([k])=>o.r ? o.r(k) : 0));
    return new Promise(ok=>{
      this.done = ok;
      const step = t=>{
        const n = {};
        list.forEach(([k, x, y])=>{ const u = ringClamp((t-t0-(o.r ? o.r(k) : 0))/d, 0, 1), v = ease(u), m = (p, q)=>p+(q-p)*v;
          n[k] = { r:m(x.r, y.r), w:m(x.w, y.w), a:m(x.a, y.a), b:m(x.b, y.b), c:y.c, o:ringClamp(x.o+(y.o-x.o)*Math.min(1, u*1.6), 0, 1) }; });
        this.cur = n; this.draw();
        if(t-t0<end && this.svg.isConnected) this.raf = requestAnimationFrame(step); else { this.cur = goal; this.draw(); this.stop(); }
      };
      this.raf = requestAnimationFrame(step);
    });
  }
  // un anneau se ferme, un record : des graduations s'ouvrent tout autour
  burst(){
    if(reducedMotion()) return;
    let h = "";
    for(let i = 0; i<60; i++){ const s = Math.sin(i/60*TAU), c = -Math.cos(i/60*TAU), l = 144+(i%5 ? 6 : 12);
      h += `<path d="M${(144*s).toFixed(1)} ${(144*c).toFixed(1)}L${(l*s).toFixed(1)} ${(l*c).toFixed(1)}" style="stroke:var(--${i%5 ? "label" : "c"+(i/5%3+1)})"/>`; }
    this.fete.innerHTML = `<g class="ring-burst">${h}</g>`; clearTimeout(this.tf); this.tf = setTimeout(()=>{ this.fete.innerHTML = ""; }, 1100);
  }
}
