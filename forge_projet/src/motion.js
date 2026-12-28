// ================= MOUVEMENT : ressorts physiques et morphings =================
// Chaque propriété animée (position, taille, arrondi, couleur, opacité) est un ressort. Changer sa cible en
// cours de route garde sa vitesse : les étapes s'enchaînent sans arrêt (continuité). Les formes « liquides »
// vivent dans un calque à filtre gooey (#mo .mo-goo) : deux formes qui se touchent fusionnent, comme la
// Dynamic Island. Tout est sauté avec « Réduire les animations » (l'état final s'affiche directement).
// La vraie interface est déjà à jour dessous : rien ne dépend de la fin d'une animation.
const MO = { sims:new Set(), raf:0, last:0, busy:null, flip:null, ringR:null };
function moOn(){ return !(typeof reducedMotion==="function" && reducedMotion()); }
const moClamp = (v, a, b)=>Math.max(a, Math.min(b, v));
function moTick(now){
  const dt = Math.min(.034, (now - MO.last)/1000); MO.last = now;
  for(const b of MO.sims){
    try{ b.step(dt); b.render(); }catch(e){ MO.sims.delete(b); continue; }
    if(b.settled()){ MO.sims.delete(b); const r = b._res; b._res = []; r.forEach(f=>f()); }
  }
  moGooFit();
  MO.raf = MO.sims.size ? requestAnimationFrame(moTick) : 0;
}
function moKick(b){ MO.sims.add(b); if(!MO.raf){ MO.last = performance.now(); MO.raf = requestAnimationFrame(moTick); } }
const moParams = (response, damping)=>({ k:(2*Math.PI/response)**2, c:4*Math.PI*damping/response });
class MoBody{
  constructor(el, init, render){ this.el = el; this.s = {}; this._res = []; this.renderFn = render; for(const k in init) this.s[k] = { v:init[k], t:init[k], vel:0, ...moParams(.5, 1) }; this.render(); }
  to(t, o={}){
    for(const k in t){ const sp = this.s[k] || (this.s[k] = { v:t[k], t:t[k], vel:0 });
      const p = (o.per && o.per[k]) || o; Object.assign(sp, moParams(p.response || o.response || .5, p.damping ?? o.damping ?? 1)); sp.t = t[k]; }
    moKick(this); return this;
  }
  push(k, dv){ if(this.s[k]) this.s[k].vel += dv; moKick(this); return this; }
  get(k){ return this.s[k] ? this.s[k].v : 0; }
  step(dt){ const n = Math.ceil(dt/.004), h = dt/n; for(let i=0;i<n;i++) for(const k in this.s){ const s = this.s[k]; s.vel += (-s.k*(s.v-s.t) - s.c*s.vel)*h; s.v += s.vel*h; } }
  settled(){ for(const k in this.s){ const s = this.s[k], e = Math.max(.002, Math.abs(s.t)*.0015); if(Math.abs(s.v-s.t) > e || Math.abs(s.vel) > e*4) return false; } return true; }
  done(){ return MO.sims.has(this) ? new Promise(r=>this._res.push(r)) : Promise.resolve(); }
  stop(){ MO.sims.delete(this); const r = this._res; this._res = []; r.forEach(f=>f()); }
  render(){ this.renderFn(this); }
}
// couleurs : « #rrggbb » ou « rgb(a)(…) » → [r,g,b]
function moRGB(c){
  if(!c) return [0,0,0];
  const h = /^#([0-9a-f]{6})$/i.exec(c.trim()); if(h) return [0,2,4].map(i=>parseInt(h[1].slice(i,i+2),16));
  const m = c.match(/[\d.]+/g); return m ? m.slice(0,3).map(Number) : [0,0,0];
}
function moMix(a, b, p){ const A = moRGB(a), B = moRGB(b); return `rgb(${A.map((x,i)=>Math.round(x+(B[i]-x)*p)).join(",")})`; }
function moRect(el){ const r = el.getBoundingClientRect(); return { x:r.left+r.width/2, y:r.top+r.height/2, w:r.width, h:r.height, l:r.left, t:r.top }; }
// calques : #mo (au-dessus de tout, sans toucher) ; .mo-goo dedans pour les formes qui fusionnent
function moLayer(){
  let l = document.getElementById("mo");
  if(!l){
    l = document.createElement("div"); l.id = "mo"; l.setAttribute("aria-hidden", "true");
    l.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="moGoo" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"/></filter></svg><div class="mo-goo"></div><div class="mo-fx"></div>`;
    document.body.appendChild(l);
  }
  return l;
}
function moClear(){ const l = document.getElementById("mo"); if(l) l.querySelectorAll(".mo-goo,.mo-fx").forEach(x=>{ x.innerHTML = ""; if(x.classList.contains("mo-goo")) x.removeAttribute("style"); }); }
// forme liquide : centre, taille, rayon ; s'étire dans le sens de sa vitesse
function moBlobRender(b){
  const x = b.get("x"), y = b.get("y"), w = Math.max(0, b.get("w")), h = Math.max(0, b.get("h")), vx = b.s.x.vel, vy = b.s.y.vel, st = b.stretch ?? 1;
  const sx = 1 + st*moClamp(Math.abs(vx)/9000 - Math.abs(vy)/18000, -.12, .18), sy = 1 + st*moClamp(Math.abs(vy)/9000 - Math.abs(vx)/18000, -.12, .18);
  if(b.round){ b.s.h.v = b.s.w.v; b.s.h.t = b.s.w.t; b.s.h.vel = b.s.w.vel; }
  const e = b.el.style; b.el._g = { l:x-w/2, t:y-h/2, w, h }; e.width = w+"px"; e.height = h+"px";
  e.borderRadius = Math.max(0, Math.min(b.get("r"), w/2, h/2))+"px"; e.transform = `scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
  if(b.colors) e.background = moMix(b.colors[0], b.colors[1], moClamp(b.get("p"), 0, 1));
  if(b.s.o) e.opacity = moClamp(b.get("o"), 0, 1);
}
// le filtre de fusion coûte selon la surface filtrée : le calque se réduit au cadre des formes (+ marge
// pour le flou et l'étirement) au lieu de couvrir tout l'écran ; les formes y sont placées en relatif
function moGooFit(){
  const g = document.querySelector("#mo .mo-goo"); if(!g || !g.firstChild) return;
  if(g.style.filter==="none"){ if(g.style.width) Object.assign(g.style, { left:"", top:"", width:"", height:"", right:"", bottom:"" }); for(const k of g.children){ const q = k._g; if(q){ k.style.left = q.l+"px"; k.style.top = q.t+"px"; } } return; }
  let L = 1e9, T = 1e9, R = -1e9, B = -1e9;
  for(const k of g.children){ const q = k._g; if(!q || k.style.opacity==="0") continue; const m = 28 + Math.max(q.w, q.h)*.1;
    L = Math.min(L, q.l-m); T = Math.min(T, q.t-m); R = Math.max(R, q.l+q.w+m); B = Math.max(B, q.t+q.h+m); }
  if(L > R){ g.style.width = "0px"; return; }
  L = Math.floor(L); T = Math.floor(T);
  Object.assign(g.style, { left:L+"px", top:T+"px", width:Math.ceil(R-L)+"px", height:Math.ceil(B-T)+"px", right:"auto", bottom:"auto" });
  for(const k of g.children){ const q = k._g; if(q){ k.style.left = (q.l-L)+"px"; k.style.top = (q.t-T)+"px"; } }
}
function moBlob(R, color, extra){
  const d = document.createElement("div"); d.className = "mo-blob"; d.style.background = color; moLayer().querySelector(".mo-goo").appendChild(d);
  const b = new MoBody(d, { x:R.x, y:R.y, w:R.w, h:R.h, r:R.r ?? 12, p:0, ...(extra||{}) }, moBlobRender); moGooFit(); return b;
}
// transformation d'un élément réel (translation, échelle, opacité) autour de sa place naturelle
function moXform(el, init){
  return new MoBody(el, { x:0, y:0, s:1, sx:1, sy:1, o:1, ...init }, b=>{
    el.style.transform = `translate(${b.get("x").toFixed(2)}px,${b.get("y").toFixed(2)}px) scale(${(b.get("s")*b.get("sx")).toFixed(4)},${(b.get("s")*b.get("sy")).toFixed(4)})`;
    el.style.opacity = moClamp(b.get("o"), 0, 1);
  });
}
function moReset(el){ if(el){ el.style.transform = ""; el.style.opacity = ""; } }
// une scène à la fois : une nouvelle action termine aussitôt la précédente (tout est déjà à jour dessous)
function moBegin(cleanup){
  if(MO.busy) MO.busy();
  let ended = false;
  // le bandeau de la barre d'état passe au-dessus de l'animation : iOS y lit la couleur de l'app, jamais l'orange
  document.body.classList.add("mo-on");
  const end = ()=>{ if(ended) return; ended = true; clearTimeout(t); try{ cleanup && cleanup(); }catch(e){} moClear(); if(MO.busy===end){ MO.busy = null; document.body.classList.remove("mo-on"); } if(typeof syncStatusBar==="function") syncStatusBar(undefined, true);
    // filet : une étape programmée en retard ne doit jamais laisser de forme à l'écran
    setTimeout(()=>{ if(!MO.busy) moClear(); }, 700); };
  const t = setTimeout(end, 4000);   // filet de sécurité
  MO.busy = end; return end;
}

// ressort → easing linear() pour les animations CSS (même physique que MoBody)
const MO_EASE = {};
function moEase(response, damping){
  const key = response+"|"+damping; if(MO_EASE[key]) return MO_EASE[key];
  const w0 = 2*Math.PI/response, z = Math.min(damping, .999), wd = w0*Math.sqrt(1-z*z);
  const x = t=>1 - Math.exp(-z*w0*t)*(Math.cos(wd*t) + z*w0/wd*Math.sin(wd*t));
  let T = 0; for(let t=0; t<4; t+=.004){ if(Math.abs(1-x(t))>.0015) T = t; } T += .02;
  const pts = []; for(let i=0;i<=56;i++) pts.push(+x(T*i/56).toFixed(4));
  const ok = typeof CSS!=="undefined" && CSS.supports && CSS.supports("animation-timing-function", "linear(0, 1)");
  return MO_EASE[key] = { duration:Math.round(T*1000), easing: ok ? `linear(${pts.join(",")})` : "cubic-bezier(.2,.9,.25,1.12)" };
}
// ---------- 3 · le repos devient une île (Dynamic Island) ----------
// Sur un iPhone à Dynamic Island, la pastille de repos se range dans l'île : une pilule noire collée à l'île réelle,
// qui s'élargit (anneau à gauche, temps à droite). Ailleurs, la pastille d'origine reste en bas.
let moIslandCache = null;
function moIsland(){
  if(moIslandCache!==null) return moIslandCache;
  const p = document.createElement("div"); p.style.cssText = "position:fixed;top:0;left:0;height:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden";
  document.body.appendChild(p); const top = parseFloat(getComputedStyle(p).paddingTop) || 0; p.remove();
  moIslandCache = top >= 50;   // 59 pt et plus : iPhone 14 Pro et suivants (île) ; 44–48 : encoche
  return moIslandCache;
}
const MO_ISL = ()=>({ x:innerWidth/2, y:11+18.5, w:126, h:37 });
const MO_ISLW = ()=>({ x:innerWidth/2, y:11+18.5, w:236, h:37 });
// avant de redessiner la carte : retient l'anneau de repos s'il est affiché (point de départ du morphing)
function moRememberRing(){ const r = qs("#focusRegion .ring-wrap"); MO.ringR = r && r.offsetParent ? { R:moRect(r), at:Date.now() } : null; }
function moIslandIn(bar){
  const src = MO.ringR; MO.ringR = null;
  if(!moOn() || !src || Date.now()-src.at > 800) return;
  const end = moBegin(()=>{ moReset(bar); });
  bar.style.opacity = "0";
  const I = MO_ISL(), W = MO_ISLW(), R = src.R, s = Math.min(R.w, R.h);
  const isl = moBlob({ ...I, r:18.5 }, "#000000"); isl.stretch = 0;
  const disc = moBlob({ x:R.x, y:R.y, w:s*.92, h:s*.92, r:s }, "#1C1C1E"); disc.colors = ["#1C1C1E", "#000000"];
  disc.to({ y:I.y+6 }, { response:.5, damping:.8 }).to({ w:46, h:46, r:23 }, { response:.42, damping:.85 });
  setTimeout(()=>{
    isl.to({ w:W.w, h:W.h }, { per:{ w:{ response:.48, damping:.55 }, h:{ response:.36, damping:.5 } } }).push("h", 260);
    disc.to({ w:24, h:24, r:12, y:W.y, p:1 }, { response:.32, damping:.9 });
  }, 230);
  setTimeout(()=>{ moXform(bar, { o:0, s:.9 }).to({ o:1, s:1 }, { per:{ o:{ response:.25 }, s:{ response:.4, damping:.6 } } }); }, 520);
  setTimeout(end, 1300);
}
function moIslandOut(barR){
  const ring = qs("#focusRegion .ring-wrap");
  if(!moOn() || !ring || !barR) return;
  const end = moBegin(()=>{ moReset(ring); });
  const R = moRect(ring), s = Math.min(R.w, R.h), W = MO_ISLW(), I = MO_ISL();
  const isl = moBlob({ ...W, r:18.5 }, "#000000"); isl.stretch = 0;
  isl.to({ w:W.w+18, h:W.h+6 }, { response:.22, damping:.7 });
  const disc = moBlob({ x:W.x - W.w/2 + 22, y:W.y, w:24, h:24, r:12, p:1 }, "#000000"); disc.colors = ["#1C1C1E", "#000000"];
  const rf = moXform(ring, { x:(W.x - W.w/2 + 22) - R.x, y:W.y - R.y, s:24/s });
  setTimeout(()=>{
    isl.to({ w:I.w, h:I.h }, { per:{ w:{ response:.5, damping:.58 }, h:{ response:.4, damping:.55 } } });
    disc.to({ y:R.y }, { response:.58, damping:.72 }).to({ x:R.x, w:s*.92, h:s*.92, r:s, p:0 }, { response:.55, damping:.66 });
    rf.to({ x:0, y:0 }, { response:.6, damping:.74 }).to({ s:1 }, { response:.56, damping:.66 });
  }, 110);
  setTimeout(()=>{ isl.to({ w:0, h:0 }, { response:.3 }); disc.to({ o:0 }, { response:.3 }); }, 900);
  setTimeout(end, 1300);
}

// ---------- 5 · listes : les lignes qui restent glissent à leur nouvelle place, les nouvelles arrivent du bas ----------
const moRowKey = el=>{ const t = el.querySelector(".t"); return t ? t.textContent.trim() : null; };
function moFlipCapture(sel){
  if(!moOn()) return;
  const m = new Map(); qsa(sel).forEach(el=>{ const k = moRowKey(el); if(k && el.offsetParent) m.set(k, el.getBoundingClientRect().top); });
  MO.flip = { sel, m, at:Date.now() };
}
function moFlipPlay(){
  const f = MO.flip; MO.flip = null;
  if(!f || !moOn() || Date.now()-f.at > 2500) return;
  let fresh = 0;
  qsa(f.sel).forEach(el=>{
    const k = moRowKey(el); if(!k || !el.offsetParent) return;
    const top = el.getBoundingClientRect().top;
    if(f.m.has(k)){ const dy = f.m.get(k) - top; if(Math.abs(dy) > 1){ const b = moXform(el, { y:dy }); b.to({ y:0 }, { response:.42, damping:.62 }); b.done().then(()=>moReset(el)); } }
    else { const b = moXform(el, { y:140 + fresh*30, s:.92, o:0 }); const i = fresh++;
      setTimeout(()=>{ b.to({ y:0, s:1, o:1 }, { per:{ y:{ response:.5, damping:.68 }, s:{ response:.45, damping:.55 }, o:{ response:.25 } } }); b.done().then(()=>moReset(el)); }, i*45); }
  });
}

Object.assign(ACT, {
  // l'île : revenir à l'écran du repos (l'anneau ressort de l'île)
  restOpen(){
    if(!restState) return;
    const bar = qs("#restbar"), R = bar && bar.offsetParent ? moRect(bar) : null;
    if(typeof currentTab!=="undefined" && currentTab!=="today") switchTab("today");
    liveFocusIdx = restState.exoIdx; focusAnimDir = null; refreshFocusRegion();
    moIslandOut(R);
  },
});
// ---------- chiffres qui roulent (compteur) ----------
// Seuls les chiffres qui changent bougent : l'ancien part, le nouveau arrive du côté du changement (+ : par
// le bas, − : par le haut), avec un léger ressort ; les autres restent immobiles. dir : 1 ou −1.
// valeur affichée, même pendant qu'un chiffre roule (le texte contient alors l'ancien et le nouveau)
const rollVal = el => el ? (el.dataset.rv!=null ? el.dataset.rv : el.textContent) : "";
function rollText(el, from, to, dir){
  from = String(from); to = String(to);
  if(el) el.dataset.rv = to;
  if(!el || from===to || !moOn() || !el.animate){ if(el) el.textContent = to; return; }
  const n = Math.max(from.length, to.length), a = from.padStart(n, " "), b = to.padStart(n, " ");
  const sp = moEase(.42, .78), d = dir<0 ? -1 : 1;
  el.textContent = "";
  const cols = [];
  for(let i=0;i<n;i++){
    // texte brut et balises <i> : aucune règle des unités (span « kg », compteurs) ne s'y applique
    if(a[i]===b[i]){ if(b[i]!==" ") el.appendChild(document.createTextNode(b[i])); continue; }
    const s = document.createElement("i"); s.className = "rl-col";
    const o = document.createElement("i"), nw = document.createElement("i");
    o.className = "rl-o"; o.textContent = a[i]===" " ? "" : a[i]; nw.textContent = b[i]===" " ? "" : b[i];
    o.setAttribute("aria-hidden","true"); s.append(nw, o); el.appendChild(s); cols.push([o, nw]);
  }
  // les chiffres de droite partent les premiers, comme un compteur mécanique
  cols.reverse().forEach(([o, nw], k)=>{
    const delay = k*28;
    o.animate([{ transform:"translateY(0)", opacity:1, filter:"blur(0)" }, { transform:`translateY(${-d*70}%)`, opacity:0, filter:"blur(1.5px)" }], { duration:200, delay, easing:"cubic-bezier(.4,0,.6,1)", fill:"forwards" });
    nw.animate([{ transform:`translateY(${d*70}%)`, opacity:0, filter:"blur(1.5px)" }, { transform:"translateY(0)", opacity:1, filter:"blur(0)" }], { ...sp, delay, fill:"backwards" });
  });
  clearTimeout(el._rl); el._rl = setTimeout(()=>{ if(el.isConnected && el.querySelector(".rl-col")) el.textContent = to; }, sp.duration + cols.length*28 + 60);
}
// tous les petits − / + de l'app : la valeur est relevée avant l'action, puis roule vers la nouvelle
document.addEventListener("click", e=>{
  const btn = e.target.closest && e.target.closest(".mini-step button[data-a]"); if(!btn || btn.disabled) return;
  const box = btn.closest(".mini-step"), num = b=>{ const s = b && b.querySelector("span"); return s && (s.querySelector("b") || s); }, span = num(box); if(!span) return;   // « <b>12</b> kg » : seul le chiffre roule
  const keys = ["a","i","exi","si","f","k","id"].filter(k=>btn.dataset[k]!=null).map(k=>`[data-${k}="${CSS.escape(btn.dataset[k])}"]`).join("");
  const from = rollVal(span), dir = +btn.dataset.d || 1;
  requestAnimationFrame(()=>{
    // l'écran a pu être redessiné : on retrouve le même compteur par son bouton
    const b2 = document.querySelector(`.mini-step button${keys}`), s2 = b2 && num(b2.closest(".mini-step"));
    const now = s2 && rollVal(s2); if(s2 && now!==from && s2.tagName===span.tagName) rollText(s2, from, now, dir);
  });
}, true);
