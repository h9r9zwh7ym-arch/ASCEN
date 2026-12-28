// ================= EFFETS VISUELS =================
// Onde au toucher, textes flottants, ouverture/fermeture fluide des blocs,
// animation de lancement de séance. Tout porte sur des éléments HTML (jamais sur
// l'intérieur des SVG : piège Safari documenté dans Zeste).

// déplier (open) ou replier un bloc : sa hauteur s'ouvre, son contenu apparaît ; done une fois en place
function fold(el, open, done){
  const end = ()=>{ if(done) done(); };
  if(!el || !el.animate || reducedMotion()) return end();
  const c = getComputedStyle(el), full = { height:el.offsetHeight+"px", paddingTop:c.paddingTop, paddingBottom:c.paddingBottom, opacity:1 }, none = { height:"0px", paddingTop:"0px", paddingBottom:"0px", opacity:0 };
  el.style.overflow = "hidden"; el.style.minHeight = "0"; el.style.boxSizing = "border-box"; if(!open) el.style.pointerEvents = "none";
  const a = el.animate(open ? [none, full] : [full, none], { duration:open ? 380 : 300, easing:"cubic-bezier(.32,.72,0,1)", fill:open ? "none" : "forwards" });
  a.onfinish = a.oncancel = ()=>{ a.onfinish = a.oncancel = null; if(open) el.style.overflow = el.style.minHeight = el.style.boxSizing = ""; end(); };
}
function reducedMotion(){ return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
// Retour haptique. Safari sur iPhone ignore navigator.vibrate, et iOS bloque la bascule d'un interrupteur
// déclenchée par JavaScript (.click()) : seuls les boutons que le doigt touche vibrent, via hxBtn (un <label>
// qui porte un <input type="checkbox" switch> invisible). Les événements automatiques (record, trophée,
// fin du repos) ne vibrent donc pas.
const USE_LEGACY_VIBRATE = false;   // navigator.vibrate : ignoré sur iPhone ; gardé désactivé (Android)
function haptic(ms){
  if(USE_LEGACY_VIBRATE && navigator.vibrate){ try{ navigator.vibrate(ms); }catch(e){} }
}
// bouton dont le toucher fait vibrer l'iPhone : même apparence et même action (data-a) qu'un <button>
function hapticOn(){ return !(typeof S!=="undefined" && S.settings && S.settings.haptic===false); }
const HX_INPUT = `<input type="checkbox" switch class="hx" tabindex="-1" aria-hidden="true">`;
// interrupteur du réglage : désactivé, il porte le switch natif pour vibrer au moment où on l'active
function hapticSwitch(){
  return hapticOn() ? `<button class="switch on" role="switch" aria-checked="true" aria-label="Vibrations" data-a="toggleHaptic"></button>`
    : `<label class="switch" role="switch" tabindex="0" aria-checked="false" aria-label="Vibrations" data-a="toggleHaptic">${HX_INPUT}</label>`;
}
// réglage « Vibrations » désactivé : bouton normal, l'action part directement sur le clic
function hxBtn(cls, attrs, html){
  return hapticOn() ? `<label class="${cls}" role="button" tabindex="0" ${attrs}>${html}${HX_INPUT}</label>` : `<button class="${cls}" ${attrs}>${html}</button>`;
}

// ---------- onde au toucher ----------
const RIPPLE_SEL = ".btn,.hero-go,.type-chip,.spill,.tc-head,.sec-h,.navbtn,.validate,.menu-list button,.show-more";
document.addEventListener("pointerdown", e=>{
  if(reducedMotion()) return;
  const b = e.target.closest && e.target.closest(RIPPLE_SEL);
  if(!b || b.disabled || b.closest(".mini-step")) return;   // − et + : pas d'onde (le chiffre bouge déjà)
  const r = b.getBoundingClientRect(), size = Math.max(r.width, r.height)*2.2;
  const w = document.createElement("span");
  w.className = "ripple";
  w.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-r.left-size/2}px;top:${e.clientY-r.top-size/2}px`;
  if(getComputedStyle(b).position==="static") b.style.position = "relative";
  b.classList.add("has-ripple");
  b.appendChild(w);
  setTimeout(()=>w.remove(), 650);
}, { passive:true });

// ---------- hauteur animée ----------
// mutate() modifie le contenu ; la hauteur passe en douceur de l'ancienne à la nouvelle.
function morphHeight(el, mutate, done){
  if(!el){ mutate && mutate(); done && done(); return; }
  if(reducedMotion()){ mutate && mutate(); done && done(); return; }
  const h0 = el.offsetHeight;
  if(mutate) mutate();
  const h1 = el.scrollHeight;
  if(Math.abs(h1-h0)<2){ done && done(); return; }
  el.style.overflow = "hidden";
  el.style.height = h0+"px";
  void el.offsetHeight;
  el.style.transition = "height .38s cubic-bezier(.32,.72,0,1)";
  el.style.height = h1+"px";
  let fin = false;
  const end = ()=>{ if(fin) return; fin = true; el.style.height = el.style.overflow = el.style.transition = ""; done && done(); };
  el.addEventListener("transitionend", function te(ev){ if(ev.target===el){ el.removeEventListener("transitionend", te); end(); } });
  setTimeout(end, 480);
}
// ouvre (contenu déjà inséré) ou ferme (contenu retiré à la fin) un bloc .clp
function animateCollapse(el, open, html, quiet){
  if(!el) return;
  if(!quiet) sfx(open ? "open" : "close");
  // un repli encore en cours (double toucher rapide) ne doit pas vider le contenu qu'on rouvre
  if(el._clpT){ clearTimeout(el._clpT); el._clpT = 0; el.classList.remove("clp-out"); el.style.height = el.style.overflow = el.style.transition = ""; }
  if(open){
    morphHeight(el, ()=>{ el.innerHTML = html||""; el.classList.remove("clp-in"); void el.offsetWidth; el.classList.add("clp-in"); },
      ()=>setTimeout(()=>el.classList.remove("clp-in"), 500));
  } else {
    if(reducedMotion()){ el.innerHTML = ""; return; }
    el.classList.add("clp-out");
    el.style.overflow = "hidden";
    el.style.height = el.offsetHeight+"px";
    void el.offsetHeight;
    el.style.transition = "height .3s cubic-bezier(.32,.72,0,1)";
    el.style.height = "0px";
    el._clpT = setTimeout(()=>{ el._clpT = 0; el.innerHTML = ""; el.classList.remove("clp-out"); el.style.height = el.style.overflow = el.style.transition = ""; }, 320);
  }
}

// ---------- écran allumé pendant la séance (Screen Wake Lock, Safari iOS 16.4+) ----------
// Sans cela, le téléphone se verrouille pendant le repos et on perd le décompte de vue.
// Le verrou est rendu par le système quand l'app passe en arrière-plan : on le redemande
// au retour tant qu'une séance est en cours.
let wakeLock = null;
async function keepAwake(on){
  try{
    if(on){
      if(!("wakeLock" in navigator) || (wakeLock && !wakeLock.released) || document.hidden) return;
      wakeLock = await navigator.wakeLock.request("screen");
    } else if(wakeLock){ const w = wakeLock; wakeLock = null; await w.release(); }
  }catch(e){ wakeLock = null; }
}
function syncWakeLock(){ keepAwake(!!(typeof S!=="undefined" && S.draft && S.draft.startedAt)); }
onResume(syncWakeLock);
// la demande exige souvent un geste : on la retente au toucher pendant une séance
document.addEventListener("pointerup", ()=>{ if(typeof S!=="undefined" && S.draft && S.draft.startedAt && (!wakeLock || wakeLock.released)) keepAwake(true); }, { passive:true });
