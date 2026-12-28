// ================= VERRE LIQUIDE =================
// Les commandes se comportent comme une goutte (iOS 26) : sous le doigt elles gonflent, une lumière naît au point
// touché, elles penchent et s'étirent vers lui, puis un ressort les repose. Le verre reste réservé aux commandes :
// le contenu, lui, ne bouge pas. Propriétés « scale » et « translate » : elles s'ajoutent aux « transform » déjà là.
// Safari ne sait pas courber l'image derrière un élément : pas de réfraction, le reflet du bord la suggère.
const GL_SEL = ".btn,.hero-go,.hero-ch,.hero-mod,.icon-btn,.sx-adj>button,.sx-menu,.sx-end,.nb-done,.te-cancel,.te-save,.as-cancel,.tpl-add,.show-more,.spill,.mini-step,.cap,.chip,.type-chip";
let glNow = null;
function glPress(el, x, y){
  const r = el.getBoundingClientRect(); if(!r.width) return;
  if(glNow) glNow.held = false;
  if(el._gl){ cancelAnimationFrame(el._gl.raf); el._gl.lum.remove(); }
  const L = document.createElement("i"); L.className = "gl-lum"; L.setAttribute("aria-hidden", "true");
  L.style.setProperty("--gx", (x-r.left).toFixed(0)+"px"); L.style.setProperty("--gy", (y-r.top).toFixed(0)+"px");
  if(getComputedStyle(el).position==="static") el.style.position = "relative";
  el.append(L); el.classList.add("gl-on");
  const big = Math.max(r.width, r.height), G = el._gl = glNow = { el, lum:L, x0:x, y0:y, r, w:r.width, h:r.height, held:true, still:reducedMotion(),
    grow:Math.min(.14, 9/big), tx:0, ty:0, t:performance.now(), s:0, x:0, y:0, vs:0, vx:0, vy:0 };
  if(!G.still) G.raf = requestAnimationFrame(t=>glStep(G, t));
}
// le doigt tire, la goutte résiste : jamais plus de 12 px
const glPull = d=>Math.sign(d)*12*(1-Math.exp(-Math.abs(d)/70));
function glMove(x, y){
  const G = glNow; if(!G) return;
  G.lum.style.setProperty("--gx", (x-G.r.left).toFixed(0)+"px"); G.lum.style.setProperty("--gy", (y-G.r.top).toFixed(0)+"px");
  G.tx = glPull(x-G.x0); G.ty = glPull(y-G.y0);
}
function glEnd(){
  const G = glNow; if(!G) return; glNow = null; G.held = false; G.tx = G.ty = 0; G.lum.classList.add("bye");
  // un toucher bref laisse quand même voir la goutte : une petite impulsion avant le retour
  if(!G.still && performance.now()-G.t<130) G.vs = Math.max(G.vs, 9);
  setTimeout(()=>G.lum.remove(), 320);
  if(G.still) glRest(G);
}
function glRest(G){ if(G.el._gl!==G) return; G.el.style.scale = G.el.style.translate = ""; G.el.classList.remove("gl-on"); G.el._gl = null; }
function glStep(G, t){
  const h = Math.min(32, Math.max(1, t-(G.last||t-16)))/4000; G.last = t;
  if(!G.el.isConnected){ if(glNow===G) glNow = null; return; }
  const k = G.held ? 900 : 520, c = G.held ? 44 : 23;   // tenu : ferme ; relâché : un seul petit rebond
  for(let n = 4; n--;){
    G.vs += (k*((G.held ? 1 : 0)-G.s)-c*G.vs)*h; G.s += G.vs*h;
    G.vx += (k*(G.tx-G.x)-c*G.vx)*h; G.x += G.vx*h; G.vy += (k*(G.ty-G.y)-c*G.vy)*h; G.y += G.vy*h;
  }
  if(!G.held && Math.abs(G.s)<.012 && Math.abs(G.vs)<.25 && Math.abs(G.x)+Math.abs(G.y)<.15) return glRest(G);
  // étirée dans un sens, elle s'affine dans l'autre
  const ex = Math.abs(G.x)/Math.max(60, G.w)*.8, ey = Math.abs(G.y)/Math.max(60, G.h)*.8, z = 1+G.grow*G.s;
  G.el.style.scale = `${(z*(1+ex-ey*.45)).toFixed(4)} ${(z*(1+ey-ex*.45)).toFixed(4)}`;
  G.el.style.translate = `${(G.x*.7).toFixed(2)}px ${(G.y*.7).toFixed(2)}px`;
  G.raf = requestAnimationFrame(u=>glStep(G, u));
}
document.addEventListener("pointerdown", e=>{
  if(e.pointerType==="mouse" && e.button || !e.isPrimary || !e.target.closest) return;
  const el = e.target.closest(".mini-step,.cap") || e.target.closest(GL_SEL), b = e.target.closest("button,[data-a]");
  if(!el || !b || b.disabled || el.disabled || el.closest(".sg,.seg,.tabbar,.rw-page")) return;
  glPress(el, e.clientX, e.clientY);
}, { passive:true });
document.addEventListener("pointermove", e=>{
  if(!glNow || !e.isPrimary) return;
  if((typeof swipe!=="undefined" && swipe && swipe.active) || (sortDrag && sortDrag.on)) return glEnd();   // un autre geste a pris la main
  glMove(e.clientX, e.clientY);
}, { passive:true });
["pointerup", "pointercancel", "ascen:suspend"].forEach(n=>document.addEventListener(n, glEnd, { passive:true }));

