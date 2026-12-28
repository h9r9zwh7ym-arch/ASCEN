// ================= LES ANNEAUX =================
// Le seul objet visuel des résultats : la semaine (séances, temps, muscles) sur l'accueil, la séance en cours,
// la fin de séance, les dernières semaines dans Progrès. Orange = séances, violet = temps, turquoise = muscles
// (--c1 à --c3, style.css) ; ces couleurs ne servent à rien d'autre, et jamais à un texte.
// Repère : un cadre de -140 à 140, départ en haut, sens des aiguilles d'une montre, positions de 0 à 1.

// ---------- ce que la semaine compte ----------
const MUSCLE_MIN = 3;   // séries depuis lundi pour qu'un muscle compte (moitié pour un muscle secondaire)
// Les séries que l'anneau demande à chaque muscle, selon tes priorités (Mes préférences). Sans priorité : MUSCLE_MIN.
// Avec : 5 pour un muscle à prioriser (le gain augmente dès 5 séries, Schoenfeld 2017), 2 pour les autres. « À éviter » : pas attendu.
const MUSCLE_TOP = 5, MUSCLE_LOW = 2;
function ringMuscles(){
  const e = S.goals.emphasis||{}, ids = VOL_GROUPS.map(([id])=>id), top = ids.filter(id=>e[id]==="prioriser"), rest = ids.filter(id=>e[id]!=="eviter" && e[id]!=="prioriser");
  const list = [...top.map(id=>[id, MUSCLE_TOP]), ...rest.map(id=>[id, top.length ? MUSCLE_LOW : MUSCLE_MIN])];
  return { need:Object.fromEntries(list.length ? list : ids.map(id=>[id, MUSCLE_MIN])), top:top.length };
}
// où en est la semaine : la moyenne des trois anneaux ; arrondie vers le bas, 100 veut dire « tous fermés »
function weekPct(s){ const r = (v, of)=>of>0 ? Math.min(1, v/of) : 1; return Math.floor((r(s.n, s.goal)+r(s.min, s.minGoal)+r(s.mus, s.musGoal))/3*100+1e-6); }
function weekStats(wk){
  const now = weekKey(todayISO()), key = wk || now;
  return memo("weekStats:"+key+todayISO(), ()=>{
    const ss = S.sessions.filter(s=>weekKey(s.date)===key), n = ss.length, goal = S.goals.daysPerWeek||3;
    const min = Math.round(ss.reduce((t, s)=>t+sessionMin(s), 0)), zones = muscleSets(key, addDaysISO(key, 6)), rm = ringMuscles(), mine = Object.keys(rm.need).map(id=>({ ...zones.find(z=>z.id===id), need:rm.need[id] }));
    return { key, n, goal, min, minGoal:weekMinGoal(), mus:mine.filter(z=>z.sets>=z.need).length, musGoal:mine.length, musTop:rm.top, mine, zones, sessions:ss };
  });
}
// minutes d'une séance ; sans durée enregistrée (séance ajoutée à la main), 2 min 30 par série
const sessionMin = s=>s.durationSec ? s.durationSec/60 : sessionSetCount(s)*2.5;
// Le temps visé par semaine : choisi dans Profil, Objectif ; sinon tes séances de la semaine à ta durée habituelle.
const MIN_STEP = 15, MIN_LO = 30, MIN_HI = 900;
function weekMinGoal(){
  if(S.goals.weekMinutes) return S.goals.weekMinutes;
  const d = S.sessions.slice(-12).filter(s=>s.durationSec).map(sessionMin).sort((a, b)=>a-b), usual = d.length ? d[d.length>>1] : 40;
  return ringClamp(Math.round((S.goals.daysPerWeek||3)*usual/MIN_STEP)*MIN_STEP, MIN_LO, MIN_HI);
}
// « 45 min », « 1 h 35 », « 2 h »
const minTxt = m=>m<60 ? `${m}\u00a0min` : `${Math.floor(m/60)}\u00a0h${m%60 ? "\u00a0"+String(m%60).padStart(2, "0") : ""}`;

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
  o.vt = ringA(g[1], 0, 1, "p2"); o.vf = ringA(g[1], 0, ringClamp(s.min/s.minGoal, 0, 1), "c2");
  o.mt = ringA(g[2], 0, 1, "p3"); o.mf = ringA(g[2], 0, ringClamp(s.mus/s.musGoal, 0, 1), "c3");
  return o;
}
// tracés fixes (petits anneaux) : les fonds d'abord, les remplissages par-dessus
const ringPaths = o=>Object.keys(o).sort((a, b)=>(a.endsWith("f") ? 1 : 0)-(b.endsWith("f") ? 1 : 0)).map(k=>{ const x = o[k], d = ringArc(x.r, x.a, x.b);
  return d ? `<path d="${d}" stroke-width="${x.w}" style="stroke:var(--${x.c})"/>` : ""; }).join("");
