// ================= BILAN EN IMAGE (mois / année) =================
// Une image 1080 × 1350 dessinée localement (canvas), à garder ou partager depuis le
// menu de partage d'iOS. Aucune donnée ne quitte le téléphone sans action de l'utilisateur.

let recap = null; // { kind:"month"|"year", key:"2026-09"|"2026" }
function recapPrevKey(kind, key){
  if(kind==="year") return String(+key-1);
  const d = parseISO(key+"-01"); d.setMonth(d.getMonth()-1);
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
}
function recapNextKey(kind, key){
  if(kind==="year") return String(+key+1);
  const d = parseISO(key+"-01"); d.setMonth(d.getMonth()+1);
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
}
function recapTitle(kind, key){
  if(kind==="year") return `Mon année ${key}`;
  const d = parseISO(key+"-01");
  return MOIS_LONG[d.getMonth()].replace(/^./, c=>c.toUpperCase())+" "+d.getFullYear();
}
// clé valable pour sa période : « 2026 » pour une année, « 2026-10 » pour un mois
function recapKeyOK(kind, key){ return typeof key==="string" && (kind==="year" ? /^\d{4}$/ : /^\d{4}-(0[1-9]|1[0-2])$/).test(key); }
function recapDefault(kind){
  const t = todayISO();
  const cur = kind==="year" ? t.slice(0,4) : t.slice(0,7);
  // toujours la période en cours ; la précédente seulement si celle-ci est encore vide
  // (le bilan du mois écoulé reste proposé à part, sur l'accueil, en début de mois)
  if(S.sessions.some(s=>s.date.startsWith(cur))) return cur;
  const prev = recapPrevKey(kind, cur);
  return S.sessions.some(s=>s.date.startsWith(prev)) ? prev : cur;
}
function recapStats(kind, key){
  const list = S.sessions.filter(s=>s.date.startsWith(key));
  const sets = {}, days = {};
  let volume = 0, dur = 0, nSets = 0, prs = 0;
  list.forEach(s=>{
    volume += sessionVolume(s); dur += s.durationSec||0; prs += sessionPRCount(s);
    const n = sessionSetCount(s); nSets += n; days[s.date] = (days[s.date]||0)+n;
    s.exos.forEach(ex=>{ const c = ex.sets.filter(st=>st.done).length; if(c) sets[ex.exoId] = (sets[ex.exoId]||0)+c; });
  });
  const fav = Object.keys(sets).filter(id=>EXO_MAP[id]).sort((a,b)=>sets[b]-sets[a])[0];
  // trophées de la période : chacun compte une fois, même avec plusieurs paliers gagnés
  const medals = Object.entries(S.medals||{}).filter(([id, m])=>MEDAL_MAP[id] && Object.values(m.d||{}).some(iso=>iso && localISO(new Date(iso)).startsWith(key))).length;
  const targets = S.targets.filter(t=>t.doneAt && t.doneAt.startsWith(key) && EXO_MAP[t.exoId]);
  // barres : séries par jour (mois) ou séances par mois (année)
  let bars;
  if(kind==="month"){
    const d0 = parseISO(key+"-01"), nDays = new Date(d0.getFullYear(), d0.getMonth()+1, 0).getDate();
    bars = Array.from({ length:nDays }, (_,i)=>({ v: days[key+"-"+String(i+1).padStart(2,"0")]||0, l: [0,7,14,21,28].includes(i) ? String(i+1) : "" }));
  } else {
    bars = Array.from({ length:12 }, (_,i)=>({ v: list.filter(s=>+s.date.slice(5,7)===i+1).length, l: "JFMAMJJASOND"[i] }));
  }
  return { n:list.length, nExos:Object.keys(sets).length, volume, dur, nSets, prs, fav, medals, targets, bars };
}