// ---------- sélecteurs : la pastille se prend et se glisse ----------
// Deux familles : .seg (pastille .seg-ind, déplacée par settleSegs) et .sg (pastille ::before, placée par --i).
(function segDrag(){
  let g = null, swallow = false;
  const put = p=>{ if(g.ind){ g.ind.style.transform = `translateX(${(p*100).toFixed(2)}%)`; g.ind.style.transformOrigin = `${(p/(g.bs.length-1)*100).toFixed(1)}% 50%`; } else g.el.style.setProperty("--i", p.toFixed(4)); };
  const show = k=>g.bs.forEach((b, i)=>b.classList.toggle("on", i===k));
  const clear = ()=>{ g.el.classList.remove("held", "drag"); g.el.style.removeProperty("--str"); g = null; };
  document.addEventListener("pointerdown", e=>{
    const el = e.target.closest && e.target.closest(".sg,.seg"); if(!el || !e.isPrimary || e.pointerType==="mouse" && e.button) return;
    const bs = [...el.querySelectorAll("button")], i = bs.findIndex(b=>b.classList.contains("on")); if(i<0 || bs.length<2) return;
    const r = bs[i].getBoundingClientRect(), on = e.clientX>=r.left && e.clientX<=r.right;
    swallow = false; g = { el, bs, i, p:i, w:r.width, x:e.clientX, y:e.clientY, lx:e.clientX, on, ind:qs(".seg-ind", el) };
    if(on){ if(g.ind) g.ind.style.transformOrigin = `${(i/(bs.length-1)*100).toFixed(1)}% 50%`; el.classList.add("held"); }
  }, { passive:true });
  document.addEventListener("pointermove", e=>{
    if(!g || !g.on || !e.isPrimary) return;
    if(!g.drag){ if(Math.abs(e.clientX-g.x)<7) return; if(Math.abs(e.clientY-g.y)>Math.abs(e.clientX-g.x)) return clear(); g.drag = true; g.el.classList.add("drag"); if(g.ind) g.ind.style.transition = "none"; }
    g.p = Math.max(0, Math.min(g.bs.length-1, g.i+(e.clientX-g.x)/g.w)); put(g.p); show(Math.round(g.p));
    g.el.style.setProperty("--str", (1+Math.min(.16, Math.abs(e.clientX-g.lx)/60)).toFixed(3)); g.lx = e.clientX;
  }, { passive:true });
  const end = keep=>{
    if(!g) return; if(!g.drag) return clear();
    const { bs, i, p, ind, el } = g, k = keep ? Math.round(p) : i, b = bs[k]; show(i); clear();
    if(ind){ ind.style.transition = ""; ind.style.transform = `translateX(${k*100}%)`; } else el.style.setProperty("--i", k);
    if(k===i) return;
    if(ind && el.dataset.seg) SEG_PREV[el.dataset.seg] = p;   // le prochain dessin repart d'où le doigt l'a laissée
    b.click(); swallow = true; setTimeout(()=>{ swallow = false; }, 60);
  };
  document.addEventListener("pointerup", ()=>end(true)); document.addEventListener("pointercancel", ()=>end(false)); document.addEventListener("ascen:suspend", ()=>end(false));
  document.addEventListener("click", e=>{ if(swallow && e.isTrusted && e.target.closest && e.target.closest(".sg,.seg")){ swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
})();

// ---------- menu qui sort de son bouton ----------
// La fenêtre part de la forme exacte du bouton, s'ouvre dans son coin, et y rentre en se fermant.
function openPop(html, from){
  const r = from && from.isConnected && from.getBoundingClientRect(); if(!r || !r.width) return openModal(html);
  openModal(html+'<button class="pop-x" data-a="closesheet">Fermer</button>', "pop-menu");
  const m = qs("#overlay .center-modal.pop-menu"), w = m.offsetWidth, h = m.offsetHeight, right = r.left+r.width/2>innerWidth/2, st = m.style;
  st.setProperty(right ? "right" : "left", "12px"); st.setProperty(right ? "left" : "right", "auto");
  st.top = Math.max(8, Math.min(r.top, innerHeight-h-12))+"px";
  st.setProperty("--ox", right ? `${(r.left+r.width/2-(innerWidth-12-w)).toFixed(1)}px` : `${(r.left+r.width/2-12).toFixed(1)}px`);
  st.setProperty("--oy", `${(r.height/2).toFixed(1)}px`); st.setProperty("--mx", (r.width/w).toFixed(3)); st.setProperty("--my", (r.height/h).toFixed(3));
  from.classList.add("pop-src"); const gen = overlayGen;
  const iv = setInterval(()=>{ if(gen!==overlayGen || !qs("#overlay").classList.contains("show") && performance.now()-t0>200){ clearInterval(iv); from.classList.remove("pop-src"); } }, 60), t0 = performance.now();
}