const RG_MINI = [[126, 30], [90, 17], [66, 17], 14];
const ringMini = s=>`<svg class="ring" viewBox="-142 -142 284 284" aria-hidden="true">${ringPaths(ringWeek(s, RG_MINI))}</svg>`;

// ringSoft : se pose en douceur ; ringPush : prend son élan et arrive franchement (la série validée, suivie d'un impact)
const ringSoft = t=>1-Math.pow(1-t, 4), ringPush = t=>t*t*(3-2*t);
const ringAt = (r, t)=>[r*Math.sin(t*TAU), -r*Math.cos(t*TAU)];
// d'une scène à l'autre, arc par arc : [clé, départ, arrivée]. o.from et o.gone : d'où vient un arc nouveau, où va un arc qui part
function ringPairs(from, goal, o){
  return [...new Set([...Object.keys(from), ...Object.keys(goal)])].map(k=>{ const x = from[k], y = goal[k];
    return !y ? [k, x, { ...x, o:0, ...(o.gone ? o.gone(k, x) : {}) }] : x ? [k, x, y] : [k, { ...y, o:0, ...(k.endsWith("f") ? { b:y.a } : {}), ...(o.from ? o.from(k, y) : {}) }, y]; });
}
function ringBlend(x, y, v, vo){
  const m = (p, q)=>p+(q-p)*v;
  return { r:m(x.r, y.r), w:m(x.w, y.w), a:m(x.a, y.a), b:m(x.b, y.b), c:y.c, o:ringClamp(x.o+(y.o-x.o)*vo, 0, 1) };
}
class Ring {
  constructor(svg){
    svg.setAttribute("viewBox", "-140 -140 280 280"); svg.innerHTML = "<g></g><g></g><g></g><g></g>";
    [this.back, this.front, this.tips, this.fete] = svg.children; this.svg = svg; this.cur = {}; this.el = {}; this.grown = [];
  }
  draw(){
    for(const k in this.el) if(!this.cur[k]){ this.el[k].remove(); delete this.el[k]; }
    for(const k in this.cur){
      const c = this.cur[k]; let e = this.el[k];
      if(!e){ e = this.el[k] = document.createElementNS("http://www.w3.org/2000/svg", "path"); e.dataset.k = k; if(k[0]==="h") this.front.prepend(e); else (k.endsWith("f") ? this.front : this.back).append(e); }
      e.setAttribute("d", ringArc(c.r, c.a, Math.min(c.b, 1))); e.setAttribute("stroke-width", c.w.toFixed(2)); e.style.stroke = `var(--${c.c})`; e.style.opacity = c.o;
    }
  }
  // la promesse de « to » dit si le mouvement est allé au bout (true) ou s'il a été coupé
  stop(end){ cancelAnimationFrame(this.raf); if(this.tips.firstChild) this.tips.textContent = ""; const f = this.done; this.done = null; if(f) f(!!end); }
  // la tête lumineuse qui mène chaque arc en train d'avancer : une traînée claire, un halo, un cœur blanc
  drawTips(list){
    let h = "";
    list.forEach(([c, e])=>{ if(e<=.02) return; const [x, y] = ringAt(c.r, c.b), p = `cx="${x.toFixed(2)}" cy="${y.toFixed(2)}"`;
      [.06, .038, .018].forEach(l=>{ h += `<path d="${ringArc(c.r, Math.max(c.a, c.b-l), c.b)}" stroke-width="${c.w.toFixed(1)}" style="stroke:#fff" opacity="${(.14*e).toFixed(2)}"/>`; });
      h += `<circle ${p} r="${(c.w*(.62+.34*e)).toFixed(1)}" style="fill:var(--${c.c})" opacity="${(.3*e).toFixed(2)}"/><circle ${p} r="${(c.w*.27).toFixed(1)}" fill="#fff" opacity="${(.95*e).toFixed(2)}"/>`; });
    this.tips.innerHTML = h;
  }
  // entre deux scènes (p de 0 à 1) : c'est le doigt qui mène
  mix(from, goal, p){ this.stop(); const n = {}; ringPairs(from, goal, {}).forEach(([k, x, y])=>{ n[k] = ringBlend(x, y, p, p); }); this.cur = n; this.draw(); }
  set(scene){ this.stop(); this.cur = clone(scene); this.draw(); }
  // glisse vers une scène : o.d durée, o.e courbe, o.r(clé) retard d'un arc. Rend une promesse (toujours tenue).
  to(scene, o){
    o = o || {}; this.stop();
    if(reducedMotion() || document.hidden){ this.set(scene); return Promise.resolve(false); }
    const from = this.cur, goal = clone(scene), d = o.d||800, ease = o.e||ringSoft;
    const list = ringPairs(from, goal, o), dur = k=>o.dk ? o.dk(k) : d;
    // les arcs qui se remplissent (pas le décompte du repos) : ils ont une tête lumineuse, et l'impact les éclaire
    this.grown = list.filter(([k, x, y])=>k.endsWith("f") && k!=="rf" && y.o && y.b-x.b>.004 && Math.abs(y.a-x.a)<.2).map(([k])=>k);
    const t0 = performance.now(), end = Math.max(d, ...list.map(([k])=>dur(k)+(o.r ? o.r(k) : 0)));
    return new Promise(ok=>{
      this.done = ok;
      const step = t=>{
        const n = {}, tips = [];
        list.forEach(([k, x, y])=>{ const u = ringClamp((t-t0-(o.r ? o.r(k) : 0))/dur(k), 0, 1), v = ease(u);
          n[k] = ringBlend(x, y, v, Math.min(1, u*1.6));
          if(this.grown.includes(k) && n[k].b-n[k].a>.002) tips.push([n[k], Math.min(1, u*6)*Math.min(1, (1-v)*7)]); });
        this.cur = n; this.draw(); this.drawTips(tips);
        if(t-t0<end && this.svg.isConnected) this.raf = requestAnimationFrame(step); else { this.cur = goal; this.draw(); this.stop(true); }
      };
      this.raf = requestAnimationFrame(step);
    });
  }
  // ce qui se joue par-dessus l'anneau, le temps d'un mouvement (ms), puis disparaît
  play(html, ms){
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = html; this.fete.append(g); setTimeout(()=>g.remove(), ms);
  }
  // l'impact : les arcs donnés s'éclairent l'un après l'autre, une onde part de leur tête, l'anneau encaisse
  hit(keys){
    if(reducedMotion() || !this.svg.isConnected) return;
    const arcs = keys.map(k=>this.cur[k]).filter(c=>c && c.b-c.a>.002); if(!arcs.length) return;
    this.play(arcs.map((c, i)=>{ const [x, y] = ringAt(c.r, c.b), d = `animation-delay:${i*55}ms`;
      return `<path class="ring-flash" d="${ringArc(c.r, c.a, Math.min(c.b, 1))}" stroke-width="${c.w}" style="--fl:${c.w>15 ? .42 : .75};${d}"/>`
        + (i===arcs.length-1 && c.b-c.a<.999 ? `<circle class="ring-wave" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(c.w*.8).toFixed(1)}" style="stroke:var(--${c.c});transform-origin:${x.toFixed(2)}px ${y.toFixed(2)}px;${d}"/>` : ""); }).join(""), 700+arcs.length*55);
    if(this.svg.animate) try{ this.svg.animate([{ transform:"none" }, { transform:"scale(1.028)", offset:.28 }, { transform:"scale(.995)", offset:.64 }, { transform:"none" }], { duration:420, easing:"ease-out" }); }catch(e){}
  }
  // un anneau se ferme, un record : une onde et des graduations s'ouvrent tout autour
  burst(){
    if(reducedMotion() || !this.svg.isConnected) return;
    let h = "";
    for(let i = 0; i<60; i++){ const [x, y] = ringAt(144, i/60), [u, v] = ringAt(144+(i%5 ? 7 : 15), i/60);
      h += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}" style="stroke:var(--${i%5 ? "label" : "c"+(i/5%3+1)});animation-delay:${i%5 ? 40 : 0}ms"/>`; }
    this.play(`<circle class="ring-shock" r="128"/><g class="ring-burst">${h}</g>`, 1200);
  }
}