// ---------- dessin ----------
// titres en SF Pro (police du système), chiffres en SF Pro Rounded ; repli système
function recapFont(w, px, display){ return `${w} ${px}px ${display ? '' : 'ui-rounded,"SF Pro Rounded",'}-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif`; }
function recapFit(ctx, txt, max){
  if(ctx.measureText(txt).width<=max) return txt;
  while(txt.length>1 && ctx.measureText(txt+"…").width>max) txt = txt.slice(0,-1);
  return txt.trim()+"…";
}
function rrect(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function fmtHours(sec){ const h = Math.floor(sec/3600), m = Math.round((sec%3600)/60); return h ? `${h} h${m?" "+String(m).padStart(2,"0"):""}` : `${m} min`; }
// L'image reprend le Rewind : fond encre, les trois anneaux dans le coin, l'orange pour les séances
function drawRecap(kind, key){
  const W = 1080, H = 1350, st = recapStats(kind, key), y = kind==="year";
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d"), solo = S.settings.rings==="orange";
  ctx.fillStyle = "#1C1C1F"; ctx.fillRect(0,0,W,H);
  const X = 84, orange = "#FA6A3C", white = "#FFFFFF", mute = "rgba(255,255,255,.62)";
  ctx.lineCap = "round"; ctx.lineWidth = 60;
  [[330, orange, .82], [250, solo ? white : "#8B7CF8", .6], [170, solo ? "#8E8E95" : "#25B0A2", .7]].forEach(([r, c, a])=>{ ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(W-30, 70, r, -Math.PI/2, -Math.PI/2+a*TAU); ctx.stroke(); });
  ctx.textBaseline = "alphabetic";
  // logotype ASCEN au trait (mêmes tracés que ascenMark)
  ctx.save(); ctx.translate(X-2, 86); ctx.scale(.62, .62); ctx.translate(0, -5);
  ctx.lineWidth = 6.5; ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = white; ctx.stroke(new Path2D(ASCEN_LETTERS)); ctx.strokeStyle = orange; ctx.stroke(new Path2D(ASCEN_BAR));
  ctx.restore();
  // chiffre principal
  ctx.fillStyle = white; ctx.font = recapFont(800, 300); ctx.fillText(fmtNum(st.n), X-10, 440);
  const nW = ctx.measureText(fmtNum(st.n)).width;
  ctx.font = recapFont(700, 60, true); ctx.fillText(st.n>=2 ? "séances" : "séance", X+nW+18, 440);
  ctx.font = recapFont(700, 72, true); ctx.fillText(recapFit(ctx, recapTitle(kind, key), W-2*X), X, 540);
  // quatre chiffres
  const tiles = [["Temps", fmtHours(st.dur)], ["Séries", fmtNum(st.nSets)], ["Soulevé", st.volume>=10000 ? fmtDec(st.volume/1000)+" t" : fmtNum(st.volume)+" kg"], st.prs ? ["Records", fmtNum(st.prs)] : ["Exercices", fmtNum(st.nExos)]];
  const tw2 = (W-2*X-24)/2, th = 144;
  tiles.forEach(([l,v],i)=>{
    const x = X + (i%2)*(tw2+24), y = 596 + Math.floor(i/2)*(th+24);
    ctx.fillStyle = "rgba(255,255,255,.08)"; rrect(ctx, x, y, tw2, th, 32); ctx.fill();
    ctx.fillStyle = mute; ctx.font = recapFont(600, 30); ctx.fillText(l, x+32, y+52);
    ctx.fillStyle = white; ctx.font = recapFont(800, 58); ctx.fillText(recapFit(ctx, v, tw2-64), x+32, y+116);
  });
  // activité : séries par jour (mois) ou séances par mois (année)
  const cy = 1056, ch = 100, cw = W-2*X, n = st.bars.length, gap = y ? 16 : 8;
  const bw = (cw-gap*(n-1))/n, max = Math.max(1, ...st.bars.map(b=>b.v));
  st.bars.forEach((b,i)=>{
    const x = X + i*(bw+gap), h = b.v ? Math.max(bw, b.v/max*ch) : bw/2;
    ctx.fillStyle = b.v ? orange : "rgba(255,255,255,.16)"; rrect(ctx, x, cy-h, bw, h, Math.min(bw/2, h/2, 14)); ctx.fill();
    if(b.l){ ctx.fillStyle = mute; ctx.font = recapFont(600, 24); ctx.textAlign = "center"; ctx.fillText(b.l, x+bw/2, cy+38); ctx.textAlign = "left"; }
  });
  // points forts : ce que c'est à gauche, la valeur à droite
  const hl = [], short = id=>EXO_MAP[id].n.replace(/\s*\([^)]*\)/g, "");
  if(st.fav) hl.push(["Favori", short(st.fav)]);
  if(st.targets.length) hl.push(["Objectif atteint", st.targets.length>1 ? String(st.targets.length) : `${short(st.targets[0].exoId)}, ${fmtTarget(st.targets[0].kind, st.targets[0].value)}`]);
  if(st.medals) hl.push(["Trophées", fmtNum(st.medals)]);
  hl.slice(0,2).forEach(([l, v],i)=>{ const y = 1184+i*66; ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(X, y-46, W-2*X, 2);
    ctx.font = recapFont(500, 34); ctx.fillStyle = mute; ctx.fillText(l, X, y); const lw = ctx.measureText(l).width;
    ctx.font = recapFont(700, 34); ctx.fillStyle = white; ctx.textAlign = "right"; ctx.fillText(recapFit(ctx, v, W-2*X-lw-40), W-X, y); ctx.textAlign = "left"; });
  return cv;
}

// ---------- feuille ----------
function recapBodyHTML(){
  const { kind, key } = recap;
  const next = recapNextKey(kind, key), canNext = next<=todayISO().slice(0, kind==="year"?4:7);
  const first = S.sessions.length ? S.sessions[0].date.slice(0, kind==="year"?4:7) : key;
  const canPrev = recapPrevKey(kind, key)>=first;
  return `${segHTML("recap", [["month","Mois"],["year","Année"]], kind, "recapKind")}
    <div class="rc-nav"><button class="icon-btn" data-a="recapStep" data-d="-1" aria-label="Période précédente" ${canPrev?"":"disabled"}>${icon("chev")}</button>
      <b>${esc(recapTitle(kind, key))}</b>
      <button class="icon-btn" data-a="recapStep" data-d="1" aria-label="Période suivante" ${canNext?"":"disabled"}>${icon("chev")}</button></div>
    ${rwCoverHTML(kind, key)}
    <div class="te-sec rc-sec">Image à partager</div>
    <div class="rc-img"><img id="rcImg" alt="${kind==="year" ? `Bilan de ${esc(recapTitle(kind, key).toLowerCase())}` : `Bilan ${esc(deMois(recapTitle(kind, key).toLowerCase()))}`}"></div>`;
}
function rwCoverHTML(kind, key){
  const st = recapStats(kind, key);
  return `<button class="rw-cover" data-a="openRewind" data-kind="${kind}" data-key="${key}" ${st.n?"":"disabled"}>
    <span class="rwc-bg" aria-hidden="true"><svg viewBox="-142 -142 284 284">${[[126, .82, 1], [94, .6, 2], [62, .7, 3]].map(([r, a, c])=>`<path d="${ringArc(r, 0, a)}" stroke-width="24" style="stroke:var(--c${c})"/>`).join("")}</svg></span>
    <span class="rwc-t">${esc(recapTitle(kind, key))}</span>
    <span class="rwc-s">${st.n ? `${nb(st.n,"séance")} · ${fmtHours(st.dur)}` : "Aucune séance sur cette période"}</span>
    <span class="rwc-play">${icon("play")}</span>
  </button>`;
}
function paintRecap(){
  const img = qs("#rcImg"); if(!img) return;
  const cv = drawRecap(recap.kind, recap.key);
  img.src = cv.toDataURL("image/png");
  img.classList.remove("in"); void img.offsetWidth; img.classList.add("in");
}
function openRecap(kind, key){
  kind = kind==="year" ? "year" : "month";
  recap = { kind, key: recapKeyOK(kind, key) ? key : recapDefault(kind) };
  recapMarkSeen(recap.kind, recap.key); // la suggestion de l'accueil disparaît
  save();
  openSheet(`<div class="sheet-hd"><span class="t">Rewind</span><button class="icon-btn" data-a="closesheet" aria-label="Fermer">${icon("close")}</button></div>
    <div class="sheet-body" id="rcBody">${recapBodyHTML()}</div>`,
    { tall:true, footer:`<button class="btn secondary" data-a="recapShare">Enregistrer ou partager l'image</button>` });
  settleSegs(qs("#rcBody"));
  requestAnimationFrame(paintRecap); setTimeout(()=>{ if(recap) rwPrefetch(recap.kind, recap.key); }, 500);
}
function refreshRecap(){ const b = qs("#rcBody"); if(b){ b.innerHTML = recapBodyHTML(); settleSegs(b); paintRecap(); } }
// Rewind proposé sur l'accueil : celui de l'année écoulée pendant les deux premières semaines de janvier
// (au moins 6 séances dans l'année), sinon celui du mois écoulé pendant les 10 premiers jours du mois
// (au moins 2 séances). Il disparaît une fois lancé ou écarté (« Plus tard »).
const RECAP_DAYS = { month:10, year:14 };
function recapNudge(){
  const t = todayISO(), day = +t.slice(8);
  if(t.slice(5,7)==="01" && day<=RECAP_DAYS.year){
    const y = String(+t.slice(0,4) - 1);
    if(S.meta.recapSeenY!==y && S.sessions.filter(s=>s.date.startsWith(y)).length>=6) return { kind:"year", key:y };
  }
  if(day>RECAP_DAYS.month) return null;
  const prev = recapPrevKey("month", t.slice(0,7));
  if(S.meta.recapSeen===prev || S.sessions.filter(s=>s.date.startsWith(prev)).length<2) return null;
  return { kind:"month", key:prev };
}
// lancé ou écarté : la suggestion de l'accueil disparaît
function recapMarkSeen(kind, key){ if(kind==="year") S.meta.recapSeenY = key; else S.meta.recapSeen = key; }
Object.assign(ACT, {
  openRecap(d){ openRecap(d && d.kind, d && d.key); },
  recapKind(d){ if(recap.kind===d.v) return; recap = { kind:d.v, key:recapDefault(d.v) }; refreshRecap(); },
  recapStep(d){ recap.key = +d.d>0 ? recapNextKey(recap.kind, recap.key) : recapPrevKey(recap.kind, recap.key); refreshRecap(); sfx("seg"); },
  recapLater(){ const r = recapNudge(); if(r) recapMarkSeen(r.kind, r.key); tipClose(); save(); changed(); },
  async recapShare(){
    const cv = drawRecap(recap.kind, recap.key);
    const name = `ascen-bilan-${recap.key}.png`;
    const blob = await new Promise(r=>cv.toBlob(r, "image/png"));
    if(!blob) return toast("Impossible de créer l'image");
    try{
      const file = new File([blob], name, { type:"image/png" });
      if(navigator.canShare && navigator.canShare({ files:[file] })){ await navigator.share({ files:[file], title:recapTitle(recap.kind, recap.key) }); return; }
    }catch(e){ if(e && e.name==="AbortError") return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 5000);
    toast("Image enregistrée");
  },
});
